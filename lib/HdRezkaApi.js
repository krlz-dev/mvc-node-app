/**
 * HdRezkaApi - Node.js Implementation
 * Complete rewrite of the Python HdRezkaApi library
 */

const axios = require('axios');
const cheerio = require('cheerio');
const { URL } = require('url');

// Constants
const DEFAULT_COOKIES = {
  hdmbbs: '1'
};

const DEFAULT_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/81.0.4044.138 Safari/537.36'
};

const DEFAULT_TRANSLATORS_PRIORITY = [56, 105, 111];
const DEFAULT_TRANSLATORS_NON_PRIORITY = [238];

// Type Classes
class TVSeries {
  constructor() {
    this.name = 'tv_series';
    this.type = 'format';
  }
  toString() {
    return 'video.tv_series';
  }
}

class Movie {
  constructor() {
    this.name = 'movie';
    this.type = 'format';
  }
  toString() {
    return 'video.movie';
  }
}

// Stream Subtitles Class
class HdRezkaStreamSubtitles {
  constructor(data, codes) {
    this.subtitles = {};
    this.keys = [];

    if (data) {
      const arr = data.split(',');
      for (const i of arr) {
        const temp = i.split('[')[1].split(']');
        const lang = temp[0];
        const link = temp[1];
        const code = codes[lang];
        this.subtitles[code] = { title: lang, link: link };
      }
      this.keys = Object.keys(this.subtitles);
    }
  }
}

// Stream Class
class HdRezkaStream {
  constructor(season, episode, name, translatorId, subtitles = {}) {
    this._videos = {};
    this.season = season;
    this.episode = episode;
    this.name = name;
    this.translatorId = translatorId;
    this.subtitles = new HdRezkaStreamSubtitles(subtitles.data || '', subtitles.codes || {});
  }

  get videos() {
    return this._videos;
  }

  append(resolution, link) {
    if (this._videos[resolution]) {
      this._videos[resolution].push(link);
    } else {
      this._videos[resolution] = [link];
    }
  }
}

// Main HdRezkaApi Class
class HdRezkaApi {
  constructor(url, options = {}) {
    this.url = url.split('.html')[0] + '.html';
    const uri = new URL(url);
    this.origin = `${uri.protocol}//${uri.host}`;
    this.proxy = options.proxy || {};
    this.cookies = { ...DEFAULT_COOKIES, ...(options.cookies || {}) };
    this.HEADERS = { ...DEFAULT_HEADERS, ...(options.headers || {}) };
    this._translatorsPriority = options.translatorsPriority || DEFAULT_TRANSLATORS_PRIORITY;
    this._translatorsNonPriority = options.translatorsNonPriority || DEFAULT_TRANSLATORS_NON_PRIORITY;

    // Cloudflare Worker proxy configuration
    this.cloudflareWorkerUrl = process.env.CLOUDFLARE_WORKER_URL || '';
    this.useCloudflareProxy = options.useCloudflareProxy !== undefined
      ? options.useCloudflareProxy
      : !!this.cloudflareWorkerUrl;

    // Cache properties
    this._cache = {};
  }

  // Helper method to clear base64 trash
  static clearTrash(data) {
    const trashList = ['@', '#', '!', '^', '$'];
    const trashCodesSet = [];

    // Generate trash combinations
    for (let i = 2; i <= 3; i++) {
      const generate = (arr, len) => {
        if (len === 0) return [[]];
        const result = [];
        for (const item of arr) {
          const smaller = generate(arr, len - 1);
          for (const combination of smaller) {
            result.push([item, ...combination]);
          }
        }
        return result;
      };

      const combinations = generate(trashList, i);
      for (const chars of combinations) {
        const trashCombo = Buffer.from(chars.join('')).toString('base64');
        trashCodesSet.push(trashCombo);
      }
    }

    const arr = data.replace('#h', '').split('//_//');
    let trashString = arr.join('');

    for (const trash of trashCodesSet) {
      trashString = trashString.split(trash).join('');
    }

    const finalString = Buffer.from(trashString + '==', 'base64').toString('utf-8');
    return finalString;
  }

