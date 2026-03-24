## BEECode – AI-Assisted Java Debugging System

Welcome to BEECode: a web app for beginner Java programmers to compile and run Java code and get human-friendly explanations of compiler/runtime errors.

### Monorepo Structure
- `backend/`: FastAPI app, REST API, Java compile/run executor, LLM integration
- `frontend/`: React + Vite + Tailwind UI with Monaco editor

### Quick Start
1) Backend
- Create a virtualenv (Python 3.10+)
- `cd backend`
- `pip install -r requirements.txt`
- Copy `.env.example` to `.env` and set values
- Run: `uvicorn app.main:app --reload`

2) Frontend
- `cd frontend`
- `npm install`
- `npm run dev`

3) Java Execution
- Recommended: Docker installed and running for sandboxed compile/run
- Fallback: Local `javac` and `java` on PATH (less secure; for development only)

### Environment
See `backend/.env.example` for required variables.

### Documentation
- API: see `backend/app/main.py` OpenAPI at `/docs`
- Database schema: see `backend/app/models.py`
- Deployment: see `docs/DEPLOYMENT.md` (to be filled)

### License
MIT



Setting up Docker:
1) Install Docker Desktop (if not installed)
Download: https://www.docker.com/products/docker-desktop/
Install and restart your computer if prompted.
Launch Docker Desktop and wait until it shows "Docker Desktop is running" (whale icon in system tray).
2) Pull the Java image
Open PowerShell and run:
docker pull eclipse-temurin:17-jdk
3) Enable Docker in the backend
Open backend/.env and set:
JAVA_SANDBOX_USE_DOCKER=true
4) Restart the backend
Stop the backend (Ctrl+C in its terminal), then start it again:
cd backend. .venv\Scripts\Activate.ps1uvicorn app.main:app --reload
5) Test
In the dashboard, set Filename to HelloWorld.java, paste your code, and click Compile.
If Docker Desktop isn’t installed, install it first, then follow steps 2–5. If you hit any errors, share the message and we’ll fix it.
