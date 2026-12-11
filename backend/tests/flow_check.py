"""Small end-to-end API smoke check using only Python's standard library."""

import json
import os
import socket
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.request
from pathlib import Path

import uvicorn

temporary = tempfile.TemporaryDirectory(prefix="health-awareness-check-")
root = Path(temporary.name)
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
database_path = (root / "checks.sqlite").as_posix()
os.environ["DATABASE_URL"] = f"sqlite:///{database_path}"
os.environ["ADMIN_USERNAME"] = "test-coordinator"
os.environ["ADMIN_PASSWORD"] = "coordinator-secret-1234"
os.environ["SECRET_KEY"] = "test-only-signing-key-with-more-than-32-chars"
os.environ["UPLOAD_DIR"] = str(root / "uploads")

from app.main import app  # noqa: E402
from app.database import SessionLocal, engine  # noqa: E402
from app.models import Participant, SurveyResponse  # noqa: E402
from sqlalchemy import delete  # noqa: E402


with socket.socket() as port_socket:
    port_socket.bind(("127.0.0.1", 0))
    port = port_socket.getsockname()[1]

server = uvicorn.Server(uvicorn.Config(app, host="127.0.0.1", port=port, log_level="error"))
thread = threading.Thread(target=server.run, daemon=True)
thread.start()
for _ in range(100):
    if server.started:
        break
    time.sleep(0.05)
assert server.started, "API did not start"
base_url = f"http://127.0.0.1:{port}"