  // Fetch and cache page
  async getPage() {
    if (this._cache.page) return this._cache.page;

    // Convert cookies object to Cookie header string
    const cookieString = Object.entries(this.cookies)
      .map(([key, value]) => `${key}=${value}`)
      .join('; ');

    const response = await axios.get(this.url, {
      headers: {
        ...this.HEADERS,
        'Cookie': cookieString
      },
      ...this.proxy
    });

    this._cache.page = response;
    return response;
  }

  // Get and cache soup (parsed HTML)
  async getSoup() {
    if (this._cache.soup) return this._cache.soup;

    const page = await this.getPage();
    const $ = cheerio.load(page.data);
    this._cache.soup = $;
    return $;
  }

  // Get video ID
  async getId() {
    if (this._cache.id) return this._cache.id;

    const $ = await this.getSoup();
    const postId = $('#post_id').attr('value');
    const sendIssue = $('#send-video-issue').attr('data-id');
    const favHolder = $('#user-favorites-holder').attr('data-post_id');

    const id = parseInt(
      postId || sendIssue || favHolder || this.url.split('/').pop().split('-')[0]
    );

    this._cache.id = id;
    return id;
  }

  // Get video name
  async getName() {
    if (this._cache.name) return this._cache.name;

    const $ = await this.getSoup();
    const title = $('.b-post__title').text().trim().split('/')[0].trim();
    this._cache.name = title;
    return title;
  }

  // Get thumbnail
  async getThumbnail() {
    if (this._cache.thumbnail) return this._cache.thumbnail;

    const $ = await this.getSoup();
    const thumbnail = $('.b-sidecover img').attr('src');
    this._cache.thumbnail = thumbnail;
    return thumbnail;
  }

  // Get rating
  async getRating() {
    if (this._cache.rating) return this._cache.rating;

    const $ = await this.getSoup();
    const ratingEl = $('.b-post__info_rates span[itemprop="ratingValue"]');
    const rating = ratingEl.text().trim();
    this._cache.rating = rating || null;
    return rating || null;
  }

  // Get type (Movie or TVSeries)
  async getType() {
    if (this._cache.type) return this._cache.type;

    const $ = await this.getSoup();
    const typeStr = $('meta[property="og:type"]').attr('content');

    let type;
    if (typeStr === 'video.tv_series') {
      type = new TVSeries();
    } else if (typeStr === 'video.movie') {
      type = new Movie();
    } else {
      type = { name: typeStr, type: 'format' };
    }

    this._cache.type = type;
    return type;
  }

  // Get translators
  async getTranslators() {
    if (this._cache.translators) return this._cache.translators;

    const $ = await this.getSoup();
    const translators = {};

    $('#translators-list').children().each((index, element) => {
      const transId = parseInt($(element).attr('data-translator_id'));
      let transName = $(element).text().trim();
      const premium = $(element).hasClass('b-prem_translator');

      const img = $(element).find('img');
      if (img.length) {
        const lang = img.attr('title');
        if (lang && !transName.includes(lang)) {
          transName += ` (${lang})`;
        }
      }

      if (transId) {
        translators[transId] = { name: transName, premium: premium };
      }
    });

    this._cache.translators = translators;
    return translators;
  }

