#!/bin/bash
# Time Keeper: opens the new version in Safari and Chrome on this Mac and checks it by itself. Works only inside this Mac, sends nothing outside.
cd "$(dirname "$0")"; rm -f result.txt
PY=""; for p in /usr/local/bin/python3 /Library/Frameworks/Python.framework/Versions/3.12/bin/python3 /opt/homebrew/bin/python3; do [ -x "$p" ] && PY="$p" && break; done
[ -z "$PY" ] && echo "Python не найден, напиши Claude" && exit 1
echo "Xcode: $(xcode-select -p 2>/dev/null || echo нет)  simctl: $(xcrun --find simctl 2>/dev/null || echo нет)" | tee mac.txt; sw_vers | tee -a mac.txt
"$PY" server.py & S=$!; trap "kill $S 2>/dev/null" EXIT; sleep 1
open -a Safari "http://localhost:8787/qa"; echo "Проверка идёт в Safari. Окно Safari не сворачивай"
for i in $(seq 1800); do grep -q "ALL DONE.*Safari" result.txt 2>/dev/null && break; sleep 1; done
open -a "Google Chrome" "http://localhost:8787/qa?chrome"; echo "Теперь в Chrome"
for i in $(seq 1800); do grep -q "ALL DONE.*Chrome" result.txt 2>/dev/null && break; sleep 1; done
echo "Готово"
