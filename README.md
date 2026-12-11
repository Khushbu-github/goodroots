# Health & Nutrition Awareness

A responsive community nutrition education site with paired baseline and post-program surveys, data-backed impact reporting, and an authenticated documentation area.

## Project contents

- `frontend/`: React, TypeScript, Tailwind CSS, React Router, Recharts, and Lucide.
- `backend/`: FastAPI, SQLAlchemy, PostgreSQL, validation, admin authentication, CSV export, and protected documentation uploads.
- `docker-compose.yml`: starts PostgreSQL, the API, and the website.

The supplied prompt included the project requirements and the NFHS-5 figures used on the homepage. The referenced presentation and evaluation image were not included in the available attachments, so other project details follow the text of the prompt and are identified accordingly in the site.

## Run with Docker

1. Copy `.env.example` to `.env` and set `ADMIN_PASSWORD` and `SECRET_KEY` to private values.
2. To enable direct Gmail sending, create a Google OAuth web client, enable the Gmail API, set its authorized redirect URI to `http://localhost:8000/api/admin/gmail/callback`, and add the client ID and secret to `.env`. The consent screen must include the `https://www.googleapis.com/auth/gmail.send` scope. Set `APP_FRONTEND_URL` to the site origin that coordinators use.
3. Run `docker compose up --build`.
4. Open `http://localhost:8080`. The API docs are at `http://localhost:8000/docs`.

For local Vite development, set `APP_FRONTEND_URL=http://localhost:5173` and use the exact backend callback URL above as the Google OAuth redirect URI. For a deployed site, use HTTPS origins and register the exact deployed callback URL with Google. Google classifies `gmail.send` as a sensitive scope, so public deployment may require OAuth app verification. In OAuth Testing mode, refresh tokens for this scope expire after 7 days; add the coordinator as a test user and reconnect when needed, or complete Google's production verification before regular use. The Gmail refresh token is encrypted using `SECRET_KEY`; changing that key requires reconnecting the coordinator's Gmail account. See Google's [web server OAuth flow](https://developers.google.com/identity/protocols/oauth2/web-server), [Gmail API send guide](https://developers.google.com/workspace/gmail/api/guides/sending), and [Gmail API scopes](https://developers.google.com/workspace/gmail/api/auth/scopes).

The default database configuration is for local demonstration only. Use strong secrets and a managed PostgreSQL service before deploying publicly. Uploaded documentation is stored in the `backend_uploads` Docker volume.

## Run locally

Start PostgreSQL, then configure `DATABASE_URL` in `.env` (or your shell). In one terminal:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

In another terminal:

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

The root `.env` is loaded by the backend during local development. For a local PostgreSQL instance, change the database host in `DATABASE_URL` from `db` to `localhost`; `UPLOAD_DIR` defaults to a local `backend/uploads` folder. Set `VITE_API_URL=http://localhost:8000/api` in `frontend/.env.local` for local development. Vite serves the site at `http://localhost:5173`.

## Check the important API flows

After installing the backend requirements, run this standard-library smoke check from `backend/`:

```powershell
.venv\Scripts\python.exe tests\flow_check.py
```

It starts a temporary SQLite-backed API and checks empty analytics, baseline/post pairing, duplicate prevention, scoring and zero-baseline handling, admin access, CSV export, and documentation upload/download/delete. It removes its temporary database and files on exit.

## Survey model

Each participant creates a short, self-chosen ID and provides a required email address and phone number for future programme updates from the coordinator. Contact details are stored with the participant ID and visible to authenticated coordinators in the contact section. A coordinator connects a Gmail account, selects participants, writes a message, and sends it from the dashboard. No names or medical records are collected. A unique database constraint permits one submission per participant per stage. Post-program submission requires a matching baseline entry.

Scores use 18 comparable items at baseline and post-programme: 10 applied nutrition and hygiene knowledge questions and 8 self-reported habits. Each item is scored against a rubric and the total is scaled to 100. Post-programme surveys add a reflection on learning participants feel is clearer, reported habit changes, confidence, helpful activities and barriers. Public analytics highlight lower-scoring baseline topics as areas for support and summarize follow-up feedback. Paired comparisons use participants who completed both stages. The dashboard shows actual responses only; it has no fabricated or demonstration data.

## Admin access

`ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `SECRET_KEY` are read only by the backend. The admin can inspect responses and contact details, connect a Gmail account and send messages to selected participants, download CSV, upload supported documentation files (PDF, common image formats, CSV, DOCX, XLSX), download, and delete uploaded files. Admin data and documents are served only through authenticated endpoints. Bulk messages use BCC so recipients do not see one another's email addresses.

## API overview

- `POST /api/surveys` — validate and save a survey response.
- `GET /api/analytics` — public aggregate metrics based on stored responses.
- `POST /api/admin/login` — issue a time-limited admin token.
- `GET /api/admin/participants` and `/api/admin/responses` — protected records.
- `GET /api/admin/export.csv` — protected CSV export.
- `/api/admin/documents` — protected documentation management.

Database tables are created on API startup. Existing participant tables are upgraded on startup to add email and phone fields; previously collected participants will show no contact details until they submit again. For production, use managed migrations and configure HTTPS, backups, and an appropriately protected database.
