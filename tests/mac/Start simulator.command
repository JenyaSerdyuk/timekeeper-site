#!/bin/bash
# Time Keeper: checks the new version in the Safari of its own two virtual iPhones (made earlier by this script). Other simulators are not touched.
cd "$(dirname "$0")"; export DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer
PY=""; for p in /usr/local/bin/python3 /Library/Frameworks/Python.framework/Versions/3.12/bin/python3 /opt/homebrew/bin/python3; do [ -x "$p" ] && PY="$p" && break; done
rm -f result.txt open.txt run.txt; rm -rf shots
say(){ echo "$(date +%T) $*" | tee -a run.txt; }
one(){ # name, wait for this many seconds at most
  K=$1; U=$(xcrun simctl list devices | grep "Time Keeper $K (" | grep -oE '[0-9A-F-]{36}' | head -1); [ -n "$U" ] || { say "нет $K"; return; }
  say "$K $U $(xcrun simctl list devices | grep "$U" | grep -oE '\((Booted|Shutdown|Booting)\)')"
  xcrun simctl boot "$U" 2>/dev/null; xcrun simctl bootstatus "$U" -b >/dev/null 2>&1; say "$K booted"
  export TKSIM="$U" TKNAME="$K"; "$PY" server.py </dev/null >>server.log 2>&1 & S=$!
  for i in $(seq $2); do grep -q "ALL DONE" result.txt 2>/dev/null && break; [ -f stop.txt ] && break; sleep 1; done
  mv result.txt "result_$K.txt" 2>/dev/null; kill $S; wait $S 2>/dev/null; xcrun simctl shutdown "$U"; say "$K finished"
}
one normal 1500; one small 1500
say "Готово"
