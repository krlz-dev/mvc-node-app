/**
 * HdRezka API Utility
 * Node.js implementation of HdRezka API interactions
 */

const axios = require('axios');
const cheerio = require('cheerio');

const BASE_URL = 'https://rezka.ag';

/**
 * Get browser-like headers for requests
 */
function getBrowserHeaders(referer = BASE_URL) {
  return {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': '*/*',
    'Accept-Language': 'en-US,en;q=0.9,ru;q=0.8',
    'Accept-Encoding': 'gzip, deflate, br',
    'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
    'Origin': BASE_URL,
    'Referer': referer,
    'X-Requested-With': 'XMLHttpRequest',
    'Sec-Fetch-Dest': 'empty',
    'Sec-Fetch-Mode': 'cors',
    'Sec-Fetch-Site': 'same-origin'
  };
}

/**
 * Get default cookies
 */
function getCookies() {
  return {
    'hdmbbs': '1'
  };
}

/**
 * Fetch and parse video page
 */
async function getVideoMetadata(videoUrl) {
  try {
    console.log(`[REZKA_API] Fetching metadata for: ${videoUrl}`);

    const response = await axios.get(videoUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      timeout: 10000
    });

    const $ = cheerio.load(response.data);

    // Extract video ID
    const videoIdMatch = videoUrl.match(/\/(\d+)-/);
    const videoId = videoIdMatch ? videoIdMatch[1] : null;

    // Get title
    const title = $('.b-post__title h1').text().trim() || $('h1').first().text().trim();

    // Get rating
    const rating = $('.b-post__info_rates span[itemprop="ratingValue"]').text().trim();

    // Get thumbnail
    const thumbnail = $('.b-sidecover img').attr('src');

    // Determine if it's a series or movie
    const isSeries = $('.b-simple_season__item').length > 0;
    const type = isSeries ? 'series' : 'movie';

    // Get translators
    const translators = {};
    $('.b-translators__item').each((index, element) => {
      const transId = $(element).attr('data-translator_id');
      const transName = $(element).text().trim();
      if (transId) {
        translators[transId] = transName;
      }
    });

    // Get seasons (if series)
    const seasons = [];
    if (isSeries) {
      $('.b-simple_season__item').each((index, element) => {
        const seasonId = $(element).attr('data-season_id');
        if (seasonId) {
          seasons.push({
            id: seasonId,
            number: `Season ${seasonId}`
          });
        }
      });
    }

    console.log(`[REZKA_API] Found: ${title} (${type})`);
    console.log(`[REZKA_API] Translators: ${Object.keys(translators).length}`);
    console.log(`[REZKA_API] Seasons: ${seasons.length}`);

    return {
      success: true,
      videoId,
      title,
      rating,
      thumbnail,
      type,
      translators,
      seasons,
      url: videoUrl
    };
  } catch (error) {
    console.error(`[REZKA_API] Error fetching metadata: ${error.message}`);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Get episodes for a season
 */
async function getSeasonEpisodes(videoUrl, seasonId, translatorId) {
  try {
    console.log(`[REZKA_API] Getting episodes for season ${seasonId}`);

    // Parse video page to get required data
    const response = await axios.get(videoUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    const $ = cheerio.load(response.data);

    // Extract video ID from page
    const videoIdMatch = videoUrl.match(/\/(\d+)-/);
    const videoId = videoIdMatch ? videoIdMatch[1] : null;

    if (!videoId) {
      throw new Error('Could not extract video ID');
    }

    // Make AJAX request to get episodes
    const postData = new URLSearchParams({
      id: videoId,
      translator_id: translatorId || '',
      season: seasonId,
      action: 'get_episodes'
    });

    const ajaxResponse = await axios.post(`${BASE_URL}/ajax/get_cdn_series/`, postData.toString(), {
      headers: getBrowserHeaders(videoUrl),
      timeout: 10000
    });

    if (ajaxResponse.data && ajaxResponse.data.success) {
      // Parse the HTML response to get episodes
      const $episodes = cheerio.load(ajaxResponse.data.episodes || '');
      const episodes = [];

      $episodes('.b-simple_episode__item').each((index, element) => {
        const episodeId = $episodes(element).attr('data-episode_id');
        if (episodeId) {
          episodes.push({
            id: episodeId,
            number: `Episode ${episodeId}`
          });
        }
      });

      console.log(`[REZKA_API] Found ${episodes.length} episodes`);

      return {
        success: true,
        episodes
      };
    } else {
      return {
        success: false,
        error: 'Failed to get episodes from API'
      };
    }
  } catch (error) {
    console.error(`[REZKA_API] Error getting episodes: ${error.message}`);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Get stream URL
 */
async function getStream(videoUrl, translatorId, seasonId = null, episodeId = null) {
  try {
    console.log(`[REZKA_API] Getting stream`);
    console.log(`  Translator: ${translatorId}, Season: ${seasonId}, Episode: ${episodeId}`);

    // Parse video page to get required data
    const response = await axios.get(videoUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    const $ = cheerio.load(response.data);

    // Extract video ID
    const videoIdMatch = videoUrl.match(/\/(\d+)-/);
    const videoId = videoIdMatch ? videoIdMatch[1] : null;

    if (!videoId) {
      throw new Error('Could not extract video ID');
    }

    // Determine action based on content type
    const isSeries = seasonId && episodeId;
    const action = isSeries ? 'get_stream' : 'get_movie';

    // Build POST data
    const postData = new URLSearchParams({
      id: videoId,
      translator_id: translatorId || '',
      action: action
    });

    if (isSeries) {
      postData.append('season', seasonId);
      postData.append('episode', episodeId);
    }

    // Make AJAX request
    const endpoint = isSeries ? `${BASE_URL}/ajax/get_cdn_series/` : `${BASE_URL}/ajax/get_cdn_series/`;

    const ajaxResponse = await axios.post(endpoint, postData.toString(), {
      headers: getBrowserHeaders(videoUrl),
      timeout: 10000
    });

    console.log(`[REZKA_API] API Response:`, ajaxResponse.data);

    if (ajaxResponse.data && ajaxResponse.data.success) {
      const data = ajaxResponse.data;

      // Parse quality URLs
      const qualities = [];
      if (data.url) {
        const urlStr = data.url;

        if (urlStr === false || urlStr === 'false') {
          return {
            success: false,
            error: 'Stream URL blocked by server (likely IP blocking)'
          };
        }

        // Format: [quality]url,[quality]url,...
        const parts = urlStr.split(',');
        for (const part of parts) {
          const match = part.match(/\[([^\]]+)\](.+)/);
          if (match) {
            qualities.push({
              quality: match[1],
              url: match[2]
            });
          }
        }
      }

      // Parse subtitles if available
      const subtitles = [];
      if (data.subtitle) {
        // Subtitle format parsing would go here
      }

      console.log(`[REZKA_API] Found ${qualities.length} quality options`);

      return {
        success: true,
        qualities,
        subtitles,
        url: data.url,
        quality: data.url
      };
    } else {
      return {
        success: false,
        error: 'API returned error or no data'
      };
    }
  } catch (error) {
    console.error(`[REZKA_API] Error getting stream: ${error.message}`);
    return {
      success: false,
      error: error.message
    };
  }
}

module.exports = {
  getVideoMetadata,
  getSeasonEpisodes,
  getStream,
  BASE_URL
};
