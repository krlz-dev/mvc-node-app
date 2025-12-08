/**
 * Main Routes
 * Defines all application routes
 */

const express = require('express');
const router = express.Router();
const mainController = require('../controllers/mainController');
const videoController = require('../controllers/videoController');
const apiController = require('../controllers/apiController');

// Main routes
router.get('/', mainController.index);
router.get('/search', mainController.search);
router.get('/health', mainController.health);

// Video routes
router.get('/watch', videoController.watch);

// API routes
router.post('/api/episodes', apiController.getEpisodes);
router.post('/api/season_episodes', apiController.getSeasonEpisodes);
router.post('/api/stream', apiController.getStream);
router.get('/api/proxy', apiController.proxyStream);

module.exports = router;
