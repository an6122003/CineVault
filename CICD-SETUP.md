# Complete Setup Guide: CI/CD with GitHub Actions + Google Cloud Run

## 🎯 Overview
This guide will help you set up automated deployment from GitHub to Cloud Run using:
- ✅ **GitHub Actions** (Free tier: 2,000 minutes/month)
- ✅ **Google Artifact Registry** (Free tier: 0.5 GB storage)
- ✅ **Google Cloud Run** (Free tier: 2M requests/month)

**Total Cost: $0/month** for your usage! 🎉

---

## 📋 Prerequisites Checklist

- [ ] Docker Desktop installed and running
- [ ] Google Cloud account with project `gen-lang-client-0324797883`
- [ ] GitHub repository: https://github.com/an6122003/LoPhim
- [ ] gcloud CLI installed (we'll do this below)

---

## Step 1: Install gcloud CLI

### Windows Installation:

1. Download the installer:
   ```powershell
   # Open PowerShell as Administrator
   (New-Object Net.WebClient).DownloadFile("https://dl.google.com/dl/cloudsdk/channels/rapid/GoogleCloudSDKInstaller.exe", "$env:Temp\GoogleCloudSDKInstaller.exe")
   & $env:Temp\GoogleCloudSDKInstaller.exe
   ```

2. Or download manually from: https://cloud.google.com/sdk/docs/install

3. Follow the installer prompts
4. **Restart your terminal** after installation

5. Verify installation:
   ```bash
   gcloud --version
   ```

---

## Step 2: Test Docker Build Locally

**IMPORTANT: Start Docker Desktop first!**

1. Open Docker Desktop and wait for it to start
2. Run the test script:
   ```bash
   cd "c:\Users\an612\Coding Projects\LoPhimMovieAppV2"
   .\test-docker.bat
   ```

3. You should see:
   - ✓ Docker is running
   - ✓ Build successful
   - ✓ Container started
   - ✓ logo.webp is accessible
   - ✓ logo-no-text.webp is accessible

4. Test in browser: http://localhost:8080/Assets/logo.webp

5. Stop the test container:
   ```bash
   docker stop lophim-test-container
   ```

---

## Step 3: Create Google Cloud Service Account

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Select project: `gen-lang-client-0324797883`
3. Navigate to **IAM & Admin** > **Service Accounts**
4. Click **CREATE SERVICE ACCOUNT**
5. Fill in:
   - **Name**: `github-actions-deployer`
   - **Description**: `Service account for GitHub Actions CI/CD`
6. Click **CREATE AND CONTINUE**
7. Grant these roles:
   - `Cloud Run Admin`
   - `Artifact Registry Administrator`
   - `Service Account User`
8. Click **DONE**

---

## Step 4: Create Service Account Key

1. Click on the service account you just created
2. Go to **KEYS** tab
3. Click **ADD KEY** > **Create new key**
4. Choose **JSON** format
5. Click **CREATE**
6. **Save the JSON file** - you'll need it for GitHub

---

## Step 5: Add Secret to GitHub

1. Go to your GitHub repo: https://github.com/an6122003/LoPhim
2. Click **Settings** > **Secrets and variables** > **Actions**
3. Click **New repository secret**
4. Fill in:
   - **Name**: `GCP_SA_KEY`
   - **Secret**: Paste the **entire contents** of the JSON file you downloaded
5. Click **Add secret**

---

## Step 6: Enable Required Google Cloud APIs

Run these commands in your terminal:

```bash
# Set your project
gcloud config set project gen-lang-client-0324797883

# Enable required APIs
gcloud services enable run.googleapis.com
gcloud services enable artifactregistry.googleapis.com
gcloud services enable cloudbuild.googleapis.com
```

---

## Step 7: Test the CI/CD Pipeline

### Option A: Push to GitHub (Automatic Deployment)

```bash
cd "c:\Users\an612\Coding Projects\LoPhimMovieAppV2"
git add .
git commit -m "Add GitHub Actions CI/CD pipeline"
git push origin main
```

The deployment will start automatically!

### Option B: Manual Trigger

1. Go to your GitHub repo
2. Click **Actions** tab
3. Click **Deploy to Cloud Run** workflow
4. Click **Run workflow** > **Run workflow**

---

## Step 8: Monitor Deployment

1. Go to **Actions** tab in your GitHub repo
2. Click on the running workflow
3. Watch the deployment progress
4. You should see:
   - ✓ Checkout code
   - ✓ Authenticate to Google Cloud
   - ✓ Build Docker image
   - ✓ Push to Artifact Registry
   - ✓ Deploy to Cloud Run

---

## Step 9: Verify Deployment

After deployment completes, test these URLs:

- ✅ Main app: https://copy-of-lophim-992048344876.us-west1.run.app
- ✅ Logo: https://copy-of-lophim-992048344876.us-west1.run.app/Assets/logo.webp
- ✅ Logo (no text): https://copy-of-lophim-992048344876.us-west1.run.app/Assets/logo-no-text.webp

---

## 🔍 Troubleshooting

### Docker build fails locally
- **Solution**: Make sure Docker Desktop is running
- Check: `docker info` should work without errors

### GitHub Actions fails at "Authenticate to Google Cloud"
- **Solution**: Check that `GCP_SA_KEY` secret is set correctly
- Verify: Secret should contain the full JSON file content

### GitHub Actions fails at "Push to GAR"
- **Solution**: Make sure Artifact Registry API is enabled
- Run: `gcloud services enable artifactregistry.googleapis.com`

### Assets still return 404 after deployment
- **Solution**: Check Cloud Run logs
- Go to Cloud Run console > copy-of-lophim > Logs
- Look for "=== ASSETS REQUEST DEBUG ===" messages

---

## 💰 Cost Breakdown (All Free Tier!)

| Service | Free Tier | Your Usage | Cost |
|---------|-----------|------------|------|
| GitHub Actions | 2,000 min/month | ~5 min/deploy | $0 |
| Artifact Registry | 0.5 GB storage | ~100 MB | $0 |
| Cloud Run | 2M requests/month | Low traffic | $0 |
| **Total** | | | **$0/month** |

---

## 🚀 What Happens on Every Push to `main`

1. GitHub Actions triggers automatically
2. Builds Docker image with all your code + Assets folder
3. Pushes image to Google Artifact Registry
4. Deploys new image to Cloud Run
5. Your site updates automatically!

**Deployment time: ~3-5 minutes** ⚡

---

## 📝 Next Steps

After setup is complete:

1. Make changes to your code
2. Commit and push to `main` branch
3. GitHub Actions deploys automatically
4. Check your live site!

**That's it! You now have a fully automated CI/CD pipeline!** 🎉