  // Get episodes info (for series)
  async getEpisodesInfo() {
    if (this._cache.episodesInfo) return this._cache.episodesInfo;

    const type = await this.getType();
    if (!(type instanceof TVSeries)) {
      throw new Error('episodesInfo is only available for TVSeries');
    }

    const id = await this.getId();
    const translators = await this.getTranslators();
    const outputData = [];

    for (const [trId, trVal] of Object.entries(translators)) {
      const js = {
        id: id,
        translator_id: trId,
        action: 'get_episodes'
      };

      let response;
      if (this.useCloudflareProxy && this.cloudflareWorkerUrl) {
        const workerResponse = await axios.post(this.cloudflareWorkerUrl, {
          url: `${this.origin}/ajax/get_cdn_series/`,
          data: js,
          headers: this.HEADERS
        }, { timeout: 30000 });
        response = workerResponse.data;
      } else {
        // Convert to form-encoded
        const params = new URLSearchParams(js);
        const cookieString = Object.entries(this.cookies)
          .map(([key, value]) => `${key}=${value}`)
          .join('; ');
        const r = await axios.post(`${this.origin}/ajax/get_cdn_series/`, params.toString(), {
          headers: {
            ...this.HEADERS,
            'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
            'Cookie': cookieString
          },
          ...this.proxy
        });
        response = r.data;
      }

      if (response.success) {
        const $seasons = cheerio.load(response.seasons);
        const $episodes = cheerio.load(response.episodes);

        // Parse seasons
        $seasons('.b-simple_season__item').each((index, seasonEl) => {
          const seasonId = parseInt($seasons(seasonEl).attr('data-tab_id'));
          const seasonText = $seasons(seasonEl).text().trim();

          let seasonObj = outputData.find(s => s.season === seasonId);
          if (!seasonObj) {
            seasonObj = {
              season: seasonId,
              season_text: seasonText,
              episodes: []
            };
            outputData.push(seasonObj);
          }
        });

        // Parse episodes
        $episodes('.b-simple_episode__item').each((index, epEl) => {
          const seasonId = parseInt($episodes(epEl).attr('data-season_id'));
          const episodeId = parseInt($episodes(epEl).attr('data-episode_id'));
          const episodeText = $episodes(epEl).text().trim();

          const seasonObj = outputData.find(s => s.season === seasonId);
          if (seasonObj) {
            let episodeObj = seasonObj.episodes.find(e => e.episode === episodeId);
            if (!episodeObj) {
              episodeObj = {
                episode: episodeId,
                episode_text: episodeText,
                translations: []
              };
              seasonObj.episodes.push(episodeObj);
            }

            episodeObj.translations.push({
              translator_id: parseInt(trId),
              translator_name: trVal.name,
              premium: trVal.premium
            });
          }
        });
      }
    }

    this._cache.episodesInfo = outputData;
    return outputData;
  }

  // Sort translators by priority
  sortTranslators(translators, priority, nonPriority) {
    const prior = {};
    const priorList = priority || this._translatorsPriority || [];
    const nonPriorList = nonPriority || this._translatorsNonPriority || [];

    priorList.forEach((item, index) => {
      prior[item] = index + 1;
    });

    const maxIndex = priorList.length + 1;

    nonPriorList.forEach((item, index) => {
      if (!prior[item]) {
        prior[item] = maxIndex + index + 1;
      }
    });

    const sorted = Object.entries(translators).sort(([aId], [bId]) => {
      const aPriority = prior[parseInt(aId)] || maxIndex;
      const bPriority = prior[parseInt(bId)] || maxIndex;
      return aPriority - bPriority;
    });

    return Object.fromEntries(sorted);
  }

