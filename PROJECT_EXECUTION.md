**Project Execution & Control Flow**

- **Purpose**: Concise, step-by-step explanation of how to run and how the BEECode application flows at runtime.

**Overview**
- **Tech Stack**: Python (FastAPI, Uvicorn), Node.js (React + Vite), Tailwind CSS, SQLite, Docker (optional Java sandbox), OpenAI (optional).
- **Repos/Dirs**: Backend code lives in `backend/`; frontend in `frontend/`.

**Start-Up Sequence**
- **Backend Start**: Activate the Python virtual environment in `backend/`, then run the ASGI server. This exposes the API (default `http://localhost:8000`).
- **Frontend Start**: In a separate terminal, start the Vite dev server in `frontend/` (default `http://localhost:5173`).

**Control Flow (High Level)**
- **User Interaction (Frontend)**:
  - **Request**: A user opens the React client in a browser and performs actions (login, open editor, submit code, view history).
  - **API Calls**: The frontend issues HTTP requests to the backend API (under `/api` routes) via the `src/lib/api.ts` helper.

- **Authentication**:
  - **Login/Register**: Frontend posts credentials to backend auth routes. Backend validates credentials and issues JWT tokens used for subsequent API calls.
  - **Protecting Routes**: Protected endpoints require an `Authorization: Bearer <token>` header.

- **Submitting Code (Compile / Run)**:
  - **Frontend**: When the user submits code, the client POSTs submission data (code, filename, user metadata) to the backend `submissions` endpoint.
  - **Backend API**: The submissions router receives the payload and creates a `submission` record in the database with status flags (compile_success, runtime_success).
  - **Executor Service**: The backend delegates compile/run to the `services/executor.py`. This service prepares a sandboxed environment for Java compilation/execution.
    - If Docker sandboxing is enabled (`JAVA_SANDBOX_USE_DOCKER=true` in `.env`), the executor uses a Java image (e.g., `eclipse-temurin:17-jdk`) to compile and run the code securely.
    - If Docker is disabled, the service may run a local Java toolchain (use with caution).
  - **Result Collection**: The executor captures compiler output, runtime output, exit codes, and any exceptions.
  - **AI Explanations**: If `OPENAI_API_KEY` is configured, the backend may pass compiler/runtime errors and outputs to the `llm` service (`services/llm.py`) to generate human-friendly explanations.
  - **Persistence**: Results (outputs, explanations, timestamps) are saved back to the `submissions` table in the SQLite DB.

- **Viewing History**:
  - **Frontend**: The user navigates to the History page. The frontend GETs `/history` and renders the list of submissions with status indicators.
  - **Detail View**: The frontend can request a single submission (`GET /submission/{id}`) to show full code, outputs, and AI explanations.

**Backend Internal Flow & Components**
- **FastAPI App**: Entry point is `backend/app/main.py`. It wires routers, middleware, and database on startup.
- **Routers**: Organized under `backend/app/routers/`:
  - `auth.py` – Login, register endpoints, token generation
  - `problems.py` – Problem data and listings
  - `submissions.py` – Submit code / list history / get submission details
  - `history.py` – Additional history utilities
- **Models & Schemas**: Data models are in `app/models.py` and request/response schemas in `app/schemas.py`.
- **Database Layer**: `app/database.py` handles SQLite connections using SQLAlchemy or similar (project-specific). DB file default: `bee_dev.db` (see `.env` `DATABASE_URL`).
- **Services**:
  - `services/executor.py` – Orchestrates compilation + running code in sandbox.
  - `services/llm.py` – Optional: calls OpenAI (if API key provided) to generate explanations.

**Sandbox & Security Considerations**
- **Docker Sandbox**: Recommended. When `JAVA_SANDBOX_USE_DOCKER=true`, the executor runs user code inside ephemeral Docker containers that have restricted resources and no persistent network access.
- **Resource Limits**: Executor should limit CPU time, memory, and process lifetime to avoid abuse.
- **File Isolation**: Each execution should use a unique, temporary working directory; delete it after execution.

**Run / Quick Commands**
- **Backend (PowerShell)**

```powershell
cd D:\6thSemProject\BEECode\backend
. .venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --port 8000
```

- **Frontend (PowerShell)**

```powershell
cd D:\6thSemProject\BEECode\frontend
npm install    # (first time only)
npm run dev
```

- **Docker (Optional)**

```powershell
# Pull recommended Java image for sandboxing
docker pull eclipse-temurin:17-jdk
```

**Configuration (Important Files & Env)**
- **Backend `.env`**: controls sandboxing and API keys:
  - `JAVA_SANDBOX_USE_DOCKER=true|false`
  - `DATABASE_URL=sqlite:///./bee_dev.db`
  - `JWT_SECRET=...`
  - `OPENAI_API_KEY=...` (optional)
- **Frontend `.env`**:
  - `VITE_API_BASE=http://localhost:8000/api` (adjust if backend uses different port)

**Failure Modes & Troubleshooting**
- **Backend fails to start**: Ensure virtualenv is activated and `pip install -r requirements.txt` completed. Check port conflicts on `8000`.
- **Frontend fails**: Run `npm install` in `frontend/`, check Node.js version (Node 18+ recommended), ensure port `5173` is free.
- **Docker errors**: Ensure Docker Desktop is running and the `eclipse-temurin:17-jdk` image is pulled.
- **Compilation/runtime errors**: Check executor logs; if `OPENAI_API_KEY` set, AI explanations can help clarify errors.

**Where to Look in Code**
- **Backend entry**: `backend/app/main.py`
- **Executor implementation**: `backend/app/services/executor.py`
- **LLM helper**: `backend/app/services/llm.py`
- **Routers**: `backend/app/routers/*.py`
- **Frontend entry**: `frontend/src/main.tsx` and `frontend/src/lib/api.ts`

**Next Steps / Recommendations**
- **Run locally** using the two-step start procedure above.
- **Enable Docker sandbox** for safer execution of untrusted code.
- **(Optional)** Add CI checks or a minimal integration test to exercise a submission lifecycle (submit -> compile -> run -> record).

---

If you want, I can also:
- Add a short diagram (ASCII or image) showing the control-flow.
- Create a quick CI test that posts a sample Java snippet to the submissions endpoint and verifies results.

