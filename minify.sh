#!/usr/bin/env bash
# Minifies the shared JS and CSS for joveelink.com (Semrush Site Audit: 34 "unminified JavaScript and CSS" warnings).
# Needs Node.js. Run from the repo root.
#
# ONE-TIME SETUP: keep the readable files in assets/v2/src/ and ship the minified ones at the same paths as today,
# so no HTML page has to change its <script>/<link> paths:
#   mkdir -p assets/v2/src
#   git mv assets/v2/site.css assets/v2/site.js assets/v2/nav.js assets/v2/track.js assets/v2/app-prompt.js assets/v2/demo.js assets/v2/src/
#   (home.css and home.js hold the homepage's own CSS and JS, moved out of index.html; they live only in src/ and ship minified too.)
#   (pages.css/pages.js: For clients + For artists; guides.css: /guides and the 3 guides; app-prompt.css: the app prompt's styles.
#    All are written by the page builders or kept by hand in src/ and ship minified too.)
#
# EVERY TIME one of those files changes: edit the copy in assets/v2/src/, run this script, then bump the ?v= value
# on the <script>/<link> tags so browsers fetch the new file.
#
# Tested 6 Dec 2026 on branch clients-pros-blog-dec06: menus, app prompt, try-on, GA4/Ads events and the demo buttons behave the same before and after.
set -euo pipefail

SRC=assets/v2/src
OUT=assets/v2

for f in site.js nav.js track.js app-prompt.js demo.js home.js pages.js; do
  npx --yes esbuild@0.24.0 "$SRC/$f" --minify --outfile="$OUT/$f" --log-level=warning
done
npx --yes esbuild@0.24.0 "$SRC/site.css" --minify --outfile="$OUT/site.css" --log-level=warning
npx --yes esbuild@0.24.0 "$SRC/home.css" --minify --outfile="$OUT/home.css" --log-level=warning
npx --yes esbuild@0.24.0 "$SRC/app-prompt.css" --minify --outfile="$OUT/app-prompt.css" --log-level=warning
npx --yes esbuild@0.24.0 "$SRC/pages.css" --minify --outfile="$OUT/pages.css" --log-level=warning
npx --yes esbuild@0.24.0 "$SRC/guides.css" --minify --outfile="$OUT/guides.css" --log-level=warning

echo "Minified:"
for f in site.css site.js nav.js track.js app-prompt.js app-prompt.css demo.js home.css home.js pages.css pages.js guides.css; do
  printf "  %-14s %7s -> %7s bytes\n" "$f" "$(wc -c < "$SRC/$f")" "$(wc -c < "$OUT/$f")"
done
