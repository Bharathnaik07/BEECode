/**
 * Checks if the stored authentication token has expired
 */
export function isTokenExpired(): boolean {
	const expiration = localStorage.getItem('tokenExpiration')
	if (!expiration) return true
	return Date.now() > parseInt(expiration)
}

/**
 * Determines if the user should be auto-logged in
 * (has valid token AND remember me was checked)
 */
export function shouldAutoLogin(): boolean {
	const token = localStorage.getItem('token')
	const rememberMe = localStorage.getItem('rememberMe') === 'true'
	return token !== null && rememberMe && !isTokenExpired()
}

/**
 * Clears all authentication data from localStorage
 */
export function clearAuthData(): void {
	localStorage.removeItem('token')
	localStorage.removeItem('username')
	localStorage.removeItem('tokenExpiration')
	localStorage.removeItem('rememberMe')
}

/**
 * Gets the remaining time for the current token (in milliseconds)
 */
export function getTokenTimeRemaining(): number {
	const expiration = localStorage.getItem('tokenExpiration')
	if (!expiration) return 0
	const remaining = parseInt(expiration) - Date.now()
	return remaining > 0 ? remaining : 0
}

/**
 * Dispatches a custom event to notify components of auth state changes
 * This allows components in the same tab to update immediately
 */
export function notifyAuthChange(): void {
	window.dispatchEvent(new Event('auth-change'))
}
