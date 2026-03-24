#!/bin/bash
set -e

PROJECT_ID=$(gcloud config get-value project)
REGION="europe-west1"
SERVICE_NAME="buildco-portal-api"
IMAGE="gcr.io/${PROJECT_ID}/${SERVICE_NAME}"

echo "Building and deploying to Cloud Run..."
echo "Project: ${PROJECT_ID}"
echo "Region: ${REGION}"

gcloud builds submit --tag "${IMAGE}" --project "${PROJECT_ID}"

gcloud run deploy "${SERVICE_NAME}" \
  --image "${IMAGE}" \
  --platform managed \
  --region "${REGION}" \
  --allow-unauthenticated \
  --port 4000 \
  --memory 256Mi \
  --set-env-vars "JWT_SECRET=${JWT_SECRET},SUPABASE_URL=${SUPABASE_URL},SUPABASE_SECRET_KEY=${SUPABASE_SECRET_KEY}" \
  --project "${PROJECT_ID}"

URL=$(gcloud run services describe "${SERVICE_NAME}" --region "${REGION}" --format="value(status.url)" --project "${PROJECT_ID}")
echo ""
echo "Backend deployed at: ${URL}"
