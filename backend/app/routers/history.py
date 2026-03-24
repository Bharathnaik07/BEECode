from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models import Submission
from ..schemas import SubmissionListItem, SubmissionResponse, SubmissionDetailResponse
from .auth import get_current_user_id

router = APIRouter(tags=["history"])

@router.get("/history", response_model=List[SubmissionListItem])
def get_history(db: Session = Depends(get_db), user_id: int = Depends(get_current_user_id)):
	if not user_id:
		raise HTTPException(status_code=401, detail="Authentication required")
	items = (
		db.query(Submission)
		.filter(Submission.user_id == user_id)
		.order_by(Submission.submission_time.desc())
		.all()
	)
	return [SubmissionListItem.model_validate(i) for i in items]

@router.get("/submission/{submission_id}", response_model=SubmissionDetailResponse)
def get_submission(submission_id: int, db: Session = Depends(get_db), user_id: int = Depends(get_current_user_id)):
	if not user_id:
		raise HTTPException(status_code=401, detail="Authentication required")
	sub = db.get(Submission, submission_id)
	if not sub or sub.user_id != user_id:
		raise HTTPException(status_code=404, detail="Not found")
	return SubmissionDetailResponse.model_validate(sub)