  // Get stream
  async getStream(season = null, episode = null, translation = null, priority = null, nonPriority = null) {
    const type = await this.getType();
    const id = await this.getId();
    const name = await this.getName();

    const makeRequest = async (data) => {
      let r;
      if (this.useCloudflareProxy && this.cloudflareWorkerUrl) {
        console.log(`[CLOUDFLARE_PROXY] Routing request through: ${this.cloudflareWorkerUrl}`);
        const workerResponse = await axios.post(this.cloudflareWorkerUrl, {
          url: `${this.origin}/ajax/get_cdn_series/`,
          data: data,
          headers: this.HEADERS
        }, { timeout: 30000 });
        r = workerResponse.data;
        console.log(`[CLOUDFLARE_PROXY] Response received: success=${r.success}, has_url=${!!r.url}`);
      } else {
        // Convert data to URLSearchParams for form-encoded POST
        const params = new URLSearchParams(data);
        const cookieString = Object.entries(this.cookies)
          .map(([key, value]) => `${key}=${value}`)
          .join('; ');
        console.log(`[API] Sending request with data:`, data);

        const response = await axios.post(`${this.origin}/ajax/get_cdn_series/`, params.toString(), {
          headers: {
            ...this.HEADERS,
            'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
            'Cookie': cookieString
          },
          ...this.proxy
        });
        r = response.data;
        console.log(`[API] Response:`, r);
      }

      if (r.success && r.url) {
        const cleanUrl = HdRezkaApi.clearTrash(r.url);
        const arr = cleanUrl.split(',');
        const stream = new HdRezkaStream(season, episode, name, data.translator_id, {
          data: r.subtitle,
          codes: r.subtitle_lns
        });

        for (const i of arr) {
          const match = i.match(/\[([^\]]+)\](.+)/);
          if (match) {
            const quality = match[1];
            const linksStr = match[2];
            // Split by ' or ' to get alternative URLs
            const allLinks = linksStr.split(' or ');

            for (const link of allLinks) {
              const trimmedLink = link.trim();

              // Handle HLS markers like "video.mp4:hls:manifest.m3u8"
              if (trimmedLink.includes(':hls:')) {
                // Convert "video.mp4:hls:manifest.m3u8" to "video.m3u8"
                const baseUrl = trimmedLink.split(':hls:')[0];
                const hlsUrl = baseUrl.replace(/\.mp4$/, '.m3u8');
                stream.append(quality, hlsUrl);
                console.log(`[HLS] Converted to: ${hlsUrl}`);
              }
              // Accept direct .m3u8 URLs (HLS)
              else if (trimmedLink.endsWith('.m3u8')) {
                stream.append(quality, trimmedLink);
                console.log(`[HLS] Direct HLS: ${trimmedLink}`);
              }
              // Accept .mp4 URLs (progressive download)
              else if (trimmedLink.endsWith('.mp4')) {
                stream.append(quality, trimmedLink);
                console.log(`[MP4] Progressive: ${trimmedLink}`);
              }
              // Log and skip unknown formats
              else {
                console.log(`[SKIP] Unknown format: ${trimmedLink.substring(0, 100)}`);
              }
            }
          }
        }

        return stream;
      }

      throw new Error('Failed to fetch stream - API returned error or blocked');
    };

    if (type instanceof TVSeries) {
      if (!season || !episode) {
        throw new Error('season and episode are required for TVSeries');
      }

      const episodesInfo = await this.getEpisodesInfo();
      const seasonData = episodesInfo.find(s => s.season === parseInt(season));
      if (!seasonData) {
        throw new Error(`Season "${season}" not found`);
      }

      const episodeData = seasonData.episodes.find(e => e.episode === parseInt(episode));
      if (!episodeData) {
        throw new Error(`Episode "${episode}" not found in season "${season}"`);
      }

      // Get translator ID
      let translatorId;
      if (translation) {
        if (!isNaN(translation)) {
          translatorId = parseInt(translation);
        } else {
          const trans = episodeData.translations.find(t => t.translator_name === translation);
          if (!trans) {
            throw new Error(`Translation "${translation}" not found`);
          }
          translatorId = trans.translator_id;
        }
      } else {
        // Use first translator or apply priority
        const transDict = {};
        episodeData.translations.forEach(t => {
          transDict[t.translator_id] = { name: t.translator_name, premium: t.premium };
        });
        const sorted = this.sortTranslators(transDict, priority, nonPriority);
        translatorId = parseInt(Object.keys(sorted)[0]);
      }

      return makeRequest({
        id: id,
        translator_id: translatorId,
        season: season,
        episode: episode,
        action: 'get_stream'
      });
    } else if (type instanceof Movie) {
      const translators = await this.getTranslators();

      // Get translator ID
      let translatorId;
      if (translation) {
        if (!isNaN(translation)) {
          translatorId = parseInt(translation);
        } else {
          const transEntry = Object.entries(translators).find(([id, data]) => data.name === translation);
          if (!transEntry) {
            throw new Error(`Translation "${translation}" not found`);
          }
          translatorId = parseInt(transEntry[0]);
        }
      } else {
        const sorted = this.sortTranslators(translators, priority, nonPriority);
        translatorId = parseInt(Object.keys(sorted)[0]);
      }

      return makeRequest({
        id: id,
        translator_id: translatorId,
        action: 'get_movie'
      });
    } else {
      throw new Error('Undefined content type');
    }
  }
}

module.exports = {
  HdRezkaApi,
  TVSeries,
  Movie,
  HdRezkaStream,
  HdRezkaStreamSubtitles
};
