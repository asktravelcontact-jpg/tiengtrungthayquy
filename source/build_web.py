import json, shutil, os
S = '/private/tmp/claude-501/-Users-m2/41d50762-8507-4602-92b1-fa32c5587813/scratchpad'
W = f'{S}/web'
page = open(f'{S}/site/index.html').read()
page = page.replace('<meta charset="utf-8">\n', '', 1)
cut = page.index('</style>') + len('</style>')
head_extra, body = page[:cut], page[cut:]
head_extra = head_extra.replace('<meta name="claude:viewport-fit-sides" content="cover">\n', '')

RESET = """<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
body{margin:0;font:14px system-ui,-apple-system,sans-serif;-webkit-text-size-adjust:100%}img{max-width:100%}[hidden]{display:none!important}
.wrap{padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
#btnInstall{margin-right:6px}</style>"""

INSTALL_BTN = '<button class="iconbtn" id="btnInstall" hidden>Cài app</button>\n      <button class="iconbtn" id="btnSettings"'
assert body.count('<button class="iconbtn" id="btnSettings"') == 1
body = body.replace('<button class="iconbtn" id="btnSettings"', INSTALL_BTN, 1)

PWA_JS = """<script>
(function(){
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', function(){ navigator.serviceWorker.register('sw.js').catch(function(){}); });
  }
  var deferred = null, btn = document.getElementById('btnInstall');
  window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); deferred = e; btn.hidden = false; });
  btn.addEventListener('click', function(){ if (!deferred) return; deferred.prompt(); deferred.userChoice.finally(function(){ deferred = null; btn.hidden = true; }); });
  window.addEventListener('appinstalled', function(){ btn.hidden = true; });
})();
</script>"""

html = f"""<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="description" content="Tiếng Trung Thầy Quý: học tiếng Trung phồn thể A1 (A) và A1 (B), 30 bài theo lộ trình 20 buổi. Phát âm, pinyin kèm âm bồi, từ vựng, Hán tự, bộ thủ, sơ đồ tư duy, mẫu câu, bài khóa, luyện nói chấm điểm, ôn tập và kiểm tra 3 mức.">
<meta name="theme-color" content="#4F46E5">
<meta property="og:title" content="Tiếng Trung Thầy Quý">
<meta property="og:description" content="Học tiếng Trung phồn thể A1 (A) + A1 (B): 30 bài, lộ trình 20 buổi, luyện nói chấm điểm, ôn tập và kiểm tra 3 mức.">
<meta property="og:image" content="https://tiengtrungthayquy.vercel.app/icons/icon-512.png">
<meta property="og:url" content="https://tiengtrungthayquy.vercel.app/">
<meta property="og:type" content="website">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Tiếng Trung Thầy Quý">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
{RESET}
{head_extra}
</head>
<body>{body}
{PWA_JS}
</body>
</html>
"""
os.makedirs(W, exist_ok=True)
open(f'{W}/index.html', 'w').write(html)
for f in ['strokes.json', 'pinyin.json']: shutil.copy(f'{S}/site/{f}', f'{W}/{f}')
if os.path.isdir(f'{S}/site/audio'): shutil.copytree(f'{S}/site/audio', f'{W}/audio', dirs_exist_ok=True)

manifest = {
  "name": "Tiếng Trung Thầy Quý",
  "short_name": "TT Thầy Quý",
  "description": "Học tiếng Trung phồn thể A1 cùng Thầy Quý: từ vựng, Hán tự, bộ thủ, mẫu câu, bài khóa, luyện nói và kiểm tra.",
  "lang": "vi", "start_url": "./", "scope": "./", "display": "standalone", "orientation": "any",
  "background_color": "#F5F7FF", "theme_color": "#4F46E5",
  "icons": [
    {"src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
    {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
    {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}
  ]
}
json.dump(manifest, open(f'{W}/manifest.webmanifest', 'w'), ensure_ascii=False, indent=1)

VER = str(int(os.path.getmtime(f'{S}/site/index.html')))
sw = """const V = 'dd-a1-""" + VER + """';
const CORE = ['./', 'index.html', 'strokes.json', 'pinyin.json', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
const EXT = 'dd-a1-ext';
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== EXT).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    if (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/')) {
      e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(V).then(c => c.put(req, cp)); return r; }).catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
    } else {
      e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(req, cp)); return res; })));
    }
    return;
  }
  if (/fonts\\.(googleapis|gstatic)\\.com|cdn\\.jsdelivr\\.net/.test(url.hostname)) {
    e.respondWith(caches.open(EXT).then(c => c.match(req).then(hit => { const net = fetch(req).then(res => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }).catch(() => hit); return hit || net; })));
  }
});
"""
open(f'{W}/sw.js', 'w').write(sw)
open(f'{W}/README.txt', 'w').write("""TIẾNG TRUNG THẦY QUÝ - BẢN WEB

Đăng lên Netlify (miễn phí, không cần lập trình):
1. Mở https://app.netlify.com/drop
2. Kéo cả thư mục này (hoặc file .zip) thả vào trang.
3. Đăng ký tài khoản miễn phí để giữ trang lâu dài; vào Site configuration > Change site name để đặt tên dễ nhớ.

Cập nhật: vào trang của site > Deploys > kéo thả thư mục mới vào.
Không mở trực tiếp index.html bằng cách bấm đúp: nét chữ, luyện nói và chế độ ngoại tuyến cần chạy trên web (https).
""")
print('ok', os.path.getsize(f'{W}/index.html'))
