#!/bin/bash
# Cloud Run Deployment Script for LoPhim
# Run this in Google Cloud Shell

# Set your project
gcloud config set project gen-lang-client-0324797883

# Build and deploy to your existing Cloud Run service
gcloud run deploy copy-of-lophim \
  --source . \
  --region us-west1 \
  --allow-unauthenticated \
  --platform managed \
  --memory 512Mi \
  --cpu 1 \
  --max-instances 10

echo ""
echo "✅ Deployment complete!"
echo "🌐 Your app is live at: https://copy-of-lophim-992048344876.us-west1.run.app"
echo ""
echo "Test the Assets:"
echo "  https://copy-of-lophim-992048344876.us-west1.run.app/Assets/logo.webp"
echo "  https://copy-of-lophim-992048344876.us-west1.run.app/Assets/logo-no-text.webp"
