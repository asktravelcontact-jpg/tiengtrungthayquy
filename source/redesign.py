"""UI/UX redesign (ui-ux-pro-max): indigo learning palette, sidebar nav with icons on desktop,
soft rounded cards, 44px targets, visible focus, reduced motion. Content and JS logic untouched.
Run once on index.src.html (keeps a backup as index.src.v1.html)."""
import re, shutil, sys, os
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'index.src.html')
B = P.replace('.src.html', '.src.v1.html')
if not os.path.exists(B): shutil.copy(P, B)
h = open(B).read()

# 1. fonts: add Baloo 2 (has Vietnamese) for headings
h = h.replace('family=Be+Vietnam+Pro:wght@400;500;600;700&', 'family=Baloo+2:wght@600;700;800&family=Be+Vietnam+Pro:wght@400;500;600;700&', 1)

# 2. tokens
a = h.index(':root{'); b = h.index('*{box-sizing:border-box}')
LIGHT = """--bg:#F5F7FF; --surface:#FFFFFF; --surface2:#EEF1FB; --ink:#1E2140; --muted:#4D5475; --line:#D9DEF2;
  --accent:#4F46E5; --accent-ink:#FFFFFF; --accent-soft:#ECEDFF; --seal:#B91C1C;
  --t1:#D23C3C; --t2:#B86E0A; --t3:#2C8650; --t4:#2E62C6; --t5:#8B929C;
  --ok:#15803D; --ok-soft:#E3F5E9; --bad:#C43B3B; --bad-soft:#FBE7E7;
  --sh:0 1px 2px rgba(30,27,75,.05),0 6px 18px -6px rgba(30,27,75,.10); --sh2:0 2px 4px rgba(30,27,75,.06),0 14px 30px -10px rgba(30,27,75,.18);"""
DARK = """--bg:#0E1022; --surface:#161935; --surface2:#1F2347; --ink:#E8EAF8; --muted:#A6ABCB; --line:#2D3263;
  --accent:#A5B4FC; --accent-ink:#14123A; --accent-soft:#272B5C; --seal:#F87171;
  --t1:#FF7B7B; --t2:#F0AE4F; --t3:#5DCB8B; --t4:#7DA8FF; --t5:#9AA1AB;
  --ok:#4ADE80; --ok-soft:#173A2A; --bad:#FF8080; --bad-soft:#3E1F22;
  --sh:0 1px 2px rgba(0,0,0,.3); --sh2:0 10px 30px -10px rgba(0,0,0,.6); color-scheme:dark"""
TOK = f""":root{{
  {LIGHT}
  --f-zh:"LXGW WenKai TC","Kaiti TC","BiauKai","STKaiti","PingFang TC","Noto Serif TC",serif;
  --f-ui:"Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  --f-hd:"Baloo 2","Be Vietnam Pro",system-ui,sans-serif;
  --r:14px; --ease:cubic-bezier(.2,.7,.3,1);
}}
@media (prefers-color-scheme: dark){{:root:not([data-theme="light"]){{
  {DARK}}}}}
:root[data-theme="dark"]{{
  {DARK}}}
"""
h = h[:a] + TOK + h[b:]
h = h.replace('/* Layout: sticky header with tabs + lesson strip, single content column (max 1120px); cards only where an object needs setting off */',
              '/* Layout: sidebar nav with icons (desktop) / sticky top bar + tab strip (mobile); lesson strip sticky above content; soft rounded cards */')

