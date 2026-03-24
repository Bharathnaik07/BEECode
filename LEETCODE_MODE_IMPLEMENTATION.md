# LeetCode-Style Problem Solving Implementation

## Overview
All 50+ problems now provide **predefined `main()` methods**, allowing users to write only the **core logic** without creating boilerplate Java code.

## What Changed

### Backend: `backend/app/routers/problems.py`
**All 50 problems updated with complete main methods:**

✅ **Array Problems (15)**
- Each includes a `main()` method with test data and proper output formatting
- Example: `findMax()` method with initialized array and print statement

✅ **String Problems (10)**
- Pre-built main methods for string manipulation
- Example: `reverseString()` with test inputs and console output

✅ **LinkedList Problems (10)**
- Node class definition + boilerplate with main method
- Example: `reverse()` method with linked list construction and testing

✅ **Stack Problems (10)**
- Stack class initialization + main method with push/pop operations
- Example: `isValid()` for parentheses with test cases

✅ **Queue Problems (10)**
- Queue class setup + main method with enqueue/dequeue
- Example: `bfs()` graph traversal with sample graph

---

## Example: Before vs After

### BEFORE (Old LeetCode Mode):
Users had to write:
```java
public class Solution {
    public static int findMax(int[] arr) {
        // Write your code here
        return -1;
    }
}
```

### AFTER (New Complete Boilerplate):
Users now see:
```java
public class Solution {
    public static int findMax(int[] arr) {
        // Write your code here
        return -1;
    }

    public static void main(String[] args) {
        int[] arr = {1, 5, 3, 9, 2};
        System.out.println(findMax(arr));
    }
}
```

**Users only modify the method body** ✨

---

## Frontend: `frontend/src/pages/Solve.tsx`

### Changes:
1. **LeetCode Mode Toggle** (`📝 LeetCode Mode` / `📄 Full Code`)
   - When enabled: Shows method body only (simplified editing)
   - When disabled: Shows complete boilerplate code

2. **Editor Display**:
   - Full code always displayed with all imports and main method
   - Users can toggle to see method body only in LeetCode mode
   - Monaco editor with syntax highlighting for both views

3. **Submission**:
   - Submits full code including the predefined main method
   - Backend compiles and executes the complete Solution class
   - Results passed back to frontend for success/failure display

---

## User Workflow

### Step 1: Open Problem
User navigates to a problem and sees the editor with **full compilable code**

### Step 2: Write Solution
```
Toggle: 📝 LeetCode Mode (optional - to see method body only)

User writes in the method:
    Set<Integer> seen = new HashSet<>();
    for (int x : arr) {
        if (seen.contains(x)) return true;
        seen.add(x);
    }
    return false;
```

### Step 3: Test & Submit
```
Click "Run" or "Submit"
↓
Backend receives complete Solution class with main()
↓
Java compiler runs: javac Solution.java
↓
Executor runs: java Solution
↓
Output displayed to user
```

---

## Code Examples

### Example 1: Array Problem
**File:** `problems.py`, "Find Duplicate Element"
```java
public class Solution {
    public static boolean hasDuplicate(int[] arr) {
        return false;  // ← User writes here
    }

    public static void main(String[] args) {
        int[] arr = {1, 2, 3, 2};
        System.out.println(hasDuplicate(arr));  // Output: true
    }
}
```

### Example 2: String Problem
**File:** `problems.py`, "Reverse a String"
```java
public class Solution {
    public static String reverseString(String s) {
        return "";  // ← User writes here
    }

    public static void main(String[] args) {
        System.out.println(reverseString("hello"));  // Output: olleh
    }
}
```

### Example 3: LinkedList Problem
**File:** `problems.py`, "Reverse Linked List"
```java
class Node {
    int data;
    Node next;
    Node(int d) { data = d; }
}

public class Solution {
    public static Node reverse(Node head) {
        return null;  // ← User writes here
    }

    public static void main(String[] args) {
        Node head = new Node(1);
        head.next = new Node(2);
        head.next.next = new Node(3);
        Node reversed = reverse(head);
    }
}
```

---

## Benefits

✅ **Reduced Friction**: Users write only essential logic
- Before: 10 lines of boilerplate + 2 lines of logic
- After: Just write 2 lines of logic

✅ **Better Learning**: Focus on algorithms, not syntax
- No need to remember main method signature
- No need to create test data
- Predefined I/O handling

✅ **Faster Testing**: One-click compile & run
- Complete working code always available
- No compilation errors from missing main()
- Matches real LeetCode experience

✅ **All 50 Problems Covered**: Arrays, Strings, LinkedLists, Stacks, Queues
- Consistent UX across all difficulty levels
- Each has appropriate test data in main()

---

## Testing Instructions

### Local Testing (Development)

**Start Backend:**
```bash
cd backend
. .venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --port 8000
```

**Start Frontend:**
```bash
cd frontend
npm run dev
```

**Test Workflow:**
1. Navigate to http://localhost:5173/problems
2. Click on "Find Duplicate Element" (Easy)
3. Toggle `📝 LeetCode Mode` to see method only
4. In editor, write:
   ```java
   for (int i = 0; i < arr.length; i++) {
       for (int j = i + 1; j < arr.length; j++) {
           if (arr[i] == arr[j]) return true;
       }
   }
   return false;
   ```
5. Click "Run Code"
6. See output with test results

---

## Database Persistence

**Note:** Problems are seeded on first backend startup via `@router.on_event("startup")`

```python
@router.on_event("startup")
async def seed_problems():
    """Seed database with initial problems if not already seeded."""
    db = SessionLocal()
    try:
        existing = db.query(Problem).first()
        if not existing:
            for problem_data in PROBLEMS_DATA:
                problem = Problem(**problem_data)
                db.add(problem)
            db.commit()
```

To reset/refresh problems:
```bash
# Delete database
rm backend/bee_dev.db

# Restart backend - will re-seed with new boilerplate
```

---

## Files Modified

1. **`backend/app/routers/problems.py`** (954 lines)
   - Updated 50 problems' `boilerplate_code` field
   - Each now includes complete Solution class with main()
   - Added proper imports (java.util.*) where needed

2. **`frontend/src/pages/Solve.tsx`** (274 lines)
   - Updated `handleSubmit()` to post to `/api/problems/solve`
   - Changed to use `code_content` and `problem_id` fields
   - Maintains LeetCode mode toggle for UX

---

## API Endpoints

### Submit Problem Solution
```
POST /api/problems/solve
{
    "problem_id": 1,
    "code_content": "public class Solution { ... }"
}
```

Response:
```json
{
    "id": 123,
    "is_solved": true,
    "passed_test_cases": 3,
    "total_test_cases": 3,
    "points_earned": 5
}
```

---

## Future Enhancements

- [ ] Auto-detect incomplete method implementations
- [ ] Show compilation errors with line numbers
- [ ] Support method-only submission with auto-wrapping on backend
- [ ] Per-problem custom main() logic (e.g., for interactive input)
- [ ] "Quick test" with custom input parameters

---

**Status:** ✅ Complete and Ready for Testing
