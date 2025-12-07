/**
 * Video Model
 * Represents a video (movie or series) entity
 */

class Video {
  constructor({
    id,
    title,
    url,
    type,
    poster = null,
    thumbnail = null,
    rating = null,
    year = null,
    country = null,
    genre = null,
    info = null,
    description = null,
    translators = [],
    seasons = [],
    defaultTranslator = null
  }) {
    this.id = id;
    this.title = title;
    this.url = url;
    this.type = type; // 'movie' or 'series'
    this.poster = poster;
    this.thumbnail = thumbnail;
    this.rating = rating;
    this.year = year;
    this.country = country;
    this.genre = genre;
    this.info = info;
    this.description = description;
    this.translators = translators;
    this.seasons = seasons;
    this.defaultTranslator = defaultTranslator;
  }

  /**
   * Check if this is a series
   */
  isSeries() {
    return this.type === 'series';
  }

  /**
   * Check if this is a movie
   */
  isMovie() {
    return this.type === 'movie';
  }
}

module.exports = Video;