# 3. override layer appended at end of the style block
OVR = """
/* ===== redesign layer ===== */
body{font-size:15.5px;-webkit-font-smoothing:antialiased}
h1,h2.pg,h3,.stat .num,.sp-grade,.level .lvname{font-family:var(--f-hd);letter-spacing:0}
h2.pg{font-size:28px;line-height:1.2;font-weight:700}
h3{font-size:18px;font-weight:700;line-height:1.3}
.lead{font-size:15.5px}
a,button,select,label.toggle,[data-act]{cursor:pointer}
button,.btn,.iconbtn,.seg button,nav.lsub button,.lessons button,.opt,.tok,.star,.play,.card,.ctile,.prow,.mode,.lcard,.steps a,.pairs button,.wchips button,.pickgrid button,.splist button,.rvpick button{transition:background-color .18s var(--ease),border-color .18s var(--ease),color .18s var(--ease),box-shadow .18s var(--ease),transform .18s var(--ease)}
:focus-visible{outline:2.5px solid var(--accent)!important;outline-offset:2px}
.card{border-radius:var(--r);box-shadow:var(--sh);padding:18px}
.vlist,.mm-wrap,.tbl-wrap,.sys details,.line,.prow,.ctile,.steps a{border-radius:var(--r)}
.vlist,.sys details{box-shadow:var(--sh)}
.lcard:hover,.mode:hover,.radc:hover,.prow:hover,.ctile:hover,.steps a:hover{border-color:var(--accent);box-shadow:var(--sh2);transform:translateY(-1px)}
.btn{min-height:42px;border-radius:12px;padding:9px 16px;font-weight:600;display:inline-flex;align-items:center;justify-content:center;gap:6px}
.btn.sm{min-height:36px;padding:6px 12px;border-radius:10px}
.btn.pri{box-shadow:0 2px 0 rgba(30,27,75,.25),0 6px 14px -6px var(--accent)}
.btn:active,.opt:active,.tok:active{transform:translateY(1px)}
.btn:disabled,.opt:disabled{cursor:not-allowed}
.iconbtn{min-height:40px;border-radius:12px;padding:8px 12px;font-weight:500}
.seg{border-radius:12px;padding:4px}
.seg button{min-height:36px;border-radius:9px;padding:6px 14px}
.chip{padding:2px 10px;font-weight:500}
.play{width:36px;height:36px}
.play svg{width:15px;height:15px}
.toggle{min-height:36px;padding:4px 10px 4px 8px;border-radius:999px;background:var(--surface);border:1px solid var(--line)}
.toggle:has(input:checked){border-color:var(--accent);color:var(--accent);background:var(--accent-soft)}
.toggle input{width:16px;height:16px;margin:0}
.opt{border-radius:var(--r);min-height:56px;box-shadow:var(--sh)}
.opt:hover:not([disabled]){box-shadow:var(--sh2)}
.tok{border-radius:10px;box-shadow:var(--sh)}
.stat{position:relative;overflow:hidden}
.stat .num{font-size:32px}
.bar{height:8px}
.bar i{background:linear-gradient(90deg,var(--accent),color-mix(in srgb,var(--accent) 55%,var(--ok)))}
.fc{border-radius:20px;box-shadow:var(--sh2)}
nav.lsub{gap:8px}
nav.lsub button{min-height:40px;padding:8px 16px}
nav.lsub button[aria-pressed="true"]{box-shadow:0 4px 12px -4px var(--accent)}
.note{border-radius:12px;border-left:3px solid var(--accent)}
.modal{border-radius:20px;box-shadow:var(--sh2)}
.modal .x{width:40px;height:40px}
.ov{background:rgba(14,16,40,.55);backdrop-filter:blur(3px)}
.typein,.sel,.settings select{min-height:42px;border-radius:12px}
.prow.kt{background:var(--accent)}
.pnum{width:34px;height:34px}

/* shell */
.shell{display:grid;grid-template-columns:264px minmax(0,1fr);min-height:100vh;min-height:100dvh}
.side{position:sticky;top:0;align-self:start;height:100vh;height:100dvh;display:flex;flex-direction:column;gap:14px;padding:18px 14px calc(18px + env(safe-area-inset-bottom,0px)) max(14px,env(safe-area-inset-left,0px));background:var(--surface);border-right:1px solid var(--line);overflow-y:auto;min-width:0;z-index:25}
.side>*{min-width:0}
.brand{display:flex;align-items:center;gap:12px;padding:2px 4px 6px}
.brand .bt{min-width:0}
.seal{width:44px;height:44px;border-radius:12px;background:var(--seal);color:#fff;font-size:15px;box-shadow:inset 0 0 0 3px rgba(255,255,255,.22),0 4px 10px -4px var(--seal)}
.brand h1{font-size:17px;line-height:1.2;font-weight:800;white-space:nowrap}
.brand .sub{font-size:11.5px;line-height:1.35}
nav.tabs{flex-direction:column;gap:4px;overflow:visible;margin:0}
nav.tabs a{display:flex;align-items:center;gap:12px;min-height:44px;padding:10px 12px;border:0;border-radius:12px;font-size:14.5px;color:var(--muted);white-space:normal}
nav.tabs a svg{width:20px;height:20px;flex:none;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
nav.tabs a:hover{background:var(--surface2);color:var(--ink)}
nav.tabs a[aria-current="page"]{background:var(--accent-soft);color:var(--accent);font-weight:700}
.sidefoot{margin-top:auto;display:flex;gap:8px;flex-wrap:wrap;padding:12px 4px 0;border-top:1px solid var(--line)}
.sidefoot .iconbtn{flex:1;justify-content:center}
.sidecur{padding:12px;border-radius:12px;background:var(--surface2);font-size:13px;color:var(--muted)}
.sidecur b{display:block;color:var(--ink);font-family:var(--f-zh);font-size:20px;font-weight:400;line-height:1.3}
.maincol{min-width:0}
.lessonbar{position:sticky;top:0;z-index:20;background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.lessonbar:has(.lessons[hidden]){display:none}
.lessons{border-top:0;padding-block:10px;gap:6px;scrollbar-width:thin}
.lessons button{min-width:38px;min-height:36px;border-radius:10px;font-weight:600;padding:4px 10px}
.lessons button:hover{border-color:var(--accent);color:var(--accent)}
.lessons .lbl{font-weight:600;color:var(--accent);font-size:12px;text-transform:uppercase;letter-spacing:.05em}
main{padding-block:28px 72px}
.wrap{max-width:1120px}
.settings{position:fixed;left:276px;right:auto;bottom:20px;top:auto;z-index:60;box-shadow:var(--sh2)}
@media (max-width:900px){
  .shell{grid-template-columns:minmax(0,1fr)}
  .side{position:sticky;top:0;height:auto;flex-direction:column;gap:0;padding:8px max(16px,env(safe-area-inset-right,0px)) 0 max(16px,env(safe-area-inset-left,0px));border-right:0;border-bottom:1px solid var(--line);overflow:visible;padding-top:calc(8px + env(safe-area-inset-top,0px))}
  .brand{padding:0 96px 6px 0}
  .seal{width:38px;height:38px;font-size:13px;border-radius:10px}
  .brand h1{font-size:17px}
  nav.tabs{flex-direction:row;overflow-x:auto;scrollbar-width:none;gap:2px;margin:0 -16px;padding:0 16px 6px}
  nav.tabs a{flex:none;min-height:40px;padding:8px 12px;gap:8px;font-size:14px;white-space:nowrap}
  nav.tabs a svg{width:18px;height:18px}
  .sidecur{display:none}
  .sidefoot{position:absolute;top:calc(10px + env(safe-area-inset-top,0px));right:max(16px,env(safe-area-inset-right,0px));margin:0;padding:0;border:0;flex-wrap:nowrap}
  .sidefoot .iconbtn{flex:none}
  .lessonbar{top:var(--sideH,0px)}
  .settings{left:auto;right:16px;bottom:auto;top:calc(var(--sideH,110px) + 8px)}
  main{padding-block:20px 64px}
}
@media (max-width:480px){h2.pg{font-size:24px}.iconbtn .lbl-t{display:none}.brand .sub{display:none}.brand{padding-right:120px}.brand h1{font-size:16px;white-space:normal}.sidefoot .iconbtn{min-width:44px;padding:8px 10px}}
@media (prefers-reduced-motion: reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
"""
end = h.index('</style>')
h = h[:end] + OVR + h[end:]
h = h.replace('header.top{position:sticky;top:env(safe-area-inset-top,0px);z-index:20;background:var(--surface);border-bottom:1px solid var(--line)}\n', '')

