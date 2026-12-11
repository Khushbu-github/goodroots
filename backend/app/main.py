import base64
import csv
import hashlib
import io
import json
import secrets
import uuid
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from pathlib import Path
from typing import Annotated
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request as UrlRequest, urlopen

from fastapi import Depends, FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, RedirectResponse, StreamingResponse
from cryptography.fernet import Fernet, InvalidToken
from sqlalchemy import delete, inspect, select, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .auth import issue_token, require_admin, validate_login
from .config import settings
from .database import Base, engine, get_db
from .models import Document, GmailConnection, GmailOAuthState, Participant, SurveyResponse
from .schemas import DocumentInfo, GmailSendRequest, LoginRequest, SurveyResult, SurveySubmission, TokenResponse
from .scoring import (
    BARRIER_LABELS, CHANGE_LABELS, CORE_QUESTION_KEYS, HELPFUL_LABELS, SKILL_IMPROVEMENT_LABELS,
    QUESTION_DETAILS, category_scores, is_positive, score_answers,
)

Base.metadata.create_all(bind=engine)
participant_columns = {column["name"] for column in inspect(engine).get_columns("participants")}
with engine.begin() as connection:
    if "email" not in participant_columns:
        connection.execute(text("ALTER TABLE participants ADD COLUMN email VARCHAR(254)"))
    if "phone_number" not in participant_columns:
        connection.execute(text("ALTER TABLE participants ADD COLUMN phone_number VARCHAR(24)"))
if "reflection" not in {column["name"] for column in inspect(engine).get_columns("survey_responses")}:
    with engine.begin() as connection:
        connection.execute(text("ALTER TABLE survey_responses ADD COLUMN reflection JSON"))
Path(settings.upload_dir).mkdir(parents=True, exist_ok=True)

