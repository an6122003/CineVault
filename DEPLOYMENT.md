# LoPhim Cloud Run Deployment Guide

## ✅ Good News: Google Artifact Registry (GAR) is FREE!
- **Free Tier**: 0.5 GB storage (more than enough for your Docker images)
- **Cost**: $0.10/GB after free tier
- Your small app will stay well within the free tier

## 🚀 Deployment Options

### Option 1: Deploy via Cloud Shell (Recommended - Easiest)

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Click the **Cloud Shell** icon (terminal icon in top right)
3. Clone your repo:
   ```bash
   git clone https://github.com/an6122003/LoPhim.git
   cd LoPhim
   ```
4. Run the deployment script:
   ```bash
   chmod +x deploy-cloudrun.sh
   ./deploy-cloudrun.sh
   ```

### Option 2: Deploy via Cloud Console UI

1. Go to [Cloud Run Console](https://console.cloud.google.com/run)
2. Click on your service: **copy-of-lophim**
3. Click **EDIT & DEPLOY NEW REVISION**
4. Under **Source**:
   - Select **Deploy from source repository**
   - Connect to: `https://github.com/an6122003/LoPhim`
   - Branch: `main`
   - Build Type: **Dockerfile**
5. Click **DEPLOY**

### Option 3: Deploy from Local (If you install gcloud CLI)

1. Install [Google Cloud SDK](https://cloud.google.com/sdk/docs/install)
2. Run:
   ```bash
   cd "c:\Users\an612\Coding Projects\LoPhimMovieAppV2"
   gcloud config set project gen-lang-client-0324797883
   gcloud run deploy copy-of-lophim --source . --region us-west1 --allow-unauthenticated
   ```

## 📋 Your Existing Instance Details

- **Project ID**: `gen-lang-client-0324797883`
- **Service Name**: `copy-of-lophim`
- **Region**: `us-west1`
- **URL**: https://copy-of-lophim-992048344876.us-west1.run.app

## ✅ After Deployment - Verify Assets Work

Test these URLs:
- https://copy-of-lophim-992048344876.us-west1.run.app/Assets/logo.webp
- https://copy-of-lophim-992048344876.us-west1.run.app/Assets/logo-no-text.webp

Both should now display the logo images!

## 🔍 Check Deployment Logs

If something goes wrong, check logs:
1. Go to [Cloud Run Console](https://console.cloud.google.com/run)
2. Click **copy-of-lophim**
3. Click **LOGS** tab
4. Look for "=== ASSETS REQUEST DEBUG ===" messages

## 📝 What Changed

The new `Dockerfile` ensures:
- ✅ Assets folder is included in the build
- ✅ All files are copied to `/app` directory
- ✅ Server runs with proper working directory

## 💰 Cost Estimate

- **Cloud Run**: Free tier (2M requests/month)
- **Artifact Registry**: Free tier (0.5 GB storage)
- **Total**: $0/month for your usage level! 🎉
