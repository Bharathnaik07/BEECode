import { useState } from 'react'
import { api } from '../lib/api'
import { useNavigate, Link } from 'react-router-dom'
import { notifyAuthChange } from '../lib/tokenUtils'

export default function Register() {
	const [username, setUsername] = useState('')
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [confirm, setConfirm] = useState('')
	const [error, setError] = useState<string | null>(null)
	const [loading, setLoading] = useState(false)
	const navigate = useNavigate()

	function validPassword(p: string) {
		return p.length >= 8
	}

	async function onSubmit(e: React.FormEvent) {
		e.preventDefault()
		setError(null)
		if (password !== confirm) {
			setError('Passwords do not match')
			return
		}
		if (!validPassword(password)) {
			setError('Password must be at least 8 characters')
			return
		}
		setLoading(true)
		try {
			const { data } = await api.post('/register', { username, email, password })
			localStorage.setItem('token', data.access_token)
			localStorage.setItem('username', username)
			// store email for profile display
			localStorage.setItem('email', email)
			notifyAuthChange()
			navigate('/dashboard')
		} catch (err: any) {
			const errorMessage = err?.response?.data?.detail || err?.message || 'Registration failed'
			setError(errorMessage)
		} finally {
			setLoading(false)
		}
	}

	return (
		<div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 relative overflow-hidden">
			{/* Decorative Elements */}
			<div className="absolute top-20 -right-20 w-96 h-96 bg-blue-500/20 rounded-full blur-[100px] -z-10"></div>
			<div className="absolute bottom-20 -left-20 w-96 h-96 bg-purple-500/20 rounded-full blur-[100px] -z-10"></div>

			<div className="w-full max-w-md animate-fade-up">
				<div className="mb-8 text-center">
					<h1 className="text-4xl font-bold mb-2 font-heading dark:text-white">
						Join <span className="bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 via-amber-500 to-indigo-600">BEECode</span>
					</h1>
					<p className="text-gray-600 dark:text-gray-400">Start your AI-assisted coding journey today</p>
				</div>

				<div className="bg-white/70 dark:bg-gray-800/50 backdrop-blur-xl border border-white/20 dark:border-gray-700/50 p-8 rounded-2xl shadow-xl">
					<form onSubmit={onSubmit} className="space-y-5">
						<div>
							<label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">Username</label>
							<input
								value={username}
								onChange={e => setUsername(e.target.value)}
								autoComplete="off"
								className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 bg-white/50 dark:bg-gray-700/50 focus:bg-white dark:focus:bg-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none dark:text-white"
								placeholder="johndoe"
								required
								minLength={3}
								disabled={loading}
							/>
						</div>
						<div>
							<label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">Email</label>
							<input
								type="email"
								value={email}
								onChange={e => setEmail(e.target.value)}
								autoComplete="off"
								className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 bg-white/50 dark:bg-gray-700/50 focus:bg-white dark:focus:bg-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none dark:text-white"
								placeholder="john@example.com"
								required
								disabled={loading}
							/>
						</div>
						<div>
							<label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">Password</label>
							<input
								type="password"
								value={password}
								onChange={e => setPassword(e.target.value)}
								autoComplete="new-password"
								className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 bg-white/50 dark:bg-gray-700/50 focus:bg-white dark:focus:bg-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none dark:text-white"
								placeholder="Must be at least 8 characters"
								required
								minLength={8}
								disabled={loading}
							/>
						</div>
						<div>
							<label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">Confirm Password</label>
							<input
								type="password"
								value={confirm}
								onChange={e => setConfirm(e.target.value)}
								autoComplete="new-password"
								className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 bg-white/50 dark:bg-gray-700/50 focus:bg-white dark:focus:bg-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none dark:text-white"
								placeholder="Repeat your password"
								required
								minLength={8}
								disabled={loading}
							/>
						</div>

						{error && (
							<div className="p-3 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 rounded-lg flex items-center gap-2 animate-shake">
								<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
								{error}
							</div>
						)}

						<button
							type="submit"
							disabled={loading}
							className="w-full rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-3 text-white font-semibold hover:opacity-90 disabled:opacity-70 disabled:cursor-not-allowed transition-all transform active:scale-[0.98] shadow-lg shadow-indigo-500/30"
						>
							{loading ? (
								<span className="flex items-center justify-center gap-2">
									<svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
										<circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
										<path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
									</svg>
									Creating Account...
								</span>
							) : (
								'Create Account'
							)}
						</button>
					</form>
				</div>

				<p className="mt-8 text-center text-sm text-gray-600 dark:text-gray-400">
					Already have an account? <Link to="/login" className="font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 hover:underline transition-colors">Log in</Link>
				</p>
			</div>
		</div>
	)
}
