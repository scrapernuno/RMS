#!/usr/bin/env bash
set -euo pipefail

# Usage: ./create_github_and_push.sh <github-repo-name> "<repo description>"
# Requires: gh CLI authenticated (https://cli.github.com/)
REPO_NAME=${1:-rms-deployment}
REPO_DESC=${2:-'RMS full stack (frontend + backend) and deploy scripts'}

echo "Initializing git repository..."
git init
git add .
git commit -m "Initial commit - RMS deployment package"

echo "Creating GitHub repo '${REPO_NAME}'..."
gh repo create "$REPO_NAME" --public --description "$REPO_DESC" --source=. --remote=origin --push

echo "Repository created and pushed. Don't forget to add these GitHub secrets:"
echo "  - DOCKERHUB_USERNAME"
echo "  - DOCKERHUB_TOKEN"
echo "  - DIGITALOCEAN_ACCESS_TOKEN"
echo "  - DROPLET_ID (optional, for doctl deploy)"
