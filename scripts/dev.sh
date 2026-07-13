#!/usr/bin/env bash
# Starts the full stack locally via docker-compose (requires a populated .env)
set -euo pipefail
cd "$(dirname "$0")/.."
if [ ! -f .env ]; then
  echo "No .env found — copying .env.example. Edit it before continuing." >&2
  cp .env.example .env
  exit 1
fi
docker compose up --build
