import { useState, useEffect } from 'react'
import { api } from '../lib/api'

interface LeaderboardEntry {
	rank: number
	username: string
	total_points: number
	problems_solved: number
	success_rate: number
}

export default function Leaderboard() {
	const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		fetchLeaderboard()
	}, [])

	async function fetchLeaderboard() {
		try {
			setLoading(true)
			const response = await api.get('/problems/leaderboard/top')
			setLeaderboard(response.data)
		} catch (error) {
			console.error('Failed to fetch leaderboard:', error)
		} finally {
			setLoading(false)
		}
	}

	function getMedalEmoji(rank: number) {
		switch (rank) {
			case 1:
				return '🥇'
			case 2:
				return '🥈'
			case 3:
				return '🥉'
			default:
				return `${rank}`
		}
	}

	if (loading) {
		return (
			<div className="flex items-center justify-center min-h-screen bg-white dark:bg-gray-900">
				<div className="text-gray-500 dark:text-gray-400">Loading leaderboard...</div>
			</div>
		)
	}

	return (
		<div className="mx-auto max-w-4xl px-4 py-8 bg-white dark:bg-gray-900 text-gray-900 dark:text-white min-h-screen motion-safe:animate-fade-up">
			{/* Header */}
			<div className="mb-8">
				<h1 className="text-4xl font-bold mb-2">🏆 Leaderboard</h1>
				<p className="text-gray-600 dark:text-gray-400">Top performers in coding challenges</p>
			</div>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
				<div className="bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-900 dark:to-yellow-800 rounded-lg p-6">
					<div className="text-sm text-gray-600 dark:text-gray-300">Top Points</div>
					<div className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
						{leaderboard[0]?.total_points || 0}
					</div>
					<div className="text-xs text-gray-600 dark:text-gray-400 mt-1">{leaderboard[0]?.username || 'N/A'}</div>
				</div>
				<div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900 dark:to-blue-800 rounded-lg p-6">
					<div className="text-sm text-gray-600 dark:text-gray-300">Most Problems Solved</div>
					<div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
						{Math.max(...leaderboard.map(e => e.problems_solved), 0)}
					</div>
					<div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
						{leaderboard.find(e => e.problems_solved === Math.max(...leaderboard.map(e => e.problems_solved), 0))?.username || 'N/A'}
					</div>
				</div>
				<div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900 dark:to-green-800 rounded-lg p-6">
					<div className="text-sm text-gray-600 dark:text-gray-300">Best Success Rate</div>
					<div className="text-3xl font-bold text-green-600 dark:text-green-400">
						{Math.max(...leaderboard.map(e => e.success_rate), 0).toFixed(1)}%
					</div>
					<div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
						{leaderboard.find(e => e.success_rate === Math.max(...leaderboard.map(e => e.success_rate), 0))?.username || 'N/A'}
					</div>
				</div>
			</div>

			{/* Leaderboard Table */}
			<div className="overflow-x-auto rounded-lg border dark:border-gray-700">
				<table className="w-full">
					<thead className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-gray-800 dark:to-gray-800 border-b dark:border-gray-700">
						<tr>
							<th className="px-6 py-4 text-left font-semibold">Rank</th>
							<th className="px-6 py-4 text-left font-semibold">Username</th>
							<th className="px-6 py-4 text-center font-semibold">Points</th>
							<th className="px-6 py-4 text-center font-semibold">Problems Solved</th>
							<th className="px-6 py-4 text-center font-semibold">Success Rate</th>
						</tr>
					</thead>
					<tbody className="divide-y dark:divide-gray-700">
						{leaderboard.length > 0 ? (
							leaderboard.map((entry, idx) => (
								<tr
									key={entry.rank}
									style={{ animationDelay: `${idx * 40}ms` }}
									className={`hover:bg-gray-50 dark:hover:bg-gray-800 transition motion-safe:animate-fade-up ${
										entry.rank <= 3 ? 'bg-amber-50 dark:bg-gray-800/50' : ''
									}`}
								>
									<td className="px-6 py-4">
										<span className="text-xl font-bold">{getMedalEmoji(entry.rank)}</span>
									</td>
									<td className="px-6 py-4">
										<div className="font-semibold">{entry.username}</div>
									</td>
									<td className="px-6 py-4 text-center">
										<span className="inline-block px-3 py-1 bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 rounded-full text-sm font-semibold">
											{entry.total_points}
										</span>
									</td>
									<td className="px-6 py-4 text-center">
										<span className="inline-block px-3 py-1 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-full text-sm font-semibold">
											{entry.problems_solved}
										</span>
									</td>
									<td className="px-6 py-4 text-center">
										<div className="flex items-center justify-center gap-2">
											<div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
												<div
													className={`h-2 rounded-full transition-all ${
														entry.success_rate >= 80
															? 'bg-green-500'
															: entry.success_rate >= 50
														? 'bg-yellow-500'
														: 'bg-red-500'
													}`}
													style={{ width: `${entry.success_rate}%` }}
												></div>
											</div>
											<span className="text-sm font-semibold w-12 text-right">
												{entry.success_rate.toFixed(1)}%
											</span>
										</div>
									</td>
								</tr>
							))
						) : (
							<tr>
								<td colSpan={5} className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
									No leaderboard data yet. Be the first to solve a problem!
								</td>
							</tr>
						)}
					</tbody>
				</table>
			</div>

			{/* Achievements Section */}
			<div className="mt-8">
				<h2 className="text-2xl font-bold mb-4">🎯 Milestones</h2>
				<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
					<div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 text-center">
						<div className="text-3xl mb-2">⚡</div>
						<div className="font-semibold mb-1">Quick Solver</div>
						<div className="text-sm text-gray-600 dark:text-gray-400">Solve 5 problems</div>
					</div>
					<div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 text-center">
						<div className="text-3xl mb-2">💯</div>
						<div className="font-semibold mb-1">Perfect Score</div>
						<div className="text-sm text-gray-600 dark:text-gray-400">Achieve 100% success rate</div>
					</div>
					<div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 text-center">
						<div className="text-3xl mb-2">🚀</div>
						<div className="font-semibold mb-1">Master</div>
						<div className="text-sm text-gray-600 dark:text-gray-400">Earn 100+ points</div>
					</div>
				</div>
			</div>
		</div>
	)
}
