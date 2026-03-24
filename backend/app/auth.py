
import os
from datetime import datetime, timedelta
from typing import Optional
from jose import jwt, JWTError
import bcrypt

from fastapi import Depends, Header, HTTPException
from sqlalchemy.orm import Session
from .database import get_db
from .models import User

JWT_SECRET = os.getenv("JWT_SECRET", "dev_secret_change_me")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
JWT_EXPIRES_MIN = int(os.getenv("JWT_EXPIRES_MINUTES", "120"))


def hash_password(plain_password: str) -> str:
	"""Hash password using bcrypt. Handles 72-byte limit properly."""
	# Encode to UTF-8 and ensure it's not longer than 72 bytes
	password_bytes = plain_password.encode('utf-8')
	if len(password_bytes) > 72:
		password_bytes = password_bytes[:72]

	# Use bcrypt.hashpw directly
	salt = bcrypt.gensalt(rounds=12)
	hashed = bcrypt.hashpw(password_bytes, salt)
	return hashed.decode('utf-8')


def verify_password(plain_password: str, hashed_password: str) -> bool:
	"""Verify password against hash using bcrypt."""
	try:
		# Encode to UTF-8 and ensure it's not longer than 72 bytes
		password_bytes = plain_password.encode('utf-8')
		if len(password_bytes) > 72:
			password_bytes = password_bytes[:72]

		# Use bcrypt.checkpw directly
		hashed_bytes = hashed_password.encode('utf-8')
		return bcrypt.checkpw(password_bytes, hashed_bytes)
	except Exception as e:
		print(f"Password verification error: {e}")
		return False


def create_access_token(subject: str) -> str:
	expire = datetime.utcnow() + timedelta(minutes=JWT_EXPIRES_MIN)
	to_encode = {"sub": subject, "exp": expire}
	return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)


def decode_token(token: str) -> Optional[str]:
	try:
		payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
		return payload.get("sub")
	except JWTError:
		return None


def get_current_user(authorization: Optional[str] = Header(None), db: Session = Depends(get_db)) -> User:
	"""FastAPI dependency to retrieve the current user from Authorization header.

	Returns a `User` SQLAlchemy model instance or raises 401.
	"""
	if not authorization:
		raise HTTPException(status_code=401, detail="Not authenticated")
	if not authorization.lower().startswith("bearer "):
		raise HTTPException(status_code=401, detail="Invalid authentication scheme")
	token = authorization.split(" ", 1)[1]
	user_id = decode_token(token)
	if not user_id:
		raise HTTPException(status_code=401, detail="Invalid or expired token")
	try:
		uid = int(user_id)
	except Exception:
		raise HTTPException(status_code=401, detail="Invalid token subject")
	user = db.query(User).filter(User.id == uid).first()
	if not user:
		raise HTTPException(status_code=401, detail="User not found")
	return user


