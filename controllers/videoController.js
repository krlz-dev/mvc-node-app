/**
 * Video Controller
 * Handles video player and details
 */

const { Video } = require('../models');
const { HdRezkaApi, TVSeries, Movie } = require('../lib/HdRezkaApi');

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

    // Initialize HdRezkaApi
    const rezka = new HdRezkaApi(url);

    // Fetch metadata
    const [id, name, thumbnail, rating, type, translators] = await Promise.all([
      rezka.getId(),
      rezka.getName(),
      rezka.getThumbnail(),
      rezka.getRating(),
      rezka.getType(),
      rezka.getTranslators()
    ]);

    // Build translator list
    const translatorsList = [];
    let defaultTranslator = null;

    for (const [transId, transData] of Object.entries(translators)) {
      const isOriginal = transData.name.toLowerCase().includes('оригинал') ||
                        transData.name.toLowerCase().includes('original');

      translatorsList.push({
        id: transId,
        name: transData.name,
        is_original: isOriginal
      });

      // Set default to original if found
      if (isOriginal && !defaultTranslator) {
        defaultTranslator = transId;
      }
    }

    if (!defaultTranslator && translatorsList.length > 0) {
      defaultTranslator = translatorsList[0].id;
    }

    // Get seasons if series
    let seasons = [];
    if (type instanceof TVSeries) {
      const episodesInfo = await rezka.getEpisodesInfo();
      seasons = episodesInfo.map(s => ({
        id: String(s.season),
        number: `Season ${s.season}`
      }));
    }

    // Create video object
    const video = new Video({
      id: String(id),
      title: name || title,
      url: url,
      type: type instanceof TVSeries ? 'series' : 'movie',
      thumbnail: thumbnail || '',
      rating: rating || null,
      translators: translatorsList,
      seasons: seasons,
      defaultTranslator: defaultTranslator
    });

    console.log(`[WATCH] Video loaded: ${video.title} (${video.type})`);
    console.log(`  Translators: ${video.translators.length}`);
    console.log(`  Seasons: ${video.seasons.length}`);

    res.render('video', { video, title: `${video.title} - HD-RZKA` });
  } catch (error) {
    console.error(`[ERROR] Loading video: ${error.message}`);
    console.error(error.stack);
    res.render('index', { error: `Failed to load video: ${error.message}` });
  }
};
