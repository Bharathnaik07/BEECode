# BEECode - Complete Project Explanation

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Problem Statement](#problem-statement)
3. [Solution Approach](#solution-approach)
4. [Technology Stack](#technology-stack)
5. [Architecture](#architecture)
6. [Features](#features)
7. [How It Works - Step by Step](#how-it-works---step-by-step)
8. [Database Schema](#database-schema)
9. [API Endpoints](#api-endpoints)
10. [Frontend Components](#frontend-components)
11. [Key Algorithms & Logic](#key-algorithms--logic)
12. [Error Handling & Explanations](#error-handling--explanations)
13. [Project Structure](#project-structure)
14. [Setup & Installation](#setup--installation)
15. [How to Use](#how-to-use)

---

## Project Overview

**BEECode** is an online learning platform where students can practice writing Java code and solving programming problems. Think of it like an interactive textbook where you can write code, see if it works immediately, get helpful error messages if something is wrong, and track how much you've learned.

### Key Objectives:
- Provide a safe, interactive environment where students can learn to code
- Give beginners clear, easy-to-understand error messages when something goes wrong
- Let users practice 52 different coding problems
- Track how much progress you've made with statistics and achievement badges
- Create a fun learning community where users can see how they compare with others

---

## Problem Statement

### Real Problems Beginners Face:
1. **Confusing Error Messages**: When code doesn't work, the error message is confusing and doesn't help you understand what's wrong
2. **Slow Feedback**: You have to compile, run, and test manually which takes a long time
3. **No Way to Track Progress**: You don't see how much you've improved or learned
4. **Problems All Over the Place**: Practice problems aren't organized in any logical way
5. **No Motivation**: There's nothing to celebrate your progress or keep you motivated
6. **Learning Alone**: You can't see how other students are doing or get inspiration from them

### Who Should Use BEECode:
- College students learning to code (first or second year)
- Anyone teaching themselves programming
- Students preparing for job interviews where they need to solve coding problems

---

## Solution Approach

### What Makes BEECode Special:
1. **Write Code, Get Results Instantly**: No waiting - submit code and immediately see if it works
2. **Clear Error Messages**: When something goes wrong, you get an explanation in simple English, not a confusing error code
3. **Organized Problems**: 52 practice problems grouped by topic so you learn step by step
4. **Easy Code Editor**: Write code with helpful features like color-coding and auto-completion
5. **Safe Testing**: Your code runs safely on our server without any risk
6. **See Your Progress**: Charts and statistics show how much you've learned
7. **Compete Friendly**: See how you rank against other students (optional and fun)
8. **Your Profile**: Create a profile, add your bio, and show off your skills

---

## Technology Stack

### Backend:
- **Framework**: FastAPI (Python web framework)
- **Database**: SQLite with SQLAlchemy ORM
- **Authentication**: JWT (JSON Web Tokens) with token expiration
- **Code Execution**: Custom Java executor with regex-based error detection
- **Error Analysis**: Pattern matching for ~25 common DSA error types
- **API Server**: Uvicorn ASGI server

### Frontend:
- **Framework**: React 18 with TypeScript
- **UI Components**: Tailwind CSS with dark mode support
- **Code Editor**: Monaco Editor (VS Code editor)
- **Routing**: React Router v6
- **State Management**: React Hooks (useState, useEffect, useContext)
- **HTTP Client**: Fetch API with custom wrapper
- **Build Tool**: Vite

### Tools & Technologies:
- **Version Control**: Git
- **Package Managers**: npm (frontend), pip (backend)
- **IDE**: VS Code
- **Java Compiler**: javac (OpenJDK)
- **Testing**: Manual testing with test cases

---

## Architecture

### System Architecture Diagram:
```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (React + TypeScript)             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │  Pages: Home, Dashboard, Problems, Solve, History,      │ │
│  │         Profile, Leaderboard, Login, Register, Settings │ │
│  │                                                          │ │
│  │  Components: Navbar, MonacoEditor, ProgressBar,         │ │
│  │             AchievementBadge, Confetti, LoadingSkeleton │ │
│  └─────────────────────────────────────────────────────────┘ │
└────────────────────────┬─────────────────────────────────────┘
                         │ HTTP/REST API
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                  BACKEND (FastAPI + Python)                 │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │  Routers:                                               │ │
│  │  - auth.py: Login, Register, Verify JWT                 │ │
│  │  - problems.py: Get all problems, Get single problem    │ │
│  │  - submissions.py: Submit code, Get submission status   │ │
│  │  - history.py: Get user submission history              │ │
│  │                                                          │ │
│  │  Services:                                              │ │
│  │  - executor.py: Compile and run Java code safely        │ │
│  │  - llm.py: Analyze errors and generate explanations     │ │
│  │  - database.py: SQLAlchemy models and queries           │ │
│  │  - auth.py: JWT token generation and verification       │ │
│  └─────────────────────────────────────────────────────────┘ │
└────────────────────────┬─────────────────────────────────────┘
                         │ SQL Queries
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                  DATABASE (SQLite)                           │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │ Tables:                                                 │ │
│  │ - users: id, username, email, password_hash, created   │ │
│  │ - problems: id, title, description, category, template │ │
│  │ - submissions: id, user_id, problem_id, code, status   │ │
│  │ - solution_attempts: id, user_id, problem_id, attempts │ │
│  │ - user_stats: user_id, submissions, successes, etc.    │ │
│  └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

## Features

### 1. User Authentication
- **Registration**: Create new account with username and email
- **Login**: Secure login with JWT tokens
- **Remember Me**: Token persists across browser sessions
- **Token Expiration**: 7-day token validity for security
- **Logout**: Clear tokens and session data

### 2. Problem Solving
- **52 Curated Problems**: Organized in 5 categories:
  - **Lists and Collections** (15 problems): Find the biggest number, reverse a list, find duplicates, add numbers, etc.
  - **Text Manipulation** (10 problems): Check if text reads the same forwards and backwards, compress text, find anagrams, etc.
  - **Linked Lists** (10 problems): Reverse connections, combine lists, detect loops, etc.
  - **Stack Problems** (10 problems): Build a stack, check matching brackets, evaluate expressions, etc.
  - **Queue Problems** (7 problems): Build a queue, circular queues, find shortest paths, etc.

- **Code Editor**: Monaco Editor with:
  - Syntax highlighting for Java
  - Code completion
  - Line numbers
  - Dark mode support

- **Live Compilation**: 
  - Compile Java code in real-time
  - Show compilation errors with beginner-friendly explanations
  - Execute code with predefined test cases

- **Solution Provider**: 
  - View complete working solutions for any problem
  - Located in `/solutions` folder with 52 files
  - Contains full working code with examples

### 3. Error Explanations
The system detects ~25 common error patterns and provides beginner-friendly explanations:

**Common Mistakes We Help You Fix:**
- **Forgotten Punctuation**: Missing periods (semicolons), brackets, or parentheses
- **Incomplete Code**: Incomplete statements that Java can't understand
- **Loop Problems**: Mistakes in writing loops
- **If/Else Problems**: Mistakes in writing decisions (if this, then do that)
- **List Problems**: Mistakes in creating and using lists
- **Function Problems**: Missing information when calling functions
- **Variable Problems**: Using a variable in the wrong place or defining it twice
- **Operator Mistakes**: Confusing = (set value) with == (check if equal)

**How We Explain Errors:**
When something goes wrong, you get:
- A simple explanation of what's wrong
- Why this mistake happens (the reason)
- Simple steps to fix it
- Examples showing the wrong way and the right way

### 4. Submission History
- View all previous submissions for any problem
- See compilation/runtime output
- Track number of attempts
- View submission timestamps
- Filter by problem category

### 5. User Profile
- **Bio**: Add personal description
- **Skills**: List technical skills (comma-separated)
- **Interests**: List areas of interest (comma-separated)
- **Statistics Dashboard**:
  - Total submissions
  - Successful submissions
  - Total problems solved
  - Current streak (consecutive days coding)
  - Total points earned
  - Performance metrics

### 6. Achievements & Gamification
- **Achievement Badges**:
  - First Submission 🚀
  - Code Master ⭐ (5+ successful submissions)
  - 10 Solved 💪
  - Week Warrior 🔥 (7+ day streak)
  - Quick Coder ⚡ (20+ submissions)
  - 50 Solved 🎯
  - Perfect Streak 🌟 (30+ day streak)
  - Algorithm Expert 🏆 (All problems solved)

### 7. Leaderboard
- **Global Rankings**: Users ranked by:
  - Problems solved (primary)
  - Success rate (secondary)
  - Total submissions (tertiary)
- **Top 10 Users**: Display top performers
- **Current User Rank**: See your position
- **Real-time Updates**: Leaderboard refreshes after each successful submission

### 8. Dark Mode
- **Auto Detection**: Respects system preferences
- **Manual Toggle**: Theme button in navbar
- **Persistent Storage**: Theme preference saved to localStorage
- **Full Coverage**: All pages and components support dark mode

---

## How It Works - Step by Step

### 1. Creating Account and Logging In
```
You visit BEECode website
         ↓
Click "Sign Up" and enter your username, email, password
         ↓
Your information is sent to our server
         ↓
Server checks that your username isn't already taken
         ↓
Your password is encrypted (scrambled) for security
         ↓
Your account is created
         ↓
You're sent to the login page
         ↓
You enter your username and password
         ↓
Server checks that your credentials are correct
         ↓
Server gives you a special code (token) that lasts for 7 days
         ↓
The code is saved on your computer
         ↓
You're logged in and taken to your dashboard
```

### 2. How to Solve a Problem
```
You click "Solve" on a problem
         ↓
The problem appears on your screen showing:
  - What the problem is asking you to do
  - Some starter code to build on
  - Examples of what the correct answer should look like
         ↓
You see a text editor where you can write code
         ↓
You write or change the code
         ↓
You click "Compile" to check if your code has mistakes
         ↓
Your code is sent to our server
         ↓
Our server:
  1. Tries to compile your code
  2. If there's an error, it reads the error message
  3. Figures out what you did wrong
  4. Sends you a simple explanation in English
         ↓
You see:
  - Whether your code compiled or not
  - If not, a clear explanation of what went wrong
  - How to fix it with examples
         ↓
After fixing, you click "Run" to test your code
         ↓
Your code is sent to our server again
         ↓
Our server:
  1. Compiles your code
  2. Runs it with different test cases (examples)
  3. Checks if your output is correct
  4. Tells you which tests passed and which failed
         ↓
You see:
  - Which tests passed (✓) and which failed (✗)
  - How long it took to run
  - What your code produced vs what was expected
         ↓
When all tests pass, you click "Submit"
         ↓
Your code is saved as complete
         ↓
Our server:
  1. Records that you solved this problem
  2. Adds points to your account
  3. Checks if you unlocked any badges
  4. Updates your rank
         ↓
You see:
  - Success! Celebration animation
  - How many points you earned
  - Any new badges you unlocked
         ↓
Your work is saved so you can see it later in History
```

### 3. Looking at the Solution
```
You're stuck on a problem
         ↓
You click "View Solution" button
         ↓
A complete working example appears
         ↓
You can see exactly how to solve it
         ↓
You can copy the code or study it
         ↓
Then you can try writing it yourself or modifying it
```

### 4. Looking at Your Past Work
```
You click "History" in the menu
         ↓
Your computer asks our server for all your past work
         ↓
Our server finds all the times you submitted code
         ↓
For each submission, it includes:
  - Which problem it was
  - When you submitted it
  - Whether it worked
  - The code you wrote
  - What happened when it ran
         ↓
You see:
  - A list of everything you've done (newest first)
  - You can filter by: success/failure or by topic
  - Click on any submission to see the code and results
         ↓
You can look back and see how you've improved
```

### 5. Your Profile and Statistics
```
You click "Profile" in the menu
         ↓
Your profile page loads showing:
  - Your username and email
  - Bio, Skills, Interests (you can edit these)
  - Statistics: how many times you submitted, your success rate, problems solved, badges
  - All badges you've earned
         ↓
You click "Edit" next to any field
         ↓
That field becomes editable - you can type in it
         ↓
You make your changes
         ↓
You click "Save"
         ↓
Your changes are saved on your computer
         ↓
Even if you close the browser, your profile stays the same
         ↓
Your statistics update automatically every time you submit code
```

### 6. Seeing Your Ranking
```
You click "🏆 Leaderboard" in the menu
         ↓
Our server calculates everyone's score based on:
  - How many problems each person has solved
  - How often their code works correctly
  - How many times they submitted total
         ↓
Our server sorts everyone by their score
         ↓
You see:
  - The top 10 students and their scores
  - Your rank highlighted so you know where you are
  - For example: "You are #15" tells you where you stand
         ↓
Every time you solve a problem, your rank updates
```

---

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Problems Table
```sql
CREATE TABLE problems (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,  -- 'Arrays', 'Strings', 'LinkedList', 'Stack', 'Queue'
  difficulty TEXT,  -- 'Easy', 'Medium', 'Hard'
  template_code TEXT,  -- Boilerplate code
  test_cases TEXT,  -- JSON array of test cases
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Submissions Table
```sql
CREATE TABLE submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  problem_id INTEGER NOT NULL,
  code TEXT NOT NULL,
  status TEXT,  -- 'success', 'compilation_error', 'runtime_error', 'wrong_answer'
  output TEXT,
  error_message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id),
  FOREIGN KEY(problem_id) REFERENCES problems(id)
);
```

### Solution Attempts Table
```sql
CREATE TABLE solution_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  problem_id INTEGER NOT NULL,
  attempts INTEGER DEFAULT 1,
  first_success_date TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id),
  FOREIGN KEY(problem_id) REFERENCES problems(id)
);
```

### User Stats Table
```sql
CREATE TABLE user_stats (
  user_id INTEGER PRIMARY KEY,
  total_submissions INTEGER DEFAULT 0,
  successful_submissions INTEGER DEFAULT 0,
  total_problems_solved INTEGER DEFAULT 0,
  current_streak INTEGER DEFAULT 0,
  max_streak INTEGER DEFAULT 0,
  total_points INTEGER DEFAULT 0,
  FOREIGN KEY(user_id) REFERENCES users(id)
);
```

---

## API Endpoints

### Authentication Endpoints
```
POST /auth/register
  Request: { username, email, password }
  Response: { message, user_id }

POST /auth/login
  Request: { username, password }
  Response: { token, username, email, expires_in }

GET /auth/verify
  Header: Authorization: Bearer {token}
  Response: { valid, username, user_id }

POST /auth/logout
  Response: { message }
```

### Problems Endpoints
```
GET /problems
  Response: Array of all problems

GET /problems/{id}
  Response: Single problem with description, template, test cases

GET /problems/category/{category}
  Response: All problems in category

GET /problems/search?query=...
  Response: Problems matching search query
```

### Submissions Endpoints
```
POST /submissions/compile
  Body: { problem_id, code }
  Response: { status, errors, explanation }

POST /submissions/run
  Body: { problem_id, code }
  Response: { status, test_results, output }

POST /submissions/submit
  Body: { problem_id, code }
  Response: { status, points_earned, achievements_unlocked }

GET /submissions/{submission_id}
  Response: Full submission details

GET /submissions/problem/{problem_id}/latest
  Response: Latest submission for problem
```

### History Endpoints
```
GET /history
  Query: user_id, limit, offset
  Response: Array of user submissions paginated

GET /history/stats
  Response: User statistics: total submissions, success rate, etc.

GET /history/streak
  Response: Current and max streak information
```

### Leaderboard Endpoints
```
GET /leaderboard
  Query: limit (default 10)
  Response: Top {limit} users with rankings

GET /leaderboard/user/{username}
  Response: User's rank and stats

GET /leaderboard/stats
  Response: Global statistics: total users, avg problems solved, etc.
```

### Profile Endpoints
```
GET /profile/{username}
  Response: Public profile data

PUT /profile
  Header: Authorization: Bearer {token}
  Body: { bio, skills, interests }
  Response: Updated profile

GET /profile/achievements/{username}
  Response: User's unlocked achievements
```

---

## Frontend Components

### Page Components

#### Home.tsx
- Welcome page with introduction
- Call-to-action buttons: Sign up / Start Coding
- Features overview
- Footer with links

#### Dashboard.tsx
- User greeting
- Quick stats summary
- Recently solved problems
- Recommended next problems
- Links to all categories

#### Problems.tsx
- List of all 52 problems
- Organized by category
- Search and filter functionality
- Difficulty indicators
- Solve/View Solution buttons

#### SolveProblem.tsx
- Problem statement (line-by-line formatted)
- Monaco code editor with boilerplate
- Compile button
- Run button with test case results
- Submit button
- View Solution button
- Error explanations display

#### History.tsx
- Chronological list of submissions
- Filter by status and category
- View code and output for each submission
- Delete submission option
- Stats summary

#### Profile.tsx
- User information display
- Editable bio, skills, interests
- Stats dashboard (6 metrics)
- Achievements display
- Edit profile functionality

#### Leaderboard.tsx
- Top 10 users ranking
- User rank with username, problems solved, success rate
- Current user's position highlighted
- Real-time rank updates

#### Login.tsx
- Login form with username and password
- Remember Me checkbox
- Sign up link
- Validation and error messages

#### Register.tsx
- Registration form: username, email, password, confirm password
- Input validation
- Password strength indicator
- Link to login

#### Settings.tsx
- Theme preference
- Notification settings
- Privacy settings
- Account deletion option

### Reusable Components

#### Navbar.tsx
- Logo and branding
- Navigation links (Home, Dashboard, Problems, History, Profile, Leaderboard)
- Theme toggle (☀️/🌙)
- User avatar with profile dropdown
- Responsive menu for mobile

#### AnimatedButton.tsx
- Button with animation effects
- Hover scale transformation
- Loading state with spinner
- Disabled state styling

#### AnimatedCard.tsx
- Card component with fade-in animation
- Hover lift effect
- Dark mode support
- Flexible content

#### AchievementBadge.tsx
- Badge component for achievements
- Icon and label display
- Tooltip on hover
- Different styling for unlocked/locked

#### ProgressBar.tsx
- Visual progress indicator
- Percentage display
- Color coding (success/warning/danger)
- Animated fill

#### LoadingSkeleton.tsx
- Skeleton loader while data loads
- Animated pulse effect
- Matches content dimensions
- Better UX than blank space

#### Confetti.tsx
- Celebration animation
- Triggers on successful submission
- Customizable colors and count
- Auto-cleanup

#### Footer.tsx
- Footer with project info
- Links (About, Contact, Privacy)
- Social media links
- Copyright

---

## Key Algorithms & Logic

### 1. Error Detection Algorithm (llm.py)
```python
def _simple_explain(compilation_output):
  error_text = compilation_output.lower()
  
  # Pattern matching for ~25 error types
  patterns = {
    "not a statement": {
      "cause": "Missing variable name or incomplete statement",
      "example": "int x = ;  // ✗ Missing value\n int x = 5;  // ✓ Correct"
    },
    "for loop syntax": {
      "cause": "Incorrect for loop structure",
      "example": "for(int i = 0 i < 10; i++)  // ✗ Missing semicolon\n for(int i = 0; i < 10; i++)  // ✓ Correct"
    },
    # ... 23 more patterns
  }
  
  for pattern, explanation in patterns.items():
    if pattern in error_text:
      return formatted_explanation(explanation)
  
  return generic_explanation()
```

### 2. Code Execution Algorithm (executor.py)
```python
def execute_java_code(code, test_cases):
  # 1. Write code to temp file
  temp_file = create_temp_java_file(code)
  
  # 2. Compile
  compile_result = subprocess.run(
    f"javac {temp_file}",
    capture_output=True, timeout=5
  )
  
  if compile_result.returncode != 0:
    error = compile_result.stderr.decode()
    explanation = analyze_error(error)
    return { status: "compilation_error", error, explanation }
  
  # 3. Run with test cases
  test_results = []
  for test_case in test_cases:
    run_result = subprocess.run(
      f"java {class_name} {test_case.input}",
      capture_output=True, timeout=5
    )
    
    output = run_result.stdout.decode()
    expected = test_case.expected_output
    
    test_results.append({
      input: test_case.input,
      expected: expected,
      actual: output,
      passed: output.strip() == expected.strip()
    })
  
  all_passed = all(r.passed for r in test_results)
  return { status: "success" if all_passed else "wrong_answer", results: test_results }
```

### 3. Leaderboard Ranking Algorithm
```python
def calculate_leaderboard():
  users = get_all_users()
  
  rankings = []
  for user in users:
    stats = {
      user_id: user.id,
      username: user.username,
      problems_solved: count_unique_problems_solved(user),
      success_rate: (successful_submissions / total_submissions) * 100,
      total_submissions: total_submissions(user),
      points: user.total_points
    }
    rankings.append(stats)
  
  # Sort by: problems solved DESC, success rate DESC, submissions DESC
  rankings.sort(
    key=lambda x: (-x.problems_solved, -x.success_rate, -x.total_submissions)
  )
  
  return rankings[:10]  # Top 10
```

### 4. Achievement Unlock Algorithm
```python
def check_achievements(user_id):
  submissions = get_user_submissions(user_id)
  stats = get_user_stats(user_id)
  
  achievements = {
    "first_submission": len(submissions) >= 1,
    "code_master": count_successful(submissions) >= 5,
    "ten_solved": count_unique_problems(submissions) >= 10,
    "week_warrior": stats.current_streak >= 7,
    "quick_coder": len(submissions) >= 20,
    "fifty_solved": count_unique_problems(submissions) >= 50,
    "perfect_streak": stats.max_streak >= 30,
    "algorithm_expert": count_unique_problems(submissions) == 52
  }
  
  unlocked = [name for name, achieved in achievements.items() if achieved]
  
  # Award points for new achievements
  for achievement in unlocked:
    if not user_has_achievement(user_id, achievement):
      award_points(user_id, POINTS_PER_ACHIEVEMENT)
  
  return unlocked
```

---

## Error Handling & Explanations

### Error Types & Explanations Provided

#### 1. "Not a Statement" Error
**What**: Java expects a complete statement but got something incomplete
**Why**: Missing variable name, incomplete assignment, or syntax error
**Fix**: Check variable assignment, ensure all statements end with semicolon

#### 2. "Cannot Find Symbol" Error
**What**: Using a variable or method that doesn't exist or is out of scope
**Why**: Typo in variable name, variable declared in wrong scope
**Fix**: Check spelling, declare variable before use

#### 3. For Loop Syntax Error
**What**: For loop structure is incorrect
**Why**: Missing semicolons, parentheses, or wrong condition format
**Fix**: Use: `for(init; condition; increment) { body }`

#### 4. If/Else Condition Error
**What**: Conditional statement structure is wrong
**Why**: Missing parentheses, braces, or incorrect condition
**Fix**: Use: `if(condition) { } else { }`

#### 5. Array Index Out of Bounds
**What**: Accessing array element beyond its size
**Why**: Loop condition too high, wrong index calculation
**Fix**: Ensure index is within 0 to length-1

#### 6. Type Mismatch Error
**What**: Assigning wrong type to variable
**Why**: Assigning int to String, or vice versa
**Fix**: Ensure types match on both sides of assignment

#### 7. Method Not Found Error
**What**: Calling method that doesn't exist with that signature
**Why**: Wrong method name or parameter types
**Fix**: Check method name and parameter types

#### 8. Null Pointer Exception
**What**: Trying to use null object
**Why**: Object not initialized before use
**Fix**: Initialize object before calling methods on it

#### 9. Division by Zero
**What**: Dividing a number by zero
**Why**: No validation before division operation
**Fix**: Check denominator is not zero before dividing

#### 10. String Index Out of Bounds
**What**: Accessing character beyond string length
**Why**: Loop condition wrong, wrong substring indices
**Fix**: Use length() method, ensure index < length

---

## Project Structure

```
BEECode/
├── frontend/                    # React frontend
│   ├── src/
│   │   ├── components/         # Reusable components
│   │   │   ├── Navbar.tsx
│   │   │   ├── AnimatedButton.tsx
│   │   │   ├── AnimatedCard.tsx
│   │   │   ├── AchievementBadge.tsx
│   │   │   ├── ProgressBar.tsx
│   │   │   ├── LoadingSkeleton.tsx
│   │   │   ├── Confetti.tsx
│   │   │   └── Footer.tsx
│   │   ├── pages/              # Page components
│   │   │   ├── Home.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Problems.tsx
│   │   │   ├── SolveProblem.tsx
│   │   │   ├── History.tsx
│   │   │   ├── Profile.tsx
│   │   │   ├── Leaderboard.tsx
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   └── Settings.tsx
│   │   ├── lib/
│   │   │   └── api.ts          # API wrapper functions
│   │   ├── App.tsx             # Main app component
│   │   ├── main.tsx            # Entry point
│   │   └── index.css           # Global styles
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── tsconfig.json
│
├── backend/                     # FastAPI backend
│   ├── app/
│   │   ├── main.py             # App entry, route setup
│   │   ├── models.py           # SQLAlchemy models
│   │   ├── schemas.py          # Pydantic schemas (validation)
│   │   ├── database.py         # Database configuration
│   │   ├── auth.py             # JWT token logic
│   │   ├── routers/
│   │   │   ├── auth.py         # Auth endpoints
│   │   │   ├── problems.py     # Problems endpoints
│   │   │   ├── submissions.py  # Submissions endpoints
│   │   │   └── history.py      # History endpoints
│   │   └── services/
│   │       ├── executor.py     # Java code executor
│   │       ├── llm.py          # Error analysis
│   │       └── __init__.py
│   ├── requirements.txt        # Python dependencies
│   └── test_*.py              # Test files
│
├── solutions/                   # Complete solutions for all 52 problems
│   ├── 01-FindMaximumElement.java
│   ├── 02-ReverseArray.java
│   ├── ... (52 files total)
│   └── 52-PerfectSquares.java
│
└── Documentation files (markdown)
    ├── README.md
    ├── PROJECT_EXPLANATION.md (this file)
    ├── ARCHITECTURE.md
    ├── FEATURES.md
    └── ... (other docs)
```

---

## Setup & Installation

### Prerequisites
- Node.js 16+ and npm
- Python 3.8+
- Java (OpenJDK or similar)
- Git

### Backend Setup

1. **Navigate to backend directory**
```bash
cd backend
```

2. **Create virtual environment**
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. **Install dependencies**
```bash
pip install -r requirements.txt
```

4. **Run database setup**
```bash
python check_schema.py
```

5. **Start backend server**
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend runs on: http://localhost:8000

### Frontend Setup

1. **Navigate to frontend directory**
```bash
cd frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Start development server**
```bash
npm run dev
```

Frontend runs on: http://localhost:5173

### Database

- SQLite database auto-created on first run
- Location: `backend/instance/database.db` (or configured path)
- Schema auto-initialized with `check_schema.py`

---

## How to Use

### For Students

1. **Create Account**
   - Go to Register page
   - Enter username, email, password
   - Click "Register"
   - Login with credentials

2. **Browse Problems**
   - Click "Problems" in navbar
   - See all 52 problems organized by category
   - Click on problem to view details

3. **Solve a Problem**
   - Click "Solve" on any problem
   - Read problem statement carefully (formatted line-by-line)
   - Write Java code in editor
   - Click "Compile" to check for syntax errors
   - Click "Run" to test with provided test cases
   - Debug if any tests fail
   - Click "Submit" when all tests pass
   - See success message and points earned

4. **Get Help**
   - If stuck, click "View Solution" to see complete working solution
   - Study the solution and try different approach
   - Reference solutions are in `/solutions` folder

5. **Track Progress**
   - Click "History" to see all submissions
   - Visit "Profile" to update bio, skills, interests
   - Check "Dashboard" for quick stats overview
   - View "Leaderboard" to compare with others

6. **View Achievements**
   - Achievements unlock automatically
   - See badges on Profile page
   - Earn points for each achievement

### For Administrators

1. **Add New Problems**
   - Add to database via Python script
   - Ensure each problem has:
     - Title and description
     - Category (Arrays, Strings, etc.)
     - Template code
     - Test cases in JSON format

2. **Monitor Usage**
   - Check submissions in database
   - View user statistics
   - Monitor leaderboard

3. **Troubleshooting**
   - Check backend logs for errors
   - Verify database integrity: `python check_schema.py`
   - Test Java executor: `python test_executor.py`
   - Test database connection: `python test_db_connection.py`

---

## Key Features Explained

### Real-time Error Explanations
Instead of cryptic compiler messages, BEECode provides beginner-friendly explanations. For example:

**Without BEECode:**
```
error: '.class' expected
int x =
      ^
```

**With BEECode:**
```
❌ Error: "not a statement"

What went wrong:
Java expected a complete statement but the code is incomplete.

Why this happens:
- Missing variable name or value in assignment
- Incomplete expression or statement

How to fix it:
✗ int x =
✓ int x = 5;

Make sure you complete the assignment with a value.
```

### Safe Code Execution
Code execution happens in isolated subprocess with:
- Timeout protection (5 seconds max)
- No file system access
- No network access
- Output capture for analysis

### Progressive Learning Path
Problems organized by difficulty:
1. Start with basic Arrays problems
2. Progress to Strings
3. Learn LinkedList manipulation
4. Master Stack algorithms
5. Implement Queue solutions

### Gamification
- Points for each successful submission
- Achievement badges for milestones
- Leaderboard for friendly competition
- Streaks to encourage daily practice
- Profile showcasing (skills, interests, bio)

---

## Performance Considerations

### Frontend Optimization
- Code splitting with lazy loading
- Tailwind CSS purging unused styles
- Monaco Editor loaded on-demand
- Local storage for faster data access

### Backend Optimization
- Database indexing on frequently queried fields
- JWT token caching to reduce lookups
- Submission batch processing
- Efficient regex patterns for error matching

### Code Execution
- Subprocess timeout to prevent hanging
- Memory limits on Java VM
- Output buffering to prevent memory overflow
- Cleanup of temporary files after execution

---

## Security Features

1. **Authentication**
   - JWT tokens with expiration
   - Password hashing (bcrypt)
   - Token validation on protected routes

2. **Authorization**
   - Users can only view their own submissions
   - Profile data per-user access control

3. **Code Execution Safety**
   - Subprocess isolation
   - Timeout protection
   - No access to file system
   - Output sanitization

4. **Data Validation**
   - Input validation (Pydantic schemas)
   - SQL injection prevention (SQLAlchemy ORM)
   - XSS prevention (React escaping)

---

## Future Enhancements

1. **Advanced Features**
   - Code plagiarism detection
   - Peer code review system
   - Discussion forums per problem
   - Video tutorials for concepts
   - Custom test cases by users

2. **Performance**
   - Backend caching with Redis
   - Database sharding
   - CDN for static assets
   - Microservices architecture

3. **Gamification**
   - Weekly challenges
   - Difficulty ratings by community
   - Code golf (shortest solution)
   - Mentorship system

4. **Mobile**
   - React Native mobile app
   - Offline problem access
   - Mobile-optimized editor

5. **AI Features**
   - AI code review
   - Personalized learning recommendations
   - Automated hint generation
   - Natural language problem explanations

---

## Troubleshooting

### Backend Issues

**Issue**: "Database connection failed"
- **Solution**: Run `python check_schema.py` to verify/recreate database

**Issue**: "Port 8000 already in use"
- **Solution**: Run on different port: `uvicorn app.main:app --port 8001`

**Issue**: Java compilation fails
- **Solution**: Ensure Java is installed: `java -version` and `javac -version`

### Frontend Issues

**Issue**: API calls fail with 404
- **Solution**: Ensure backend is running on correct port (8000)

**Issue**: Monaco Editor not loading
- **Solution**: Clear cache, npm install, npm run dev

**Issue**: Dark mode not working
- **Solution**: Clear localStorage, refresh page

### Code Execution Issues

**Issue**: Timeout error on every submission
- **Solution**: Check if Java process is hanging, review code logic

**Issue**: Test cases failing unexpectedly
- **Solution**: Verify test case format in database, check output format

---

## Conclusion

BEECode is a complete learning platform for beginners to practice coding. It combines:
- An easy-to-use code editor
- Instant feedback when you submit code
- Clear, simple error messages in English
- Fun features like badges and leaderboards
- Everything you need to learn at your own pace

The 52 practice problems cover all the basic programming concepts, and complete solutions are available if you get stuck. You can also track your progress and celebrate your achievements as you learn.

Whether you're a college student learning to code, teaching yourself programming, or preparing for job interviews, BEECode gives you everything you need to build strong coding skills in a safe, supportive environment.

---

**Last Updated**: December 12, 2025
**Version**: 1.0
**Status**: Production Ready
