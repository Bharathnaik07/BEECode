import { useState, useEffect } from 'react'
import { api } from '../lib/api'
import { useNavigate } from 'react-router-dom'
import AnimatedButton from '../components/AnimatedButton'
import LoadingSkeleton from '../components/LoadingSkeleton'
import AnimatedCard from '../components/AnimatedCard'
import ProgressBar from '../components/ProgressBar'

interface Problem {
	id: number
	title: string
	difficulty: string
	category: string
	points: number
}

export default function Problems() {
	const [problems, setProblems] = useState<Problem[]>([])
	const [filteredProblems, setFilteredProblems] = useState<Problem[]>([])
	const [selectedCategory, setSelectedCategory] = useState<string>('')
	const [selectedDifficulty, setSelectedDifficulty] = useState<string>('')
	const [searchTerm, setSearchTerm] = useState<string>('')
	const [loading, setLoading] = useState(true)
	const navigate = useNavigate()

	const categories = ['Array', 'String', 'LinkedList', 'Stack', 'Queue']
	const difficulties = ['Easy', 'Medium', 'Hard']

	useEffect(() => {
		fetchProblems()
	}, [])

	useEffect(() => {
		filterProblems()
	}, [problems, selectedCategory, selectedDifficulty, searchTerm])

	async function fetchProblems() {
		try {
			setLoading(true)
			const response = await api.get('/problems')
			setProblems(response.data)
		} catch (error) {
			console.error('Failed to fetch problems:', error)
		} finally {
			setLoading(false)
		}
	}

	function filterProblems() {
		let filtered = [...problems]

		if (selectedCategory) {
			filtered = filtered.filter(p => p.category === selectedCategory)
		}

		if (selectedDifficulty) {
			filtered = filtered.filter(p => p.difficulty === selectedDifficulty)
		}

		if (searchTerm) {
			filtered = filtered.filter(p =>
				p.title.toLowerCase().includes(searchTerm.toLowerCase())
			)
		}

		setFilteredProblems(filtered)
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
				return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
		}
	}

	if (loading) {
		return (
			<div className="flex items-center justify-center min-h-screen bg-white dark:bg-gray-900">
				<div className="w-full max-w-4xl px-4">
					<LoadingSkeleton lines={6} />
				</div>
			</div>
		)
	}

	return (
		<div className="mx-auto max-w-6xl px-4 py-8 bg-white dark:bg-gray-900 text-gray-900 dark:text-white min-h-screen">
			<div className="mb-8">
				<h1 className="text-4xl font-bold mb-2">Coding Challenges</h1>
				<p className="text-gray-600 dark:text-gray-400">Solve problems and earn points!</p>
			</div>

			{/* Filters */}
			<div className="mb-8 space-y-4">
				{/* Search */}
				<input
					type="text"
					placeholder="Search problems..."
					value={searchTerm}
					onChange={(e) => setSearchTerm(e.target.value)}
					className="w-full px-4 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 focus:ring-2 focus:ring-indigo-500"
				/>

				{/* Filter Row */}
				<div className="flex gap-4 flex-wrap">
					<div className="flex-1 min-w-[200px]">
						<label className="block text-sm font-medium mb-2">Category</label>
						<select
							value={selectedCategory}
							onChange={(e) => setSelectedCategory(e.target.value)}
							className="w-full px-4 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 focus:ring-2 focus:ring-indigo-500"
						>
							<option value="">All Categories</option>
							{categories.map(cat => (
								<option key={cat} value={cat}>{cat}</option>
							))}
						</select>
					</div>

					<div className="flex-1 min-w-[200px]">
						<label className="block text-sm font-medium mb-2">Difficulty</label>
						<select
							value={selectedDifficulty}
							onChange={(e) => setSelectedDifficulty(e.target.value)}
							className="w-full px-4 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 focus:ring-2 focus:ring-indigo-500"
						>
							<option value="">All Levels</option>
							{difficulties.map(diff => (
								<option key={diff} value={diff}>{diff}</option>
							))}
						</select>
					</div>
				</div>
			</div>

			{/* Results Count */}
			<div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
				Showing {filteredProblems.length} of {problems.length} problems
			</div>

			{/* Problems Table */}
			<div className="overflow-x-auto rounded-lg border dark:border-gray-700">
				<table className="w-full">
					<thead className="bg-gray-50 dark:bg-gray-800 border-b dark:border-gray-700">
						<tr>
							<th className="px-6 py-3 text-left font-semibold">Problem</th>
							<th className="px-6 py-3 text-left font-semibold">Category</th>
							<th className="px-6 py-3 text-left font-semibold">Difficulty</th>
							<th className="px-6 py-3 text-center font-semibold">Points</th>
							<th className="px-6 py-3 text-center">Action</th>
						</tr>
					</thead>
					<tbody className="divide-y dark:divide-gray-700">
						{filteredProblems.length > 0 ? (
							filteredProblems.map(problem => (
								<tr key={problem.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 motion-safe:transition motion-safe:duration-200 motion-safe:hover:scale-[1.01]">
									<td className="px-6 py-4 font-medium">{problem.title}</td>
									<td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{problem.category}</td>
									<td className="px-6 py-4">
										<span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(problem.difficulty)}`}>
											{problem.difficulty}
										</span>
									</td>
									<td className="px-6 py-4 text-center font-semibold text-indigo-600 dark:text-indigo-400">
										+{problem.points}
									</td>
									<td className="px-6 py-4 text-center">
										<AnimatedButton onClick={() => navigate(`/problems/${problem.id}`)} className="px-3 py-1 text-sm">Solve</AnimatedButton>
									</td>
								</tr>
							))
						) : (
							<tr>
								<td colSpan={5} className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
									No problems found. Try adjusting your filters.
								</td>
							</tr>
						)}
					</tbody>
				</table>
			</div>

			{/* Stats Summary */}
			<div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
				<div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900 dark:to-blue-800 rounded-lg p-6">
					<div className="text-sm text-gray-600 dark:text-gray-300">Total Problems</div>
					<div className="text-3xl font-bold text-blue-600 dark:text-blue-400">{problems.length}</div>
				</div>
				<div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900 dark:to-green-800 rounded-lg p-6">
					<div className="text-sm text-gray-600 dark:text-gray-300">Easy Problems</div>
					<div className="text-3xl font-bold text-green-600 dark:text-green-400">
						{problems.filter(p => p.difficulty === 'Easy').length}
					</div>
				</div>
				<div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900 dark:to-purple-800 rounded-lg p-6">
					<div className="text-sm text-gray-600 dark:text-gray-300">Points Available</div>
					<div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
						{problems.reduce((sum, p) => sum + p.points, 0)}
					</div>
				</div>
			</div>
		</div>
	)
}
