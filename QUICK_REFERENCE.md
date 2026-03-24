# Archived

This file was archived programmatically and its detailed content removed to keep the repository focused. If you need the original content, recover it from version control.
### Increase Timeout for Slow Programs
```env
JAVA_RUN_TIMEOUT_SEC=60  # Default: 30
```

---

## ❌ Common Errors & Fixes

| Error | Meaning | Fix |
|-------|---------|-----|
| `';' expected` | Missing semicolon | Add `;` at end of statement |
| `cannot find symbol` | Variable/method not defined | Check spelling, declare variable first |
| `incompatible types` | Wrong type assignment | Ensure types match (int vs String, etc.) |
| `NullPointerException` | Tried to use null object | Initialize object before using |
| `ArrayIndexOutOfBoundsException` | Array index too large | Use indices 0 to array.length-1 |
| `public static void main` | No main method | Add `public static void main(String[] args)` |

---

## 📊 API Reference (for Advanced Users)

### Submit Code
```bash
curl -X POST http://localhost:8000/api/submit \
  -H "Content-Type: application/json" \
  -d '{
    "code_content": "public class Main { public static void main(String[] args) { System.out.println(\"Hello\"); } }",
    "code_filename": "Main.java",
    "stdin_input": "optional input"
  }'
```

### Response
```json
{
  "id": 1,
  "compile_success": true,
  "runtime_success": true,
  "error_output": null,
  "explanation_text": "No errors – program executed successfully.",
  "runtime_output": "Hello\n",
  "needs_input": false,
  "submission_time": "2025-11-12T10:00:00"
}
```

---

## 🎓 Example Programs to Try

### Example 1: Basic I/O
```java
import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String name = sc.nextLine();
        System.out.println("Hello, " + name);
    }
}
```
Input: `Alice`  
Output: `Hello, Alice`

### Example 2: Array Processing
```java
public class Main {
    public static void main(String[] args) {
        int[] arr = {1, 2, 3, 4, 5};
        int sum = 0;
        for (int num : arr) sum += num;
        System.out.println("Sum: " + sum);
    }
}
```
Output: `Sum: 15`

### Example 3: String Methods
```java
public class Main {
    public static void main(String[] args) {
        String text = "HELLO";
        System.out.println(text.toLowerCase());
        System.out.println(text.length());
    }
}
```
Output:
```
hello
5
```

### Example 4: Exception Handling
```java
public class Main {
    public static void main(String[] args) {
        try {
            int result = 10 / 0;
        } catch (ArithmeticException e) {
            System.out.println("Cannot divide by zero!");
        }
    }
}
```
Output: `Cannot divide by zero!`

### Example 5: Collections
```java
import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<Integer> nums = new ArrayList<>();
        nums.add(10);
        nums.add(20);
        nums.add(30);
        nums.stream()
            .filter(n -> n > 15)
            .forEach(System.out::println);
    }
}
```
Output:
```
20
30
```

---

## 🆘 Troubleshooting

### Problem: Backend won't start
**Solution:**
```powershell
cd backend
. .venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### Problem: Frontend won't start
**Solution:**
```powershell
cd frontend
npm install
```

### Problem: "Port already in use"
**Solution:**
```powershell
# Find and kill process using port 8000 (backend) or 5173 (frontend)
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

### Problem: Java not found
**Solution (if using local Java):**
- Install JDK 17+
- Add to PATH
- Or set `JAVA_SANDBOX_USE_DOCKER=true` to use Docker

### Problem: Program times out
**Solution:**
- Check for infinite loops
- Increase timeout in `.env`
- Use Docker for better resource management

---

## 📚 Files to Know

| File | Purpose |
|------|---------|
| `RUN.md` | How to start the project |
| `FEATURES.md` | Detailed feature documentation |
| `IMPLEMENTATION_SUMMARY.md` | Technical implementation details |
| `backend/test_executor.py` | Automated tests |
| `backend/.env` | Configuration |
| `frontend/src/pages/Dashboard.tsx` | Main UI |

---

## ✨ Tips & Tricks

1. **Faster Reuse:** After uploading a file, it stays in the editor for quick edits and re-runs
2. **Multi-line Input:** Use Shift+Enter for new lines in the input box
3. **Copy Output:** Right-click on output to copy
4. **Clear State:** Refresh page to clear all outputs
5. **Save History:** Register and login to automatically save all submissions

---

**Happy Coding! 🚀**
