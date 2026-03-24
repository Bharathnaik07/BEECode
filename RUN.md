# BEECode - Quick Start Guide

Simple steps to run the project from scratch.

## Prerequisites

- **Python 3.10+** installed
- **Node.js 18+** and npm installed
- **Docker Desktop** (optional but recommended for secure Java execution)

---

## Quick Start (2 Steps)

### Step 1: Start Backend

Open PowerShell and run:

```powershell
cd D:\6thSemProject\BEECode\backend
. .venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --port 8000
```

✅ Backend will run at: `http://localhost:8000`

---

### Step 2: Start Frontend

Open a **NEW** PowerShell window and run:

```powershell
cd D:\6thSemProject\BEECode\frontend
npm run dev
```

✅ Frontend will run at: `http://localhost:5173`

---

## First Time Setup (Only Once)

If you haven't set up the project before:

### Backend Setup

```powershell
cd D:\6thSemProject\BEECode\backend

# Create virtual environment
python -m venv .venv

# Activate it
. .venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt
```

### Frontend Setup

```powershell
cd D:\6thSemProject\BEECode\frontend

# Install dependencies
npm install
```

### Docker Setup (Optional but Recommended)

```powershell
# Pull Java Docker image for secure execution
docker pull eclipse-temurin:17-jdk
```

Make sure Docker Desktop is running if you want to use Docker sandboxing.

---

## Configuration

### Backend Settings

Edit `backend/.env` if needed:

```env
JAVA_SANDBOX_USE_DOCKER=true    # Set to false if not using Docker
DATABASE_URL=sqlite:///./bee_dev.db
JWT_SECRET=dev_secret
# OPENAI_API_KEY=your_key_here  # Optional: for AI explanations
```

To enable richer AI explanations using OpenAI, set the `OPENAI_API_KEY` either in the `backend/.env` file or in your shell environment.

PowerShell (temporary for current session):

```powershell
$env:OPENAI_API_KEY = 'sk_your_key_here'
``` 

PowerShell (persist for current user - requires restart of shells):

```powershell
setx OPENAI_API_KEY "sk_your_key_here"
```

Linux/macOS (bash):

```bash
export OPENAI_API_KEY="sk_your_key_here"
```

After setting the key, restart the backend to pick up the new environment variable. The application will then use the OpenAI model to produce more detailed, example-driven explanations for compiler and runtime errors.

### Frontend Settings

Edit `frontend/.env` if your backend runs on a different port:

```env
VITE_API_BASE=http://localhost:8000/api
```

---

## Verify Everything Works

1. **Backend:** Open `http://localhost:8000/docs` - Should show API documentation
2. **Frontend:** Open `http://localhost:5173` - Should show BEECode interface

---

## Troubleshooting

### Backend won't start?

- Make sure virtual environment is activated: `. .venv\Scripts\Activate.ps1`
- Check if port 8000 is already in use
- Verify all dependencies are installed: `pip install -r requirements.txt`

### Frontend won't start?

- Make sure you're in the `frontend` directory
- Run `npm install` if you see module errors
- Check if port 5173 is already in use

### Java compilation fails?

- If using Docker: Make sure Docker Desktop is running
- Check `backend/.env` has `JAVA_SANDBOX_USE_DOCKER=true` (or `false` if using local Java)
- For Docker: Ensure image is pulled: `docker pull eclipse-temurin:17-jdk`

### Can't delete .venv folder?

Stop all Python processes first:
```powershell
Get-Process python* -ErrorAction SilentlyContinue | Stop-Process -Force
```

Then delete:
```powershell
Remove-Item -Recurse -Force .venv
```

---

## Re-seeding Database with Main Methods

If you're seeing "Main method not found" errors when trying to run code, your database needs to be cleared and re-seeded with the updated problem boilerplates that include complete `main()` methods.

### Steps to Re-seed:

**Step 1: Stop the Backend**
- Press `Ctrl+C` in the backend terminal

**Step 2: Delete the Database File**
```powershell
cd D:\6thSemProject\BEECode\backend
rm bee_dev.db
```

Or if that doesn't work:
```powershell
Remove-Item -Force bee_dev.db
```

**Step 3: Restart Backend** (it will automatically re-seed)
```powershell
. .venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --port 8000
```

**Step 4: Test**
- Open `http://localhost:5173/problems`
- Click any problem
- You should now see the **full code with main() method**
- Write your algorithm and click "Run" or "Submit Solution"

### What You Should See:

**Before (Error):**
```
Error: Main method not found in class Solution
```

**After (Working):**
```java
public class Solution {
    public static boolean hasDuplicate(int[] arr) {
        // Write your code here
        return false;
    }

    public static void main(String[] args) {
        int[] arr = {1, 2, 3, 2};
        System.out.println(hasDuplicate(arr));
    }
}
```

All 50+ problems now have complete, runnable code with main() methods built-in!

---

## Stop Servers

- **Backend:** Press `Ctrl+C` in the backend terminal
- **Frontend:** Press `Ctrl+C` in the frontend terminal

---

## That's It! 🎉

Your BEECode project should now be running. Open `http://localhost:5173` in your browser and start coding!

---

## Code History Feature (for Registered Users)

Once you register and log in, BEECode automatically saves all your code submissions with the following features:

### How It Works

1. **Automatic Saving**: Every time you compile or run code, it's automatically saved to your account
   - Code content is stored in the database
   - Compilation and execution results are tracked
   - Timestamps are recorded for each submission

2. **View History**: Click "History" in the navbar to see all your submissions
   - Table view shows submission time, filename, compilation status, and execution status
   - Click "View" on any submission to see the full code in the preview panel
   - Last 7 days of submissions are displayed with green (✓) for success, red (✗) for failure

3. **Continue Editing**: You can pick up where you left off
   - Click "Continue Editing" on any submission to load that code into the editor
   - All your code and context is restored automatically
   - You can modify and re-compile without losing the original submission

4. **Copy Code**: Use the "Copy Code" button to quickly copy code from history to clipboard

### Backend API Endpoints

**GET /history**
- Returns list of all user's submissions
- Requires authentication token
- Returns: `[{id, code_filename, compile_success, runtime_success, submission_time}, ...]`

**GET /submission/{id}**
- Returns full details of a single submission including code content
- Requires authentication token
- Returns: `{id, code_filename, code_content, compile_success, runtime_success, error_output, explanation_text, runtime_output, submission_time}`

### Storage Details

- Code is stored **only for registered users** (anonymous submissions are not saved)
- All code is persisted in SQLite database (`bee_dev.db`)
- Data is associated with your user account and fully private
- No code is ever shared or visible to other users

### Database Schema

```
submissions table:
- id: Primary key (auto-increment)
- user_id: Foreign key to users table
- code_filename: Name of the Java file (e.g., "Main.java")
- code_content: Full Java source code (stored only if user_id exists)
- compile_success: Boolean flag
- runtime_success: Boolean flag
- error_output: Compilation/runtime error messages
- explanation_text: AI-generated explanation of errors or success message
- runtime_output: Program output from execution
- submission_time: Timestamp of submission
- compile_time: Timestamp of compilation
```

### How to Use the Feature

1. **Register an account** (register page)
2. **Write and submit code** (dashboard page)
3. **Click "History"** in the navbar after any submission
4. **View details** by clicking "View" on a submission
5. **Continue editing** by clicking "Continue Editing" to load code into editor
6. **Modify and save** by compiling/running again (creates a new submission)

All submissions are saved automatically - no manual save action needed!

````