app = FastAPI(title="Health & Nutrition Awareness API", version="1.0.0")
allowed_origins = ["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:8080"]
allowed_origins.extend(
    origin.strip().rstrip("/")
    for origin in settings.cors_origins.split(",")
    if origin.strip()
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

DB = Annotated[Session, Depends(get_db)]
Admin = Annotated[dict, Depends(require_admin)]
ALLOWED_FILES = {".pdf", ".png", ".jpg", ".jpeg", ".webp", ".csv", ".docx", ".xlsx"}
ALLOWED_CATEGORIES = {"photographs", "attendance", "survey_results", "permissions", "letters", "reports", "other"}
MAX_UPLOAD_BYTES = 20 * 1024 * 1024
GMAIL_SEND_SCOPE = "https://www.googleapis.com/auth/gmail.send"
LOGIN_WINDOW_SECONDS = 15 * 60
LOGIN_MAX_FAILURES = 10
login_failures: dict[str, tuple[float, int]] = {}


def _gmail_is_configured() -> bool:
    return bool(settings.google_client_id and settings.google_client_secret and settings.google_redirect_uri)


def _require_gmail_config():
    if not _gmail_is_configured():
        raise HTTPException(status_code=503, detail="Gmail sending is not configured. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REDIRECT_URI.")


def _token_cipher() -> Fernet:
    if len(settings.secret_key) < 32:
        raise HTTPException(status_code=503, detail="Set a SECRET_KEY of at least 32 characters before connecting Gmail.")
    key_material = hashlib.sha256(b"health-awareness-gmail-token\0" + settings.secret_key.encode("utf-8")).digest()
    return Fernet(base64.urlsafe_b64encode(key_material))


def _post_google_form(url: str, values: dict[str, str]) -> dict:
    request = UrlRequest(
        url,
        data=urlencode(values).encode("utf-8"),
        headers={"Content-Type": "application/x-www-form-urlencoded"},
        method="POST",
    )
    try:
        with urlopen(request, timeout=20) as response:
            return json.loads(response.read())
    except HTTPError as exc:
        try:
            details = json.loads(exc.read())
        except (json.JSONDecodeError, UnicodeDecodeError):
            details = {}
        if details.get("error") == "invalid_grant":
            raise HTTPException(status_code=409, detail="The Gmail connection expired or was revoked. Connect Gmail again.") from exc
        raise HTTPException(status_code=502, detail="Google could not complete the Gmail request. Check the Google OAuth setup and try again.") from exc
    except (URLError, TimeoutError) as exc:
        raise HTTPException(status_code=502, detail="Could not reach Google. Please try again.") from exc


def _admin_gmail_redirect(result: str) -> str:
    return f"{settings.app_frontend_url.rstrip('/')}/admin?gmail={result}"


def _gmail_access_token(db: Session) -> str:
    _require_gmail_config()
    connection = db.get(GmailConnection, 1)
    if not connection:
        raise HTTPException(status_code=409, detail="Connect a Gmail account before sending.")
    try:
        refresh_token = _token_cipher().decrypt(connection.encrypted_refresh_token.encode("ascii")).decode("utf-8")
    except InvalidToken as exc:
        raise HTTPException(status_code=503, detail="The saved Gmail connection cannot be decrypted. Reconnect Gmail.") from exc
    try:
        token_data = _post_google_form("https://oauth2.googleapis.com/token", {
            "client_id": settings.google_client_id,
            "client_secret": settings.google_client_secret,
            "refresh_token": refresh_token,
            "grant_type": "refresh_token",
        })
    except HTTPException as exc:
        if exc.status_code == 409:
            db.delete(connection)
            db.commit()
        raise
    access_token = token_data.get("access_token")
    if not access_token:
        raise HTTPException(status_code=502, detail="Google did not return an access token. Reconnect Gmail and try again.")
    return access_token


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/api/surveys", response_model=SurveyResult, status_code=201)
def submit_survey(payload: SurveySubmission, db: DB):
    code = payload.participant_code
    participant = db.scalar(select(Participant).where(Participant.participant_code == code))
    if payload.stage == "post":
        baseline = db.scalar(select(SurveyResponse).where(
            SurveyResponse.participant_id == participant.id, SurveyResponse.stage == "baseline"
        )) if participant else None
        if not baseline:
            raise HTTPException(status_code=409, detail="Complete the baseline survey with this participant ID before the post-program survey.")
        if not all(key in baseline.answers for key in CORE_QUESTION_KEYS):
            raise HTTPException(status_code=409, detail="This ID has a baseline from an earlier survey version. Start a new baseline with a new participant ID to make a comparable post-programme entry.")
    elif participant and db.scalar(select(SurveyResponse.id).where(
        SurveyResponse.participant_id == participant.id, SurveyResponse.stage == "baseline"
    )):
        raise HTTPException(status_code=409, detail="A baseline survey already exists for this participant ID.")

    if not participant:
        participant = Participant(
            participant_code=code,
            audience=payload.audience,
            email=payload.email,
            phone_number=payload.phone_number,
        )
        db.add(participant)
        db.flush()
    else:
        participant.email = payload.email
        participant.phone_number = payload.phone_number
    response = SurveyResponse(
        participant_id=participant.id,
        stage=payload.stage,
        answers=payload.answers.model_dump(),
        reflection=payload.reflection.model_dump() if payload.reflection else None,
        score=score_answers(payload.answers.model_dump()),
    )
    db.add(response)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail="A survey for this participant and stage has already been submitted.") from exc
    db.refresh(response)
    return SurveyResult(
        message="Your response has been saved.",
        participant_code=code,
        stage=payload.stage,
        score=response.score,
        submitted_at=response.submitted_at,
    )


