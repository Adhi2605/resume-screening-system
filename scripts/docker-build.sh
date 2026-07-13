#!/usr/bin/env bash
# Builds both Docker images locally without starting containers
set -euo pipefail
cd "$(dirname "$0")/.."
docker build -t ats-backend:latest ./backend
docker build -t ats-frontend:latest ./frontend \
  --build-arg VITE_API_BASE_URL="${VITE_API_BASE_URL:-http://localhost:8080/api}"
echo "Docker images built: ats-backend:latest, ats-frontend:latest"
