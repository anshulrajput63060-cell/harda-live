#!/usr/bin/env bash
# Publishes the current data to the GitHub Pages site.
# The local API must be running on port 8080.
set -euo pipefail
cd "$(dirname "$0")/.."

REPO="anshulrajput63060-cell/anshulrajput63060-cell.github.io"

echo "1/3 Snapshot data from the API..."
bun scripts/build-static-data.mjs

echo "2/3 Build the static site..."
bash scripts/build-static-site.sh

echo "3/3 Push to GitHub Pages..."
TMP="$(mktemp -d)"
cp -r frontend/dist/. "$TMP/"
cd "$TMP"
git init -q -b main
git config user.name "anshulrajput63060-cell"
git config user.email "anshulrajput63060-cell@users.noreply.github.com"
git add -A
git commit -q -m "Update site content"
GIT_TERMINAL_PROMPT=0 git push -q --force "https://github.com/${REPO}.git" main

echo "Done: https://anshulrajput63060-cell.github.io/"