def call(method, path, payload=None, token=None, body=None, content_type=None):
    headers = {}
    if payload is not None:
        body = json.dumps(payload).encode()
        content_type = "application/json"
    if content_type:
        headers["Content-Type"] = content_type
    if token:
        headers["Authorization"] = f"Bearer {token}"
    request = urllib.request.Request(base_url + path, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(request, timeout=5) as response:
            return response.status, response.read(), response.headers
    except urllib.error.HTTPError as error:
        return error.code, error.read(), error.headers


wrong_answers = {
    "balanced_meal": "balanced", "healthy_snack": "chips_biscuits", "iron_role": "digestion",
    "iron_food": "rice_potato", "iron_absorption": "tea_with_meal", "calcium_food": "cooking_oil",
    "vitamin_d_source": "citrus_fruit", "b12_source": "ragi_only", "iodine_source": "rock_salt_only",
    "handwash_knowledge": "water_only", "hydration": "water_rarely", "produce_frequency": "produce_few",
    "pulses_frequency": "pulses_weekly", "junk_frequency": "junk_weekly", "sweet_drink_frequency": "sweet_daily",
    "handwashing": "wash_rarely", "activity_days": "active_none", "sleep_routine": "sleep_rarely",
}
good_answers = {
    "balanced_meal": "balanced", "healthy_snack": "fruit_chana_sprouts", "iron_role": "healthy_blood",
    "iron_food": "leafy_beans_ragi", "iron_absorption": "vitamin_c", "calcium_food": "milk_curd_ragi",
    "vitamin_d_source": "sunlight_eggs_fortified", "b12_source": "milk_curd_eggs", "iodine_source": "iodised_salt",
    "handwash_knowledge": "soap_before_meals_after_toilet", "hydration": "water_regular", "produce_frequency": "produce_daily",
    "pulses_frequency": "pulses_daily", "junk_frequency": "junk_rarely", "sweet_drink_frequency": "sweet_rarely",
    "handwashing": "wash_always", "activity_days": "active_5_plus", "sleep_routine": "sleep_most_nights",
}
reflection = {"improved_skills": ["iron_foods", "balanced_meals"], "changes": ["more_fruit_veg", "regular_water"], "confidence": 4, "helpful_topic": "cooking_demo", "main_barrier": "time_schedule"}


try:
    status, body, _ = call("GET", "/api/analytics")
    empty = json.loads(body)
    assert status == 200 and empty["participant_count"] == 0 and empty["baseline_average"] is None
    print("PASS empty analytics uses no fabricated values")

    post_first = {"participant_code": "TEST1", "audience": "school_child", "email": "participant@example.org", "phone_number": "+91 98765 43210", "stage": "post", "answers": good_answers, "reflection": reflection}
    status, _, _ = call("POST", "/api/surveys", post_first)
    assert status == 409
    print("PASS post survey requires a baseline")

    baseline = {**post_first, "stage": "baseline", "answers": wrong_answers}
    baseline.pop("reflection")
    status, body, _ = call("POST", "/api/surveys", baseline)
    assert status == 201 and json.loads(body)["score"] == 6
    status, _, _ = call("POST", "/api/surveys", baseline)
    assert status == 409
    print("PASS baseline saves persistently and duplicate stage is blocked")

    status, body, _ = call("POST", "/api/surveys", post_first)
    assert status == 201 and json.loads(body)["score"] == 100
    status, body, _ = call("GET", "/api/analytics")
    summary = json.loads(body)
    assert status == 200 and summary["paired_count"] == 1
    assert summary["improvement_percent"] == 1566.7
    assert summary["eating_baseline"] == 0.0 and summary["eating_post"] == 100.0
    assert summary["post_reflection_count"] == 1 and summary["post_confidence_average"] == 4.0
    assert {item["key"] for item in summary["post_skills_improved"]} == {"iron_foods", "balanced_meals"}
    assert {item["key"] for item in summary["post_changes"]} == {"more_fruit_veg", "regular_water"}
    assert summary["post_barriers"][0]["key"] == "time_schedule"
    assert "participant_code" not in body.decode(), "public analytics must not expose participant IDs"
    status, _, _ = call("POST", "/api/surveys", post_first)
    assert status == 409
    print("PASS paired post survey calculates real awareness and practice changes")

    status, _, _ = call("GET", "/api/admin/participants")
    assert status == 401
    status, body, _ = call("POST", "/api/admin/login", {"username": "test-coordinator", "password": "coordinator-secret-1234"})
    assert status == 200
    admin_token = json.loads(body)["access_token"]
    status, body, _ = call("GET", "/api/admin/participants", token=admin_token)
    assert status == 200 and json.loads(body)[0]["participant_code"] == "TEST1"
    status, _, headers = call("GET", "/api/admin/export.csv", token=admin_token)
    assert status == 200 and "text/csv" in headers.get("Content-Type", "")
    status, body, _ = call("GET", "/api/admin/responses", token=admin_token)
    assert status == 200 and json.loads(body)[0]["reflection"]["helpful_topic"] == "cooking_demo"
    print("PASS admin sign-in, protected participant view, and CSV export")

    boundary = "health-check-boundary"
    pieces = [
        f"--{boundary}\r\nContent-Disposition: form-data; name=\"title\"\r\n\r\nFlow check report\r\n",
        f"--{boundary}\r\nContent-Disposition: form-data; name=\"category\"\r\n\r\nsurvey_results\r\n",
        f"--{boundary}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"check.csv\"\r\nContent-Type: text/csv\r\n\r\na,b\n1,2\r\n",
        f"--{boundary}--\r\n",
    ]
    multipart = "".join(pieces).encode()
    status, body, _ = call("POST", "/api/admin/documents", token=admin_token, body=multipart, content_type=f"multipart/form-data; boundary={boundary}")
    assert status == 201
    document = json.loads(body)
    status, body, _ = call("GET", "/api/admin/documents", token=admin_token)
    assert status == 200 and len(json.loads(body)) == 1
    status, body, _ = call("GET", f"/api/admin/documents/{document['id']}/download", token=admin_token)
    assert status == 200 and b"a,b" in body
    status, _, _ = call("DELETE", f"/api/admin/documents/{document['id']}", token=admin_token)
    assert status == 204
    print("PASS protected documentation upload, list, download, and delete")

    with SessionLocal() as db:
        db.execute(delete(SurveyResponse))
        db.execute(delete(Participant))
        db.commit()
    zero_baseline = {**baseline, "participant_code": "ZERO1", "answers": {**wrong_answers, "balanced_meal": "protein_only"}}
    assert call("POST", "/api/surveys", zero_baseline)[0] == 201
    assert call("POST", "/api/surveys", {**post_first, "participant_code": "ZERO1"})[0] == 201
    _, body, _ = call("GET", "/api/analytics")
    zero_summary = json.loads(body)
    assert zero_summary["paired_baseline_average"] == 0 and zero_summary["improvement_percent"] is None
    print("PASS zero baseline safely leaves percentage change unavailable")
finally:
    server.should_exit = True
    thread.join(timeout=5)
    engine.dispose()
    temporary.cleanup()
