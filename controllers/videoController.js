/**
 * Video Controller
 * Handles video player and details
 */

const { Video, extractVideoId } = require('../models');

/**
 * Display video player page
 */
exports.watch = async (req, res) => {
  const url = req.query.url || '';
  const title = req.query.title || 'Video Player';

  if (!url) {
    return res.render('index', { error: 'No video URL provided' });
  }

  try {
    console.log(`[WATCH] Loading video: ${url}`);

    // For this simple version, create a basic video object
    // In production, integrate with HdRezkaApi or similar to get real data
    const video = new Video({
      id: extractVideoId(url) || '1',
      title: title,
      url: url,
      type: 'movie', // Default to movie, can be changed to 'series' for testing
      thumbnail: '',
      rating: '7.5',
      translators: [
        { id: '1', name: 'Original Audio', is_original: true },
        { id: '2', name: 'English Dub', is_original: false },
        { id: '3', name: 'Russian Dub', is_original: false }
      ],
      seasons: [
        { id: '1', number: 'Season 1' },
        { id: '2', number: 'Season 2' }
      ],
      defaultTranslator: '1'
    });

    // For series demonstration, you can change type to 'series' manually
    // video.type = 'series';

    console.log(`[WATCH] Video loaded: ${video.title} (${video.type})`);
    console.log(`  Translators: ${video.translators.length}`);
    console.log(`  Seasons: ${video.seasons.length}`);

    res.render('video', { video, title: `${video.title} - HD-RZKA` });
  } catch (error) {
    console.error(`[ERROR] Loading video: ${error.message}`);
    res.render('index', { error: `Failed to load video: ${error.message}` });
  }
};
