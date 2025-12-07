/**
 * SearchResult Model
 * Represents a search result item
 */

class SearchResult {
  constructor({
    id,
    title,
    url,
    poster = null,
    year = null,
    country = null,
    genre = null,
    info = null
  }) {
    this.id = id;
    this.title = title;
    this.url = url;
    this.poster = poster;
    this.year = year;
    this.country = country;
    this.genre = genre;
    this.info = info;
  }
}

module.exports = SearchResult;
