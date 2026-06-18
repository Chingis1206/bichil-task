# Planner backend

Python backend for the frontend planner board. It uses PostgreSQL when
`DATABASE_URL` is configured, otherwise it falls back to local SQLite.

## Run

```powershell
cd backend
python main.py
```

The API runs on `http://0.0.0.0:8000` by default and saves data to
`backend/planner.db` unless a PostgreSQL URL is provided.

## Render PostgreSQL

Backend service:

```txt
Root Directory: backend
Build Command: pip install -r requirements.txt
Start Command: python main.py
```

Environment variables:

```txt
PYTHON_VERSION=3.13.5
DATABASE_URL=<Render PostgreSQL Internal Database URL>
```

Do not set `PLANNER_DB_PATH` when using PostgreSQL.

## Endpoints

- `GET /api/health` - health check
- `GET /api/state` - load workspaces, boards, columns, cards, and board access
- `PUT /api/state` - save edited planner state
- `DELETE /api/state` - reset planner state to the seeded default data
