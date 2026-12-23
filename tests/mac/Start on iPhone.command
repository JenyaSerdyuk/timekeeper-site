#!/bin/bash
# Time Keeper: shows the new version on an iPhone in the same Wi-Fi. Close this window to stop it.
cd "$(dirname "$0")"; PY=""; for p in /usr/local/bin/python3 /Library/Frameworks/Python.framework/Versions/3.12/bin/python3 /opt/homebrew/bin/python3; do [ -x "$p" ] && PY="$p" && break; done
IP=$(ipconfig getifaddr en0 || ipconfig getifaddr en1); [ -z "$IP" ] && echo "Mac не в Wi-Fi" && exit 1
lsof -ti tcp:8787 -sTCP:LISTEN | xargs kill 2>/dev/null; sleep 1; rm -f result.txt
clear; echo; echo "  Открой в Safari на iPhone (тот же Wi-Fi, VPN выключен):"; echo; echo "      http://$IP:8787/qa      сама всё проверит, около 5 минут"; echo "      http://$IP:8787/        потом полистай руками"; echo; echo "  Чтобы остановить, закрой это окно"
exec "$PY" server.py wifi
