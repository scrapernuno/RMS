#!/bin/bash
# droplet-setup.sh - bootstrap a DigitalOcean Droplet (Ubuntu)
set -e
apt update && apt upgrade -y
apt install -y docker.io docker-compose git
usermod -aG docker $USER
mkdir -p /opt/booking-scraper
echo "Clone your repo into /opt/booking-scraper and run docker-compose up -d from infra/"
