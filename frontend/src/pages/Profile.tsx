import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'

export default function Profile() {
	const navigate = useNavigate()
	const [username, setUsername] = useState<string | null>(null)
	const [email, setEmail] = useState<string | null>(null)
	const [bio, setBio] = useState('')
	const [skills, setSkills] = useState('')
	const [interests, setInterests] = useState('')
	const [isEditing, setIsEditing] = useState(false)
	const [editingField, setEditingField] = useState<'bio' | 'skills' | 'interests' | null>(null)
	const [bioFilled, setBioFilled] = useState(false)
	const [skillsFilled, setSkillsFilled] = useState(false)
	const [interestsFilled, setInterestsFilled] = useState(false)
	const [stats, setStats] = useState({
		totalSubmissions: 0,
		successfulSubmissions: 0,
		totalProblems: 0,
		streak: 0,
		points: 0,
	})
	const [loading, setLoading] = useState(false)
	const [saved, setSaved] = useState(false)

	useEffect(() => {
		const storedUsername = localStorage.getItem('username')
		if (!storedUsername) {
			navigate('/login')
			return
		}
		setUsername(storedUsername)
		// Load bio, skills, interests from localStorage if previously saved
		const savedBio = localStorage.getItem(`profile_bio_${storedUsername}`)
		const savedSkills = localStorage.getItem(`profile_skills_${storedUsername}`)
		const savedInterests = localStorage.getItem(`profile_interests_${storedUsername}`)
		const savedEmail = localStorage.getItem('email')
		// Load per-user counters (kept in localStorage when actions occur)
		const submissions = parseInt(localStorage.getItem(`user_total_submissions_${storedUsername}`) || '0')
		const successful = parseInt(localStorage.getItem(`user_successful_submissions_${storedUsername}`) || '0')
		const solved = parseInt(localStorage.getItem(`user_total_problems_${storedUsername}`) || '0')
		const points = parseInt(localStorage.getItem(`user_points_${storedUsername}`) || '0')
		const streak = parseInt(localStorage.getItem(`user_streak_${storedUsername}`) || '0')
		
		if (savedEmail) {
			// show email on profile if available
			// set a transient field by reusing username state for display; better keep a dedicated state
			// add email state below if not present
			setEmail(savedEmail)
		}
		
		if (savedBio) {
			setBio(savedBio)
			setBioFilled(true)
		}
		if (savedSkills) {
			setSkills(savedSkills)
			setSkillsFilled(true)
		}
		if (savedInterests) {
			setInterests(savedInterests)
			setInterestsFilled(true)
		}
		// set stats from localStorage
		setStats({
			totalSubmissions: submissions,
			successfulSubmissions: successful,
			totalProblems: solved,
			streak: streak,
			points: points,
		})
	}, [navigate])

	async function handleSave() {
		setLoading(true)
		try {
			// Save all fields to localStorage
			if (editingField === 'bio' && bio.trim()) {
				localStorage.setItem(`profile_bio_${username}`, bio)
				setBioFilled(true)
			}
			if (editingField === 'skills' && skills.trim()) {
				localStorage.setItem(`profile_skills_${username}`, skills)
				setSkillsFilled(true)
			}
			if (editingField === 'interests' && interests.trim()) {
				localStorage.setItem(`profile_interests_${username}`, interests)
				setInterestsFilled(true)
			}
			setEditingField(null)
			setIsEditing(false)
			setSaved(true)
			setTimeout(() => setSaved(false), 2000)
		} catch (err) {
			console.error('Failed to save profile', err)
		} finally {
			setLoading(false)
		}
	}

	const avatarLetter = username ? username.charAt(0).toUpperCase() : '?'

	return (
		<div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
			<div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
				{/* Profile Header */}
				<div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
					<div className="flex items-center mb-6">
						<div className="w-20 h-20 rounded-full bg-indigo-600 flex items-center justify-center text-white text-3xl font-bold">
							{avatarLetter}
						</div>
						<div className="ml-6">
							<h1 className="text-3xl font-bold dark:text-white">{username}</h1>
							<p className="text-gray-500 dark:text-gray-400">Member since {new Date().toLocaleDateString()}</p>
							{email && <p className="text-sm text-gray-500 dark:text-gray-400">{email}</p>}
						</div>
					</div>

					{/* Bio Section */}
				{!bioFilled && (
					<div className="mb-6">
						{editingField !== 'bio' && (
							<button
								onClick={() => { setEditingField('bio'); setIsEditing(true); }}
								className="text-indigo-600 dark:text-indigo-400 hover:underline text-sm font-medium"
							>
								+ Add Bio
							</button>
						)}
						{editingField === 'bio' && (
							<div>
								<label className="block text-sm font-medium mb-2 dark:text-gray-300">Bio</label>
								<textarea
									value={bio}
									onChange={(e) => setBio(e.target.value)}
									placeholder="Tell us about yourself..."
									className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
									rows={3}
								/>
								<div className="flex gap-2 mt-2">
									<button
										onClick={handleSave}
										disabled={loading || !bio.trim()}
										className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white px-4 py-2 rounded-md transition"
									>
										{loading ? 'Saving...' : 'Save Bio'}
									</button>
									<button
										onClick={() => { setEditingField(null); setIsEditing(false); }}
										className="border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition"
									>
										Cancel
									</button>
								</div>
								{saved && <p className="text-green-600 dark:text-green-400 mt-2 text-sm">✓ Bio saved successfully!</p>}
							</div>
						)}
					</div>
				)}
				{bioFilled && editingField !== 'bio' && (
					<div className="mb-6 p-4 bg-indigo-50 dark:bg-indigo-900 rounded-md">
						<div className="flex justify-between items-start">
							<div>
								<p className="text-xs font-semibold text-indigo-600 dark:text-indigo-300 mb-1">BIO</p>
								<p className="text-sm text-gray-700 dark:text-gray-300">{bio}</p>
							</div>
							<button
								onClick={() => { setEditingField('bio'); setIsEditing(true); }}
								className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
							>
								Edit
							</button>
						</div>
					</div>
				)}
				{bioFilled && editingField === 'bio' && (
					<div className="mb-6">
						<label className="block text-sm font-medium mb-2 dark:text-gray-300">Bio</label>
						<textarea
							value={bio}
							onChange={(e) => setBio(e.target.value)}
							placeholder="Tell us about yourself..."
							className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
							rows={3}
						/>
						<div className="flex gap-2 mt-2">
							<button
								onClick={handleSave}
								disabled={loading || !bio.trim()}
								className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white px-4 py-2 rounded-md transition"
							>
								{loading ? 'Saving...' : 'Save Bio'}
							</button>
							<button
								onClick={() => { setEditingField(null); setIsEditing(false); }}
								className="border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition"
							>
								Cancel
							</button>
						</div>
						{saved && <p className="text-green-600 dark:text-green-400 mt-2 text-sm">✓ Bio saved successfully!</p>}
					</div>
				)}

				{/* Skills Section */}
				{!skillsFilled && (
					<div className="mb-6">
						{editingField !== 'skills' && (
							<button
								onClick={() => { setEditingField('skills'); setIsEditing(true); }}
								className="text-indigo-600 dark:text-indigo-400 hover:underline text-sm font-medium"
							>
								+ Add Skills
							</button>
						)}
						{editingField === 'skills' && (
							<div>
								<label className="block text-sm font-medium mb-2 dark:text-gray-300">Skills & Technologies</label>
								<textarea
									value={skills}
									onChange={(e) => setSkills(e.target.value)}
									placeholder="e.g., Python, JavaScript, React, Docker, PostgreSQL"
									className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
									rows={2}
								/>
								<p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Separate multiple skills with commas</p>
								<div className="flex gap-2 mt-2">
									<button
										onClick={handleSave}
										disabled={loading || !skills.trim()}
										className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white px-4 py-2 rounded-md transition"
									>
										{loading ? 'Saving...' : 'Save Skills'}
									</button>
									<button
										onClick={() => { setEditingField(null); setIsEditing(false); }}
										className="border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition"
									>
										Cancel
									</button>
								</div>
								{saved && <p className="text-green-600 dark:text-green-400 mt-2 text-sm">✓ Skills saved successfully!</p>}
							</div>
						)}
					</div>
				)}
				{skillsFilled && editingField !== 'skills' && (
					<div className="mb-6 p-4 bg-green-50 dark:bg-green-900 rounded-md">
						<div className="flex justify-between items-start">
							<div>
								<p className="text-xs font-semibold text-green-600 dark:text-green-300 mb-2">SKILLS & TECHNOLOGIES</p>
								<div className="flex flex-wrap gap-2">
									{skills.split(',').map((skill, idx) => (
										<span key={idx} className="inline-block bg-green-200 dark:bg-green-800 text-green-900 dark:text-green-100 px-3 py-1 rounded-full text-xs font-medium">
											{skill.trim()}
										</span>
									))}
								</div>
							</div>
							<button
								onClick={() => { setEditingField('skills'); setIsEditing(true); }}
								className="text-xs text-green-600 dark:text-green-400 hover:underline"
							>
								Edit
							</button>
						</div>
					</div>
				)}
				{skillsFilled && editingField === 'skills' && (
					<div className="mb-6">
						<label className="block text-sm font-medium mb-2 dark:text-gray-300">Skills & Technologies</label>
						<textarea
							value={skills}
							onChange={(e) => setSkills(e.target.value)}
							placeholder="e.g., Python, JavaScript, React, Docker, PostgreSQL"
							className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
							rows={2}
						/>
						<p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Separate multiple skills with commas</p>
						<div className="flex gap-2 mt-2">
							<button
								onClick={handleSave}
								disabled={loading || !skills.trim()}
								className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white px-4 py-2 rounded-md transition"
							>
								{loading ? 'Saving...' : 'Save Skills'}
							</button>
							<button
								onClick={() => { setEditingField(null); setIsEditing(false); }}
								className="border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition"
							>
								Cancel
							</button>
						</div>
						{saved && <p className="text-green-600 dark:text-green-400 mt-2 text-sm">✓ Skills saved successfully!</p>}
					</div>
				)}

				{/* Interests Section */}
				{!interestsFilled && (
					<div className="mb-6">
						{editingField !== 'interests' && (
							<button
								onClick={() => { setEditingField('interests'); setIsEditing(true); }}
								className="text-indigo-600 dark:text-indigo-400 hover:underline text-sm font-medium"
							>
								+ Add Interests
							</button>
						)}
						{editingField === 'interests' && (
							<div>
								<label className="block text-sm font-medium mb-2 dark:text-gray-300">Interests & Specialties</label>
								<textarea
									value={interests}
									onChange={(e) => setInterests(e.target.value)}
									placeholder="e.g., Web Development, Machine Learning, Backend Systems, Mobile Apps"
									className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
									rows={2}
								/>
								<p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Separate multiple interests with commas</p>
								<div className="flex gap-2 mt-2">
									<button
										onClick={handleSave}
										disabled={loading || !interests.trim()}
										className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white px-4 py-2 rounded-md transition"
									>
										{loading ? 'Saving...' : 'Save Interests'}
									</button>
									<button
										onClick={() => { setEditingField(null); setIsEditing(false); }}
										className="border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition"
									>
										Cancel
									</button>
								</div>
								{saved && <p className="text-green-600 dark:text-green-400 mt-2 text-sm">✓ Interests saved successfully!</p>}
							</div>
						)}
					</div>
				)}
				{interestsFilled && editingField !== 'interests' && (
					<div className="mb-6 p-4 bg-purple-50 dark:bg-purple-900 rounded-md">
						<div className="flex justify-between items-start">
							<div>
								<p className="text-xs font-semibold text-purple-600 dark:text-purple-300 mb-2">INTERESTS & SPECIALTIES</p>
								<div className="flex flex-wrap gap-2">
									{interests.split(',').map((interest, idx) => (
										<span key={idx} className="inline-block bg-purple-200 dark:bg-purple-800 text-purple-900 dark:text-purple-100 px-3 py-1 rounded-full text-xs font-medium">
											{interest.trim()}
										</span>
									))}
								</div>
							</div>
							<button
								onClick={() => { setEditingField('interests'); setIsEditing(true); }}
								className="text-xs text-purple-600 dark:text-purple-400 hover:underline"
							>
								Edit
							</button>
						</div>
					</div>
				)}
				{editingField === 'interests' && (
					<div className="mb-6 p-4 bg-purple-50 dark:bg-purple-900 rounded-md">
						<label className="block text-sm font-medium mb-2 text-purple-600 dark:text-purple-300">Interests & Specialties</label>
						<textarea
							value={interests}
							onChange={(e) => setInterests(e.target.value)}
							placeholder="e.g., Web Development, Machine Learning, Backend Systems, Mobile Apps"
							className="w-full border border-purple-300 dark:border-purple-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
							rows={2}
						/>
						<p className="text-xs text-purple-500 dark:text-purple-400 mt-1">Separate multiple interests with commas</p>
						<div className="flex gap-2 mt-2">
							<button
								onClick={() => saveField('interests')}
								disabled={loading}
								className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white px-4 py-2 rounded-md transition text-sm"
							>
								{loading ? 'Saving...' : 'Save Interests'}
							</button>
							<button
								onClick={() => { setEditingField(null); setIsEditing(false); }}
								className="border border-purple-300 dark:border-purple-600 text-purple-600 dark:text-purple-300 px-4 py-2 rounded-md hover:bg-purple-100 dark:hover:bg-purple-800 transition text-sm"
							>
								Cancel
							</button>
						</div>
						{saved && <p className="text-green-600 dark:text-green-400 mt-2 text-sm">✓ Interests saved successfully!</p>}
					</div>
				)}
				</div>

				{/* Stats Grid */}
				<div className="grid grid-cols-2 md:grid-cols-5 gap-4">
					<div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
						<p className="text-gray-500 dark:text-gray-400 text-sm">Submissions</p>
						<p className="text-2xl font-bold dark:text-white">{stats.totalSubmissions}</p>
					</div>
					<div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
						<p className="text-gray-500 dark:text-gray-400 text-sm">Successful</p>
						<p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.successfulSubmissions}</p>
					</div>
					<div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
						<p className="text-gray-500 dark:text-gray-400 text-sm">Problems Solved</p>
						<p className="text-2xl font-bold dark:text-white">{stats.totalProblems}</p>
					</div>
					<div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
						<p className="text-gray-500 dark:text-gray-400 text-sm">Current Streak</p>
						<p className="text-2xl font-bold text-orange-600 dark:text-orange-400">🔥 {stats.streak}</p>
					</div>
					<div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
						<p className="text-gray-500 dark:text-gray-400 text-sm">Points</p>
						<p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.points}</p>
					</div>
				</div>

			{/* Achievements */}
			<div className="mt-6 bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
				<h2 className="text-xl font-bold mb-4 dark:text-white">Achievements 🏆</h2>
				<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
					{[
						{ name: 'First Submission', icon: '🚀', condition: stats.totalSubmissions >= 1 },
						{ name: 'Code Master', icon: '⭐', condition: stats.successfulSubmissions >= 5 },
						{ name: '10 Solved', icon: '💪', condition: stats.totalProblems >= 10 },
						{ name: 'Week Warrior', icon: '🔥', condition: stats.streak >= 7 },
						{ name: 'Quick Coder', icon: '⚡', condition: stats.totalSubmissions >= 20 },
						{ name: '50 Solved', icon: '🎯', condition: stats.totalProblems >= 50 },
						{ name: 'Problem Crusher', icon: '💥', condition: stats.totalProblems >= 25 },
						{ name: 'Algorithm Expert', icon: '🧠', condition: stats.points >= 100 },
					].map((badge, idx) => (
						<div
							key={idx}
							className={`rounded-lg p-4 text-center transition-all ${
								badge.condition
									? 'bg-gradient-to-br from-yellow-100 to-orange-100 dark:from-yellow-900 dark:to-orange-900 opacity-100 scale-100'
									: 'bg-gray-200 dark:bg-gray-700 opacity-30 scale-95'
							}`}
						>
							<div className="text-3xl mb-2">{badge.icon}</div>
							<p className="text-sm font-medium dark:text-white">{badge.name}</p>
							{!badge.condition && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Locked</p>}
						</div>
					))}
				</div>
			</div>
			</div>
		</div>
	)
}
