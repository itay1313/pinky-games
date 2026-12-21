#!/bin/bash
# Renders the share card and the app icons from tools/og.html and tools/icon.html with headless Chrome.
set -e
cd "$(dirname "$0")/.."
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
TMP=$(mktemp -d)
python3 -m http.server 4199 >/dev/null 2>&1 & SRV=$!
trap 'kill $SRV; rm -rf "$TMP"' EXIT
sleep 1
shot() { "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --window-size=$2 --virtual-time-budget=4000 --user-data-dir="$TMP/c" --screenshot="$3" "http://localhost:4199/tools/$1" 2>/dev/null; }
shot og.html 1200,630 og.png
shot icon.html 512,512 icon-512.png
sips -z 180 180 icon-512.png --out apple-touch-icon.png >/dev/null
sips -z 192 192 icon-512.png --out icon-192.png >/dev/null
ls -la og.png icon-512.png icon-192.png apple-touch-icon.png
