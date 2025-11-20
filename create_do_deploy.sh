#!/usr/bin/env bash
set -euo pipefail

# Script to create a DigitalOcean droplet, install docker, and deploy the docker-compose stack.
# Requires: doctl authenticated (doctl auth init -t <TOKEN>)
# Usage: ./create_do_deploy.sh <droplet-name> <region> <size> <ssh-key-fingerprint>
DROPLET_NAME=${1:-rms-deploy}
REGION=${2:-nyc3}
SIZE=${3:-s-1vcpu-1gb}
SSH_KEY_FINGERPRINT=${4:-}

if [ -z "$SSH_KEY_FINGERPRINT" ]; then
  echo "Provide SSH key fingerprint as 4th argument. See 'doctl compute ssh-key list'."
  exit 1
fi

echo "Creating droplet: $DROPLET_NAME in $REGION ($SIZE)..."
DROPLET_JSON=$(doctl compute droplet create $DROPLET_NAME --region $REGION --size $SIZE --image ubuntu-22-04-x64 --ssh-keys $SSH_KEY_FINGERPRINT --format ID,PublicIPv4 --no-header --wait)
DROPLET_ID=$(echo "$DROPLET_JSON" | awk '{print $1}')
DROPLET_IP=$(echo "$DROPLET_JSON" | awk '{print $2}')

echo "Droplet created: $DROPLET_ID ($DROPLET_IP)"

echo "Waiting for SSH..."

sleep 10

echo "Installing Docker and Docker Compose on droplet via doctl..."

doctl compute ssh $DROPLET_ID --ssh-command "apt-get update && apt-get install -y docker.io docker-compose && systemctl enable docker && systemctl start docker"

echo "Copying project files and running docker compose..."

doctl compute scp -r . root@$DROPLET_IP:~/rms
doctl compute ssh $DROPLET_ID --ssh-command "cd ~/rms/docker && docker compose up -d --build"

echo "Deployment finished. Visit http://$DROPLET_IP"

