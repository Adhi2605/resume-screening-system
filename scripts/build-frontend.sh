#!/usr/bin/env bash
# Builds the React frontend into static assets (frontend/dist)
set -euo pipefail
cd "$(dirname "$0")/../frontend"
npm install
npm run build
echo "Frontend build complete: frontend/dist"