# 4. markup
s = h.index('<header class="top">'); e = h.index('<div id="ovRoot"></div>')
NEW = """<div class="shell">
<aside class="side" id="side">
  <div class="brand">
    <div class="seal" aria-hidden="true">中文</div>
    <div class="bt"><h1>Tiếng Trung Thầy Quý</h1><div class="sub">Phồn thể · A1 (A) + A1 (B) · 30 bài</div></div>
  </div>
  <nav class="tabs" id="tabs" aria-label="Mục học"></nav>
  <div class="sidecur" id="sideCur"></div>
  <div class="sidefoot">
      <button class="iconbtn" id="btnSettings" data-act="settings" aria-expanded="false" aria-controls="settings">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>
        <span class="lbl-t">Giọng đọc</span>
      </button>
  </div>
  <div class="card settings" id="settings" hidden></div>
</aside>
<div class="maincol">
  <div class="lessonbar"><div class="wrap"><div class="lessons" id="lessons" hidden></div></div></div>
  <main class="wrap" id="app"></main>
</div>
</div>
"""
h = h[:s] + NEW + h[e:]

# 5. tab icons + current-lesson box + sticky offset (wraps renderTabs, no logic change)
ICONS = r"""
/* ---------- redesign: nav icons ---------- */
const TAB_ICON = {
  'tong-quan':'<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
  'bai-hoc':'<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  'on-tap':'<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
  'phat-am':'<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
  'bo-thu':'<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/>',
  'luyen-tap':'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  'he-thong':'<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>'};
const _renderTabs = renderTabs;
renderTabs = function(){
  _renderTabs();
  const t = curTab();
  $('#tabs').innerHTML = TABS.map(([id, n]) => `<a href="#${id}" ${id === t ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${TAB_ICON[id] || ''}</svg><span>${n}</span></a>`).join('');
  const l = D.lessons[S.lesson - 1], sc = $('#sideCur');
  if (sc && l) sc.innerHTML = `Đang học · Bài ${l.n}<b>${esc(l.zh)}</b>${esc(l.vi)}`;
  const cur = $('#tabs a[aria-current="page"]'); if (cur && window.innerWidth <= 900) cur.scrollIntoView({block:'nearest', inline:'nearest'});
};
(function(){
  const side = document.getElementById('side');
  const fit = () => document.documentElement.style.setProperty('--sideH', (window.innerWidth <= 900 ? side.offsetHeight : 0) + 'px');
  try { new ResizeObserver(fit).observe(side); } catch (e) {} window.addEventListener('resize', fit); fit();
})();
"""
# insert right after renderTabs definition block (before function render())
k = h.index('function render(){\n  renderTabs();')
h = h[:k] + ICONS + '\n' + h[k:]
open(P, 'w').write(h)
print('ok', len(h))

