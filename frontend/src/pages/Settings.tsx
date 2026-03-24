import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Settings() {
	const navigate = useNavigate()
	const [darkMode, setDarkMode] = useState(false)
	const [editorTheme, setEditorTheme] = useState('vs-dark')
	const [fontSize, setFontSize] = useState(14)
	const [fontFamily, setFontFamily] = useState('Fira Code')
	const [saved, setSaved] = useState(false)

	useEffect(() => {
		const token = localStorage.getItem('token')
		if (!token) {
			navigate('/login')
			return
		}

		// Load settings from localStorage (use unified 'theme' key)
		const savedDarkMode = localStorage.getItem('theme') === 'dark'
		const savedTheme = localStorage.getItem('editorTheme') || 'vs-dark'
		const savedFontSize = parseInt(localStorage.getItem('fontSize') || '14')
		const savedFontFamily = localStorage.getItem('fontFamily') || 'Fira Code'

		setDarkMode(savedDarkMode)
		setEditorTheme(savedTheme)
		setFontSize(savedFontSize)
		setFontFamily(savedFontFamily)

		// Apply dark mode
		if (savedDarkMode) document.documentElement.classList.add('dark')
		else document.documentElement.classList.remove('dark')
	}, [navigate])

	function handleSave() {
		// Save theme using unified 'theme' key
		localStorage.setItem('theme', darkMode ? 'dark' : 'light')
		localStorage.setItem('editorTheme', editorTheme)
		localStorage.setItem('fontSize', fontSize.toString())
		localStorage.setItem('fontFamily', fontFamily)

		// Apply dark mode immediately
		if (darkMode) document.documentElement.classList.add('dark')
		else document.documentElement.classList.remove('dark')

		setSaved(true)
		setTimeout(() => setSaved(false), 2000)
	}

	return (
		<div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
			<div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
				<h1 className="text-3xl font-bold mb-8 dark:text-white">Settings ⚙️</h1>

				{/* Appearance Section */}
				<div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
					<h2 className="text-xl font-bold mb-4 dark:text-white">Appearance</h2>

					{/* Dark Mode Toggle */}
					<div className="flex items-center justify-between mb-6">
						<div>
							<label className="text-sm font-medium dark:text-gray-300">Dark Mode</label>
							<p className="text-xs text-gray-500 dark:text-gray-400">Enable dark theme for the entire application</p>
						</div>
						<button
							onClick={() => {
								const next = !darkMode
								setDarkMode(next)
								// apply immediately and persist
								if (next) document.documentElement.classList.add('dark')
								else document.documentElement.classList.remove('dark')
								localStorage.setItem('theme', next ? 'dark' : 'light')
							}}
							className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
								darkMode ? 'bg-indigo-600' : 'bg-gray-300'
							}`}
						>
							<span
								className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
									darkMode ? 'translate-x-6' : 'translate-x-1'
								}`}
							/>
						</button>
					</div>

					{/* Editor Theme */}
					<div className="mb-6">
						<label className="block text-sm font-medium mb-2 dark:text-gray-300">Editor Theme</label>
						<select
							value={editorTheme}
							onChange={(e) => setEditorTheme(e.target.value)}
							className="w-full border rounded-md px-3 py-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
						>
							<option value="vs">Light (VS Code Light)</option>
							<option value="vs-dark">Dark (VS Code Dark)</option>
							<option value="hc-black">High Contrast Dark</option>
							<option value="hc-light">High Contrast Light</option>
						</select>
						<p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Choose your preferred code editor theme</p>
					</div>
				</div>

				{/* Editor Settings */}
				<div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
					<h2 className="text-xl font-bold mb-4 dark:text-white">Editor Settings</h2>

					{/* Font Size */}
					<div className="mb-6">
						<div className="flex items-center justify-between mb-2">
							<label className="text-sm font-medium dark:text-gray-300">Font Size</label>
							<span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{fontSize}px</span>
						</div>
						<input
							type="range"
							min="10"
							max="24"
							value={fontSize}
							onChange={(e) => setFontSize(parseInt(e.target.value))}
							className="w-full"
						/>
						<p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Adjust editor font size (10-24px)</p>
					</div>

					{/* Font Family */}
					<div className="mb-6">
						<label className="block text-sm font-medium mb-2 dark:text-gray-300">Font Family</label>
						<select
							value={fontFamily}
							onChange={(e) => setFontFamily(e.target.value)}
							className="w-full border rounded-md px-3 py-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
						>
							<option value="Fira Code">Fira Code</option>
							<option value="Roboto Mono">Roboto Mono</option>
							<option value="Source Code Pro">Source Code Pro</option>
							<option value="Courier New">Courier New</option>
							<option value="Consolas">Consolas</option>
							<option value="Monaco">Monaco</option>
						</select>
						<p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Choose your preferred monospace font</p>
					</div>

					{/* Preview */}
					<div className="bg-gray-100 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-md p-4">
						<p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Preview:</p>
						<code
							style={{ fontSize: `${fontSize}px`, fontFamily: fontFamily }}
							className="block text-gray-800 dark:text-gray-200"
						>
							public static void main(String[] args) {'{'}
							<br />
							&nbsp;&nbsp;System.out.println("Hello World");
							<br />
							{'}'}
						</code>
					</div>
				</div>

				{/* Keyboard Shortcuts */}
				<div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
					<h2 className="text-xl font-bold mb-4 dark:text-white">Keyboard Shortcuts ⌨️</h2>
					<div className="space-y-2 text-sm dark:text-gray-300">
						<div className="flex justify-between">
							<span>Run Code</span>
							<kbd className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded text-xs">Ctrl + Enter</kbd>
						</div>
						<div className="flex justify-between">
							<span>Format Code</span>
							<kbd className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded text-xs">Ctrl + Shift + F</kbd>
						</div>
						<div className="flex justify-between">
							<span>Clear Output</span>
							<kbd className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded text-xs">Ctrl + K</kbd>
						</div>
					</div>
				</div>

				{/* Save Button */}
				<button
					onClick={handleSave}
					className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md transition mb-4"
				>
					Save Settings
				</button>
				{saved && <p className="text-green-600 dark:text-green-400 text-center text-sm">Settings saved successfully!</p>}
			</div>
		</div>
	)
}
