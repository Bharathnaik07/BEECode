/** @type {import('tailwindcss').Config} */
export default {
	darkMode: 'class',
	content: ["./index.html", "./src/**/*.{ts,tsx}"],
	theme: {
		extend: {
			fontFamily: {
				sans: ['Inter', 'sans-serif'],
				heading: ['Outfit', 'sans-serif'],
			},
			colors: {
				brand: {
					50: '#f0fdfa',
					100: '#ccfbf1',
					200: '#99f6e4',
					300: '#5eead4',
					400: '#2dd4bf',
					500: '#14b8a6',
					600: '#0d9488',
					700: '#0f766e',
					800: '#115e59',
					900: '#134e4a',
					950: '#042f2e',
				},
			},
			keyframes: {
				float: {
					'0%': { transform: 'translateY(0px)' },
					'50%': { transform: 'translateY(-6px)' },
					'100%': { transform: 'translateY(0px)' },
				},
				'fade-up': {
					'0%': { opacity: '0', transform: 'translateY(6px)' },
					'100%': { opacity: '1', transform: 'translateY(0)' },
				},
				'shimmer': {
					'0%': { backgroundPosition: '-200% 0' },
					'100%': { backgroundPosition: '200% 0' },
				},
			},
			animation: {
				'float': 'float 6s ease-in-out infinite',
				'fade-up': 'fade-up 300ms ease-out both',
				'shimmer': 'shimmer 1.6s linear infinite',
			},
		},
	},
	plugins: [],
}


