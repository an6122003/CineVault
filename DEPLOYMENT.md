# Cloud Run Deployment Guide

## Problem
The `Assets` folder was not being included in Cloud Run deployments, causing 404 errors for logo images.

## Solution
Added proper Docker configuration to ensure all files are included.

## Files Added/Modified
1. **Dockerfile** - Explicitly copies all files including Assets folder
2. **.dockerignore** - Ensures Assets folder is NOT ignored
3. **app.yaml** - Cloud Run configuration (optional)
4. **server.js** - Added diagnostic logging for debugging

## Deployment Steps

### Option 1: Deploy from Local (Recommended for Testing)

```bash
# 1. Build the Docker image locally
docker build -t lophim .

# 2. Test locally to verify Assets are included
docker run -p 8080:8080 lophim

# 3. Open browser to http://localhost:8080/Assets/logo.webp
# You should see the logo image

# 4. If it works locally, deploy to Cloud Run
gcloud run deploy lophim \
  --source . \
  --region asia-southeast1 \
  --allow-unauthenticated \
  --platform managed
```

### Option 2: Deploy from GitHub (If using CI/CD)

If you're deploying from GitHub, make sure:
1. All files (including Dockerfile and Assets folder) are committed
2. Your Cloud Run service is configured to build from the Dockerfile

```bash
# Commit all changes
git add Dockerfile .dockerignore app.yaml server.js Assets/
git commit -m "Fix: Include Assets folder in Cloud Run deployment"
git push
```

### Option 3: Manual Cloud Run Deployment

1. Go to Google Cloud Console
2. Navigate to Cloud Run
3. Click your service (lophim)
4. Click "EDIT & DEPLOY NEW REVISION"
5. Under "Container" section, make sure it's using the Dockerfile
6. Deploy

## Verification

After deployment, check:
1. https://lophim.online/Assets/logo.webp - Should show the logo
2. https://lophim.online/Assets/logo-no-text.webp - Should show the logo without text

## Debugging

If it still doesn't work, check Cloud Run logs:
```bash
gcloud logs read --service=lophim --limit=50
```

Look for the "=== ASSETS REQUEST DEBUG ===" section which will show:
- Where the server is looking for files
- Whether the Assets folder exists
- What files are in the Assets folder

## Common Issues

1. **Assets folder not in Git** - Make sure `git status` shows Assets folder
2. **Wrong working directory** - The Dockerfile sets WORKDIR to /app
3. **Case sensitivity** - Linux is case-sensitive, use exact case: `Assets` not `assets`
