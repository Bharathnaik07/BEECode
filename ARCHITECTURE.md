# Archived

This file was archived programmatically. Original content removed to keep the repository focused. If you need the original content, recover it from version control.

```
┌─────────────────────────────────────────────────────────────────┐
│                   User Action: Click "Compile"                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│        Backend: /api/submit (compile_only=true)                  │
│              Code: public class Main { ... }                     │
└─────────────────────────────────────────────────────────────────┘
                              │
                ┌─────────────┴─────────────┐
                ▼                           ▼
        ┌────────────────┐         ┌─────────────────┐
        │ Parse package? │         │ requires_stdin? │
        │ Create dirs    │         │ Check for:      │
        └────────────────┘         │ - Scanner       │
                │                  │ - readLine      │
                ▼                  │ - nextInt       │
        ┌────────────────┐         └─────────────────┘
        │ Write to disk  │                 │
        │ in packages/   │                 │
        │ if needed      │                 ▼
        └────────────────┘         ┌─────────────────┐
                │                  │ Needs input?    │
                ▼                  └─────────────────┘
        ┌────────────────┐                 │
        │ Compile:       │        ┌────────┴────────┐
        │ javac -d .     │        │ YES             │ NO
        │ in work_dir    │        ▼                 ▼
        └────────────────┘    Skip run,        Try run now
                │             return needs_    with no stdin
                │             input=true
        ┌───────┴───────┐              │
        │               │              │
    Compile        Compile          Compile
    SUCCESS?       FAILURE?         SUCCESS?
        │               │              │
        │               ▼              ▼
        │         ┌──────────────┐  ┌──────────────┐
        │         │ Return:      │  │ Run program  │
        │         │ - error_     │  │ java -cp .   │
        │         │ output       │  │ <MainClass>  │
        │         │ - explanation│  └──────────────┘
        │         │ - compile_   │      │
        │         │ success=false│  ┌───┴────┐
        │         └──────────────┘  │        │
        │                      Run SUCCESS? RUN FAILURE?
        │                           │           │
        │                           ▼           ▼
        │                      ┌──────────┐  ┌──────────┐
        │                      │ Return:  │  │ Return:  │
        │                      │ - runtime│  │ - runtime│
        │                      │ output   │  │ error    │
        │                      │ - explain│  │ - explain│
        │                      └──────────┘  └──────────┘
        │
        └──► Return to Frontend ◄────────────────────────
             {
               compile_success: true/false,
               runtime_success: true/false,
               error_output: "...",
               explanation_text: "...",
               runtime_output: "...",
               needs_input: true/false
             }
```

---

## 🔤 Input Detection Logic

```
┌──────────────────────────────────────────────────┐
│  Function: requires_stdin(code: str) -> bool     │
│  File: executor.py                               │
└──────────────────────────────────────────────────┘
                       │
        ┌──────────────┼──────────────┐
        ▼              ▼              ▼
    Regex Check 1  Regex Check 2  Regex Check N
    "Scanner\s*<"  "new\s+Scanner" "nextLine"
                    "\(\s*System\.in" "hasNext"
                                      "readLine"
                                      ...etc
        │              │              │
        └──────────────┼──────────────┘
                       │
                ┌──────┴──────┐
                ▼             ▼
            MATCH?        NO MATCH?
          (needs input)  (no input)
                │             │
                ▼             ▼
           return True    return False
```

---

## 🎯 Error Explanation Fallback Chain

```
┌────────────────────────────────────────┐
│ Function: explain_error(error_text)     │
│ File: llm.py                            │
└────────────────────────────────────────┘
                │
        ┌───────┴────────┐
        ▼                ▼
   OPENAI_API_KEY    NO KEY OR
   SET?              API FAIL?
        │                │
   TRY OPENAI         USE LOCAL
   HEURISTICS
        │                │
    ┌───┴────┐           │
    │         │           │
API SUCCESS?  ERROR?      │
    │         │           │
    ▼         ▼           ▼
Return  Fallback to   Check patterns:
Rich      Local        - Missing ;
OpenAI    ┌────────────  - Undefined symbol
Explain   │ - Cannot find - Type mismatch
          │ - Incompatible- NullPointer...
          │ - ...15+ patterns...
          │
          ▼
      Return Local
      Explanation
      with examples
```

---

## 📊 State Machine: Dashboard Component

