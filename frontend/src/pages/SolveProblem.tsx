import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import Editor from '@monaco-editor/react'
import AnimatedButton from '../components/AnimatedButton'
import LoadingSkeleton from '../components/LoadingSkeleton'

interface Problem {
	id: number
	title: string
	description: string
	difficulty: string
	category: string
	points: number
	boilerplate_code: string | null
	examples: string // JSON
	test_cases: string // JSON
	created_at: string
}

interface Example {
	input: string
	output: string
}

interface TestCase {
	input: string
	output: string
}

export default function SolveProblem() {
	const { problemId } = useParams<{ problemId: string }>()
	const navigate = useNavigate()
	const editorRef = useRef<any>(null)
	
	const [problem, setProblem] = useState<Problem | null>(null)
	const [loading, setLoading] = useState(true)
	const [submitting, setSubmitting] = useState(false)
	const [compileLoading, setCompileLoading] = useState(false)
	const [runLoading, setRunLoading] = useState(false)
	const [compilerOutput, setCompilerOutput] = useState<string | null>(null)
	const [runtimeOutput, setRuntimeOutput] = useState<string | null>(null)
	const [explanationText, setExplanationText] = useState<string | null>(null)
	const [testResults, setTestResults] = useState<any[] | null>(null)
	const [stdinInput, setStdinInput] = useState<string>('')
	const [code, setCode] = useState('')
	const [examples, setExamples] = useState<Example[]>([])
	const [testCases, setTestCases] = useState<TestCase[]>([])
	const [result, setResult] = useState<any>(null)
	const [showResult, setShowResult] = useState(false)
	const [submissionMessage, setSubmissionMessage] = useState<string | null>(null)
	const [splitView, setSplitView] = useState(true)
	const [editorTheme, setEditorTheme] = useState<'vs' | 'vs-dark' | 'hc-black' | 'hc-light'>('vs-dark')

	useEffect(() => {
		function applyTheme() {
			if (document.documentElement.classList.contains('dark')) setEditorTheme('vs-dark')
			else setEditorTheme('vs')
		}
		applyTheme()
		function onStorage(e: StorageEvent) {
			if (e.key === 'theme') applyTheme()
		}
		window.addEventListener('storage', onStorage)
		return () => window.removeEventListener('storage', onStorage)
	}, [])

	useEffect(() => {
		fetchProblem()
	}, [problemId])

	async function fetchProblem() {
		try {
			setLoading(true)
			const response = await api.get(`/problems/${problemId}`)
			const problemData = response.data
			setProblem(problemData)
			
			// Parse examples and test cases
			try {
				const examplesParsed = JSON.parse(problemData.examples)
				setExamples(examplesParsed)
			} catch {
				setExamples([])
			}

			try {
				const testCasesParsed = JSON.parse(problemData.test_cases)
				setTestCases(testCasesParsed)
			} catch {
				setTestCases([])
			}

			// Set boilerplate code or default
			if (problemData.boilerplate_code) {
				setCode(problemData.boilerplate_code)
			} else {
				setCode('public class Solution {\n    // Write your solution here\n}\n')
			}
		} catch (error) {
			console.error('Failed to fetch problem:', error)
		} finally {
			setLoading(false)
		}
	}

	async function submitSolution() {
		if (!problemId || !code) return

		setSubmitting(true)
		try {
			const response = await api.post('/problems/solve', {
				problem_id: parseInt(problemId),
				code_content: code,
			})
			
			setResult(response.data)
			setShowResult(true)
			// show transient submission success message
			setSubmissionMessage('Submission successful')
			setTimeout(() => setSubmissionMessage(null), 3000)
			// update local stats/achievements (pass problemId)
			updateLocalStats(parseInt(problemId), response.data)
		} catch (error: any) {
			setResult({
				error: error?.response?.data?.detail || 'Submission failed',
				is_solved: false,
			})
			setShowResult(true)
		} finally {
			setSubmitting(false)
		}
	}

function updateLocalStats(pid: number | null, responseData: any) {
	const storedUser = localStorage.getItem('username')
	if (!storedUser) return
	// increment total submissions
	const keySub = `user_total_submissions_${storedUser}`
	const keySucc = `user_successful_submissions_${storedUser}`
	const keySolved = `user_total_problems_${storedUser}`
	const keyPoints = `user_points_${storedUser}`
	const prevSub = parseInt(localStorage.getItem(keySub) || '0')
	localStorage.setItem(keySub, String(prevSub + 1))
	// If solved, award success/points only once per problem
	if (responseData && responseData.is_solved) {
		const solvedKey = `solved_problem_${storedUser}_${pid}`
		if (!localStorage.getItem(solvedKey)) {
			const prevSucc = parseInt(localStorage.getItem(keySucc) || '0')
			localStorage.setItem(keySucc, String(prevSucc + 1))
			const prevSolved = parseInt(localStorage.getItem(keySolved) || '0')
			localStorage.setItem(keySolved, String(prevSolved + 1))
			if (typeof responseData.points_earned === 'number') {
				const prevPoints = parseInt(localStorage.getItem(keyPoints) || '0')
				localStorage.setItem(keyPoints, String(prevPoints + responseData.points_earned))
			}
			// mark this problem as solved for this user to prevent duplicate rewards
			localStorage.setItem(solvedKey, 'true')
		}
	} else {
		// if not solved but points were provided for some reason, do not award
	}
	// mark first submission achievement (based on submissions count)
	const achKey = `achievement_first_submission_${storedUser}`
	if (!localStorage.getItem(achKey)) {
		localStorage.setItem(achKey, 'true')
	}
}


// Compile only: show compiler output section
async function handleCompile() {
    if (!problemId || !code) return
    setCompileLoading(true)
    // Clear old outputs
    setCompilerOutput(null)
    setRuntimeOutput(null)
    setExplanationText(null)
    setTestResults(null)
    try {
        const compileRes = await api.post('/submit', {
            code_content: code,
            code_filename: 'Solution.java',
            compile_only: true,
        })
        const compileError = compileRes.data.error_output || compileRes.data.compile_output || ''
        if (compileError && compileError.trim().length > 0) {
            // Show compilation errors
            setCompilerOutput(compileError)
        } else {
            // Show success message
            setCompilerOutput('Compilation Successful')
        }
    } catch (err: any) {
        const msg = err?.response?.data?.detail || err.message || 'Compilation failed'
        setCompilerOutput(msg)
    } finally {
        setCompileLoading(false)
    }
}

// Run only: execute compiled program and show output & explanation
async function handleRun() {
    if (!problemId || !code) return
    setRunLoading(true)
    // Clear old run outputs (but keep compiler output)
    setRuntimeOutput(null)
    setExplanationText(null)
    setTestResults(null)
    setShowResult(false)
    try {
        const runRes = await api.post('/problems/solve', {
            problem_id: parseInt(problemId),
            code_content: code,
        })
        const data = runRes.data
        setResult(data)
        setShowResult(true)
        // Populate run outputs
        if (data.test_case_results) setTestResults(data.test_case_results)
        setRuntimeOutput(data.runtime_output || null)
        setExplanationText(data.explanation_text || null)
        // update local stats/achievements
        updateLocalStats(parseInt(problemId), data)
    } catch (err: any) {
        const msg = err?.response?.data?.detail || err.message || 'Run failed'
        setRuntimeOutput(msg)
    } finally {
        setRunLoading(false)
    }
}

	function resetCode() {
		if (problem?.boilerplate_code) {
			setCode(problem.boilerplate_code)
		} else {
			setCode('')
		}
	}

	function getDifficultyColor(difficulty: string) {
		switch (difficulty) {
			case 'Easy':
				return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
			case 'Medium':
				return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
			case 'Hard':
				return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
			default:
				return 'bg-gray-100 text-gray-800'
		}
	}

	if (loading) {
		return (
			<div className="flex items-center justify-center min-h-screen bg-white dark:bg-gray-900">
				<LoadingSkeleton lines={8} />
			</div>
		)
	}

	if (!problem) {
		return (
			<div className="flex items-center justify-center min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
				<div className="text-center">
					<h1 className="text-2xl font-bold mb-4">Problem Not Found</h1>
					<AnimatedButton onClick={() => navigate('/problems')} className="px-6 py-2">
						Back to Problems
					</AnimatedButton>
				</div>
			</div>
		)
	}

	return (
		<div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
			<div className="max-w-7xl mx-auto px-4 py-6">
				{/* Header with Problem Title */}
				<div className="mb-6 pb-6 border-b dark:border-gray-700">
					<div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
						<div className="flex-1">
						<h1 className="text-3xl font-bold mb-4">{problem.title}</h1>
						
						{/* Problem Description with better formatting */}
						<div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg mb-6 border border-gray-200 dark:border-gray-700">
							<div className="text-gray-700 dark:text-gray-300 space-y-4 text-base leading-relaxed whitespace-pre-wrap break-words font-medium">
								{problem.description}
							</div>
						</div>
						
							<div className="flex gap-3 flex-wrap">
								<span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(problem.difficulty)}`}>
									{problem.difficulty}
								</span>
								<span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
									{problem.category}
								</span>
								<span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
									+{problem.points} points
								</span>
							</div>
						</div>
						<AnimatedButton onClick={() => navigate('/problems')} className="px-4 py-2 text-sm">
							← Back
						</AnimatedButton>
					</div>
				</div>

				<div className={splitView ? 'grid grid-cols-1 lg:grid-cols-2 gap-6' : ''}>
					{/* Problem Details Section */}
					<div className={splitView ? '' : 'mb-6'}>
						{/* Examples */}
						<div className="mb-6">
							<h2 className="text-xl font-bold mb-3">Examples</h2>
							<div className="space-y-3">
								{examples.length > 0 ? (
									examples.map((example, idx) => (
										<div key={idx} className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border dark:border-gray-700">
											<p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">Example {idx + 1}</p>
											<div className="space-y-2 font-mono text-sm">
												<div>
													<span className="text-gray-600 dark:text-gray-400">Input:</span>
													<p className="text-gray-900 dark:text-white break-words">{example.input}</p>
												</div>
												<div>
													<span className="text-gray-600 dark:text-gray-400">Output:</span>
													<p className="text-gray-900 dark:text-white break-words">{example.output}</p>
												</div>
											</div>
										</div>
									))
								) : (
									<p className="text-gray-500 dark:text-gray-400">No examples available</p>
								)}
							</div>
						</div>

						{/* Test Cases Preview */}
						<div>
							<h2 className="text-xl font-bold mb-3">Test Cases ({testCases.length})</h2>
							<div className="space-y-2">
								{testCases.length > 0 ? (
									<div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border dark:border-gray-700 max-h-[300px] overflow-y-auto">
										{testCases.map((test, idx) => (
											<div key={idx} className="text-sm font-mono mb-2 pb-2 border-b dark:border-gray-700 last:border-0">
												<p className="text-gray-600 dark:text-gray-400">Input: {test.input}</p>
												<p className="text-gray-600 dark:text-gray-400">Output: {test.output}</p>
											</div>
										))}
									</div>
								) : (
									<p className="text-gray-500 dark:text-gray-400">No test cases available</p>
								)}
							</div>
						</div>
					</div>

					{/* Code Editor Section */}
					<div className={splitView ? '' : 'mb-6'}>
						<div className="mb-4 flex gap-2 flex-wrap">
							<AnimatedButton onClick={submitSolution} disabled={submitting} className="px-4 py-2 text-sm">
								{submitting ? 'Submitting...' : '✓ Submit Solution'}
							</AnimatedButton>
							{submissionMessage && (
								<div className="ml-3 text-sm text-green-600 dark:text-green-400 font-medium">{submissionMessage}</div>
							)}
							<AnimatedButton onClick={handleCompile} disabled={compileLoading} className="px-4 py-2 text-sm bg-indigo-500 hover:bg-indigo-600">
								{compileLoading ? 'Compiling...' : 'Compile'}
							</AnimatedButton>
							<AnimatedButton onClick={handleRun} disabled={runLoading} className="px-4 py-2 text-sm bg-green-500 hover:bg-green-600">
								{runLoading ? 'Running...' : 'Run'}
							</AnimatedButton>
							<button
								onClick={resetCode}
								className="px-4 py-2 text-sm rounded-md border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
							>
								↻ Reset Code
							</button>
							<label className="flex items-center gap-2 text-sm border rounded-md px-3 py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700">
								<input
									type="checkbox"
									checked={splitView}
									onChange={(e) => setSplitView(e.target.checked)}
									className="rounded"
								/>
								Split View
							</label>
						</div>

						{/* Stdin input for Run */}
						<div className="mb-4">
							<label className="block text-sm font-medium mb-1">Custom Input (stdin) - optional</label>
							<textarea value={stdinInput} onChange={(e) => setStdinInput(e.target.value)} placeholder="Enter input values (one per line)" className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm font-mono dark:bg-gray-800 dark:text-white min-h-[80px]" />
						</div>

						{/* Editor */}
						<div className="border rounded-lg overflow-hidden dark:border-gray-700 bg-gray-900 h-[500px]">
							<Editor
								height="500px"
								defaultLanguage="java"
								theme={editorTheme}
								value={code}
								onChange={(value) => setCode(value ?? '')}
								options={{
									minimap: { enabled: false },
									fontSize: 13,
									lineNumbers: 'on',
									automaticLayout: true,
								}}
							/>
						</div>

						{/* Result Display */}
						{showResult && result && (
							<div className="mt-6 border rounded-lg p-4 dark:border-gray-700">
								<div className="flex items-center justify-between mb-4">
									<h3 className="font-bold text-lg">
										{result.is_solved ? '✓ Accepted!' : '✗ Not Accepted'}
									</h3>
									<button
										onClick={() => setShowResult(false)}
										className="text-gray-500 hover:text-gray-700 dark:text-gray-400"
									>
										✕
									</button>
								</div>

								{result.error ? (
									<p className="text-red-600 dark:text-red-400">{result.error}</p>
								) : (
									<div className="space-y-4 text-sm">
										<div>
											<p>
												<span className="font-semibold">Test Cases: </span>
												{result.passed_test_cases} / {result.total_test_cases} passed
											</p>
											<p>
												<span className="font-semibold">Points: </span>
												+{result.points_earned}
											</p>
											{result.execution_time && (
												<p>
													<span className="font-semibold">Execution Time: </span>
													{result.execution_time.toFixed(2)}ms
												</p>
											)}
										</div>
										{/* Per-test case breakdown if available */}
										{testResults && testResults.length > 0 && (
											<div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
												<p className="font-semibold mb-2">Test Case Results</p>
												<div className="space-y-2 max-h-60 overflow-y-auto">
													{testResults.map((t, i) => (
														<div key={i} className={`p-2 rounded ${t.passed ? 'bg-green-50 dark:bg-green-900' : 'bg-red-50 dark:bg-red-900'}`}>
															<p className="text-xs font-mono">Input: {t.input}</p>
															<p className="text-xs font-mono">Expected: {t.expected}</p>
															<p className="text-xs font-mono">Actual: {t.actual}</p>
															<p className="text-xs font-semibold">{t.passed ? 'Passed' : 'Failed'}</p>
														</div>
													))}
												</div>
											</div>
										)}
										{result.is_solved && (
											<p className="mt-4 p-3 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded">
												🎉 Congratulations! You solved this problem!
											</p>
										)}
									</div>
								)}
							</div>
						)}
					</div>

					{/* Run / Compile Outputs */}
					<div className={splitView ? '' : 'mt-6 space-y-3'}>
						{/* Compiler Output Section */}
						<div>
							<h3 className="font-semibold text-sm mb-2 dark:text-gray-300">Compiler Output</h3>
							{compileLoading && (
								<div className="text-xs text-gray-500 dark:text-gray-400 italic">Compiling... please wait</div>
							)}
							{compilerOutput ? (
								<div className={`rounded-lg p-3 border dark:border-gray-700 font-mono text-xs whitespace-pre-wrap ${
									compilerOutput === 'Compilation Successful' 
										? 'bg-green-50 dark:bg-green-900 text-green-800 dark:text-green-200' 
										: 'bg-red-50 dark:bg-red-900 text-red-700 dark:text-red-300'
								}`}>
									{compilerOutput}
								</div>
							) : (
								<div className="text-xs text-gray-400 dark:text-gray-500 italic p-2">Click "Compile" to check syntax</div>
							)}
						</div>

						{/* Output & Explanation Section */}
						<div>
							<h3 className="font-semibold text-sm mb-2 dark:text-gray-300">Output & Explanation</h3>
							{runLoading && (
								<div className="text-xs text-gray-500 dark:text-gray-400 italic">Running... please wait</div>
							)}
							{runtimeOutput || explanationText ? (
								<div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 border dark:border-gray-700 text-xs font-mono space-y-2">
									{runtimeOutput && (
										<div>
											<p className="font-semibold text-gray-700 dark:text-gray-300 mb-1">Output:</p>
											<pre className="whitespace-pre-wrap text-gray-900 dark:text-gray-100 break-words">{runtimeOutput}</pre>
										</div>
									)}
									{explanationText && (
										<div className="border-t dark:border-gray-700 pt-2 mt-2">
											<p className="font-semibold text-gray-700 dark:text-gray-300 mb-1">Explanation:</p>
											<pre className="whitespace-pre-wrap text-gray-700 dark:text-gray-300 break-words">{explanationText}</pre>
										</div>
									)}
								</div>
							) : (
								<div className="text-xs text-gray-400 dark:text-gray-500 italic p-2">Click "Run" to execute</div>
							)}
						</div>

						{/* Test Results (if available) */}
						{testResults && testResults.length > 0 && (
							<div>
								<h3 className="font-semibold text-sm mb-2 dark:text-gray-300">Test Case Results</h3>
								<div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg border dark:border-gray-700 max-h-60 overflow-y-auto">
									<div className="space-y-2 text-xs">
										{testResults.map((t, i) => (
											<div key={i} className={`p-2 rounded ${t.passed ? 'bg-green-50 dark:bg-green-900' : 'bg-red-50 dark:bg-red-900'}`}>
												<p className="font-mono text-xs mb-1"><span className="font-semibold">Test {i + 1}:</span> {t.passed ? '✓ PASSED' : '✗ FAILED'}</p>
												<p className="font-mono text-xs text-gray-700 dark:text-gray-300">Input: {t.input}</p>
												<p className="font-mono text-xs text-gray-700 dark:text-gray-300">Expected: {t.expected}</p>
												<p className="font-mono text-xs text-gray-700 dark:text-gray-300">Actual: {t.actual}</p>
											</div>
										))}
									</div>
								</div>
							</div>
						)}
					</div>
				</div>
			</div>
		</div>
	)
}
