#!/bin/bash
# Time Keeper: repeats two checks in Safari (Arabic and Mini)
cd "$(dirname "$0")"; PY=""; for p in /usr/local/bin/python3 /Library/Frameworks/Python.framework/Versions/3.12/bin/python3 /opt/homebrew/bin/python3; do [ -x "$p" ] && PY="$p" && break; done
"$PY" server.py & S=$!; trap "kill $S 2>/dev/null" EXIT; sleep 1; rm -f result.txt
open -a Safari "http://localhost:8787/qa?again"; echo "Повтор в Safari, около 20 минут"
for i in $(seq 1200); do grep -q "ALL DONE.*Version/" result.txt 2>/dev/null && break; sleep 1; done
open -a "Google Chrome" "http://localhost:8787/qa?again"; echo "Теперь в Chrome"
for i in $(seq 1200); do grep -q "ALL DONE.*Chrome" result.txt 2>/dev/null && break; sleep 1; done; echo "Готово"
