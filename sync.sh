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
cd "$(dirname "$0")"
git pull -q --rebase --autostash origin main
python3 "$SRC/tools/build.py" > /dev/null
KEEP=$(for d in */; do if [ -f "$d.reaction" ]; then printf ' ! -name %s' "${d%/}"; fi; done)
eval "find . -mindepth 1 -maxdepth 1 ! -name .git ! -name sync.sh ! -name CNAME ! -name README.md ! -name team ! -name jomo ! -name time ! -name studio ! -name 'studio-*' $KEEP -exec rm -rf {} +"
for d in index.html 404.html robots.txt sitemap.xml apply build-club practicals venture-catalyst calendar who-shows-up careers terms refunds privacy contact css fonts img; do cp -R "$SRC/$d" .; done
mkdir -p js && cp "$SRC/js/v3.js" "$SRC/js/s.js" js/
# The date tables stay on manavjoshi.com, one source of truth, so a date changed there shows here too.
find index.html apply build-club practicals venture-catalyst calendar who-shows-up careers -name index.html -exec \
  sed -i '' -E 's#src="/js/(smbc-cities|practicals|city-wheel)\.js#src="https://manavjoshi.com/js/\1.js#g' {} +
touch .nojekyll
git add -A
git commit -qm "${1:-Sync from chemistry-labs-site}" || echo "Nothing changed."
git push -q origin main
echo "Pushed. Live in about a minute."
