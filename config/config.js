/**
 * Application Configuration
 */

module.exports = {
  // Server configuration
  port: process.env.PORT || 5001,
  host: process.env.HOST || '0.0.0.0',

  // Environment
  env: process.env.NODE_ENV || 'development',

  // Base URL for video source
  baseUrl: process.env.BASE_URL || 'https://rezka.ag',

  // Session configuration
  session: {
    secret: process.env.SESSION_SECRET || 'hdrezka-secret-key-change-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24 * 7 // 7 days
    }
  },

  // CORS configuration
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }
};
