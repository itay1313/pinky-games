#!/bin/sh
# Records voice/<key>.mp3 for every line in lines.json with a free neural voice (edge-tts, pip install edge-tts).
# Only missing clips are recorded, so it is cheap to run again after adding lines.
set -e; cd "$(dirname "$0")/.."; mkdir -p voice
node tools/voice-lines.js > voice/lines.json
python3 - <<'P'
import json, os, subprocess
lines = json.load(open('voice/lines.json'))
from concurrent.futures import ThreadPoolExecutor
def rec(k):
    f = f'voice/{k}.mp3'
    for _ in range(3):
        if os.path.exists(f): return
        subprocess.run([os.environ.get('EDGE_TTS', 'edge-tts'), '--voice', 'he-IL-HilaNeural', '--rate=-6%', '--text', lines[k], '--write-media', f], capture_output=True)
with ThreadPoolExecutor(6) as ex: list(ex.map(rec, lines))
for f in os.listdir('voice'):
    if f.endswith('.mp3') and f[:-4] not in lines: os.remove('voice/' + f)
print(len(lines), 'lines')
P
