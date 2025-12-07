/**
 * Utility helper functions
 */

/**
 * Extract video ID from HDRezka URL
 * @param {string} url - The video URL
 * @returns {string|null} - The extracted video ID
 */
function extractVideoId(url) {
  const match = url.match(/\/(\d+)-/);
  return match ? match[1] : null;
}

/**
 * Format date for display
 * @param {Date} date - The date to format
 * @returns {string} - Formatted date string
 */
function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

/**
 * Truncate text to specified length
 * @param {string} text - The text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} - Truncated text
 */
function truncate(text, maxLength = 100) {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

module.exports = {
  extractVideoId,
  formatDate,
  truncate
};
