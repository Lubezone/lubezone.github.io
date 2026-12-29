#!/bin/bash
# lubezone.az rəsmi saytını Firebase Hosting-ə yükləyir (Google Cloud Shell-də işlədilir)
set -e
D=$(mktemp -d); cd "$D"
git clone -q --depth 1 https://github.com/lubezone/lubezone.github.io r
mv r/sayt p; rm -rf r
sed -i 's|<meta name="robots" content="noindex">|<link rel="canonical" href="https://lubezone.az/"><meta property="og:type" content="website"><meta property="og:url" content="https://lubezone.az/"><meta property="og:title" content="Lubezone: motor yağları və ehtiyat hissələri"><meta property="og:image" content="https://lubezone.az/img/ref.webp">|' p/index.html
sed -i 's|<meta name="robots" content="noindex">|<link rel="canonical" href="https://lubezone.az/mallar.html">|' p/mallar.html
! grep -q noindex p/index.html p/mallar.html
printf 'User-agent: *\nAllow: /\nSitemap: https://lubezone.az/sitemap.xml\n' > p/robots.txt
printf '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://lubezone.az/</loc></url><url><loc>https://lubezone.az/mallar.html</loc></url></urlset>\n' > p/sitemap.xml
cat > firebase.json <<'J'
{"hosting":{"public":"p","ignore":["**/.*"],"headers":[{"source":"**/*.@(webp|svg|woff2)","headers":[{"key":"Cache-Control","value":"public,max-age=604800"}]},{"source":"**/*.@(html|js)","headers":[{"key":"Cache-Control","value":"public,max-age=300"}]}]}}
J
command -v firebase >/dev/null || npm i -g firebase-tools
firebase deploy --only hosting --project lubezone-4aeb1 --non-interactive
