from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException, Request
from sqlalchemy.orm import Session
from datetime import datetime
from typing import Optional
from ..database import get_db
from ..models import Submission
from ..schemas import SubmissionResponse
from .auth import get_current_user_id
from ..services.executor import compile_java, run_java, _detect_main_class, requires_stdin
from ..services.llm import explain_error
import re

router = APIRouter(tags=["submissions"])

# Store compilation results temporarily for interactive input (session-like)
_recent_compilations = {}  # Maps session_id -> (code, work_dir, main_class)

@router.post("/submit", response_model=SubmissionResponse)
async def submit_code(
	request: Request,
	db: Session = Depends(get_db),
	user_id: Optional[int] = Depends(get_current_user_id),
	file: Optional[UploadFile] = File(None),
	code_content_form: Optional[str] = Form(None),
	code_filename_form: Optional[str] = Form(None),
	stdin_input_form: Optional[str] = Form(None),
):
	code_content: Optional[str] = None
	code_filename: str = "Main.java"
	stdin_input: Optional[str] = None

	if file:
		if not file.filename.endswith(".java"):
			raise HTTPException(status_code=400, detail="Only .java files are supported")
		code_filename = file.filename
		code_content = (await file.read()).decode("utf-8", errors="ignore")
	elif code_content_form is not None:
		code_content = code_content_form
		code_filename = code_filename_form or code_filename
	else:
		# Try JSON body
		try:
			body = await request.json()
			if isinstance(body, dict):
				code_content = body.get("code_content")
				code_filename = body.get("code_filename") or code_filename
				stdin_input = body.get("stdin_input")
		except Exception:
			code_content = None
	
	# Get stdin input from form if provided
	if stdin_input_form is not None:
		stdin_input = stdin_input_form

	if not code_content:
		raise HTTPException(status_code=400, detail="No code provided")

	# Detect whether the program is likely to require stdin
	needs_input = requires_stdin(code_content)

	compile_success, compile_out, work_dir, compile_err = compile_java(code_filename, code_content)
	explanation_text = None
	runtime_success = False
	runtime_out = None

	if not compile_success:
		explanation_text = explain_error(compile_err or compile_out)
	else:
		# If program likely needs stdin but none provided, skip running and ask for input
		if needs_input and not stdin_input:
			runtime_success = False
			runtime_out = None
			explanation_text = "✓ Compilation successful! This program requires input.\n\nPlease enter the input values below and click 'Run' to execute."
			# Generate input prompts by scanning the code for common input-read calls.
			# Try to produce helpful prompts by:
			# 1) capturing preceding System.out.print/println("...") strings, or
			# 2) using the variable name assigned from the read call (e.g. int n = sc.nextInt())
			input_prompts = []
			# patterns map regex -> type - match all Scanner input methods
			# Using non-greedy patterns to catch all occurrences
			all_input_pattern = re.compile(
				r'(\.(?:nextInt|nextLong|nextDouble|nextFloat|next|nextLine)\s*\(|readLine\s*\()',
				re.MULTILINE
			)
			# Find ALL occurrences with their positions
			found = []
			for m in all_input_pattern.finditer(code_content):
				token = m.group(0)
				pos = m.start()
				end = m.end()
				# Determine type
				if '.nextInt' in token or '.nextLong' in token:
					typ = "integer"
				elif '.nextDouble' in token or '.nextFloat' in token:
					typ = "decimal"
				else:
					typ = "string"
				found.append((pos, end, typ, token))
			
			# Sort by position to process in order
			found.sort(key=lambda x: x[0])
			
			# helper regexes
			print_re = re.compile(r'System\.out\.(?:print|println|printf)\s*\(\s*"([^\"]+)"', re.MULTILINE | re.DOTALL)
			# We'll try to find nearby assignment variable names
			input_count = 0
			for pos, end, typ, token in found:
				input_count += 1
				prompt_text = None
				# search backward for a recent System.out.print(...) string literal
				search_window_start = max(0, pos - 400)
				window = code_content[search_window_start:pos]
				prints = list(print_re.finditer(window))
				if prints:
					prompt_text = prints[-1].group(1).strip()
				# if no printed prompt, try to find an assignment like `name = sc.nextLine()` nearby
				if not prompt_text:
					post_window = code_content[pos: pos + 120]
					full_window = code_content[max(0, pos-200):pos+120]
					# Look for assignment pattern before the input call - improved regex
					m1 = re.search(r'([A-Za-z_][A-Za-z0-9_]*)\s*=\s*[^;=\n]{0,300}' + re.escape(token), full_window, re.DOTALL)
					assign_match = None
					if m1:
						assign_match = m1.group(1)
					# Alternative: look backwards on same or previous lines
					if not assign_match:
						lines_before = code_content[max(0, pos-300):pos].split('\n')
						for line in reversed(lines_before[-3:]):  # Check last 3 lines
							m2 = re.search(r'([A-Za-z_][A-Za-z0-9_]*)\s*=', line)
							if m2:
								assign_match = m2.group(1)
								break
					if assign_match:
						prompt_text = f"Enter value for '{assign_match}'"
				# if still none, generate generic prompt
				if not prompt_text:
					prompt_text = "Enter input value:"
				input_prompts.append(prompt_text)
			# fallback: if nothing detected at all, provide a generic single prompt
			if not input_prompts:
				input_prompts = ["Enter input value:"]
			# Store compilation state for later execution with input
			main_class = _detect_main_class(code_filename, work_dir)
			_recent_compilations[str(id(work_dir))] = {
				"work_dir": work_dir,
				"main_class": main_class,
				"code_content": code_content,
			}
		else:
			main_class = _detect_main_class(code_filename, work_dir)
			runtime_success, runtime_out, runtime_err = run_java(main_class, work_dir, stdin_input)
			if not runtime_success:
				explanation_text = explain_error(runtime_err)
			else:
				explanation_text = "✓ No errors – program executed successfully."

	# Persist submission (we store results; needs_input is a transient UI hint)
	sub = Submission(
		user_id=user_id,
		code_filename=code_filename,
		code_content=code_content if user_id else None,
		compile_time=datetime.utcnow(),
		compile_success=bool(compile_success),
		runtime_success=bool(runtime_success),
		error_output=(compile_err if not compile_success else (None if runtime_success else (runtime_err if 'runtime_err' in locals() else None))),
		explanation_text=explanation_text,
		runtime_output=(None if not runtime_success else runtime_out),
	)
	db.add(sub)
	db.commit()
	db.refresh(sub)

	# Build response including transient needs_input flag
	response_data = {
		"id": sub.id,
		"compile_success": bool(compile_success),
		"runtime_success": bool(runtime_success),
		"error_output": (compile_err if not compile_success else (None if runtime_success else (runtime_err if 'runtime_err' in locals() else None))),
		"explanation_text": explanation_text,
		"runtime_output": (None if not runtime_success else runtime_out),
		"needs_input": bool(needs_input and not stdin_input),
		"input_prompts": (input_prompts if ('input_prompts' in locals() and needs_input and not stdin_input) else []),
		"submission_time": sub.submission_time,
	}
	return response_data


