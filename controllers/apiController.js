/**
 * API Controller
 * Handles API endpoints for AJAX requests
 */

const { HdRezkaApi, TVSeries } = require('../lib/HdRezkaApi');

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

    // Initialize HdRezkaApi
    const rezka = new HdRezkaApi(video_url);

    const type = await rezka.getType();
    if (!(type instanceof TVSeries)) {
      return res.status(400).json({
        success: false,
        error: 'Not a series'
      });
    }

    // Get episodes info
    const episodesInfo = await rezka.getEpisodesInfo();

    // Format seasons
    const seasons = episodesInfo.map(s => ({
      id: String(s.season),
      number: `Season ${s.season}`
    }));

    // Get first season episodes
    const firstSeason = episodesInfo[0];
    const episodes = firstSeason ? firstSeason.episodes.map(e => ({
      id: String(e.episode),
      number: `Episode ${e.episode}`
    })) : [];

    console.log(`[SUCCESS] Found ${seasons.length} seasons, ${episodes.length} episodes in season 1`);

    res.json({
      success: true,
      seasons: seasons,
      episodes: episodes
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

    // Initialize HdRezkaApi
    const rezka = new HdRezkaApi(video_url);

    const type = await rezka.getType();
    if (!(type instanceof TVSeries)) {
      return res.status(400).json({
        success: false,
        error: 'Not a series'
      });
    }

    // Get episodes info
    const episodesInfo = await rezka.getEpisodesInfo();
    const seasonData = episodesInfo.find(s => s.season === parseInt(season_id));

    if (!seasonData) {
      return res.status(404).json({
        success: false,
        error: `Season ${season_id} not found`
      });
    }

    const episodes = seasonData.episodes.map(e => ({
      id: String(e.episode),
      number: `Episode ${e.episode}`
    }));

    console.log(`[SUCCESS] Found ${episodes.length} episodes in season ${season_id}`);

    res.json({
      success: true,
      episodes: episodes,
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

    // Initialize HdRezkaApi
    const rezka = new HdRezkaApi(video_url);

    const type = await rezka.getType();

    // Get stream
    let stream;
    if (type instanceof TVSeries) {
      if (!season_id || !episode_id) {
        return res.status(400).json({
          success: false,
          error: 'Season and episode required for series'
        });
      }

      stream = await rezka.getStream(
        parseInt(season_id),
        parseInt(episode_id),
        translator_id ? parseInt(translator_id) : null
      );
    } else {
      stream = await rezka.getStream(
        null,
        null,
        translator_id ? parseInt(translator_id) : null
      );
    }

    // Format quality options
    const qualities = [];
    for (const [quality, urls] of Object.entries(stream.videos)) {
      if (urls && urls.length > 0) {
        qualities.push({
          quality: quality,
          url: urls[0]
        });
      }
    }

    // Format subtitles
    const subtitles = [];
    if (stream.subtitles && stream.subtitles.subtitles) {
      for (const [code, subInfo] of Object.entries(stream.subtitles.subtitles)) {
        subtitles.push({
          code: code,
          label: subInfo.title,
          url: subInfo.link
        });
      }
    }

    console.log(`[SUCCESS] Found ${qualities.length} quality options`);
    console.log(`[URLS] Qualities:`, qualities.map(q => `${q.quality}: ${q.url.substring(0, 80)}...`));

    const qualityField = qualities.map(opt =>
      `[${opt.quality}]${opt.url}`
    ).join(',');

    res.json({
      success: true,
      url: qualityField,
      quality: qualityField,
      qualities: qualities,
      subtitles: subtitles,
      subtitle: '',
      subtitle_lns: '',
      thumbnails: ''
    });
  } catch (error) {
    console.error(`[API ERROR] Getting stream: ${error.message}`);
    console.error(error.stack);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