```
┌─────────────────────────────┐
│      INITIAL STATE          │
│ - compileLoading = false    │
│ - runLoading = false        │
│ - runEnabled = false        │
│ - needsInput = false        │
└─────────────────────────────┘
        │
        │ User Clicks "Compile"
        ▼
┌─────────────────────────────┐
│   COMPILING STATE           │
│ - compileLoading = true     │
│ - UI shows "Compiling..."   │
└─────────────────────────────┘
        │
        │ GET /api/submit (no stdin)
        │
    ┌───┴────┐
    │        │
Compile   Compile
PASS      FAIL
    │        │
    ▼        ▼
┌──────┐  ┌──────┐
│ PASS │  │ FAIL │
└──────┘  └──────┘
    │        │
    │        └──► Show Error + Explanation
    │             Return to INITIAL
    │
    ▼
┌─────────────────────────────┐
│  CHECK INPUT REQUIRED?      │
│ needs_input = ?             │
└─────────────────────────────┘
    │
    ├─── YES ─────────────────┐
    │                         │
    │              ┌──────────────────┐
    │              │  AWAITING INPUT  │
    │              │ - Show "Required"│
    │              │ - Enable input   │
    │              │ - Enable "Run"   │
    │              └──────────────────┘
    │                         │
    │              User enters input
    │                         │
    │              User clicks "Run"
    │                         │
    │              ▼
    │              /api/submit (with stdin)
    │                         │
    └─── NO ──────────────────┘
                   │
        ┌──────────┴──────────┐
        ▼                     ▼
    Compile  Already    Run with
    & RUN    happened   no stdin
        │                     │
        │                     ▼
        │             ┌──────────────┐
        │             │  EXECUTING   │
        │             └──────────────┘
        │                     │
        │                /api/submit
        │                     │
        │             ┌───────┴────────┐
        │             ▼                ▼
        │         RUN SUCCESS      RUN FAILED
        │             │                │
        └─────────────┼────────────────┘
                      │
                      ▼
            ┌──────────────────────┐
            │  DISPLAY RESULTS     │
            │ - runtime_output     │
            │ - error_output       │
            │ - explanation_text   │
            └──────────────────────┘
                      │
                      ▼
            ┌──────────────────────┐
            │   READY FOR NEXT     │
            │   Return to INITIAL  │
            └──────────────────────┘
```

---

## 💾 Database Schema

```
┌─────────────────────────┐
│        USERS TABLE      │
├─────────────────────────┤
│ id (PK)                 │
│ username (UNIQUE)       │
│ email (UNIQUE)          │
│ password_hash           │
│ created_at              │
│ last_login              │
│ │                       │
│ └─→ Submissions (FK)   │
└─────────────────────────┘

┌─────────────────────────────────────┐
│      SUBMISSIONS TABLE              │
├─────────────────────────────────────┤
│ id (PK)                             │
│ user_id (FK) [nullable]             │
│ code_filename                       │
│ code_content                        │
│ compile_time                        │
│ compile_success (bool)              │
│ runtime_success (bool)              │
│ error_output                        │
│ explanation_text                    │
│ runtime_output                      │
│ submission_time                     │
└─────────────────────────────────────┘
```

---

## 🌊 Request/Response Flow

### Request (Dashboard → Backend):
```json
POST /api/submit
{
  "code_content": "public class Main { ... }",
  "code_filename": "Main.java",
  "stdin_input": "5\n10"
}
```

### Response (Backend → Dashboard):
```json
{
  "id": 1,
  "compile_success": true,
  "runtime_success": true,
  "error_output": null,
  "explanation_text": "No errors – program executed successfully.",
  "runtime_output": "Sum: 15\n",
  "needs_input": false,
  "submission_time": "2025-11-12T10:00:00"
}
```

---

## 🔐 Security Layers

```
┌─────────────────────────────────────────────────┐
│            FRONTEND VALIDATION                   │
│ - Max code size check                           │
│ - Filename validation                           │
│ - Input sanitization                            │
└─────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────┐
│           BACKEND VALIDATION                     │
│ - Pydantic schema validation                    │
│ - Max code size enforcement (2MB)               │
│ - Filename must end with .java                  │
└─────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────┐
│        EXECUTION SANDBOX                         │
│ - Temp directory for each run                   │
│ - Docker isolation (optional)                   │
│ - Resource limits:                              │
│   • CPU: 1 core                                 │
│   • Memory: 512MB                               │
│   • Processes: 256                              │
│   • Network: disabled                           │
│ - Timeouts:                                     │
│   • Compile: 20 seconds                         │
│   • Run: 30 seconds                             │
└─────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────┐
│        CLEANUP                                   │
│ - Temp files deleted                            │
│ - Process terminated                            │
│ - No state leakage                              │
└─────────────────────────────────────────────────┘
```

---

## 📱 UI Component Hierarchy

```
App
├── Navbar
│   ├── Logo (Link to Home)
│   ├── Nav Links
│   │   ├── Home
│   │   ├── Dashboard
│   │   ├── History (if logged in)
│   └── Auth Buttons
│       ├── Login/Register (if guest)
│       └── Logout (if logged in)
│
├── Routes
│   ├── Home (/)
│   ├── Login (/login)
│   ├── Register (/register)
│   ├── Dashboard (/dashboard)
│   │   ├── Filename Input
│   │   ├── Button Bar
│   │   │   ├── Compile Button
│   │   │   ├── Run Button
│   │   │   ├── Paste Button
│   │   │   └── Upload Button
│   │   ├── Code Editor (Monaco)
│   │   ├── Input TextArea
│   │   ├── Output Grid
│   │   │   ├── Compiler Output Panel
│   │   │   ├── Explanation Panel
│   │   │   └── Runtime Output Panel
│   │   └── Guest Mode Notice
│   └── History (/history)
│       └── Submissions Table
│
└── Footer
    ├── Copyright
    └── Links
        ├── Privacy
        ├── Terms
        └── Contact
```

---

**All diagrams show the current implementation architecture!** 🎨