@app.get("/api/analytics")
def analytics(db: DB):
    all_rows = db.scalars(select(SurveyResponse).order_by(SurveyResponse.submitted_at)).all()
    rows = [row for row in all_rows if all(key in row.answers for key in CORE_QUESTION_KEYS)]
    legacy_response_count = len(all_rows) - len(rows)
    by_participant: dict[int, dict[str, SurveyResponse]] = defaultdict(dict)
    for row in rows:
        by_participant[row.participant_id][row.stage] = row
    baseline = [r for r in rows if r.stage == "baseline"]
    post = [r for r in rows if r.stage == "post"]
    paired = [(stages["baseline"], stages["post"]) for stages in by_participant.values() if "baseline" in stages and "post" in stages]
    pair_base = sum(pair[0].score for pair in paired) / len(paired) if paired else None
    pair_post = sum(pair[1].score for pair in paired) / len(paired) if paired else None
    improvement = round((pair_post - pair_base) / pair_base * 100, 1) if pair_base not in (None, 0) else None
    practice_keys = tuple(key for key in CORE_QUESTION_KEYS if key not in {
        "balanced_meal", "healthy_snack", "iron_role", "iron_food", "iron_absorption",
        "calcium_food", "vitamin_d_source", "b12_source", "iodine_source", "handwash_knowledge",
    })

    def practice_avg(pairs, stage_index, keys=practice_keys):
        if not pairs:
            return None
        hits = sum(is_positive(key, pair[stage_index].answers) for pair in pairs for key in keys)
        return round(hits / (len(pairs) * len(keys)) * 100, 1)

    baseline_categories = category_scores([before.answers for before, _ in paired])
    post_categories = category_scores([after.answers for _, after in paired])
    categories = {
        category: {"baseline": baseline_value, "post": post_categories[category]}
        for category, baseline_value in baseline_categories.items()
    }

    baseline_pool = [before.answers for before, _ in paired] if paired else [row.answers for row in baseline]
    post_pool = [after.answers for _, after in paired]
    gap_analysis = []
    for key in CORE_QUESTION_KEYS:
        detail = QUESTION_DETAILS[key]
        baseline_hits = sum(is_positive(key, answers) for answers in baseline_pool)
        post_hits = sum(is_positive(key, answers) for answers in post_pool)
        baseline_rate = round(baseline_hits / len(baseline_pool) * 100, 1) if baseline_pool else None
        post_rate = round(post_hits / len(post_pool) * 100, 1) if post_pool else None
        gap_analysis.append({
            "key": key,
            "category": detail["category"],
            "question": detail["question"],
            "tip": detail["tip"],
            "baseline_positive_percent": baseline_rate,
            "baseline_gap_count": len(baseline_pool) - baseline_hits if baseline_pool else None,
            "paired_post_positive_percent": post_rate,
            "paired_count": len(paired),
        })
    gap_analysis.sort(key=lambda item: item["baseline_positive_percent"] if item["baseline_positive_percent"] is not None else 101)

    current_participant_ids = {row.participant_id for row in rows}
    participants = [person for person in db.scalars(select(Participant)).all() if person.id in current_participant_ids]
    audience_counts = defaultdict(int)
    for person in participants:
        audience_counts[person.audience] += 1
    bins = (("0–29", 0, 29), ("30–49", 30, 49), ("50–69", 50, 69), ("70–89", 70, 89), ("90–100", 90, 100))
    distribution = [{
        "range": label,
        "baseline": sum(start <= row.score <= end for row in baseline),
        "post": sum(start <= row.score <= end for row in post),
    } for label, start, end in bins]
    reflections = [row.reflection for row in post if row.reflection]
    change_counts: dict[str, int] = defaultdict(int)
    skill_improvement_counts: dict[str, int] = defaultdict(int)
    barrier_counts: dict[str, int] = defaultdict(int)
    helpful_counts: dict[str, int] = defaultdict(int)
    for reflection in reflections:
        for skill in reflection.get("improved_skills", []):
            skill_improvement_counts[skill] += 1
        for change in reflection.get("changes", []):
            change_counts[change] += 1
        barrier_counts[reflection.get("main_barrier", "other")] += 1
        helpful_counts[reflection.get("helpful_topic", "other")] += 1
    reflection_total = len(reflections)

    def reflection_breakdown(counts: dict[str, int], labels: dict[str, str]):
        return [{
            "key": key,
            "label": labels.get(key, key),
            "count": count,
            "percent": round(count / reflection_total * 100, 1) if reflection_total else None,
        } for key, count in sorted(counts.items(), key=lambda item: (-item[1], labels.get(item[0], item[0])))]

    return {
        "participant_count": len(participants),
        "legacy_response_count": legacy_response_count,
        "baseline_count": len(baseline),
        "post_count": len(post),
        "paired_count": len(paired),
        "baseline_average": round(sum(r.score for r in baseline) / len(baseline), 1) if baseline else None,
        "post_average": round(sum(r.score for r in post) / len(post), 1) if post else None,
        "paired_baseline_average": round(pair_base, 1) if pair_base is not None else None,
        "paired_post_average": round(pair_post, 1) if pair_post is not None else None,
        "improvement_percent": improvement,
        "practice_baseline": practice_avg(paired, 0),
        "practice_post": practice_avg(paired, 1),
        "eating_baseline": practice_avg(paired, 0, ("produce_frequency", "pulses_frequency", "junk_frequency", "sweet_drink_frequency")),
        "eating_post": practice_avg(paired, 1, ("produce_frequency", "pulses_frequency", "junk_frequency", "sweet_drink_frequency")),
        "hygiene_baseline": categories["Hygiene"]["baseline"],
        "hygiene_post": categories["Hygiene"]["post"],
        "audiences": dict(audience_counts),
        "categories": categories,
        "score_distribution": distribution,
        "question_gaps": gap_analysis,
        "post_reflection_count": reflection_total,
        "post_skills_improved": reflection_breakdown(skill_improvement_counts, SKILL_IMPROVEMENT_LABELS),
        "post_changes": reflection_breakdown(change_counts, CHANGE_LABELS),
        "post_barriers": reflection_breakdown(barrier_counts, BARRIER_LABELS),
        "post_helpful_topics": reflection_breakdown(helpful_counts, HELPFUL_LABELS),
        "post_confidence_average": round(sum(item["confidence"] for item in reflections) / reflection_total, 1) if reflection_total else None,
    }


