import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import App from './App'
import './index.css'

// Initialize theme from localStorage to avoid flash
try {
	const stored = localStorage.getItem('theme')
	if (stored === 'dark') {
		document.documentElement.classList.add('dark')
	} else if (stored === 'light') {
		document.documentElement.classList.remove('dark')
	}
} catch (e) {
	// ignore
}

	const router = createBrowserRouter(
	[
		{
			// Use a wildcard parent so nested <Routes> inside App can match deeper paths
			path: '*',
			element: <App />,
		},
	],
	{
		future: {
			v7_startTransition: true,
			v7_relativeSplatPath: true,
		},
	}
)

ReactDOM.createRoot(document.getElementById('root')!).render(
	<React.StrictMode>
		<RouterProvider router={router} />
	</React.StrictMode>
)


