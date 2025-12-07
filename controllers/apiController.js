/**
 * API Controller
 * Handles API endpoints for AJAX requests
 */

const axios = require('axios');

const BASE_URL = process.env.BASE_URL || 'https://rezka.ag';

/**
 * Get episodes for a series (first season by default)
 */
exports.getEpisodes = async (req, res) => {
  try {
    const { video_url, translator_id } = req.body;

    if (!video_url) {
      return res.status(400).json({ error: 'video_url required' });
    }

    console.log(`[EPISODES] Getting episodes for: ${video_url}`);

    // Placeholder response - integrate with actual API here
    // For now, return mock data structure
    const mockSeasons = [
      { id: '1', number: 'Season 1' },
      { id: '2', number: 'Season 2' }
    ];

    const mockEpisodes = [
      { id: '1', number: 'Episode 1' },
      { id: '2', number: 'Episode 2' },
      { id: '3', number: 'Episode 3' }
    ];

    res.json({
      success: true,
      seasons: mockSeasons,
      episodes: mockEpisodes
    });
  } catch (error) {
    console.error(`[API ERROR] Getting episodes: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Get episodes for a specific season
 */
exports.getSeasonEpisodes = async (req, res) => {
  try {
    const { video_url, season_id, translator_id } = req.body;

    if (!video_url || !season_id) {
      return res.status(400).json({ error: 'video_url and season_id required' });
    }

    console.log(`[SEASON_EPISODES] Getting episodes for season ${season_id}`);

    // Placeholder response
    const mockEpisodes = [];
    const episodeCount = parseInt(season_id) === 1 ? 10 : 8;

    for (let i = 1; i <= episodeCount; i++) {
      mockEpisodes.push({
        id: String(i),
        number: `Episode ${i}`
      });
    }

    res.json({
      success: true,
      episodes: mockEpisodes,
      season_id: season_id
    });
  } catch (error) {
    console.error(`[API ERROR] Getting season episodes: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Get stream URLs with all quality options
 */
exports.getStream = async (req, res) => {
  try {
    const { video_url, translator_id, season_id, episode_id } = req.body;

    if (!video_url) {
      return res.status(400).json({ error: 'video_url required' });
    }

    console.log(`[STREAM] Getting stream for: ${video_url}`);
    console.log(`  Translator: ${translator_id}, Season: ${season_id}, Episode: ${episode_id}`);

    // Placeholder response with mock quality options
    // In production, integrate with HdRezkaApi or similar service
    const mockQualities = [
      {
        quality: '1080p',
        url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      },
      {
        quality: '720p',
        url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4'
      },
      {
        quality: '480p',
        url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4'
      }
    ];

    const mockSubtitles = [];

    const qualityField = mockQualities.map(opt =>
      `[${opt.quality}]${opt.url}`
    ).join(',');

    res.json({
      success: true,
      url: qualityField,
      quality: qualityField,
      qualities: mockQualities,
      subtitles: mockSubtitles,
      subtitle: '',
      subtitle_lns: '',
      thumbnails: ''
    });
  } catch (error) {
    console.error(`[API ERROR] Getting stream: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
