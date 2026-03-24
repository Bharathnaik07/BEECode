from sqlalchemy import Column, Integer, String, DateTime, Boolean, Text, ForeignKey, Float
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

class User(Base):
	__tablename__ = "users"
	id = Column(Integer, primary_key=True, index=True)
	username = Column(String(100), unique=True, index=True, nullable=False)
	email = Column(String(255), unique=True, index=True, nullable=False)
	password_hash = Column(String(255), nullable=False)
	created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
	last_login = Column(DateTime, nullable=True)
	total_points = Column(Integer, default=0, nullable=False)
	submissions = relationship("Submission", back_populates="user")
	problem_attempts = relationship("ProblemAttempt", back_populates="user")

class Submission(Base):
	__tablename__ = "submissions"
	id = Column(Integer, primary_key=True, index=True)
	user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
	code_filename = Column(String(255), nullable=True)
	code_content = Column(Text, nullable=True)
	compile_time = Column(DateTime, nullable=True)
	compile_success = Column(Boolean, default=False, nullable=False)
	runtime_success = Column(Boolean, default=False, nullable=False)
	error_output = Column(Text, nullable=True)
	explanation_text = Column(Text, nullable=True)
	runtime_output = Column(Text, nullable=True)
	submission_time = Column(DateTime, default=datetime.utcnow, nullable=False)
	user = relationship("User", back_populates="submissions")

class Problem(Base):
	__tablename__ = "problems"
	id = Column(Integer, primary_key=True, index=True)
	title = Column(String(255), nullable=False, index=True)
	description = Column(Text, nullable=False)
	difficulty = Column(String(20), nullable=False)  # Easy, Medium, Hard
	category = Column(String(50), nullable=False, index=True)  # Array, String, LinkedList, Stack, Queue
	examples = Column(Text, nullable=False)  # JSON string with examples
	test_cases = Column(Text, nullable=False)  # JSON string with test cases
	boilerplate_code = Column(Text, nullable=True)  # Starting code template
	points = Column(Integer, default=5, nullable=False)
	created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
	attempts = relationship("ProblemAttempt", back_populates="problem")

class ProblemAttempt(Base):
	__tablename__ = "problem_attempts"
	id = Column(Integer, primary_key=True, index=True)
	user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
	problem_id = Column(Integer, ForeignKey("problems.id"), nullable=False)
	code_submitted = Column(Text, nullable=False)
	is_solved = Column(Boolean, default=False, nullable=False)
	compilation_time = Column(Float, nullable=True)  # in milliseconds
	execution_time = Column(Float, nullable=True)  # in milliseconds
	passed_test_cases = Column(Integer, default=0, nullable=False)
	total_test_cases = Column(Integer, default=0, nullable=False)
	attempt_time = Column(DateTime, default=datetime.utcnow, nullable=False)
	points_earned = Column(Integer, default=0, nullable=False)
	user = relationship("User", back_populates="problem_attempts")
	problem = relationship("Problem", back_populates="attempts")


