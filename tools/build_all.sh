#!/bin/bash
# prototypes -> site pages. usage: build_all.sh PROTO REPO
set -e; P=$1; R=$2; cd "$(dirname "$0")"
python3 build.py $P/live/index.html $R/index.html $R/index.html
for l in es pt fr de it zh ja ko hi ar; do python3 buildlang.py $P/live/$l/index.html $R/$l/index.html $R/$l/index.html; done
( cd $R && sed -i "s#'image/\*':'\.\./video/\*'#'image/*':'video/*'#; s#'image/\*':'/video/\*'#'image/*':'video/*'#" index.html {es,pt,fr,de,it,zh,ja,ko,hi,ar}/index.html )
python3 mkmini.py $P $R
python3 pages.py $R site
python3 seo.py $R
