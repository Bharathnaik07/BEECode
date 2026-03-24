import os
import tempfile
import shutil
import subprocess
from pathlib import Path
from typing import Tuple, Optional

JAVA_USE_DOCKER = os.getenv("JAVA_SANDBOX_USE_DOCKER", "true").lower() == "true"
JAVA_DOCKER_IMAGE = os.getenv("JAVA_DOCKER_IMAGE", "eclipse-temurin:17-jdk")
COMPILE_TIMEOUT = int(os.getenv("JAVA_COMPILE_TIMEOUT_SEC", "20"))
RUN_TIMEOUT = int(os.getenv("JAVA_RUN_TIMEOUT_SEC", "30"))
MAX_CODE_BYTES = int(os.getenv("MAX_CODE_SIZE_BYTES", "2000000"))

def _write_code(temp_dir: Path, filename: str, content: str) -> Path:
	"""Write the source file to disk. If a package declaration exists, create nested dirs.

	Returns the Path to the written source file (absolute).
	"""
	if len(content.encode("utf-8")) > MAX_CODE_BYTES:
		raise ValueError("Code too large")

	# Detect package declaration and create directories accordingly
	pkg = None
	for line in content.splitlines():
		line = line.strip()
		if line.startswith("package ") and line.endswith(";"):
			pkg = line[len("package ") : -1].strip()
			break

	if pkg:
		pkg_path = Path(*pkg.split("."))
		dest_dir = temp_dir / pkg_path
		dest_dir.mkdir(parents=True, exist_ok=True)
		file_path = dest_dir / filename
	else:
		file_path = temp_dir / filename

	file_path.write_text(content, encoding="utf-8")
	return file_path

def _detect_main_class(filename: str, work_dir: Path) -> str:
	"""Find the source file under work_dir and return the fully-qualified main class name.

	If not found, fall back to striping .java from filename.
	"""
	# Search for the filename anywhere under work_dir
	matches = list(work_dir.rglob(filename))
	if not matches:
		# fallback
		if filename.endswith(".java"):
			return filename[:-5]
		return filename

	src = matches[0]
	content = src.read_text(encoding="utf-8")
	pkg = None
	for line in content.splitlines():
		line = line.strip()
		if line.startswith("package ") and line.endswith(";"):
			pkg = line[len("package ") : -1].strip()
			break
	class_name = src.stem
	if pkg:
		return f"{pkg}.{class_name}"
	return class_name


def requires_stdin(content: str) -> bool:
	"""Heuristic to detect if program expects stdin during runtime."""
	if not content:
		return False
	patterns = [
		r"Scanner\s*<",
		r"new\s+Scanner\s*\(\s*System\.in",
		r"System\.console\s*\(",
		r"BufferedReader\s*\(",
		r"readLine\s*\(",
		r"nextLine\s*\(",
		r"nextInt\s*\(",
		r"hasNext\s*\(",
	]
	import re
	for p in patterns:
		if re.search(p, content):
			return True
	return False

def wrap_method_in_solution(method_code: str, method_signature: str = "public static void solve() {\n    // Solution code\n    }\n") -> str:
	"""LeetCode-style: wrap user's method code in a Solution class with main method.
	
	Args:
		method_code: The user's method implementation (just the body)
		method_signature: Optional method signature (default: public static void solve() { ... })
	
	Returns:
		Full Java code with Solution class and main method
	"""
	# Extract method signature from the first line if it looks like one
	lines = method_code.strip().split('\n')
	
	# Simple heuristic: if first line looks like a method signature (has 'public' or 'static' or contains '(')
	if lines and any(kw in lines[0] for kw in ['public', 'static', 'private', 'protected']) and '(' in lines[0]:
		# User provided full method signature
		full_code = '\n'.join(lines)
	else:
		# Wrap user code in a simple solve() method
		indented_code = '\n'.join(f"        {line}" if line.strip() else '' for line in lines)
		full_code = f"public static void solve() {{\n{indented_code}\n    }}"
	
	# Wrap in Solution class with main method for testing
	wrapped = f"""public class Solution {{
    {full_code}
    
    public static void main(String[] args) {{
        solve();
    }}
}}"""
	return wrapped

def _run_local(commands: list[str], cwd: Path, timeout: int, stdin_input: Optional[str] = None) -> Tuple[int, str, str]:
	proc = subprocess.Popen(commands, cwd=str(cwd), stdout=subprocess.PIPE, stderr=subprocess.PIPE, stdin=subprocess.PIPE, text=True)
	try:
		out, err = proc.communicate(input=stdin_input, timeout=timeout)
	except subprocess.TimeoutExpired:
		proc.kill()
		return -1, "", f"Execution timed out after {timeout} seconds"
	return proc.returncode, out, err

def _run_docker(commands: list[str], mount_dir: Path, timeout: int, stdin_input: Optional[str] = None) -> Tuple[int, str, str]:
	docker_cmd = [
		"docker","run","--rm",
		"--net","none",
		"--cpus","1",
		"--memory","512m",
		"--pids-limit","256",
		"-v", f"{str(mount_dir)}:/work",
		"-w","/work",
		"-i",  # Keep stdin open for input
		JAVA_DOCKER_IMAGE,
	] + commands
	return _run_local(docker_cmd, mount_dir, timeout, stdin_input)

def compile_java(filename: str, content: str) -> Tuple[bool, str, Path, str]:
	temp_dir = Path(tempfile.mkdtemp(prefix="beecode_"))
	try:
		src_path = _write_code(temp_dir, filename, content)
		# Use -d . to place .class files under the work dir matching packages
		if JAVA_USE_DOCKER:
			cmd = f"javac -d . {str(src_path.relative_to(temp_dir))}"
			code, out, err = _run_docker(["sh", "-lc", cmd], temp_dir, COMPILE_TIMEOUT)
		else:
			cmd = ["javac", "-d", ".", str(src_path)]
			code, out, err = _run_local(cmd, temp_dir, COMPILE_TIMEOUT)
		success = (code == 0)
		return success, (out or ""), temp_dir, (err or "")
	except Exception as e:
		shutil.rmtree(temp_dir, ignore_errors=True)
		return False, "", Path("."), str(e)

def run_java(main_class: str, work_dir: Path, stdin_input: Optional[str] = None) -> Tuple[bool, str, str]:
	"""Run the compiled Java class using the work_dir as classpath root."""
	try:
		# Use -cp . so classes in nested package dirs are found
		if JAVA_USE_DOCKER:
			cmd = f"java -cp . {main_class}"
			code, out, err = _run_docker(["sh", "-lc", cmd], work_dir, RUN_TIMEOUT, stdin_input)
		else:
			code, out, err = _run_local(["java", "-cp", ".", main_class], work_dir, RUN_TIMEOUT, stdin_input)
		return (code == 0), (out or ""), (err or "")
	finally:
		shutil.rmtree(work_dir, ignore_errors=True)


