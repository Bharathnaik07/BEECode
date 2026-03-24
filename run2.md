# Archived

This file was archived programmatically. Original content removed to keep repository focused. If you need the original content, recover it from version control.

## Run & Test (Windows)

This file contains concise, Windows-friendly steps to run and test the BEECode project locally. Use either cmd.exe or PowerShell as noted.

### Prerequisites

- Python 3.10+ and the project's virtualenv at `backend/.venv` (the repo contains a `.venv` directory).
- Node.js 18+ and npm (for the frontend).
- Docker (only if `JAVA_SANDBOX_USE_DOCKER=true` in `backend/.env` and you want sandboxed Java execution). If you prefer local Java, ensure `javac`/`java` are on PATH and set `JAVA_SANDBOX_USE_DOCKER=false`.

### Backend — install, test, run (cmd.exe)

1) Open cmd.exe and run:

```cmd
cd /d C:\Users\Hp\Desktop\BEECode\backend
.venv\Scripts\python -m pip install --upgrade pip
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m pip install pytest
.venv\Scripts\python -m pytest -q
```

2) Start the development server (hot reload):

```cmd
.venv\Scripts\python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Notes:
- If tests fail, inspect the pytest output and fix the tracebacks before proceeding.
- The backend reads environment variables from `backend/.env` if present. Do NOT commit secrets to Git.

### Backend — set OPENAI_API_KEY (PowerShell)

If you want to enable richer AI explanations during development and avoid committing secrets:

```powershell
$env:OPENAI_API_KEY = 'sk_...'
```

Or set it permanently (Windows example):

```powershell
setx OPENAI_API_KEY "sk_..."
```

Important: prefer environment variables or CI secret stores. Do not commit keys into `backend/.env`.

### Frontend — install & dev (cmd.exe)

In a new terminal:

```cmd
cd /d C:\Users\Hp\Desktop\BEECode\frontend
npm ci
npm run dev
```

The Vite dev server usually serves at http://localhost:5173. The frontend expects the backend API at `http://localhost:8000/api` (configured via `VITE_API_BASE` in the environment or `.env` used by Vite).

### Frontend — production build

```cmd
cd /d C:\Users\Hp\Desktop\BEECode\frontend
npm ci
npm run build
```

### Quick smoke test (PowerShell)

This tests the `/api/submit` compile endpoint. Replace the `code` value as needed.

```powershell
$body = @{ filename = 'Main.java'; code = 'public class Main { public static void main(String[] args){ System.out.println("Hello"); } }' } | ConvertTo-Json
Invoke-RestMethod -Uri http://localhost:8000/api/submit -Method Post -ContentType 'application/json' -Body $body
```

If the response contains `needs_input: true`, then submit again with `stdin_input` in the JSON body.

### If you use Docker for Java (recommended for isolation)

- Ensure Docker Desktop is running and available.
- Check `backend/.env` for `JAVA_SANDBOX_USE_DOCKER=true` and `JAVA_DOCKER_IMAGE`.
- The executor will run `docker run --rm ...` under the hood when compiling/running Java.

### Troubleshooting

- `ModuleNotFoundError: No module named 'pytest'` — install pytest into the venv as shown above.
- `Permission denied` when Docker tries to access files — ensure Docker Desktop is started and you have file sharing configured for the workspace path.
- OpenAI key usage or quota issues — unset `OPENAI_API_KEY` or use a local fallback (the backend has a non-OpenAI fallback explanation mode).

### Verify Java stdin behavior

1) Compile-only: Use the Dashboard Compile action. If the backend detects code uses stdin, it will reply with `needs_input: true`.
2) Provide `stdin_input` in the UI (multi-line textarea) and Run. The backend will pass the input to the Java program on execution.

### Security reminder

- If a key was accidentally committed to Git and the repo was ever pushed to a remote, rotate the key and consider rewriting git history to remove it.

---
If you want, I can also:
- add a `backend/.env.sample` and add `backend/.env` to `.gitignore`, or
- run the `pip install` + pytest step here and share the test output.
