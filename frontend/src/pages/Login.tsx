import { useState } from 'react'
import { api } from '../lib/api'
import { useNavigate, Link } from 'react-router-dom'
import { notifyAuthChange } from '../lib/tokenUtils'

export default function Login() {
	const [usernameOrEmail, setUsernameOrEmail] = useState('')
	const [password, setPassword] = useState('')
	const [rememberMe, setRememberMe] = useState(false)
	const [error, setError] = useState<string | null>(null)
	const [loading, setLoading] = useState(false)
	const navigate = useNavigate()

	async function onSubmit(e: React.FormEvent) {
		e.preventDefault()
		setError(null)
		setLoading(true)
		try {
			const { data } = await api.post('/login', {
				username_or_email: usernameOrEmail,
				password,
			})

			// Set expiration: 7 days if Remember Me, else 1 hour
			const expirationHours = rememberMe ? 24 * 7 : 1
			const expirationTime = Date.now() + (expirationHours * 60 * 60 * 1000)

			localStorage.setItem('token', data.access_token)
			localStorage.setItem('username', data.username || usernameOrEmail)
			localStorage.setItem('tokenExpiration', expirationTime.toString())
			// store email if backend returned it or if user logged in with email
			if (data.email) {
				localStorage.setItem('email', data.email)
			} else if (usernameOrEmail.includes('@')) {
				localStorage.setItem('email', usernameOrEmail)
			}

			// If Remember Me, store preference
			if (rememberMe) {
				localStorage.setItem('rememberMe', 'true')
			} else {
				localStorage.removeItem('rememberMe')
			}

			localStorage.setItem('showWelcome', 'true')
			notifyAuthChange()
			navigate('/dashboard')
		} catch (err: any) {
			setError(err?.response?.data?.detail || 'Login failed')
		} finally {
			setLoading(false)
		}
	}

	return (
		<div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 relative overflow-hidden">
			{/* Decorative Elements */}
			<div className="absolute top-1/4 -left-20 w-96 h-96 bg-purple-500/20 rounded-full blur-[100px] -z-10"></div>
			<div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-indigo-500/20 rounded-full blur-[100px] -z-10"></div>

			<div className="w-full max-w-md animate-fade-up">
				<div className="mb-8 text-center">
					<h1 className="text-4xl font-bold mb-2 font-heading dark:text-white">Welcome Back 👋</h1>
					<p className="text-gray-600 dark:text-gray-400">Sign in to continue your coding journey</p>
				</div>

				<div className="bg-white/70 dark:bg-gray-800/50 backdrop-blur-xl border border-white/20 dark:border-gray-700/50 p-8 rounded-2xl shadow-xl">
					<form onSubmit={onSubmit} className="space-y-5">
						<div>
							<label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">Username or Email</label>
							<input
								value={usernameOrEmail}
								onChange={e => setUsernameOrEmail(e.target.value)}
								autoComplete="username"
								className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 bg-white/50 dark:bg-gray-700/50 focus:bg-white dark:focus:bg-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none dark:text-white"
								placeholder="Enter your credential"
								required
								disabled={loading}
							/>
						</div>
						<div>
							<div className="flex justify-between items-center mb-2">
								<label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Password</label>
								<Link to="/forgot-password" className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline">Forgot password?</Link>
							</div>
							<input
								type="password"
								value={password}
								onChange={e => setPassword(e.target.value)}
								autoComplete="current-password"
								className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 bg-white/50 dark:bg-gray-700/50 focus:bg-white dark:focus:bg-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none dark:text-white"
								placeholder="••••••••"
								required
								disabled={loading}
							/>
						</div>
						<div className="flex items-center">
							<input
								type="checkbox"
								id="rememberMe"
								checked={rememberMe}
								onChange={e => setRememberMe(e.target.checked)}
								className="h-4 w-4 text-indigo-600 rounded border-gray-300 dark:border-gray-600 focus:ring-indigo-500"
								disabled={loading}
							/>
							<label htmlFor="rememberMe" className="ml-2 text-sm text-gray-600 dark:text-gray-400 select-none cursor-pointer">
								Remember me for 7 days
							</label>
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
									Logging in...
								</span>
							) : (
								'Sign In'
							)}
						</button>
					</form>
				</div>

				<p className="mt-8 text-center text-sm text-gray-600 dark:text-gray-400">
					Don't have an account? <Link to="/register" className="font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 hover:underline transition-colors">Create one now</Link>
				</p>
			</div>
		</div>
	)
}
