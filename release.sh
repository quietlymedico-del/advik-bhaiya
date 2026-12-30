#!/usr/bin/env bash
# Har badlav ke baad: bash release.sh "kya badla"
set -e
PY=$(command -v python || command -v python3)
"$PY" - <<'PYEOF'
import re, time
v = str(int(time.time()))
s = open('index.html', encoding='utf-8', newline='').read()
s = re.sub(r'((?:src|href)="[\w-]+\.(?:js|css))(?:\?v=\d+)?"', lambda m: m.group(1) + '?v=' + v + '"', s)
s = re.sub(r'(<meta name="app-version" content=")\d*"', lambda m: m.group(1) + v + '"', s)
open('index.html', 'w', encoding='utf-8', newline='').write(s)
open('version.json', 'w').write('{"v": "%s"}\n' % v)
PYEOF
git add -A
git commit -m "${1:-update}"
git push