@app.get("/api/admin/gmail/status")
def gmail_status(db: DB, _: Admin):
    return {
        "configured": _gmail_is_configured(),
        "connected": db.get(GmailConnection, 1) is not None,
    }


@app.post("/api/admin/gmail/connect")
def begin_gmail_connection(db: DB, _: Admin):
    _require_gmail_config()
    state = secrets.token_urlsafe(32)
    now = datetime.now(timezone.utc)
    db.execute(delete(GmailOAuthState).where(GmailOAuthState.created_at < now - timedelta(minutes=10)))
    db.add(GmailOAuthState(
        state_hash=hashlib.sha256(state.encode("utf-8")).hexdigest(),
        created_at=now,
    ))
    db.commit()
    parameters = {
        "client_id": settings.google_client_id,
        "redirect_uri": settings.google_redirect_uri,
        "response_type": "code",
        "scope": GMAIL_SEND_SCOPE,
        "access_type": "offline",
        "include_granted_scopes": "true",
        "prompt": "consent",
        "state": state,
    }
    return {"authorization_url": f"https://accounts.google.com/o/oauth2/v2/auth?{urlencode(parameters)}"}


@app.get("/api/admin/gmail/callback")
def finish_gmail_connection(
    db: DB,
    code: str | None = None,
    state: str | None = None,
    error: str | None = None,
):
    if not state:
        raise HTTPException(status_code=400, detail="Gmail connection state is missing. Start the connection again from the coordinator dashboard.")
    state_hash = hashlib.sha256(state.encode("utf-8")).hexdigest()
    pending = db.get(GmailOAuthState, state_hash)
    if not pending:
        raise HTTPException(status_code=400, detail="Gmail connection state is invalid or already used. Start the connection again.")
    created_at = pending.created_at
    if created_at.tzinfo is None:
        created_at = created_at.replace(tzinfo=timezone.utc)
    db.delete(pending)
    db.commit()
    if datetime.now(timezone.utc) - created_at > timedelta(minutes=10):
        return RedirectResponse(_admin_gmail_redirect("expired"))
    if error:
        return RedirectResponse(_admin_gmail_redirect("denied"))
    if not code or not _gmail_is_configured():
        return RedirectResponse(_admin_gmail_redirect("failed"))
    try:
        token_data = _post_google_form("https://oauth2.googleapis.com/token", {
            "client_id": settings.google_client_id,
            "client_secret": settings.google_client_secret,
            "code": code,
            "redirect_uri": settings.google_redirect_uri,
            "grant_type": "authorization_code",
        })
        refresh_token = token_data.get("refresh_token")
        existing = db.get(GmailConnection, 1)
        if not refresh_token and not existing:
            return RedirectResponse(_admin_gmail_redirect("failed"))
        if refresh_token:
            encrypted = _token_cipher().encrypt(refresh_token.encode("utf-8")).decode("ascii")
            if existing:
                existing.encrypted_refresh_token = encrypted
                existing.connected_at = datetime.now(timezone.utc)
            else:
                db.add(GmailConnection(id=1, encrypted_refresh_token=encrypted))
            db.commit()
    except HTTPException:
        return RedirectResponse(_admin_gmail_redirect("failed"))
    return RedirectResponse(_admin_gmail_redirect("connected"))


