from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import auth, submissions, history, problems
from .database import Base, engine

# Create all database tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(title="BEECode API", version="0.1.0")

app.add_middleware(
	CORSMiddleware,
	allow_origins=["*"],
	allow_credentials=True,
	allow_methods=["*"],
	allow_headers=["*"],
)

@app.get("/api/health")
def health():
	return {"status": "ok"}

app.include_router(auth.router, prefix="/api")
app.include_router(submissions.router, prefix="/api")
app.include_router(history.router, prefix="/api")
app.include_router(problems.router, prefix="/api")


