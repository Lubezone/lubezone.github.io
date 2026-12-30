#!/bin/bash
# lubezone.az rəsmi saytını Firebase Hosting-ə yükləyir (Google Cloud Shell-də işlədilir)
set -e
D=$(mktemp -d); cd "$D"
git clone -q --depth 1 https://github.com/lubezone/lubezone.github.io r
if [ -f r/sayt-bagli/BAGLI ]; then
# sayt-bagli/BAGLI faylı varkən ziyarətçilər yalnız "Saytımız hazırlanır" səhifəsini görür; açmaq üçün həmin faylı sil və yenidən yüklə
mkdir -p p/f; cp r/sayt-bagli/index.html r/sayt/logo.svg p/; cp r/sayt/f/* p/f/
printf 'User-agent: *\nAllow: /\n' > p/robots.txt
cat > firebase.json <<'J'
{"hosting":{"public":"p","ignore":["**/.*"],"rewrites":[{"source":"**","destination":"/index.html"}],"headers":[{"source":"**","headers":[{"key":"Cache-Control","value":"no-cache"}]}]}}
J
else
mv r/sayt p
sed -i 's|<meta name="robots" content="noindex">|<link rel="canonical" href="https://lubezone.az/"><meta property="og:type" content="website"><meta property="og:url" content="https://lubezone.az/"><meta property="og:title" content="Lubezone: motor yağları və ehtiyat hissələri"><meta property="og:image" content="https://lubezone.az/img/ref.webp">|' p/index.html
sed -i 's|<meta name="robots" content="noindex">|<link rel="canonical" href="https://lubezone.az/mallar.html">|' p/mallar.html
for x in xidmetler elaqe; do sed -i "s|<meta name=\"robots\" content=\"noindex\">|<link rel=\"canonical\" href=\"https://lubezone.az/$x.html\">|" p/$x.html; done
! grep -q noindex p/index.html p/mallar.html p/xidmetler.html p/elaqe.html
printf 'User-agent: *\nAllow: /\nSitemap: https://lubezone.az/sitemap.xml\n' > p/robots.txt
printf '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://lubezone.az/</loc></url><url><loc>https://lubezone.az/mallar.html</loc></url><url><loc>https://lubezone.az/xidmetler.html</loc></url><url><loc>https://lubezone.az/elaqe.html</loc></url></urlset>\n' > p/sitemap.xml
cat > firebase.json <<'J'
{"hosting":{"public":"p","ignore":["**/.*"],"headers":[{"source":"**/*.@(webp|svg|woff2)","headers":[{"key":"Cache-Control","value":"public,max-age=604800"}]},{"source":"**/*.@(html|js)","headers":[{"key":"Cache-Control","value":"public,max-age=300"}]}]}}
J
fi
rm -rf r
command -v firebase >/dev/null || npm i -g firebase-tools
firebase deploy --only hosting --project lubezone-4aeb1 --non-interactive
