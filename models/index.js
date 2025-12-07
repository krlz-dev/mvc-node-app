/**
 * Models barrel export
 */

const Video = require('./Video');
const SearchResult = require('./SearchResult');

/**
 * Extract video ID from HDRezka URL
 * @param {string} url - The video URL
 * @returns {string|null} - The extracted video ID
 */
function extractVideoId(url) {
  const match = url.match(/\/(\d+)-/);
  return match ? match[1] : null;
}

module.exports = {
  Video,
  SearchResult,
  extractVideoId
};
