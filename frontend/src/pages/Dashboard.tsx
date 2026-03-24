import { useRef, useState, useEffect } from 'react'
import { api, SubmitResponse } from '../lib/api'
import Editor from '@monaco-editor/react'

export default function Dashboard() {
	const editorInstance = useRef<any>(null)
	const [compileLoading, setCompileLoading] = useState(false)
	const [runLoading, setRunLoading] = useState(false)
	const [runEnabled, setRunEnabled] = useState(false)
	const [needsInput, setNeedsInput] = useState(false)
	const [compilerOutput, setCompilerOutput] = useState<string | null>(null)
	const [explanation, setExplanation] = useState<string | null>(null)
	const [runtimeOutput, setRuntimeOutput] = useState<string | null>(null)
	const [executionTime, setExecutionTime] = useState<number | null>(null)
	const [filename, setFilename] = useState('Main.java')
	const [fileUploading, setFileUploading] = useState(false)
	const [code, setCode] = useState<string>('')
	const [stdinInput, setStdinInput] = useState<string>('')
	const [uiError, setUiError] = useState<string | null>(null)
	const [compiledSuccessfully, setCompiledSuccessfully] = useState(false)
	const [inputPrompts, setInputPrompts] = useState<string[]>([])
	const [collectedInputs, setCollectedInputs] = useState<string[]>([])
	const [currentPromptIndex, setCurrentPromptIndex] = useState(0)
	const promptInputRef = useRef<HTMLInputElement | null>(null)
	const [splitView, setSplitView] = useState(true)
	const [editorTheme, setEditorTheme] = useState<'vs' | 'vs-dark' | 'hc-black' | 'hc-light'>('vs-dark')
	const [showWelcome, setShowWelcome] = useState(false)
	// token presence indicates logged-in user
	const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
	const username = typeof window !== 'undefined' ? localStorage.getItem('username') : null

	// Load code from history if continuing
	useEffect(() => {
		const continueCode = localStorage.getItem('continueCode')
		const continueFilename = localStorage.getItem('continueFilename')
		if (continueCode) {
			setCode(continueCode)
			if (continueFilename) {
				setFilename(continueFilename)
			}
			localStorage.removeItem('continueCode')
			localStorage.removeItem('continueFilename')
		}
	}, [])

	// Check if user just logged in and show welcome banner
	useEffect(() => {
		const shouldShowWelcome = localStorage.getItem('showWelcome') === 'true'
		if (shouldShowWelcome) {
			setShowWelcome(true)
			localStorage.removeItem('showWelcome')
			// Auto-dismiss after 5 seconds
			setTimeout(() => setShowWelcome(false), 5000)
		}
	}, [])

	// autofocus the prompt input when prompt index changes
	useEffect(() => {
		if (needsInput && inputPrompts && inputPrompts.length > 0) {
			setTimeout(() => {
				try { promptInputRef.current?.focus() } catch { }
			}, 50)
		}
	}, [currentPromptIndex, needsInput, inputPrompts])

	function handleEditorMount(editor: any) {
		editorInstance.current = editor
	}

	function loadEditorSettings() {
		const savedTheme = localStorage.getItem('editorTheme') as 'vs' | 'vs-dark' | 'hc-black' | 'hc-light' || 'vs-dark'
		setEditorTheme(savedTheme)
	}

	function downloadCode() {
		const element = document.createElement('a')
		const file = new Blob([code], { type: 'text/plain' })
		element.href = URL.createObjectURL(file)
		element.download = filename
		document.body.appendChild(element)
		element.click()
		document.body.removeChild(element)
	}

	function shareAsGist() {
		const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=YOUR_CLIENT_ID&scope=gist`
		alert('Feature coming soon! This would open GitHub OAuth to create a Gist.')
		// TODO: Implement GitHub Gist integration
	}

	async function compileOnly() {
		setCompileLoading(true)
		setRunLoading(false)
		setNeedsInput(false)
		setCompilerOutput(null)
		setExplanation(null)
		setRuntimeOutput(null)
		setExecutionTime(null)
		setStdinInput('')
		setUiError(null)
		const startTime = performance.now()
		try {
			const content = code || ''
			const res = await api.post<SubmitResponse>('/submit', {
				code_content: content,
				code_filename: filename || 'Main.java',
				stdin_input: undefined,
			})
			const endTime = performance.now()
			setExecutionTime(Math.round((endTime - startTime) * 100) / 100)
			
			setCompilerOutput(res.data.error_output || null)
			setExplanation(res.data.explanation_text || null)
			setRuntimeOutput(null)
			
			if (res.data.compile_success) {
				setRunEnabled(true)
				setCompiledSuccessfully(true)
				const ni = res.data.needs_input || false
				setNeedsInput(ni)
				if (ni) {
					const prompts = (res.data.input_prompts && res.data.input_prompts.length) ? res.data.input_prompts : ["Enter input value:"]
					setInputPrompts(prompts)
					setCollectedInputs(Array(prompts.length).fill(''))
					setCurrentPromptIndex(0)
					setCompilerOutput(res.data.explanation_text || 'Compilation successful! This program requires input.')
				}
			} else {
				setRunEnabled(false)
				setCompiledSuccessfully(false)
				setNeedsInput(false)
			}
		} catch (e: any) {
			const msg = e?.response?.data?.detail || 'Compilation failed'
			setCompilerOutput(msg)
			setUiError(msg)
			setRunEnabled(false)
			setCompiledSuccessfully(false)
		} finally {
			setCompileLoading(false)
		}
	}

	async function runWithInput() {
		if (!compiledSuccessfully) {
			setUiError('Please compile the code first by clicking "Compile"')
			return
		}

		setRunLoading(true)
		setRuntimeOutput(null)
		setExplanation(null)
		setExecutionTime(null)
		setUiError(null)
		const startTime = performance.now()
		try {
			const content = code || ''
			let stdinToSend: string | undefined = undefined
			if (inputPrompts && inputPrompts.length > 0) {
				if (collectedInputs.some(v => v === '')) {
					setUiError('Please fill all input prompts before running')
					setRunLoading(false)
					return
				}
				stdinToSend = collectedInputs.join('\n')
			} else {
				stdinToSend = stdinInput || undefined
			}
			const res = await api.post<SubmitResponse>('/submit', {
				code_content: content,
				code_filename: filename || 'Main.java',
				stdin_input: stdinToSend,
			})
			const endTime = performance.now()
			setExecutionTime(Math.round((endTime - startTime) * 100) / 100)
			
			setRuntimeOutput(res.data.runtime_output || null)
			if (res.data.error_output && !res.data.runtime_success) {
				setExplanation(res.data.explanation_text || 'Runtime error occurred')
			} else if (res.data.runtime_success) {
				setExplanation('✓ Program executed successfully')
			}
		} catch (e: any) {
			const msg = e?.response?.data?.detail || 'Execution failed'
			setRuntimeOutput(msg)
			setUiError(msg)
		} finally {
			setRunLoading(false)
		}
	}

	async function uploadFile(e: React.ChangeEvent<HTMLInputElement>) {
		const file = e.target.files?.[0]
		if (!file) return
		setFileUploading(true)
		setUiError(null)
		try {
			const text = await file.text()
			setCode(text)
			setFilename(file.name)
			setCompiledSuccessfully(false)
			setRunEnabled(false)
			setCompilerOutput(null)
			setExplanation(null)
			setRuntimeOutput(null)
			setNeedsInput(false)
			setStdinInput('')
			setExecutionTime(null)
		} catch (e: any) {
			const msg = e?.response?.data?.detail || 'Upload failed'
			setCompilerOutput(msg)
			setUiError(msg)
		} finally {
			setFileUploading(false)
		}
	}

	async function pasteFromClipboard() {
		try {
			const text = await navigator.clipboard.readText()
			if (!text) {
				setUiError('Clipboard is empty or access denied. Try Ctrl+V or allow clipboard in browser.')
				return
			}
			setCode(text)
			setCompiledSuccessfully(false)
			setRunEnabled(false)
			setCompilerOutput(null)
			setExplanation(null)
			setRuntimeOutput(null)
			setNeedsInput(false)
			setStdinInput('')
			setExecutionTime(null)
		} catch {
			setUiError('Clipboard access denied by browser. Click into editor and press Ctrl+V.')
		}
	}

	return (
		<div className="mx-auto max-w-7xl px-4 py-6 bg-white dark:bg-gray-900 text-gray-900 dark:text-white min-h-screen">
			<div className="flex flex-col gap-4">
				{/* Welcome Banner */}
				{showWelcome && (
					<div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 rounded-lg shadow-lg animate-pulse">
						<h2 className="text-lg font-bold">Welcome, {username}! 👋</h2>
						<p className="text-sm mt-1">You're now logged in. Start writing code or explore problems!</p>
					</div>
				)}

				{/* Controls */}
				<div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center flex-wrap">
					<div className="flex items-center gap-2">
						<label className="text-sm text-gray-700 dark:text-gray-300">Filename</label>
						<input value={filename} onChange={e => setFilename(e.target.value)} className="border rounded-md px-2 py-1 text-sm dark:bg-gray-700 dark:border-gray-600" />
					</div>
					<div className="flex gap-2">
						<button onClick={compileOnly} disabled={compileLoading} className="rounded-md bg-indigo-600 px-4 py-2 text-white text-sm hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2">
							{compileLoading ? (
								<>
									<svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10" opacity="0.25"/><path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/></svg>
									Compiling...
								</>
							) : (
								'Compile'
							)}
						</button>
						<button disabled={!runEnabled || runLoading} onClick={runWithInput} className="rounded-md bg-emerald-600 px-4 py-2 text-white text-sm disabled:opacity-50 hover:bg-emerald-700 flex items-center gap-2">
							{runLoading ? (
								<>
									<svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10" opacity="0.25"/><path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/></svg>
									Running...
								</>
							) : (
								'Run'
							)}
						</button>
						<button onClick={pasteFromClipboard} className="rounded-md border px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700">
							Paste
						</button>
						<label className="inline-flex items-center gap-2 text-sm border rounded-md px-3 py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700">
							<input type="file" accept=".java" onChange={uploadFile} className="hidden" />
							{fileUploading ? 'Uploading...' : 'Upload'}
						</label>
					</div>
					<button onClick={downloadCode} title="Download code as file" className="rounded-md border px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700">
						⬇️ Download
					</button>
					<button onClick={shareAsGist} title="Share as GitHub Gist" className="rounded-md border px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700">
						🔗 Share
					</button>
					<label className="flex items-center gap-2 text-sm cursor-pointer">
						<input
							type="checkbox"
							checked={splitView}
							onChange={(e) => setSplitView(e.target.checked)}
							className="rounded"
						/>
						Split View
					</label>
				</div>

				{/* Error Message */}
				{uiError && <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900 p-2 rounded">{uiError}</div>}

				{/* Editor */}
				<div className="h-[420px] border rounded-md overflow-hidden dark:border-gray-600">
					<Editor
						height="420px"
						defaultLanguage="java"
						theme={editorTheme}
						value={code}
						onChange={(v) => {
							setCode(v ?? '')
							setCompiledSuccessfully(false)
							setRunEnabled(false)
							setCompilerOutput(null)
							setExplanation(null)
							setRuntimeOutput(null)
							setNeedsInput(false)
							setStdinInput('')
							setExecutionTime(null)
						}}
						onMount={handleEditorMount}
						options={{ minimap: { enabled: false } }}
					/>
				</div>

				{/* Output Panels */}
				{splitView ? (
					<div className="grid sm:grid-cols-2 gap-4">
						<div className="border rounded-md p-3 dark:border-gray-600 dark:bg-gray-800">
							<h3 className="font-semibold mb-2 flex items-center justify-between">
								<span>Compiler Output</span>
								{executionTime !== null && <span className="text-xs font-normal text-gray-500 dark:text-gray-400">⏱️ {executionTime}ms</span>}
							</h3>
							<pre className="whitespace-pre-wrap text-sm text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-gray-900 p-2 rounded max-h-[300px] overflow-auto">{compilerOutput || '(no output)'}</pre>
							{needsInput && (
								<div className="mt-3">
									<h4 className="font-medium mb-2">Program Input</h4>
									{inputPrompts && inputPrompts.length > 0 ? (
										<div>
											<div className="mb-2 text-sm text-gray-700 dark:text-gray-300">{inputPrompts[currentPromptIndex]}</div>
											<input
												ref={promptInputRef}
												value={collectedInputs[currentPromptIndex] ?? ''}
												onChange={(e) => {
												const copy = [...collectedInputs]
												copy[currentPromptIndex] = e.target.value
												setCollectedInputs(copy)
												}}
												onKeyDown={(e) => {
													if (e.key === 'Enter') {
														e.preventDefault()
														const val = (e.target as HTMLInputElement).value.trim()
														if (!val) {
															setUiError('Please enter a value before pressing Enter')
															return
														}
														setUiError(null)
														if (currentPromptIndex < inputPrompts.length - 1) {
															setCurrentPromptIndex(i => Math.min(inputPrompts.length - 1, i+1))
														} else {
														// last prompt — run automatically
														runWithInput()
														}
													}
												}}
												className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm font-mono dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-400"
												placeholder={inputPrompts[currentPromptIndex] || 'Enter value'}
												/>
											<div className="flex gap-2 mt-3">
												<button onClick={() => setCurrentPromptIndex(i => Math.max(0, i-1))} disabled={currentPromptIndex === 0} className="rounded-md border px-3 py-2 text-sm disabled:opacity-50 dark:border-gray-600 dark:hover:bg-gray-700">Previous</button>
												{currentPromptIndex < inputPrompts.length - 1 ? (
													<button onClick={() => setCurrentPromptIndex(i => Math.min(inputPrompts.length - 1, i+1))} className="rounded-md bg-indigo-600 px-3 py-2 text-white text-sm hover:bg-indigo-700">Next</button>
												) : (
													<span className="text-sm text-gray-600 dark:text-gray-400 self-center">All collected — click <strong>Run</strong></span>
												)}
											</div>
										</div>
									) : (
										<textarea value={stdinInput} onChange={(e) => setStdinInput(e.target.value)} placeholder="Enter input values (one per line)" className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm font-mono dark:bg-gray-700 dark:text-white min-h-[100px] focus:ring-2 focus:ring-indigo-400" />
									)}
								</div>
							)}
						</div>
						<div className="border rounded-md p-3 dark:border-gray-600 dark:bg-gray-800">
							<h3 className="font-semibold mb-2">Output & Explanation</h3>
							{runtimeOutput && (
								<div className="mb-3">
									<p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Runtime Output:</p>
									<pre className="whitespace-pre-wrap text-sm text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-gray-900 p-2 rounded max-h-[150px] overflow-auto">{runtimeOutput}</pre>
								</div>
							)}
							{explanation && (
								<div>
									<p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Explanation:</p>
									<pre className="whitespace-pre-wrap text-sm text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-gray-900 p-2 rounded max-h-[150px] overflow-auto">{explanation}</pre>
								</div>
							)}
							{!runtimeOutput && !explanation && <p className="text-gray-500 dark:text-gray-400 text-sm">(no output yet)</p>}
						</div>
					</div>
				) : (
					<div className="border rounded-md p-3 dark:border-gray-600 dark:bg-gray-800">
						<div className="space-y-4">
							<div>
								<h3 className="font-semibold mb-2 flex items-center justify-between">
									<span>Compiler Output</span>
									{executionTime !== null && <span className="text-xs font-normal text-gray-500 dark:text-gray-400">⏱️ {executionTime}ms</span>}
								</h3>
								<pre className="whitespace-pre-wrap text-sm text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-gray-900 p-2 rounded max-h-[200px] overflow-auto">{compilerOutput || '(no output)'}</pre>
							</div>
							{runtimeOutput && (
								<div>
									<h3 className="font-semibold mb-2">Runtime Output</h3>
									<pre className="whitespace-pre-wrap text-sm text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-gray-900 p-2 rounded max-h-[200px] overflow-auto">{runtimeOutput}</pre>
								</div>
							)}
							{explanation && (
								<div>
									<h3 className="font-semibold mb-2">Explanation</h3>
									<pre className="whitespace-pre-wrap text-sm text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-gray-900 p-2 rounded max-h-[200px] overflow-auto">{explanation}</pre>
								</div>
							)}
						</div>
					</div>
				)}
				{!token && <div className="text-xs text-gray-600 dark:text-gray-400">💡 Tip: Register to save your submissions and track your progress!</div>}
			</div>
		</div>
	)
}