@app.delete("/api/admin/gmail/connection", status_code=204)
def disconnect_gmail(db: DB, _: Admin):
    connection = db.get(GmailConnection, 1)
    if connection:
        try:
            refresh_token = _token_cipher().decrypt(connection.encrypted_refresh_token.encode("ascii")).decode("utf-8")
            revoke_request = UrlRequest(
                "https://oauth2.googleapis.com/revoke",
                data=urlencode({"token": refresh_token}).encode("utf-8"),
                headers={"Content-Type": "application/x-www-form-urlencoded"},
                method="POST",
            )
            with urlopen(revoke_request, timeout=10):
                pass
        except (HTTPError, URLError, TimeoutError, InvalidToken):
            pass
        db.delete(connection)
        db.commit()


@app.post("/api/admin/gmail/send")
def send_gmail_message(payload: GmailSendRequest, db: DB, _: Admin):
    access_token = _gmail_access_token(db)
    people = db.scalars(select(Participant).where(Participant.participant_code.in_(payload.participant_codes))).all()
    by_code = {person.participant_code: person for person in people}
    if len(by_code) != len(payload.participant_codes):
        raise HTTPException(status_code=404, detail="One or more selected participants could not be found.")
    if any(not by_code[code].email for code in payload.participant_codes):
        raise HTTPException(status_code=409, detail="Every selected participant needs an email address before sending.")
    recipients = list(dict.fromkeys(by_code[code].email for code in payload.participant_codes if by_code[code].email))
    if not recipients:
        raise HTTPException(status_code=409, detail="No email recipients were found.")

    message = EmailMessage()
    message["To"] = recipients[0] if len(recipients) == 1 else "undisclosed-recipients:;"
    if len(recipients) > 1:
        message["Bcc"] = ", ".join(recipients)
    message["Subject"] = payload.subject
    message.set_content(payload.body)
    raw_message = base64.urlsafe_b64encode(message.as_bytes()).decode("ascii")
    request = UrlRequest(
        "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
        data=json.dumps({"raw": raw_message}).encode("utf-8"),
        headers={"Authorization": f"Bearer {access_token}", "Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urlopen(request, timeout=30) as response:
            json.loads(response.read())
    except HTTPError as exc:
        if exc.code == 401:
            connection = db.get(GmailConnection, 1)
            if connection:
                db.delete(connection)
                db.commit()
            raise HTTPException(status_code=409, detail="Gmail authorization is no longer valid. Connect Gmail again.") from exc
        if exc.code == 403:
            raise HTTPException(status_code=502, detail="Gmail rejected the send request. Check the Gmail API permission and account sending limits.") from exc
        raise HTTPException(status_code=502, detail="Gmail could not send this message. Check the recipients and try again.") from exc
    except (URLError, TimeoutError) as exc:
        raise HTTPException(status_code=502, detail="Could not reach Gmail. Please try sending again.") from exc
    return {"sent_count": len(recipients)}


@app.post("/api/admin/login", response_model=TokenResponse)
def login(payload: LoginRequest, request: Request):
    now = datetime.now(timezone.utc).timestamp()
    for address, (window_start, _) in list(login_failures.items()):
        if now - window_start >= LOGIN_WINDOW_SECONDS:
            login_failures.pop(address, None)
    client_key = request.client.host if request.client else "unknown"
    started, failures = login_failures.get(client_key, (now, 0))
    if now - started >= LOGIN_WINDOW_SECONDS:
        started, failures = now, 0
    if failures >= LOGIN_MAX_FAILURES:
        raise HTTPException(status_code=429, detail="Too many sign-in attempts. Please wait 15 minutes and try again.")
    if not validate_login(payload.username, payload.password):
        login_failures[client_key] = (started, failures + 1)
        raise HTTPException(status_code=401, detail="Username or password is incorrect.")
    login_failures.pop(client_key, None)
    return TokenResponse(access_token=issue_token())


@app.get("/api/admin/participants")
def list_participants(db: DB, _: Admin):
    participants = db.scalars(select(Participant).order_by(Participant.created_at.desc())).all()
    result = []
    for person in participants:
        responses = sorted(person.responses, key=lambda r: r.submitted_at)
        result.append({
            "participant_code": person.participant_code,
            "audience": person.audience,
            "email": person.email,
            "phone_number": person.phone_number,
            "baseline_score": next((r.score for r in responses if r.stage == "baseline"), None),
            "post_score": next((r.score for r in responses if r.stage == "post"), None),
            "baseline_at": next((r.submitted_at for r in responses if r.stage == "baseline"), None),
            "post_at": next((r.submitted_at for r in responses if r.stage == "post"), None),
        })
    return result


@app.get("/api/admin/responses")
def list_responses(db: DB, _: Admin):
    rows = db.scalars(select(SurveyResponse).order_by(SurveyResponse.submitted_at.desc())).all()
    return [{
        "participant_code": row.participant.participant_code,
        "audience": row.participant.audience,
        "stage": row.stage,
        "score": row.score,
        "answers": row.answers,
        "reflection": row.reflection,
        "submitted_at": row.submitted_at,
    } for row in rows]


@app.get("/api/admin/export.csv")
def export_csv(db: DB, _: Admin):
    rows = db.scalars(select(SurveyResponse).order_by(SurveyResponse.submitted_at)).all()
    output = io.StringIO()
    columns = ["participant_code", "audience", "stage", "score", "submitted_at", *CORE_QUESTION_KEYS, "improved_skills", "post_changes", "confidence", "helpful_topic", "main_barrier"]
    writer = csv.DictWriter(output, fieldnames=columns)
    writer.writeheader()
    for row in rows:
        writer.writerow({
            "participant_code": row.participant.participant_code,
            "audience": row.participant.audience,
            "stage": row.stage,
            "score": row.score,
            "submitted_at": row.submitted_at.isoformat(),
            **row.answers,
            "improved_skills": " | ".join((row.reflection or {}).get("improved_skills", [])),
            "post_changes": " | ".join((row.reflection or {}).get("changes", [])),
            "confidence": (row.reflection or {}).get("confidence", ""),
            "helpful_topic": (row.reflection or {}).get("helpful_topic", ""),
            "main_barrier": (row.reflection or {}).get("main_barrier", ""),
        })
    output.seek(0)
    return StreamingResponse(iter([output.getvalue()]), media_type="text/csv", headers={"Content-Disposition": "attachment; filename=health-awareness-surveys.csv"})


@app.get("/api/admin/documents", response_model=list[DocumentInfo])
def list_documents(db: DB, _: Admin):
    return db.scalars(select(Document).order_by(Document.uploaded_at.desc())).all()


@app.post("/api/admin/documents", response_model=DocumentInfo, status_code=201)
async def upload_document(
    db: DB,
    _: Admin,
    title: Annotated[str, Form(min_length=2, max_length=120)],
    category: Annotated[str, Form()],
    file: Annotated[UploadFile, File()],
):
    if category not in ALLOWED_CATEGORIES:
        raise HTTPException(status_code=422, detail="Choose a valid documentation category.")
    original_name = Path(file.filename or "").name
    suffix = Path(original_name).suffix.lower()
    if suffix not in ALLOWED_FILES:
        raise HTTPException(status_code=415, detail="This file type is not supported.")
    content = await file.read(MAX_UPLOAD_BYTES + 1)
    if not content or len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Files must be smaller than 20 MB.")
    stored_name = f"{uuid.uuid4().hex}{suffix}"
    Path(settings.upload_dir, stored_name).write_bytes(content)
    document = Document(
        title=title.strip(), category=category, original_name=original_name[:255],
        stored_name=stored_name, content_type=file.content_type or "application/octet-stream", size_bytes=len(content),
    )
    db.add(document)
    db.commit()
    db.refresh(document)
    return document


@app.get("/api/admin/documents/{document_id}/download")
def download_document(document_id: int, db: DB, _: Admin):
    document = db.get(Document, document_id)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found.")
    path = Path(settings.upload_dir, document.stored_name)
    if not path.is_file():
        raise HTTPException(status_code=404, detail="Uploaded file is missing.")
    return FileResponse(path, media_type=document.content_type, filename=document.original_name)


@app.delete("/api/admin/documents/{document_id}", status_code=204)
def delete_document(document_id: int, db: DB, _: Admin):
    document = db.get(Document, document_id)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found.")
    path = Path(settings.upload_dir, document.stored_name)
    path.unlink(missing_ok=True)
    db.delete(document)
    db.commit()
