#!/bin/bash
# ── AWS EC2 Free Tier Deploy Script ──────────────────────────────────────────
# Run this on a fresh Ubuntu 22.04 t2.micro EC2 instance
# Prerequisites: Security Group must allow ports 22, 80, 443

set -e

echo "=== Installing Docker ==="
sudo apt-get update -y
sudo apt-get install -y docker.io docker-compose-plugin git
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -aG docker ubuntu

echo "=== Cloning repo ==="
# Replace with your GitHub repo URL
git clone https://github.com/lavish1908/portfolio.git
cd portfolio

echo "=== Setting up environment ==="
cp .env.example .env
echo ""
echo "IMPORTANT: Edit .env file with your actual values:"
echo "  nano .env"
echo ""
echo "Then run:"
echo "  docker compose up -d --build"
echo ""
echo "Your portfolio will be live at: http://$(curl -s ifconfig.me)"
