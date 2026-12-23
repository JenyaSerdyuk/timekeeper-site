#!/bin/bash
# Time Keeper: checks the new version in the Safari of the iPhone 18 Pro Max simulator that is already on. The device is not created, erased or switched off.
cd "$(dirname "$0")"; export DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer
PY=""; for p in /usr/local/bin/python3 /Library/Frameworks/Python.framework/Versions/3.12/bin/python3 /opt/homebrew/bin/python3; do [ -x "$p" ] && PY="$p" && break; done
rm -f result.txt open.txt run.txt stop.txt; rm -rf shots
say(){ echo "$(date +%T) $*" | tee -a run.txt; }
U=$(xcrun simctl list devices booted | grep "iPhone 18 Pro Max (" | grep -oE '[0-9A-F-]{36}' | head -1); [ -n "$U" ] || { say "iPhone 18 Pro Max выключен"; exit 1; }
say "max $U"; export TKSIM="$U" TKNAME=max; "$PY" server.py </dev/null >>server.log 2>&1 & S=$!
for i in $(seq 1500); do grep -q "ALL DONE" result.txt 2>/dev/null && break; [ -f stop.txt ] && break; sleep 1; done
say "проверка закончена, стенд ещё 40 минут отвечает для ручной проверки"
for i in $(seq 2400); do [ -f stop.txt ] && break; sleep 1; done
kill $S; say "Готово"
