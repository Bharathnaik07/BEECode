from fastapi import APIRouter, Depends, HTTPException, status, Header
from sqlalchemy.orm import Session
from typing import Optional
from ..database import get_db
from ..models import User
from ..schemas import RegisterRequest, LoginRequest, TokenResponse
from ..auth import hash_password, verify_password, create_access_token, decode_token

router = APIRouter(tags=["auth"])

@router.post("/register", response_model=TokenResponse)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
	try:
		existing = db.query(User).filter((User.username == payload.username) | (User.email == payload.email)).first()
		if existing:
			raise HTTPException(status_code=400, detail="Username or email already exists")
		user = User(
			username=payload.username,
			email=payload.email,
			password_hash=hash_password(payload.password),
		)
		db.add(user)
		db.commit()
		db.refresh(user)
		token = create_access_token(str(user.id))
		return TokenResponse(access_token=token)
	except HTTPException:
		raise
	except Exception as e:
		db.rollback()
		raise HTTPException(status_code=500, detail=f"Registration failed: {str(e)}")

@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
	user = db.query(User).filter((User.username == payload.username_or_email) | (User.email == payload.username_or_email)).first()
	if not user or not verify_password(payload.password, user.password_hash):
		raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
	user.last_login = None
	db.commit()
	token = create_access_token(str(user.id))
	return TokenResponse(access_token=token, username=user.username)

def get_current_user_id(authorization: Optional[str] = Header(None)) -> Optional[int]:
	if not authorization:
		return None
	if not authorization.lower().startswith("bearer "):
		return None
	token = authorization.split(" ", 1)[1]
	user_id = decode_token(token)
	return int(user_id) if user_id else None


