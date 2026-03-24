import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import AnimatedButton from '../components/AnimatedButton'
import AchievementBadge from '../components/AchievementBadge'
import { notifyAuthChange } from '../lib/tokenUtils'

export default function Navbar() {
	const navigate = useNavigate()
	const [open, setOpen] = useState(false)
	const [token, setToken] = useState<string | null>(null)
	const [username, setUsername] = useState<string | null>(null)
	const [email, setEmail] = useState<string | null>(null)
	const [showProfile, setShowProfile] = useState(false)
	const profileMenuRef = useRef<HTMLDivElement>(null)

	// Listen for login/logout in other tabs and same tab
	useEffect(() => {
		function updateAuth() {
			const t = localStorage.getItem('token')
			const u = localStorage.getItem('username')
			setToken(t)
			setUsername(u)
			setEmail(localStorage.getItem('email'))
		}

		function onStorage(e: StorageEvent) {
			if (e.key === 'token' || e.key === 'username' || e.key === 'tokenExpiration') {
				updateAuth()
			}
		}

		// Initial load
		updateAuth()

		// Listen for custom auth-change event (same tab)
		window.addEventListener('auth-change', updateAuth)
		// Listen for storage event (other tabs)
		window.addEventListener('storage', onStorage)

		return () => {
			window.removeEventListener('storage', onStorage)
			window.removeEventListener('auth-change', updateAuth)
		}
	}, [])

	useEffect(() => {
		const storedToken = localStorage.getItem('token')

		// Check if token has expired
		const tokenExpiration = localStorage.getItem('tokenExpiration')
		if (storedToken && tokenExpiration) {
			if (Date.now() > parseInt(tokenExpiration)) {
				// Token expired
				localStorage.removeItem('token')
				localStorage.removeItem('username')
				localStorage.removeItem('tokenExpiration')
				localStorage.removeItem('rememberMe')
				setToken(null)
				setUsername(null)
				return
			}
		}
	}, [])

	// Close dropdown when clicking outside
	useEffect(() => {
		function handleClickOutside(e: MouseEvent) {
			if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
				setShowProfile(false)
			}
		}

		if (showProfile) {
			document.addEventListener('mousedown', handleClickOutside)
		}

		return () => {
			document.removeEventListener('mousedown', handleClickOutside)
		}
	}, [showProfile])

	function logout() {
		localStorage.removeItem('token')
		localStorage.removeItem('username')
		localStorage.removeItem('tokenExpiration')
		localStorage.removeItem('rememberMe')
		localStorage.removeItem('email')
		setToken(null)
		setUsername(null)
		setEmail(null)
		notifyAuthChange()
		navigate('/')
	}

	const navLinkClass = ({ isActive }: { isActive: boolean }) =>
		isActive
			? "inline-flex items-center px-1 pt-1 text-sm font-semibold text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400 transition-all"
			: "inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"

	return (
		<nav className="sticky top-0 z-50 w-full glass border-b border-gray-200/50 dark:border-gray-800/50 transition-all duration-300">
			<div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
				<div className="flex h-16 justify-between items-center">
					<div className="flex items-center gap-8">
						<div className="flex flex-shrink-0 items-center">
							<Link to="/" className="flex items-center gap-2 group">
								{/* Replaced bee icon with stylized wordmark */}
								<span className="text-2xl font-bold font-heading bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 group-hover:bg-gradient-to-l transition-all duration-300">BEECode</span>
							</Link>
						</div>
						<div className="hidden sm:ml-6 sm:flex sm:space-x-8">
							<NavLink to="/" className={navLinkClass}>Home</NavLink>
							<NavLink to="/dashboard" className={navLinkClass}>Dashboard</NavLink>
							<NavLink to="/problems" className={navLinkClass}>Problems</NavLink>
							{token && <NavLink to="/history" className={navLinkClass}>History</NavLink>}
							<NavLink to="/leaderboard" className={navLinkClass}>🏆 Leaderboard</NavLink>
							{token && <NavLink to="/profile" className={navLinkClass}>Profile</NavLink>}
						</div>
					</div>
					<div className="hidden sm:ml-6 sm:flex sm:items-center sm:space-x-4">
						{token ? (
							<div className="relative flex items-center gap-3">
								<div className="hidden md:block transform hover:scale-105 transition-transform duration-200">
									<AchievementBadge label="+2" icon={<>⭐</>} />
								</div>

								{/* Theme toggle */}
								<button
									aria-label="Toggle theme"
									onClick={() => {
										try {
											const isDark = document.documentElement.classList.toggle('dark')
											localStorage.setItem('theme', isDark ? 'dark' : 'light')
										} catch (e) { }
									}}
									className="p-2 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
								>
									<span>{document.documentElement.classList.contains('dark') ? '🌙' : '☀️'}</span>
								</button>

								{/* Avatar button */}
								<button
									onClick={() => setShowProfile(!showProfile)}
									className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-bold shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:scale-105 transition-all duration-300"
									title={username || 'User'}
								>
									{username ? username.charAt(0).toUpperCase() : 'U'}
								</button>

								{showProfile && (
									<div ref={profileMenuRef} className="absolute right-0 top-12 mt-2 w-56 transform origin-top-right bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-800 ring-1 ring-black ring-opacity-5 focus:outline-none z-50 animate-fade-up">
										<div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 rounded-t-xl">
											<p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{username}</p>
											{email && <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">{email}</p>}
										</div>
										<div className="py-1">
											<Link to="/profile" className="flex items-center px-5 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
												<span className="mr-3">👤</span> Profile
											</Link>
											<Link to="/settings" className="flex items-center px-5 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
												<span className="mr-3">⚙️</span> Settings
											</Link>
										</div>
										<button
											onClick={() => { logout(); setShowProfile(false); }}
											className="w-full text-left flex items-center px-5 py-3 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 border-t border-gray-100 dark:border-gray-800 rounded-b-xl transition-colors"
										>
											<span className="mr-3">🚪</span> Logout
										</button>
									</div>
								)}
							</div>
						) : (
							<div className="flex items-center gap-3">
								<Link to="/login" className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-white transition-colors">Login</Link>
								<Link to="/register" className="relative inline-flex items-center justify-center px-5 py-2 overflow-hidden font-medium text-white transition duration-300 ease-out border-0 rounded-full group cursor-pointer shadow-md hover:shadow-lg">
									<span className="absolute inset-0 w-full h-full bg-gradient-to-br from-blue-600 via-purple-600 to-pink-700"></span>
									<span className="absolute bottom-0 right-0 block w-64 h-64 mb-32 mr-4 transition duration-500 origin-bottom-left transform rotate-45 translate-x-24 bg-pink-500 opacity-30 group-hover:rotate-90 ease"></span>
									<span className="relative">Get Started</span>
								</Link>
							</div>
						)}
					</div>
					<div className="-mr-2 flex items-center sm:hidden">
						<button onClick={() => setOpen(!open)} className="inline-flex items-center justify-center rounded-md p-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800">
							<span className="sr-only">Open main menu</span>
							<svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={open ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
							</svg>
						</button>
					</div>
				</div>
			</div>
			{open && (
				<div className="sm:hidden glass border-t border-gray-200 dark:border-gray-800">
					<div className="space-y-1 px-4 py-4">
						<NavLink to="/" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-indigo-50 dark:hover:bg-gray-800 hover:text-indigo-600 transition-colors">Home</NavLink>
						<NavLink to="/dashboard" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-indigo-50 dark:hover:bg-gray-800 hover:text-indigo-600 transition-colors">Dashboard</NavLink>
						<NavLink to="/problems" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-indigo-50 dark:hover:bg-gray-800 hover:text-indigo-600 transition-colors">Problems</NavLink>
						{token && <NavLink to="/history" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-indigo-50 dark:hover:bg-gray-800 hover:text-indigo-600 transition-colors">History</NavLink>}
						<NavLink to="/leaderboard" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-indigo-50 dark:hover:bg-gray-800 hover:text-indigo-600 transition-colors">🏆 Leaderboard</NavLink>
						{token && <NavLink to="/profile" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-indigo-50 dark:hover:bg-gray-800 hover:text-indigo-600 transition-colors">Profile</NavLink>}

						<div className="pt-4 mt-4 border-t border-gray-100 dark:border-gray-700">
							{token ? (
								<button onClick={() => { logout(); setOpen(false); }} className="w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">Logout</button>
							) : (
								<div className="grid gap-2">
									<NavLink to="/login" className="block px-3 py-2 rounded-md text-base font-medium text-center border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">Login</NavLink>
									<NavLink to="/register" className="block px-3 py-2 rounded-md text-base font-medium text-center bg-indigo-600 text-white hover:bg-indigo-700 transition-colors">Register</NavLink>
								</div>
							)}
						</div>
					</div>
				</div>
			)}
		</nav>
	)
}
