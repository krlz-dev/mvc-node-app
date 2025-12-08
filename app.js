/**
 * HDRezka MVC Application - Main Entry Point
 * A minimalistic video player built with Node.js MVC architecture
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const config = require('./config/config');
const routes = require('./routes');

// Initialize Express app
const app = express();

// Middleware
app.use(cors(config.cors));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Adjust paths for serverless deployment
// In Netlify Functions, __dirname is /var/task/netlify/functions
// We need to go up to /var/task where views and public are located
const isServerless = __dirname.includes('netlify/functions') || process.env.LAMBDA_TASK_ROOT;
const baseDir = isServerless ? path.join(__dirname, '../../') : __dirname;

app.use(express.static(path.join(baseDir, 'public')));

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(baseDir, 'views'));

// Make layout middleware for EJS
const expressLayouts = require('express-ejs-layouts');
app.use(expressLayouts);
app.set('layout', 'layout');

// Routes
app.use('/', routes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.stack);
  res.status(500).render('index', {
    error: 'Something went wrong! Please try again later.'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).render('index', {
    error: 'Page not found'
  });
});

// Start server (only in non-serverless mode)
if (require.main === module) {
  const PORT = config.port;
  const HOST = config.host;

  app.listen(PORT, HOST, () => {
    console.log(`[SERVER] HDRezka MVC App running on http://${HOST}:${PORT}`);
    console.log(`[SERVER] Environment: ${config.env}`);
    console.log(`[SERVER] Base URL: ${config.baseUrl}`);
  });
}

module.exports = app;
