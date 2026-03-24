import { Route, Routes, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import History from './pages/History'
import Profile from './pages/Profile'
import Settings from './pages/Settings'
import Problems from './pages/Problems'
import SolveProblem from './pages/SolveProblem'
import Leaderboard from './pages/Leaderboard'
import { isTokenExpired, clearAuthData } from './lib/tokenUtils'

export default function App() {
	const navigate = useNavigate()

	useEffect(() => {
		// Load theme preference on app start (uses 'theme' key)
		const theme = localStorage.getItem('theme')
		if (theme === 'dark') {
			document.documentElement.classList.add('dark')
		} else {
			document.documentElement.classList.remove('dark')
		}

		// Listen for theme changes from other tabs
		function onStorage(e: StorageEvent) {
			if (e.key === 'theme') {
				if (e.newValue === 'dark') document.documentElement.classList.add('dark')
				else document.documentElement.classList.remove('dark')
			}
		}
		window.addEventListener('storage', onStorage)
		return () => window.removeEventListener('storage', onStorage)
	}, [])

	useEffect(() => {
		// Check token expiration and handle auto-login
		const token = localStorage.getItem('token')
		const rememberMe = localStorage.getItem('rememberMe') === 'true'

		if (token && isTokenExpired()) {
			// Token has expired, clear auth data and redirect to login
			clearAuthData()
			navigate('/login')
		} else if (token && rememberMe && window.location.pathname === '/') {
			// Auto-login: redirect to dashboard if Remember Me is set and on home page
			navigate('/dashboard')
		}
	}, [])

	return (
		<div className="min-h-screen flex flex-col bg-white dark:bg-black transition-colors">
			<Navbar />
			<main className="flex-1">
				<Routes>
					<Route path="/" element={<Home />} />
					<Route path="/login" element={<Login />} />
					<Route path="/register" element={<Register />} />
					<Route path="/dashboard" element={<Dashboard />} />
					<Route path="/history" element={<History />} />
					<Route path="/profile" element={<Profile />} />
					<Route path="/settings" element={<Settings />} />
					<Route path="/problems" element={<Problems />} />
					<Route path="/problems/:problemId" element={<SolveProblem />} />
					<Route path="/leaderboard" element={<Leaderboard />} />
				</Routes>
			</main>
			<Footer />
		</div>
	)
}


