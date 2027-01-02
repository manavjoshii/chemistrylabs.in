#!/bin/sh
# chemistrylabs.in serves the site built in ~/chemistry-labs-site (since 2026-11-04).
# This rebuilds it, copies only what is published, and pushes. Run it after every change.
# time/ is the Pass the turn timer, kept only in this repo.
# studio-*/ is the private Creative Studio link (redirect to claude.ai); kept like team/.
# studio/ is the public Creative Studio download (source ~/social-studio/download); kept like team/.
# identity/, tools/ and DESIGN.md stay private. team/ is the team hub (~/team-hub/public);
# this script never touches it.
set -e
SRC=~/chemistry-labs-site
# Reactions forms (gamenight/ and the rest) are made in the team hub and committed here by the
# reactions-door worker. Each such folder holds a .reaction file, and this script never touches it.
# jomo/ is the JOMO application form (source ~/nothingness/form/index.html); kept like team/.
# feedback/ is the general feedback form for every experience (made in this repo); kept like team/.
# claude-hour/ is the Claude Hour RSVP form, 23 Dec 2026 (made in this repo); kept like team/.
# creativekitchen/ is the Creative Kitchen landing page, 22 Dec 2026 (one file, edit it here: this is its only source); kept like team/.
cd "$(dirname "$0")"
git pull -q --rebase --autostash origin main
python3 "$SRC/tools/build.py" > /dev/null
KEEP=$(for d in */; do if [ -f "$d.reaction" ]; then printf ' ! -name %s' "${d%/}"; fi; done)
eval "find . -mindepth 1 -maxdepth 1 ! -name .git ! -name sync.sh ! -name CNAME ! -name README.md ! -name team ! -name jomo ! -name feedback ! -name claude-hour ! -name creativekitchen ! -name time ! -name studio ! -name 'studio-*' $KEEP -exec rm -rf {} +"
for d in index.html 404.html robots.txt llms.txt sitemap.xml about apply build-club practicals venture-catalyst calendar who-shows-up careers reactions seat terms refunds privacy contact css fonts img; do cp -R "$SRC/$d" .; done
mkdir -p js && cp "$SRC/js/v3.js" "$SRC/js/s.js" "$SRC/js/smbc-cities.js" "$SRC/js/practicals.js" "$SRC/js/city-wheel.js" js/
# The date tables (js/smbc-cities.js, practicals.js, city-wheel.js) live here since 15 Dec 2026.
# Source: ~/chemistry-labs-site/js. manavjoshi.com/js only forwards to these.
touch .nojekyll
git add -A
git commit -qm "${1:-Sync from chemistry-labs-site}" || echo "Nothing changed."
git push -q origin main
echo "Pushed. Live in about a minute."
