/**
 * Utility functions for string formatting and manipulation.
 */

/**
 * Extracts uppercase initials from a full name string (e.g. "Dela Cruz, Juan" -> "DJ").
 *
 * @param {string} name - Full name string
 * @returns {string} - Up to two uppercase letters representing the initials
 */
export function getInitials(name) {
  if (!name || typeof name !== 'string') return ''

  const cleaned = name.split(',')[0].trim()
  if (!cleaned) return ''

  const parts = cleaned.split(/\s+/).filter(Boolean)
  if (parts.length === 0) return ''
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase()

  return (parts[0][0] + parts[1][0]).toUpperCase()
}
