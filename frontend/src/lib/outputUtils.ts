/**
 * Utility functions for formatting and displaying output strings
 */

/**
 * Convert output string to display format
 * Handles null/undefined values and preserves whitespace/formatting
 */
export function toDisplayString(value: string | null | undefined): string {
	if (!value) return '(no output)'
	return value
}
