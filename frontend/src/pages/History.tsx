import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { toDisplayString } from '../lib/outputUtils'
import { Link, useNavigate } from 'react-router-dom'

type HistoryItem = {
	id: number
	code_filename?: string | null
	compile_success: boolean
	runtime_success: boolean
	submission_time: string
}

type SubmissionDetail = {
	id: number
	code_filename?: string | null
	code_content?: string | null
	compile_success: boolean
	runtime_success: boolean
	error_output?: string | null
	explanation_text?: string | null
	runtime_output?: string | null
	submission_time: string
}

export default function History() {
	const [items, setItems] = useState<HistoryItem[] | null>(null)
	const [selectedSubmission, setSelectedSubmission] = useState<SubmissionDetail | null>(null)
	const [error, setError] = useState<string | null>(null)
	const [loading, setLoading] = useState(false)
	const navigate = useNavigate()

	useEffect(() => {
		;(async () => {
			try {
				const { data } = await api.get<HistoryItem[]>('/history')
				setItems(data)
			} catch (e: any) {
				setError(e?.response?.data?.detail || 'Failed to load history')
			}
		})()
	}, [])

	const loadSubmissionDetails = async (submissionId: number) => {
		try {
			setLoading(true)
			const { data } = await api.get<SubmissionDetail>(`/submission/${submissionId}`)
			setSelectedSubmission(data)
		} catch (e: any) {
			setError(e?.response?.data?.detail || 'Failed to load submission details')
		} finally {
			setLoading(false)
		}
	}

	const continueEditing = (submission: SubmissionDetail) => {
		// Store the code in session/state and navigate to dashboard
		// We'll use localStorage to pass the code to the dashboard
		localStorage.setItem('continueCode', submission.code_content || '')
		localStorage.setItem('continueFilename', submission.code_filename || 'Main.java')
		navigate('/dashboard')
	}

	if (error) {
		return <div className="mx-auto max-w-5xl px-4 py-6 text-red-600 dark:text-red-400">{error}</div>
	}

	if (!items) {
		return <div className="mx-auto max-w-5xl px-4 py-6 dark:text-white">Loading...</div>
	}

	if (items.length === 0) {
		return <div className="mx-auto max-w-5xl px-4 py-6 dark:text-white">No submissions yet. <Link to="/dashboard" className="text-indigo-600">Start coding</Link></div>
	}

	return (
		<div className="mx-auto max-w-6xl px-4 py-6 dark:text-white">
			<h1 className="text-3xl font-bold mb-6">Your Coding History 📝</h1>
			
			<div className="grid md:grid-cols-3 gap-6">
				{/* History Table */}
				<div className="md:col-span-2">
					<div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg">
						<table className="min-w-full text-sm">
							<thead className="bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
								<tr>
									<th className="text-left px-4 py-3 font-semibold">Submission Time</th>
									<th className="text-left px-4 py-3 font-semibold">File</th>
									<th className="text-left px-4 py-3 font-semibold">Status</th>
									<th className="text-left px-4 py-3 font-semibold">Action</th>
								</tr>
							</thead>
							<tbody>
								{items.map((item, idx) => (
									<tr key={item.id} className={`border-t border-gray-200 dark:border-gray-700 ${idx % 2 === 0 ? 'bg-white dark:bg-gray-900' : 'bg-gray-50 dark:bg-gray-800'} hover:bg-gray-100 dark:hover:bg-gray-700 transition`}>
										<td className="px-4 py-3 text-sm whitespace-nowrap">{new Date(item.submission_time).toLocaleString()}</td>
										<td className="px-4 py-3 font-mono text-sm">{item.code_filename || '(snippet)'}</td>
										<td className="px-4 py-3">
											<div className="flex gap-1">
												<span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
													item.compile_success 
														? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-100' 
														: 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-100'
												}`}>
													{item.compile_success ? '✓' : '✗'}
												</span>
												<span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
													item.runtime_success 
														? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-100' 
														: 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-100'
												}`}>
													{item.runtime_success ? '✓' : '✗'}
												</span>
											</div>
										</td>
										<td className="px-4 py-3">
											<button
												onClick={() => loadSubmissionDetails(item.id)}
												disabled={loading}
												className={`px-3 py-1 text-sm rounded transition ${
													selectedSubmission?.id === item.id
														? 'bg-indigo-600 text-white'
														: 'bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-200 hover:bg-indigo-200 dark:hover:bg-indigo-800'
												} disabled:opacity-50`}
											>
												View
											</button>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>

				{/* Code Preview Panel */}
				<div className="md:col-span-1">
					{selectedSubmission ? (
						<div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 sticky top-4">
							<h2 className="font-bold mb-3 text-lg">Code Preview</h2>
							<div className="mb-3">
								<p className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">FILE: {selectedSubmission.code_filename || 'Main.java'}</p>
								<div className="bg-gray-900 text-gray-100 p-3 rounded overflow-auto max-h-64 font-mono text-xs border border-gray-700">
									<code>{selectedSubmission.code_content || '(no code)'}</code>
								</div>
							</div>

							{selectedSubmission.explanation_text && (
								<div className="mb-3 p-2 bg-blue-50 dark:bg-blue-900 rounded text-xs text-blue-900 dark:text-blue-100">
									<p className="font-semibold mb-1">Result:</p>
									<pre className="whitespace-pre-wrap text-xs">{toDisplayString(selectedSubmission.explanation_text)}</pre>
								</div>
							)}

							<div className="flex gap-2">
								<button
									onClick={() => continueEditing(selectedSubmission)}
									className="flex-1 px-3 py-2 text-sm rounded bg-green-600 text-white hover:bg-green-700 transition font-medium"
								>
									Continue Editing
								</button>
								<button
									onClick={() => {
										// Copy code to clipboard
										navigator.clipboard.writeText(selectedSubmission.code_content || '')
										alert('Code copied to clipboard!')
									}}
									className="flex-1 px-3 py-2 text-sm rounded bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100 hover:bg-gray-300 dark:hover:bg-gray-600 transition font-medium"
								>
									Copy Code
								</button>
							</div>
						</div>
					) : (
						<div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 text-center text-gray-500 dark:text-gray-400">
							<p className="text-sm">Select a submission to view details</p>
						</div>
					)}
				</div>
			</div>

			<div className="mt-6">
				<Link to="/dashboard" className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 transition inline-block">Code Again</Link>
			</div>
		</div>
	)
}


