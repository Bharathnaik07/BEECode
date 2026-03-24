#!/usr/bin/env python3
"""Test database connection using Python"""

from app.database import SessionLocal, engine
from app.models import User, Submission, Problem, ProblemAttempt
from sqlalchemy import inspect, text

print("=" * 60)
print("DATABASE CONNECTION TEST - PYTHON")
print("=" * 60)

# Test 1: Check engine connection
print("\n[1] Testing SQLAlchemy Engine Connection...")
try:
    with engine.connect() as conn:
        result = conn.execute(text('SELECT 1'))
        print('✅ ENGINE CONNECTION: SUCCESS')
        print(f'   Database URL: {engine.url}')
except Exception as e:
    print(f'❌ ENGINE CONNECTION FAILED: {e}')
    exit(1)

# Test 2: Check session
print("\n[2] Testing SQLAlchemy Session...")
try:
    db = SessionLocal()
    print('✅ SESSION CREATION: SUCCESS')
    db.close()
except Exception as e:
    print(f'❌ SESSION FAILED: {e}')
    exit(1)

# Test 3: List tables
print("\n[3] Checking Database Tables...")
try:
    inspector = inspect(engine)
    tables = inspector.get_table_names()
    print(f'✅ TABLES FOUND: {len(tables)} tables')
    for table in tables:
        print(f'   - {table}')
except Exception as e:
    print(f'❌ TABLE INSPECTION FAILED: {e}')

# Test 4: Check data
print("\n[4] Checking Database Data...")
try:
    db = SessionLocal()
    user_count = db.query(User).count()
    submission_count = db.query(Submission).count()
    problem_count = db.query(Problem).count()
    attempt_count = db.query(ProblemAttempt).count()
    db.close()
    print('✅ DATA QUERY: SUCCESS')
    print(f'   Users: {user_count}')
    print(f'   Submissions: {submission_count}')
    print(f'   Problems: {problem_count}')
    print(f'   Problem Attempts: {attempt_count}')
except Exception as e:
    print(f'❌ DATA QUERY FAILED: {e}')

# Test 5: Test CRUD operations
print("\n[5] Testing CRUD Operations...")
try:
    db = SessionLocal()
    
    # Create a test user
    test_user = User(
        username="test_db_check_user",
        email="test_db_check@example.com",
        password_hash="test_hash"
    )
    db.add(test_user)
    db.commit()
    print('✅ CREATE: Successfully created test user')
    
    # Read the user back
    fetched_user = db.query(User).filter(User.username == "test_db_check_user").first()
    if fetched_user:
        print(f'✅ READ: Successfully retrieved user (ID: {fetched_user.id})')
    
    # Delete the test user
    db.delete(fetched_user)
    db.commit()
    print('✅ DELETE: Successfully deleted test user')
    
    db.close()
except Exception as e:
    print(f'❌ CRUD OPERATION FAILED: {e}')
    if db:
        db.rollback()
        db.close()

print("\n" + "=" * 60)
print("✅ DATABASE IS SUCCESSFULLY CONNECTED VIA PYTHON")
print("=" * 60)
