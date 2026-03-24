import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'

export default function Home() {
	const [token, setToken] = useState<string | null>(null)

	useEffect(() => {
		const storedToken = localStorage.getItem('token')
		setToken(storedToken)
	}, [])

	return (
		<div className="relative overflow-hidden w-full bg-slate-50 min-h-screen">
			{/* Background Gradient Blob */}
			<div className="absolute -top-20 -left-20 w-[600px] h-[600px] bg-blue-400/20 rounded-full blur-[100px] -z-10 animate-float"></div>
			<div className="absolute top-40 -right-20 w-[500px] h-[500px] bg-violet-400/20 rounded-full blur-[100px] -z-10 animate-float" style={{ animationDelay: '2s' }}></div>
			<div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-white rounded-full blur-[150px] -z-10"></div>


			<section className="mx-auto max-w-6xl px-4 py-20 lg:py-32 text-center">
				<div className="max-w-4xl mx-auto space-y-8 animate-fade-up">
					<h1 className="text-5xl sm:text-7xl font-bold font-heading leading-tight tracking-tight text-slate-900">
						Master Java with <br />
						<span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600">AI Intelligence</span>
					</h1>
					<p className="text-xl sm:text-2xl text-slate-600 max-w-2xl mx-auto font-light leading-relaxed">
						Write, compile, and debug Java code instantly. Get real-time AI explanations for errors and build your coding portfolio.
					</p>

					<div className="flex flex-wrap justify-center gap-4 pt-4">
						<Link to="/dashboard" className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-white transition-all duration-200 bg-indigo-600 font-heading rounded-full hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 shadow-xl shadow-indigo-500/20 hover:shadow-indigo-500/40 hover:-translate-y-1">
							Start Coding Now <span className="ml-2 group-hover:translate-x-1 transition-transform">→</span>
						</Link>
						{!token && (
							<Link to="/register" className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-slate-700 transition-all duration-200 bg-white border border-slate-200 rounded-full font-heading hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-200 shadow-lg shadow-black/5 hover:shadow-black/10 hover:-translate-y-1">
								Create Account
							</Link>
						)}
					</div>
				</div>

				{/* Features Grid */}
				<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mt-32">
					{[
						{ title: "⚡ Instant Compilation", desc: "Compile Java code in milliseconds with secure Docker sandboxing technology.", icon: "🚀" },
						{ title: "🤖 AI Explanations", desc: "Understand your errors with clear, context-aware AI explanations.", icon: "💡" },
						{ title: "📊 Performance Metrics", desc: "Track runtime, memory usage, and optimize your algorithms effectively.", icon: "📈" },
						{ title: "💾 Cloud Save", desc: "Your code is automatically saved to the cloud. Access it from anywhere.", icon: "☁️" },
						{ title: "🏆 Global Leaderboard", desc: "Compete with other developers and earn badges for your achievements.", icon: "🥇" },
						{ title: "🌙 Modern IDE", desc: "A beautiful, fully customizable editor with dark mode and multiple themes.", icon: "✨" }
					].map((feature, i) => (
						<div key={i} className="group p-8 rounded-2xl bg-white border border-slate-100 hover:border-slate-200 transition-all duration-300 transform hover:-translate-y-1 text-left shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
							<div className="w-12 h-12 bg-indigo-50/50 rounded-xl flex items-center justify-center text-2xl mb-6 group-hover:scale-110 transition-transform shadow-sm">
								{feature.icon}
							</div>
							<h3 className="font-bold text-xl mb-3 font-heading text-slate-800">{feature.title}</h3>
							<p className="text-slate-500 leading-relaxed">{feature.desc}</p>
						</div>
					))}
				</div>

				{/* Stats Section */}
				<div className="mt-32 relative rounded-3xl overflow-hidden shadow-2xl bg-white border border-slate-100">
					<div className="absolute inset-0 bg-gradient-to-r from-indigo-50 to-blue-50 opacity-100"></div>
					<div className="relative z-10 grid sm:grid-cols-3 gap-12 p-16 text-center">
						<div className="space-y-2">
							<p className="text-5xl font-bold font-heading text-indigo-900">1000+</p>
							<p className="text-indigo-600/80 font-medium tracking-wide text-sm uppercase">Active Developers</p>
						</div>
						<div className="space-y-2">
							<p className="text-5xl font-bold font-heading text-indigo-900">50K+</p>
							<p className="text-indigo-600/80 font-medium tracking-wide text-sm uppercase">Code Submissions</p>
						</div>
						<div className="space-y-2">
							<p className="text-5xl font-bold font-heading text-indigo-900">99.9%</p>
							<p className="text-indigo-600/80 font-medium tracking-wide text-sm uppercase">Uptime Reliability</p>
						</div>
					</div>
				</div>

				{/* Bottom CTA */}
				<div className="mt-32 mb-16">
					<div className="bg-white p-12 rounded-3xl border border-slate-100 text-center shadow-[0_8px_40px_rgb(0,0,0,0.06)] relative overflow-hidden">
						<div className="absolute top-0 right-0 w-64 h-64 bg-indigo-100/50 rounded-full blur-3xl -z-10"></div>
						<h2 className="text-3xl md:text-5xl font-bold mb-6 font-heading text-slate-900 tracking-tight">Ready to elevate your coding skills?</h2>
						<p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto">Join a growing community of developers mastering Java with the power of AI.</p>
						<Link to="/register" className="inline-block rounded-full bg-indigo-600 px-10 py-4 text-white text-lg font-bold hover:bg-indigo-700 transition-all duration-300 shadow-xl shadow-indigo-500/20 hover:shadow-indigo-500/40 hover:-translate-y-1 font-heading">Get Started for Free</Link>
					</div>
				</div>
			</section>
		</div>
	)
}
