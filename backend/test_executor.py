#!/usr/bin/env python
"""
Test script to verify Java compilation and execution capabilities.
Run this from the backend directory with: python test_executor.py
"""

import sys
from pathlib import Path
from app.services.executor import (
    compile_java,
    run_java,
    _detect_main_class,
    requires_stdin,
)

def test_compile_simple():
    """Test compiling a simple Hello World program."""
    code = """
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}
"""
    print("Test 1: Simple Hello World compilation...")
    success, out, work_dir, err = compile_java("Main.java", code)
    if success:
        print("✓ Compilation successful")
        success, out, err = run_java("Main", work_dir)
        if success and "Hello, World!" in out:
            print(f"✓ Program output: {out.strip()}")
        else:
            print(f"✗ Execution failed: {err}")
    else:
        print(f"✗ Compilation failed: {err}")
    print()


def test_compile_error():
    """Test a program with a compilation error."""
    code = """
public class Main {
    public static void main(String[] args) {
        System.out.println("Missing semicolon")
    }
}
"""
    print("Test 2: Compilation error (missing semicolon)...")
    success, out, work_dir, err = compile_java("Main.java", code)
    if not success and ";" in err:
        print(f"✓ Expected compilation error detected: {err.splitlines()[0]}")
    else:
        print(f"✗ Unexpected result: {err}")
    print()


def test_stdin_requirement_detection():
    """Test detecting if program requires stdin."""
    code_with_input = """
import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        System.out.println("You entered: " + n);
    }
}
"""
    code_without_input = """
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello");
    }
}
"""
    print("Test 3: stdin requirement detection...")
    if requires_stdin(code_with_input):
        print("✓ Program with Scanner correctly detected as needing stdin")
    else:
        print("✗ Failed to detect stdin requirement")

    if not requires_stdin(code_without_input):
        print("✓ Program without input correctly detected as not needing stdin")
    else:
        print("✗ Incorrectly detected stdin requirement")
    print()


def test_program_with_stdin():
    """Test compiling and running a program with stdin."""
    code = """
import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        System.out.println("Sum: " + (a + b));
    }
}
"""
    print("Test 4: Program with stdin (sum two numbers)...")
    success, out, work_dir, err = compile_java("Main.java", code)
    if success:
        print("✓ Compilation successful")
        stdin_data = "5\n10"
        success, out, err = run_java("Main", work_dir, stdin_data)
        if success and "Sum: 15" in out:
            print(f"✓ Program output with input: {out.strip()}")
        else:
            print(f"✗ Execution failed: {err}")
    else:
        print(f"✗ Compilation failed: {err}")
    print()


def test_package_handling():
    """Test handling Java packages."""
    code = """
package com.example;
public class Calculator {
    public static void main(String[] args) {
        System.out.println("Package example works!");
    }
}
"""
    print("Test 5: Package handling (com.example.Calculator)...")
    success, out, work_dir, err = compile_java("Calculator.java", code)
    if success:
        print("✓ Compilation successful")
        main_class = _detect_main_class("Calculator.java", work_dir)
        print(f"  Detected main class: {main_class}")
        success, out, err = run_java(main_class, work_dir)
        if success and "Package example works!" in out:
            print(f"✓ Program output: {out.strip()}")
        else:
            print(f"✗ Execution failed: {err}")
    else:
        print(f"✗ Compilation failed: {err}")
    print()


def test_runtime_exception():
    """Test a program that throws a runtime exception."""
    code = """
public class Main {
    public static void main(String[] args) {
        int[] arr = {1, 2, 3};
        System.out.println(arr[10]);  // ArrayIndexOutOfBoundsException
    }
}
"""
    print("Test 6: Runtime exception (array out of bounds)...")
    success, out, work_dir, err = compile_java("Main.java", code)
    if success:
        print("✓ Compilation successful")
        success, out, err = run_java("Main", work_dir)
        if not success and "ArrayIndexOutOfBoundsException" in err:
            print(f"✓ Expected runtime error: {err.splitlines()[0]}")
        else:
            print(f"? Unexpected result: {err}")
    else:
        print(f"✗ Compilation failed: {err}")
    print()


if __name__ == "__main__":
    print("=" * 60)
    print("BEECode Executor Test Suite")
    print("=" * 60)
    print()

    try:
        test_compile_simple()
        test_compile_error()
        test_stdin_requirement_detection()
        test_program_with_stdin()
        test_package_handling()
        test_runtime_exception()

        print("=" * 60)
        print("All tests completed!")
        print("=" * 60)
    except Exception as e:
        print(f"Error during testing: {e}")
        sys.exit(1)
