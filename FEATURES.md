
# Archived

This file was archived programmatically. Original content removed to keep the repository focused. If you need the original content, recover it from version control.

### Manual Testing

**Test 1: Simple Program**
```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}
```
Expected: Compiles and outputs "Hello, World!"

**Test 2: Program with Input**
```java
import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        System.out.println("Double: " + (n * 2));
    }
}
```
Expected: After Compile, input "5", click Run, outputs "Double: 10"

**Test 3: Compilation Error**
```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Missing semicolon")
    }
}
```
Expected: Compilation fails with error and helpful explanation

**Test 4: Package Example**
```java
package math;
public class Calculator {
    public static void main(String[] args) {
        System.out.println("2 + 3 = " + (2 + 3));
    }
}
```
Expected: Compiles and runs correctly with package structure

---

## 🔍 API Reference

### Endpoints

**POST /api/submit** – Compile and run code
```json
{
  "code_content": "public class Main { ... }",
  "code_filename": "Main.java",
  "stdin_input": "5\n10"
}
```

Response:
```json
{
  "id": 1,
  "compile_success": true,
  "runtime_success": true,
  "error_output": null,
  "explanation_text": "No errors – program executed successfully.",
  "runtime_output": "Hello, World!",
  "needs_input": false,
  "submission_time": "2025-11-12T10:00:00"
}
```

**POST /api/register** – Register new user
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**POST /api/login** – Login user
```json
{
  "username_or_email": "john_doe",
  "password": "SecurePass123"
}
```

**GET /api/history** – Get user's submissions (authenticated)

**GET /api/submission/{id}** – Get submission details (authenticated)

---

## 🐛 Troubleshooting

### Backend won't start
- Activate virtual environment: `. .venv\Scripts\Activate.ps1`
- Check if port 8000 is in use
- Verify dependencies: `pip install -r requirements.txt`

### Frontend won't start
- Make sure you're in `frontend` directory
- Run `npm install` if you see module errors
- Check if port 5173 is in use

### Java compilation fails
- If Docker: Ensure Docker Desktop is running
- Ensure `JAVA_SANDBOX_USE_DOCKER=true` (or `false` for local)
- For Docker: Pull image: `docker pull eclipse-temurin:17-jdk`

### Program times out
- Increase timeouts in `.env`:
  - `JAVA_COMPILE_TIMEOUT_SEC=30`
  - `JAVA_RUN_TIMEOUT_SEC=60`

### Input not working
- Check that your program uses Scanner or similar to read input
- Verify input format matches what the program expects
- Check stdin box shows input before clicking Run

---

## 🏗️ Project Structure

```
BEECode/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI entry point
│   │   ├── models.py        # Database models (User, Submission)
│   │   ├── schemas.py       # API request/response schemas
│   │   ├── database.py      # SQLite connection
│   │   ├── auth.py          # JWT and password utilities
│   │   ├── routers/
│   │   │   ├── auth.py      # Auth endpoints
│   │   │   ├── submissions.py  # Compilation/run endpoints
│   │   │   └── history.py   # History endpoints
│   │   └── services/
│   │       ├── executor.py  # Java compile/run logic
│   │       └── llm.py       # Error explanation logic
│   ├── requirements.txt      # Python dependencies
│   ├── .env                 # Configuration
│   └── test_executor.py     # Test suite
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── Dashboard.tsx    # Main editor UI
    │   │   ├── Home.tsx         # Landing page
    │   │   ├── Login.tsx        # Login page
    │   │   ├── Register.tsx     # Registration page
    │   │   └── History.tsx      # Submission history
    │   ├── components/
    │   │   ├── Navbar.tsx       # Navigation
    │   │   └── Footer.tsx       # Footer
    │   ├── lib/
    │   │   └── api.ts          # API client
    │   ├── App.tsx             # Router setup
    │   └── main.tsx            # Entry point
    ├── package.json            # npm dependencies
    └── vite.config.ts          # Vite config
```

---

## 🔐 Security

- ✅ Sandboxed Java execution with resource limits
- ✅ JWT authentication for user sessions
- ✅ Password hashing with bcrypt
- ✅ Input validation on all endpoints
- ✅ CORS enabled for trusted origins

---

## 📝 License

MIT License – See LICENSE file for details

---

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Submit a pull request

---

## 📞 Support

For issues or questions:
- Check the Troubleshooting section above
- Review test examples in `backend/test_executor.py`
- Check API documentation at `http://localhost:8000/docs`

---

**Made with ❤️ for beginner Java programmers**
