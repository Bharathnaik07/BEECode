export default function Footer() {
	return (
		<footer className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950">
			<div className="mx-auto max-w-7xl px-4 py-8 md:py-12">
				<div className="flex flex-col md:flex-row items-center justify-between gap-6">
					<div className="flex flex-col items-center md:items-start opacity-80 hover:opacity-100 transition-opacity">
						<span className="text-xl font-bold font-heading bg-clip-text text-transparent bg-gradient-to-r from-gray-700 to-gray-900 dark:from-gray-100 dark:to-gray-400">BEECode</span>
						<p className="text-sm text-gray-500 dark:text-gray-500 mt-2">© 2025 BEECode – Elevating Code Intelligence.</p>
					</div>

					<div className="flex gap-8">
						<a href="#" className="text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Privacy</a>
						<a href="#" className="text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Terms</a>
						<a href="#" className="text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Contact</a>
						<a href="#" className="text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Twitter</a>
					</div>
				</div>
			</div>
		</footer>
	)
}


