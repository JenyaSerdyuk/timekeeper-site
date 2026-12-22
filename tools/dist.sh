#!/bin/bash
# Collects only what a visitor may open into dist/. Tests, tools, reports, the database schema and the handler's source stay out.
# "staging" also closes the stand from search engines.
set -e; cd "$(dirname "$0")/.."; rm -rf dist; mkdir dist
cp -r img fonts js ar de es fr hi it ja ko pt zh mini circle shine yesorno dist/
cp index.html owners.html privacy.html favicon.ico fav*.png tk-icon* dist/
if [ "$1" = staging ]; then printf '/*\n  X-Robots-Tag: noindex, nofollow\n' > dist/_headers; printf 'User-agent: *\nDisallow: /\n' > dist/robots.txt; fi
echo "files: $(find dist -type f | wc -l), size: $(du -sh dist | cut -f1), largest: $(find dist -type f -printf '%s %P\n' | sort -n | tail -1)"