# 6. translator tab (translate.js + translate.css)
D_ = os.path.dirname(os.path.abspath(__file__))
h = open(P).read()
TJS = open(os.path.join(D_, 'translate.js')).read()
TCSS = open(os.path.join(D_, 'translate.css')).read()
assert "['he-thong','Hệ thống kiến thức']];" in h
h = h.replace("['he-thong','Hệ thống kiến thức']];", "['he-thong','Hệ thống kiến thức'], ['dich','Dịch Trung - Việt']];", 1)
assert "'he-thong':vSystem})[t](app)" in h
h = h.replace("'he-thong':vSystem})[t](app)", "'he-thong':vSystem, 'dich':vTranslate})[t](app)", 1)
h = h.replace("  'he-thong':'<path d=\"m12 2 10 5-10 5L2 7z\"/>", "  'dich':'<path d=\"m5 8 6 6\"/><path d=\"m4 14 6-6 2-3\"/><path d=\"M2 5h12\"/><path d=\"M7 2h1\"/><path d=\"m22 22-5-10-5 10\"/><path d=\"M14 18h6\"/>',\n  'he-thong':'<path d=\"m12 2 10 5-10 5L2 7z\"/>", 1)
k = h.index('function render(){\n  renderTabs();')
h = h[:k] + TJS + '\n' + h[k:]
e = h.index('</style>')
h = h[:e] + TCSS + h[e:]
open(P, 'w').write(h)
print('translator ok', len(h))
