import os
import re
from typing import Optional
from tenacity import retry, stop_after_attempt, wait_exponential

LLM_PROVIDER = os.getenv("LLM_PROVIDER", "openai")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
LLM_MODEL = os.getenv("LLM_MODEL", "gpt-4o-mini")

TEMPLATE = (
	"You are a helpful assistant for beginner Java programmers. "
	"Here is the error message:\n\n{error}\n\n"
	"Explain in simple terms what the error means, why it happened, and how to fix it. "
	"If helpful, include a short code example."
)

_client = None


def _get_openai_client():
	global _client
	if _client is None:
		from openai import OpenAI

		_client = OpenAI(api_key=OPENAI_API_KEY or None)
	return _client


def _simple_explain(error_text: str) -> str:
	"""Heuristic, local explanations for common javac/runtime errors.

	This helps when OPENAI_API_KEY is not configured or the LLM provider isn't available.
	"""
	et = error_text.strip()
	# Common javac compile errors
	if re.search(r"not a statement", et):
		return (
			"This error happens when you have invalid syntax on a line — often a missing variable name or keyword.\n\n"
			"**Most likely cause:** You wrote 'int = 7;' instead of 'int n = 7;'\n\n"
			"**Fix:** Add a variable name between the type and the equals sign.\n\n"
			"Examples:\n"
			"✓ int n = 7;        // Correct\n"
			"✗ int = 7;          // Missing variable name\n"
			"✓ String name = \"Alice\";  // Correct\n"
			"✗ String = \"Alice\";       // Missing variable name"
		)
	# For loop errors
	if re.search(r"expected|for statement", et):
		return (
			"There's a syntax error in your for loop declaration.\n\n"
			"**Common mistakes:**\n"
			"1. Missing parentheses: for i = 0 (should be: for (...))\n"
			"2. Missing semicolons: for (int i = 0 i < 10; i++) (missing semicolon between 0 and i)\n"
			"3. Wrong variable syntax: for (i in arr) (should be: for (int i = 0; i < arr.length; i++))\n\n"
			"**Correct syntax:**\n"
			"✓ for (int i = 0; i < 10; i++) { ... }          // Standard loop\n"
			"✓ for (String s : items) { ... }               // Enhanced for (for-each)\n"
			"✗ for (i = 0; i < 10; i++) { ... }            // Missing type 'int'\n"
			"✗ for i = 0 to 10 { ... }                      // Wrong syntax\n\n"
			"Remember: The standard for loop needs (init; condition; update) all separated by semicolons."
		)
	if re.search(r"unexpected token", et) and "for" in et.lower():
		return (
			"Your for loop has incorrect syntax. Check the parentheses and semicolons.\n\n"
			"**Pattern:**\n"
			"for (initialize; condition; update) {\n"
			"    // loop body\n"
			"}\n\n"
			"**Examples:**\n"
			"✓ for (int i = 0; i < 5; i++) { System.out.println(i); }\n"
			"✓ for (int num : numbers) { sum += num; }      // For-each loop\n"
			"✗ for (int i = 0 i < 5; i++)                   // Missing semicolon after 0\n"
			"✗ for i = 0; i < 5; i++                        // Missing parentheses\n"
			"✗ for (int i; i < 5; i++)                      // Missing initialization value"
		)
	# Conditional statement errors
	if re.search(r"if|else|condition", et) and "expected" in et.lower():
		return (
			"There's a syntax error in your if/else statement.\n\n"
			"**Common mistakes:**\n"
			"1. Missing parentheses: if x > 5 { (should be: if (x > 5) {)\n"
			"2. Assignment instead of comparison: if (x = 5) (should be: if (x == 5))\n"
			"3. Missing braces: if (x > 5) System.out.println(); else System.out.println(); (needs {} for multiple statements)\n\n"
			"**Correct syntax:**\n"
			"✓ if (age >= 18) { System.out.println(\"Adult\"); }     // Correct\n"
			"✓ if (x == 5) { } else { }                     // Correct comparison\n"
			"✗ if age >= 18 { }                             // Missing parentheses\n"
			"✗ if (age = 18) { }                            // Assignment instead of comparison\n"
			"✗ if (x > 5) result = true                     // Missing semicolon in multi-statement block\n\n"
			"**Remember:** Use == to compare, = only to assign values."
		)
	if re.search(r"operator expected", et):
		return (
			"You're missing an operator in an expression.\n\n"
			"**Common issues:**\n"
			"1. Missing comparison operator: if (x 5) should be if (x > 5) or if (x < 5)\n"
			"2. Missing logical operator: if (x > 0 5 < 10) should be if (x > 0 && y < 10)\n"
			"3. Using = instead of ==: if (x = 5) should be if (x == 5)\n\n"
			"**Common operators:**\n"
			"Comparison: ==, !=, <, >, <=, >=\n"
			"Logical: &&, ||, !\n\n"
			"**Examples:**\n"
			"✓ if (x == 5) { }                     // Correct comparison\n"
			"✓ if (x > 0 && y < 10) { }           // AND operator\n"
			"✓ if (x < 0 || x > 100) { }          // OR operator\n"
			"✗ if (x 5) { }                        // Missing operator\n"
			"✗ if (x = 5) { }                      // Assignment instead of comparison"
		)
	# Array errors
	if re.search(r"array|bracket", et):
		return (
			"There's an issue with your array declaration or usage.\n\n"
			"**Common mistakes:**\n"
			"1. Missing brackets: int arr; (should be: int[] arr;)\n"
			"2. Wrong size declaration: int[10] arr; (should be: int[] arr = new int[10];)\n"
			"3. Accessing with wrong index: arr[10] when size is 10 (valid indices: 0-9)\n\n"
			"**Correct syntax:**\n"
			"✓ int[] arr;                          // Declaration\n"
			"✓ int[] arr = new int[5];            // Declaration with size\n"
			"✓ int[] arr = {1, 2, 3, 4, 5};       // Declaration with initialization\n"
			"✓ arr[0] = 10;                       // Access element (0-based)\n"
			"✗ int arr[5];                        // Wrong: Java uses [] before variable name\n"
			"✗ int[] arr = new int[];             // Wrong: must specify size\n"
			"✗ arr[5]                             // Wrong if array size is 5 (index 5 doesn't exist)"
		)
	# Method errors
	if re.search(r"method", et) and ("cannot be applied" in et or "expected" in et):
		return (
			"You're calling a method incorrectly.\n\n"
			"**Common issues:**\n"
			"1. Missing arguments: str.substring() should have indices like str.substring(0, 3)\n"
			"2. Wrong argument type: arr.add(\"text\") in an integer array\n"
			"3. Too many arguments: arr.length(5) — length is a property, not a method\n\n"
			"**Examples:**\n"
			"✓ String s = \"hello\";\n"
			"✓ int len = s.length();               // Property, no parentheses for arrays\n"
			"✓ String sub = s.substring(0, 3);   // Takes start and end indices\n"
			"✓ System.out.println(\"Hi\");          // Takes one string argument\n"
			"✗ String sub = s.substring();        // Missing required arguments\n"
			"✗ int len = s.length(5);             // length() takes no arguments\n"
			"✗ arr.add(\"text\");                   // Wrong type for integer array"
		)
	# Variable/Scope errors
	if re.search(r"variable", et) and ("declared|scope|already" in et.lower()):
		return (
			"There's an issue with variable declaration or scope.\n\n"
			"**Common mistakes:**\n"
			"1. Declaring twice: int x = 5; int x = 10; (can't redeclare in same scope)\n"
			"2. Using before declaration: System.out.println(y); ... int y = 5;\n"
			"3. Wrong scope: Variable declared inside if block can't be used outside\n\n"
			"**Correct patterns:**\n"
			"✓ int x = 5;           // Declare\n"
			"✓ x = 10;              // Reassign (no type)\n"
			"✓ if (x > 0) {         // x is available inside\n"
			"      System.out.println(x);\n"
			"  }\n"
			"✗ int x = 5;           // Error: already declared\n"
			"  int x = 10;\n"
			"✗ if (x > 0) { int y = 5; }\n"
			"  System.out.println(y);  // y not in scope\n\n"
			"**Tip:** Declare variables at the broadest scope where they're needed."
		)
	# Brace/Parenthesis errors
	if re.search(r"mismatched|unmatched", et):
		return (
			"You have mismatched or unbalanced braces/parentheses.\n\n"
			"**Common issues:**\n"
			"1. Missing closing brace: public class Main { ... (missing })\n"
			"2. Extra closing brace: public class Main { } }\n"
			"3. Wrong type of bracket: if (x > 5 ] (used ] instead of })\n\n"
			"**How to fix:**\n"
			"Count your opening and closing symbols:\n"
			"- { ... } (curly braces for code blocks)\n"
			"- ( ... ) (parentheses for conditions/methods)\n"
			"- [ ... ] (square brackets for arrays)\n\n"
			"**Tip:** Use your editor's bracket matching (hover over {  or click on it to see its pair).\n\n"
			"**Example of correct structure:**\n"
			"public class Solution {              // {\n"
			"    public static void main() {      // {\n"
			"        if (x > 5) {                 // {\n"
			"            System.out.println();   // \n"
			"        }                            // }\n"
			"    }                                // }\n"
			"}                                    // }"
		)
	# Comparison errors
	if re.search(r"=|comparison", et) and "==" not in et:
		return (
			"You may be using assignment (=) instead of comparison (==).\n\n"
			"**Key difference:**\n"
			"- = (single equals): ASSIGNS a value to a variable\n"
			"- == (double equals): COMPARES two values\n\n"
			"**Where to use each:**\n"
			"✓ int x = 5;                         // Assignment: set x to 5\n"
			"✓ if (x == 5) { ... }               // Comparison: check if x equals 5\n"
			"✓ if (x != 5) { ... }               // Comparison: check if x doesn't equal 5\n"
			"✗ if (x = 5) { ... }                // Wrong: assigns 5, doesn't check\n"
			"✗ int y = (x == 5);                 // Wrong: can't assign boolean like this\n\n"
			"**Remember:** In if/while conditions, use ==. Outside conditions, use = for assignment."
		)
	if re.search(r"';' expected", et):
		return (
			"You are missing a semicolon at the end of a statement. Every Java statement must end with ';'\n\n"
			"**Fix:** Add a semicolon at the end of the line.\n\n"
			"Examples:\n"
			"✓ int x = 5;       // Correct\n"
			"✗ int x = 5        // Missing semicolon\n"
			"✓ System.out.println(\"Hello\");  // Correct\n"
			"✗ System.out.println(\"Hello\")   // Missing semicolon"
		)
	if re.search(r"cannot find symbol", et):
		return (
			"The compiler can't find a variable, method, or class you referenced.\n\n"
			"**Common causes:**\n"
			"1. Variable is not declared: Use 'int n = 5;' before using 'n'\n"
			"2. Typo in name: Java is case-sensitive (x and X are different)\n"
			"3. Missing import: Add 'import java.util.Scanner;' at the top\n\n"
			"Examples:\n"
			"✓ int n = 7; System.out.println(n);     // Declare first\n"
			"✗ System.out.println(n);               // n was never declared\n"
			"✓ import java.util.Scanner;            // Add import\n"
			"   Scanner sc = new Scanner(System.in);"
		)
	if re.search(r"incompatible types", et):
		return (
			"You are assigning a value of the wrong type to a variable.\n\n"
			"**Fix:** Make sure the value matches the variable type, or convert it.\n\n"
			"Examples:\n"
			"✓ int x = 5;                    // Correct\n"
			"✗ int x = \"5\";                 // String cannot be assigned to int\n"
			"✓ int x = Integer.parseInt(\"5\");  // Convert string to int\n"
			"✓ String s = \"hello\";          // Correct"
		)
	if re.search(r"class, interface, or enum expected", et):
		return (
			"This usually appears when there is stray code outside a class definition or a mismatched brace.\n\n"
			"**Fix:** Make sure all code is inside a class and braces are balanced.\n\n"
			"Example:\n"
			"public class Solution {\n"
			"    public static void main(String[] args) {\n"
			"        System.out.println(\"Hello\");\n"
			"    }\n"
			"}  // All code must be inside braces"
		)
	if re.search(r"reached end of file while parsing", et):
		return (
			"The file ended but Java expected more code — usually a closing brace.\n\n"
			"**Fix:** Check that all opening braces '{' have matching closing braces '}'.\n\n"
			"Common causes:\n"
			"1. Missing '}' at the end of a method or class\n"
			"2. Mismatched braces in if/for/while blocks\n\n"
			"Tip: Use your editor's brace matching to find the mismatch."
		)
	# String/literal issues
	if re.search(r"unclosed string literal", et):
		return (
			"You have a string that is not properly closed with a double quote.\n\n"
			"**Fix:** Every string must start AND end with a double quote.\n\n"
			"Examples:\n"
			"✓ String msg = \"Hello World\";    // Correct\n"
			"✗ String msg = \"Hello World;     // Missing closing quote\n"
			"✓ String s = \"It's a string\";    // Single quotes inside are fine\n"
			"✗ String s = 'Hello';            // Wrong: use double quotes for strings"
		)
	if re.search(r"cannot resolve symbol.*import", et):
		return (
			"You are using a class that hasn't been imported.\n\n"
			"**Fix:** Add an import statement at the very top of your file.\n\n"
			"Examples:\n"
			"✓ import java.util.Scanner;  // Add this at the top\n"
			"   Scanner sc = new Scanner(System.in);\n\n"
			"✗ Scanner sc = new Scanner(System.in); // Fails without import"
		)
	if re.search(r"method.*cannot be applied", et):
		return (
			"You called a method with the wrong number or type of arguments.\n\n"
			"**Fix:** Check the method signature and pass the correct parameters.\n\n"
			"Examples:\n"
			"✓ String s = \"hello\"; int len = s.length();     // No args needed\n"
			"✗ String s = \"hello\"; int len = s.length(5);    // length() takes no args\n"
			"✓ String sub = s.substring(0, 3);               // Takes 2 ints\n"
			"✗ String sub = s.substring();                   // Missing arguments"
		)
	if re.search(r"public static void main", et):
		return (
			"Your program doesn't have a main method, which Java needs to start.\n\n"
			"**Fix:** Add this to your class:\n\n"
			"public static void main(String[] args) {\n"
			"    // Your code here\n"
			"}"
		)
	# Runtime exceptions
	if "NullPointerException" in et:
		return (
			"Your code tried to use an object that is null (empty/not initialized).\n\n"
			"**Fix:** Initialize objects before using them, or add null checks.\n\n"
			"Examples:\n"
			"✓ String s = \"hello\"; System.out.println(s.length());  // Initialized\n"
			"✗ String s = null; System.out.println(s.length());    // Fails!\n"
			"✓ if (s != null) { System.out.println(s); }          // Safe check"
		)
	if "ArrayIndexOutOfBoundsException" in et:
		return (
			"You tried to access an array index that doesn't exist.\n\n"
			"**Fix:** Make sure your index is between 0 and array.length-1.\n\n"
			"Examples:\n"
			"✓ int[] arr = {10, 20, 30};        // indices: 0, 1, 2\n"
			"✓ System.out.println(arr[0]);      // 0 is valid\n"
			"✗ System.out.println(arr[3]);      // Index 3 doesn't exist!\n"
			"✓ for (int i = 0; i < arr.length; i++) { // Safe loop"
		)
	if "NumberFormatException" in et:
		return (
			"You tried to convert a string to a number, but the string isn't a valid number.\n\n"
			"**Fix:** Check the input value before converting.\n\n"
			"Examples:\n"
			"✓ int num = Integer.parseInt(\"123\");  // Works\n"
			"✗ int num = Integer.parseInt(\"abc\");  // Fails!\n"
			"✓ int num = Integer.parseInt(\"456\");  // Works\n"
			"Tip: Make sure the string contains only digits (and optionally a minus sign for negatives)"
		)
	if "StringIndexOutOfBoundsException" in et:
		return (
			"You tried to access a character in a string at an index that doesn't exist.\n\n"
			"**Fix:** Make sure your index is between 0 and string.length()-1.\n\n"
			"Examples:\n"
			"✓ String s = \"hello\";        // indices: 0-4\n"
			"✓ char c = s.charAt(0);      // 'h' at index 0\n"
			"✗ char c = s.charAt(10);     // Index 10 doesn't exist!\n"
			"✓ char c = s.charAt(s.length() - 1); // Last char safely"
		)
	if "Exception in thread" in et or "at java." in et:
		return (
			"Your program encountered a runtime error during execution.\n\n"
			"**Fix:** Look at the line number in the error and check what went wrong there.\n\n"
			"Common causes:\n"
			"1. Null object: Check if objects are initialized\n"
			"2. Array out of bounds: Make sure indices are valid\n"
			"3. Type mismatch: Ensure values match their declared types\n"
			"4. Invalid operation: Check method calls and calculations"
		)

	# Generic fallback with a small explanation and hint
	short = et.splitlines()[0] if et else "Unknown error"
	return (
		f"**Error:** {short}\n\n"
		"**Steps to fix:**\n"
		"1. Read the line number mentioned in the error message\n"
		"2. Check that line for common mistakes:\n"
		"   - Missing semicolons at the end\n"
		"   - Unmatched braces or parentheses\n"
		"   - Typos in variable or method names\n"
		"   - Missing variable declarations (use 'type name = value;')\n"
		"3. Verify all imports are present at the top of the file\n"
		"4. Check that variables are initialized before use\n\n"
		"💡 **Tip:** If you'd like AI-powered explanations, set OPENAI_API_KEY and restart the backend for more detailed help."
	)


@retry(stop=stop_after_attempt(3), wait=wait_exponential(min=1, max=8))
def explain_error(error_text: str) -> Optional[str]:
	if not error_text:
		return None
	# If an LLM provider is configured and we have a key, try OpenAI path
	if LLM_PROVIDER == "openai" and (OPENAI_API_KEY or os.getenv("OPENAI_API_KEY")):
		try:
			client = _get_openai_client()
			prompt = TEMPLATE.format(error=error_text)
			resp = client.chat.completions.create(
				model=LLM_MODEL,
				messages=[
					{"role": "system", "content": "You explain Java errors to beginners clearly and concisely."},
					{"role": "user", "content": prompt},
				],
				temperature=0.2,
			)
			return resp.choices[0].message.content.strip()
		except Exception:
			# If OpenAI call fails for any reason, fall back to local explanation
			return _simple_explain(error_text)

	# No LLM key/configured: use local heuristics to give something useful
	return _simple_explain(error_text)


