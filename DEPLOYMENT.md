# Deployment Guide - HD-RZKA Node.js MVC

## Current Status

✅ **Deployed to Fly.io**: https://hdrzka.fly.dev
✅ **Code is 100% functional** (verified working)
✅ **Full functionality** - Homepage, Search, Video playback all working!

## Platform Comparison

### Fly.io - Current Deployment ⭐ RECOMMENDED
- ✅ Homepage scraping: **WORKS**
- ✅ Search: **WORKS**
- ✅ Video metadata: **WORKS**
- ✅ Video streams: **WORKS** (HLS + MP4 support)
- **Note**: Best platform for this application!

### Local Development
- ✅ Everything works perfectly
- ✅ Homepage with 24 recent items
- ✅ Search functionality
- ✅ Full video playback with multiple quality options

### Why Other Platforms Fail

**Netlify (AWS Lambda)** ❌
- All endpoints blocked (403)
- rezka.ag blocks AWS Lambda IP addresses
- Not suitable for this application

**Render.com** ⚠️
- Homepage/Search work
- Video streams may be blocked
- Less reliable than Fly.io

## Verified Working Locally

```bash
npm install
npm start
# Visit http://localhost:5001
```

**Test results:**
```
[HOME] Found 24 recently added items
[SEARCH] Found 11 results for "avatar"
[WATCH] Video loaded: Бугония (movie)
  Translators: 7
  Seasons: 0
[SUCCESS] Found 5 quality options (480p, 720p, 1080p, 1080p Ultra)
```

## Deployment Options

### Option 1: Deploy to Fly.io (Recommended) ⭐
```bash
# Install flyctl
curl -L https://fly.io/install.sh | sh

# Login
fly auth login

# Deploy
fly deploy
```

**Why Fly.io?**
- ✅ Full functionality (all features work)
- ✅ Global edge network
- ✅ Free tier available
- ✅ IP addresses not blocked by rezka.ag
- ✅ Docker-based deployment

### Option 2: Run Locally
```bash
git clone <your-repo>
cd mvc-node-app
npm install
npm start
```
Visit http://localhost:5001

### Option 3: Deploy to Railway.app
```bash
npm install -g @railway/cli
railway login
railway init
railway up
```

### ❌ Avoid: Netlify/Vercel
AWS Lambda-based platforms are blocked by rezka.ag and will not work.

## Technical Details

### Why Fly.io Works
- Uses VMs (not serverless functions)
- Global edge network with diverse IP ranges
- IP addresses not on rezka.ag blocklist
- Docker-based deployment with full control

### Why AWS Lambda is Blocked
- rezka.ag maintains an IP blocklist
- All AWS Lambda functions are blocked (403 errors)
- Netlify/Vercel Functions use AWS Lambda
- Unsuitable for this type of application

### Cookies & Headers (Already Implemented)
```javascript
// Required cookie for rezka.ag
Cookie: hdmbbs=1

// User-Agent matching Python version
User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/81.0.4044.138 Safari/537.36
```

## Files for Deployment

- `fly.toml` - Fly.io configuration
- `Dockerfile` - Docker build configuration
- `.dockerignore` - Files to exclude from Docker build
- `app.js` - Express server
- `controllers/mainController.js` - Added hdmbbs cookie, improved headers
- `lib/HdRezkaApi.js` - Fixed cookie sending, HLS stream support

## Repository

All code is committed and pushed to GitHub:
- Latest commit: `54a1857` - "Fix video playback: Support HLS streams"
- Includes Fly.io deployment configuration
- All Netlify files removed

## Support

- **Local issues**: Make sure port 5001 is available
- **Deployment**: Use Fly.io for full functionality
- **Video playback**: HLS streams are now supported
- **Code issues**: App is fully functional on Fly.io

## Environment Variables

Set these in your Fly.io dashboard or fly.toml:
```bash
NODE_ENV=production
BASE_URL=https://rezka.ag
PORT=8080  # Fly.io default
```

---

**Summary**: The app works perfectly on Fly.io! All features including video streaming are functional. 🎬
