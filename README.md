# Daywise

Daywise is a responsive React frontend and a FastAPI backend. AI chat,
document summaries, and translation use an optional OpenAI-compatible provider;
they return an explicit `503 ai_not_configured` response until the backend owner
configures it. Safety checks use local heuristic rules. Tasks use local SQLite
by default, or MongoDB Atlas when `MONGODB_URI` is configured. This project does
not include user accounts or cloud synchronization.

## Project structure

```text
daywise/
  src/                         React + TypeScript frontend
    api/                       Typed API client
    components/                Shared app shell, theme provider, page motion
    data/                      Navigation and feature page content
    hooks/                     Theme and task hooks
    pages/                     Landing, auth, dashboard, tool, and account pages
    types/                     Shared TypeScript types
  backend/
    app/
      main.py                  FastAPI app, lifecycle, CORS, error responses
      config.py                Environment-backed settings
      database.py              SQLite/MongoDB task persistence
      routes/                  Health, chat, documents, security, translation, tasks
      services/                AI adapter, document extraction, safety checks
      models/                  Request and response schemas
    tests/                     Backend API tests
    requirements.txt
    .env.example
  vite.config.ts               Vite dev proxy for /api
```

## Run locally

In the project root, start the backend in one terminal:

```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Start the frontend in a second terminal from the project root:

```powershell
npm install
npm run dev
```

Vite proxies `/api` requests to `http://127.0.0.1:8000`. The API documentation
is available at `http://127.0.0.1:8000/docs`.
For a deployed frontend, set `VITE_API_BASE_URL` to the backend API base URL,
including the `/api/v1` prefix.

### Backend setup

Use Python 3.11 or newer. From the project root:

```powershell
cd backend
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
```

The backend runs without AI credentials. To enable chat, document summaries,
and translation, set `AI_BASE_URL`, `AI_API_KEY`, and `AI_MODEL` in the
untracked `backend/.env` file. `AI_BASE_URL` should be the base URL of a
trusted OpenAI-compatible chat-completions API. Never commit API keys.

Configure `FRONTEND_ORIGINS` if the frontend is served from a different origin.
Set `MONGODB_URI` to your MongoDB Atlas connection string and optionally
`MONGODB_DATABASE` (defaults to `daywise`) to store tasks in Atlas. Keep the
URI in the untracked `backend/.env` file and URL-encode special characters in
the database user's password. When `MONGODB_URI` is empty, the backend uses
SQLite; set `DATABASE_PATH` to select a different local SQLite file. The
default SQLite database is created under the ignored `backend/data/` directory.

## Features and limitations

- **Chat:** sends the current conversation to the configured AI provider. The
  frontend surfaces provider and configuration errors instead of fabricating
  replies. No conversations are persisted by the backend.
- **Documents:** accepts UTF-8 TXT, Markdown, PDF, and DOCX uploads up to the
  configured size limit. Text extraction is local; extracted content is sent
  to the configured AI provider for a summary. Uploaded files are not retained.
- **Safety checker:** reports a few common warning signs using local rules. It
  is not a security verdict and cannot prove that a sender or message is safe.
- **Translation and learning:** require a configured AI provider.
- **Tasks:** create and update tasks stored in MongoDB Atlas when configured,
  otherwise in the local SQLite database.
- **Vision and voice:** their UI routes are present, but image analysis and voice
  transcription are not implemented.
- **Authentication and profiles:** the frontend forms are previews only; no
  identity or account service is configured.

Do not expose the development backend directly to the public internet. Before
production, add authentication, per-user authorization, rate limiting, durable
managed storage, upload malware scanning, request logging policy, and a
provider-specific privacy review.

## Checks

```powershell
npm run lint
npm run build
cd backend
.\.venv\Scripts\python.exe -m pytest
```
