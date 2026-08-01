Structure

- `frontend/`: React (CDN + Babel) UI split into readable files
  - `frontend/index.html`
  - `frontend/src/styles.css`
  - `frontend/src/app.jsx`
- `backend/`: packaged FastAPI entrypoint for the full API used by the UI
  - `backend/app/main.py`
  - `backend/requirements.txt`
- `backend.py`: full ERP API implementation shared by both startup paths

Run

Frontend

Open `frontend/index.html` using a simple local server (recommended), e.g. VSCode Live Server / any static server.

Backend

Either of these now starts the same full API with auth routes such as `POST /api/auth/login`:

```bash
python backend.py
```

or from `backend/`:

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
