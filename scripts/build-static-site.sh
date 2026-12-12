#!/usr/bin/env bash
# Builds the static site for GitHub Pages.
# 1. Load the API fixture:  API_BASE=http://127.0.0.1:8080/api bun scripts/build-static-data.mjs
# 2. Run this script and publish frontend/dist.
set -euo pipefail
cd "$(dirname "$0")/.."

cd frontend
VITE_STATIC=1 ./node_modules/.bin/tsc -b
VITE_STATIC=1 ./node_modules/.bin/vite build
cd ..

cp frontend/dist/index.html frontend/dist/404.html
touch frontend/dist/.nojekyll
echo "static site ready in frontend/dist"
