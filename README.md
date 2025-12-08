# HDRezka MVC Node.js

A minimalistic video player web application built with Node.js MVC architecture.

## Features

- 🎬 Search and browse content
- 📺 Video playback interface
- 🎭 Episode navigation for series
- 🌙 Dark theme UI
- 🏗️ Clean MVC architecture

## Tech Stack

- **Backend**: Node.js, Express.js
- **View Engine**: EJS (Embedded JavaScript)
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **HTML Parser**: Cheerio

## Project Structure

```
mvc-node-app/
├── app.js              # Main application entry point
├── package.json        # Dependencies and scripts
├── controllers/        # Route handlers (MVC Controllers)
│   ├── mainController.js
│   ├── videoController.js
│   └── apiController.js
├── models/             # Data models
│   ├── Video.js
│   ├── SearchResult.js
│   └── index.js
├── views/              # EJS templates (MVC Views)
│   ├── layout.ejs
│   ├── index.ejs
│   └── video.ejs
├── routes/             # Route definitions
│   └── index.js
├── config/             # Configuration files
│   └── config.js
├── utils/              # Utility functions
│   └── helpers.js
└── public/             # Static assets
    ├── css/
    └── js/
```

## Installation

1. **Clone or navigate to the project:**
   ```bash
   cd mvc-node-app
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create environment file:**
   ```bash
   cp .env.example .env
   ```

4. **Edit `.env` file with your configuration** (optional)

## Usage

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The application will be available at `http://localhost:5001`

## MVC Architecture

This application follows the Model-View-Controller (MVC) pattern:

### Models (`/models`)
- Define data structures (Video, SearchResult)
- Handle data validation and transformation
- Export utility functions for data manipulation

### Views (`/views`)
- EJS templates for rendering HTML
- Separated layout for reusability
- Dynamic content rendering with EJS syntax

### Controllers (`/controllers`)
- Handle HTTP requests and responses
- Process business logic
- Interact with models and render views

### Routes (`/routes`)
- Define URL patterns
- Map URLs to controller actions
- Organize application endpoints

## API Endpoints

- `GET /` - Home page with recently added content
- `GET /search?q={query}` - Search for videos
- `GET /watch?url={url}&title={title}` - Video player page
- `GET /health` - Health check endpoint
- `POST /api/streams` - Get video streams (API)
- `POST /api/episodes` - Get episodes for a season (API)

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `5001` |
| `HOST` | Server host | `0.0.0.0` |
| `NODE_ENV` | Environment mode | `development` |
| `BASE_URL` | Video source base URL | `https://rezka.ag` |
| `SESSION_SECRET` | Session secret key | (change in production) |

## Development

### Adding a New Route

1. Create a controller function in `/controllers`
2. Add the route definition in `/routes/index.js`
3. Create a view template in `/views` (if needed)

### Adding a New Model

1. Create a new class in `/models`
2. Export it from `/models/index.js`
3. Use it in your controllers

## Design & Features

This Node.js version has the **exact same design and features** as the Python Flask version:

- ✅ **Black theme** with teal accent colors
- ✅ **Video.js player** with HLS support
- ✅ **Recently watched** functionality (localStorage)
- ✅ **Continue watching** feature with "Next Episode" button
- ✅ **Translator/dubbing** selection
- ✅ **Season & episode** navigation for series
- ✅ **Quality selector** (1080p, 720p, 480p, etc.)
- ✅ **Mobile-responsive** design
- ✅ **Search** with loading states
- ✅ **Recently added** content on homepage

## Deployment

### Fly.io (Recommended) ⭐

**Live Demo**: https://hdrzka.fly.dev

This app is production-ready and deployed on Fly.io with full functionality:
- ✅ Homepage scraping works
- ✅ Search functionality works
- ✅ Video metadata loads
- ✅ **Video playback works** (HLS + MP4 support)

Deploy your own:
```bash
# Install flyctl
curl -L https://fly.io/install.sh | sh

# Login
fly auth login

# Deploy
fly deploy
```

### Automatic Deployment with GitHub Actions 🚀

This repository includes GitHub Actions for automatic deployment on every push to `main`:

1. **Get your Fly.io API token:**
   ```bash
   fly auth token
   ```

2. **Add it as a GitHub secret:**
   - Go to your GitHub repository → Settings → Secrets and variables → Actions
   - Click "New repository secret"
   - Name: `FLY_API_TOKEN`
   - Value: paste your token from step 1
   - Click "Add secret"

3. **Push to main branch:**
   ```bash
   git push origin main
   ```

   GitHub Actions will automatically deploy to Fly.io! 🎉

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment guide and platform comparison.

## Implementation Notes

- **HdRezkaApi Library**: Rewritten in Node.js from Python version
- **Full functionality**: Real scraping and video streaming (not mock data)
- **HLS Support**: Prefers HLS streams over MP4 for better streaming quality
- **Cookies & Headers**: Properly configured to bypass basic anti-scraping
- Uses Cheerio for HTML parsing (similar to BeautifulSoup in Python)
- EJS templating is similar to Jinja2 from Flask
- Video.js for HLS/MP4 playback with quality selection
- All client-side features work identically to Python version

## License

Educational purposes only.
