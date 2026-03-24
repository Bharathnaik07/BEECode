from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime

class RegisterRequest(BaseModel):
	username: str = Field(min_length=3, max_length=100)
	email: EmailStr
	password: str = Field(min_length=8, max_length=128)

class LoginRequest(BaseModel):
	username_or_email: str
	password: str

class TokenResponse(BaseModel):
	access_token: str
	token_type: str = "bearer"
	username: Optional[str] = None

class SubmitRequest(BaseModel):
	code_content: Optional[str] = None
	code_filename: Optional[str] = None
	stdin_input: Optional[str] = None

class SubmissionResponse(BaseModel):
	id: int
	compile_success: bool
	runtime_success: bool
	error_output: Optional[str] = None
	explanation_text: Optional[str] = None
	runtime_output: Optional[str] = None
	needs_input: Optional[bool] = False
	input_prompts: Optional[list[str]] = []
	submission_time: datetime

	class Config:
		from_attributes = True

class SubmissionListItem(BaseModel):
	id: int
	code_filename: Optional[str] = None
	compile_success: bool
	runtime_success: bool
	submission_time: datetime

	class Config:
		from_attributes = True

class SubmissionDetailResponse(BaseModel):
	id: int
	code_filename: Optional[str] = None
	code_content: Optional[str] = None
	compile_success: bool
	runtime_success: bool
	error_output: Optional[str] = None
	explanation_text: Optional[str] = None
	runtime_output: Optional[str] = None
	submission_time: datetime

	class Config:
		from_attributes = True

# Problem Schemas
class ProblemListItem(BaseModel):
	id: int
	title: str
	difficulty: str
	category: str
	points: int

	class Config:
		from_attributes = True

class ProblemDetail(BaseModel):
	id: int
	title: str
	description: str
	difficulty: str
	category: str
	examples: str  # JSON string
	test_cases: str  # JSON string
	boilerplate_code: Optional[str] = None
	points: int
	created_at: datetime

	class Config:
		from_attributes = True

class ProblemSolveRequest(BaseModel):
	problem_id: int
	code_content: str

class ProblemAttemptResponse(BaseModel):
	id: int
	problem_id: int
	user_id: int
	is_solved: bool
	passed_test_cases: int
	total_test_cases: int
	compilation_time: Optional[float] = None
	execution_time: Optional[float] = None
	points_earned: int
	attempt_time: datetime

	class Config:
		from_attributes = True

class UserStatsResponse(BaseModel):
	username: str
	total_points: int
	problems_solved: int
	total_attempts: int
	success_rate: float
	by_category: dict[str, int]  # Problems solved by category
	by_difficulty: dict[str, int]  # Problems solved by difficulty

	class Config:
		from_attributes = True

class LeaderboardEntry(BaseModel):
	rank: int
	username: str
	total_points: int
	problems_solved: int
	success_rate: float

	class Config:
		from_attributes = True


