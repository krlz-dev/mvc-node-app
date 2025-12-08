/**
 * Main Controller
 * Handles home page and search functionality
 */

const axios = require('axios');
const cheerio = require('cheerio');
const { SearchResult, extractVideoId } = require('../models');

const BASE_URL = process.env.BASE_URL || 'https://rezka.ag';

/**
 * Display home page with recently added content
 */
exports.index = async (req, res) => {
  try {
    console.log('[HOME] Fetching recently added content from homepage');
    console.log('[HOME] BASE_URL:', BASE_URL);

    const response = await axios.get(BASE_URL, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/81.0.4044.138 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Cookie': 'hdmbbs=1'
      },
      timeout: 15000,
      maxRedirects: 5
    });

    const $ = cheerio.load(response.data);
    const results = [];

    // Get video items from homepage
    $('.b-content__inline_item').slice(0, 24).each((index, element) => {
      try {
        const linkElem = $(element).find('.b-content__inline_item-link a');
        if (!linkElem.length) return;

        let url = linkElem.attr('href');
        // Convert relative URLs to absolute
        if (url && url.startsWith('/')) {
          url = BASE_URL + url;
        }

        const title = linkElem.text().trim();

        // Get additional info
        const infoElem = $(element).find('.b-content__inline_item-link div');
        const info = infoElem.text().trim() || '';

        // Get poster image
        const coverElem = $(element).find('.b-content__inline_item-cover img');
        const poster = coverElem.attr('src') || '';

        // Extract video ID
        const videoId = extractVideoId(url);

        results.push(new SearchResult({
          id: videoId,
          title: title,
          url: url,
          poster: poster,
          year: '',
          country: '',
          genre: '',
          info: info
        }));
      } catch (error) {
        console.error(`[ERROR] Parsing item: ${error.message}`);
      }
    });

    console.log(`[HOME] Found ${results.length} recently added items`);
    res.render('index', { results, isHomepage: true });
  } catch (error) {
    console.error(`[ERROR] Fetching homepage: ${error.message}`);
    console.error(`[ERROR] Error code:`, error.code);
    console.error(`[ERROR] Response status:`, error.response?.status);

    // If the external site blocks us (403), show a clean homepage without error
    if (error.response?.status === 403) {
      console.log('[HOME] External site blocked request (403), showing empty homepage');
      const isServerless = process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.NETLIFY;
      res.render('index', {
        results: [],
        isHomepage: true,
        info: isServerless
          ? 'Note: Content scraping is blocked on serverless platforms. For full functionality, run locally with "npm start" or deploy to Render/Railway.'
          : 'Use the search bar above to find movies and series'
      });
    } else {
      res.render('index', {
        error: `Failed to load homepage: ${error.message}`,
        results: [],
        isHomepage: true
      });
    }
  }
};

/**
 * Search for videos
 */
exports.search = async (req, res) => {
  const query = req.query.q || '';

  if (!query) {
    return res.render('index', { error: 'Please enter a search query' });
  }

  try {
    console.log(`[SEARCH] Query: ${query}`);

    const searchUrl = `${BASE_URL}/search/?do=search&subaction=search&q=${encodeURIComponent(query)}`;
    console.log(`[SEARCH] ${searchUrl}`);

    const response = await axios.get(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/81.0.4044.138 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Cookie': 'hdmbbs=1'
      },
      timeout: 15000,
      maxRedirects: 5
    });

    const $ = cheerio.load(response.data);
    const results = [];

    $('.b-content__inline_item').each((index, element) => {
      try {
        const linkElem = $(element).find('.b-content__inline_item-link a');
        if (!linkElem.length) return;

        const url = linkElem.attr('href');
        const title = linkElem.text().trim();

        // Get additional info
        const infoElem = $(element).find('.b-content__inline_item-link div');
        const info = infoElem.text().trim() || '';

        // Get poster image
        const coverElem = $(element).find('.b-content__inline_item-cover img');
        const poster = coverElem.attr('src') || '';

        // Extract video ID
        const videoId = extractVideoId(url);

        results.push(new SearchResult({
          id: videoId,
          title: title,
          url: url,
          poster: poster,
          year: '',
          country: '',
          genre: '',
          info: info
        }));
      } catch (error) {
        console.error(`[ERROR] Parsing item: ${error.message}`);
      }
    });

    console.log(`[SEARCH] Found ${results.length} results`);
    res.render('index', { query, results });
  } catch (error) {
    console.error(`[ERROR] Search failed: ${error.message}`);
    res.render('index', { error: `Search error: ${error.message}` });
  }
};

/**
 * Health check endpoint
 */
exports.health = (req, res) => {
  res.json({ status: 'ok', service: 'HDRezka MVC Node App' });
};
