"""Menu mới: nhóm màu, bấm để xổ ra (accordion); điện thoại/iPad dọc = nút Menu xổ bảng.
Dùng: python3 menu_patch.py <index.html>  (idempotent: thay khối cũ nếu đã có)"""
import re, sys
p = sys.argv[1]
h = open(p, encoding='utf-8').read()

CSS = r"""
/* ===== MENU NHÓM MÀU (nav2) ===== */
.nv{--gc:var(--accent);display:flex;flex-direction:column;gap:8px}
#tabs [data-g="hoc"]{--gc:#4F46E5}#tabs [data-g="am"]{--gc:#DC2626}#tabs [data-g="cu"]{--gc:#D97706}#tabs [data-g="lo"]{--gc:#0D9488}
:root[data-theme="dark"] #tabs [data-g="hoc"]{--gc:#A5B4FC}:root[data-theme="dark"] #tabs [data-g="am"]{--gc:#FCA5A5}:root[data-theme="dark"] #tabs [data-g="cu"]{--gc:#FCD34D}:root[data-theme="dark"] #tabs [data-g="lo"]{--gc:#5EEAD4}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) #tabs [data-g="hoc"]{--gc:#A5B4FC}:root:not([data-theme="light"]) #tabs [data-g="am"]{--gc:#FCA5A5}:root:not([data-theme="light"]) #tabs [data-g="cu"]{--gc:#FCD34D}:root:not([data-theme="light"]) #tabs [data-g="lo"]{--gc:#5EEAD4}}
.nv-ico{width:34px;height:34px;flex:none;border-radius:10px;display:grid;place-items:center;background:color-mix(in srgb,var(--gc) 14%,var(--surface));color:var(--gc)}
.nv-ico svg{width:19px;height:19px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
/* nút Lộ trình nổi bật */
nav.tabs a.nv-hero{display:flex;align-items:center;gap:12px;min-height:56px;padding:10px 12px;border-radius:14px;text-decoration:none;color:#fff;font-weight:700;font-size:15px;
  background:linear-gradient(135deg,#0D9488,#4F46E5);box-shadow:0 8px 18px -10px #4F46E5;position:relative;overflow:hidden}
nav.tabs a.nv-hero::after{content:"路";position:absolute;right:8px;bottom:-14px;font-family:var(--f-zh);font-size:56px;opacity:.16;line-height:1}
nav.tabs a.nv-hero .nv-ico{background:rgba(255,255,255,.2);color:#fff}
nav.tabs a.nv-hero small{display:block;font-weight:500;font-size:11.5px;opacity:.9}
nav.tabs a.nv-hero[aria-current="page"]{outline:3px solid color-mix(in srgb,#4F46E5 35%,transparent);outline-offset:2px}
nav.tabs a.nv-hero:hover{color:#fff;filter:brightness(1.06);background:linear-gradient(135deg,#0D9488,#4F46E5)}
/* nhóm */
.nv-g{border-radius:14px;border:1px solid var(--line);background:var(--surface);overflow:hidden;transition:border-color .2s,box-shadow .2s}
.nv-g.open{border-color:color-mix(in srgb,var(--gc) 40%,var(--line));box-shadow:0 6px 16px -12px var(--gc)}
.nv-gh{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:10px;width:100%;min-height:50px;padding:8px 10px 8px 0;cursor:pointer;border-left:4px solid var(--gc);padding-left:8px;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.nv-gh:hover{background:color-mix(in srgb,var(--gc) 6%,var(--surface))}
.nv-gh:focus-visible{outline:2px solid var(--gc);outline-offset:-2px}
.nv-gt{flex:1;min-width:0;font-family:var(--f-hd);font-weight:800;font-size:14.5px;line-height:1.15;color:var(--ink)}
.nv-gt small{display:block;font-family:var(--f-ui);font-weight:500;font-size:11.5px;color:var(--muted);margin-top:2px}
.nv-cnt{font-size:11px;font-weight:700;color:var(--gc);background:color-mix(in srgb,var(--gc) 12%,var(--surface));border-radius:99px;padding:2px 8px}
.nv-chev{width:18px;height:18px;flex:none;stroke:var(--muted);fill:none;stroke-width:2.2;transition:transform .25s var(--ease)}
.nv-g.open .nv-chev{transform:rotate(180deg);stroke:var(--gc)}
.nv-body{display:grid;grid-template-rows:0fr;transition:grid-template-rows .28s var(--ease)}
.nv-g.open .nv-body{grid-template-rows:1fr}
.nv-in{overflow:hidden;min-height:0}
.nv-list{display:flex;flex-direction:column;gap:3px;padding:2px 8px 8px 12px}
nav.tabs .nv-list a{display:flex;align-items:center;gap:10px;min-height:44px;padding:6px 10px 6px 6px;border-radius:11px;text-decoration:none;color:var(--ink);font-size:14px;font-weight:600;white-space:normal;line-height:1.2;border:0}
nav.tabs .nv-list a small{display:block;font-weight:400;font-size:11.5px;color:var(--muted);margin-top:1px}
nav.tabs .nv-list a .nv-ico{width:30px;height:30px;border-radius:9px}
nav.tabs .nv-list a .nv-ico svg{width:17px;height:17px}
nav.tabs .nv-list a:hover{background:color-mix(in srgb,var(--gc) 8%,var(--surface));color:var(--ink)}
nav.tabs .nv-list a[aria-current="page"]{background:var(--gc);color:#fff;box-shadow:0 6px 14px -8px var(--gc)}
nav.tabs .nv-list a[aria-current="page"] small{color:rgba(255,255,255,.85)}
nav.tabs .nv-list a[aria-current="page"] .nv-ico{background:rgba(255,255,255,.22);color:#fff}
:root[data-theme="dark"] nav.tabs .nv-list a[aria-current="page"]{color:#111}
:root[data-theme="dark"] nav.tabs .nv-list a[aria-current="page"] small{color:rgba(0,0,0,.7)}
:root[data-theme="dark"] nav.tabs .nv-list a[aria-current="page"] .nv-ico{color:#111;background:rgba(0,0,0,.12)}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) nav.tabs .nv-list a[aria-current="page"],:root:not([data-theme="light"]) nav.tabs .nv-list a[aria-current="page"] .nv-ico,:root:not([data-theme="light"]) .nv-toggle .nv-ico{color:#111}:root:not([data-theme="light"]) nav.tabs .nv-list a[aria-current="page"] small{color:rgba(0,0,0,.7)}}
.nv-dot{width:8px;height:8px;border-radius:50%;background:var(--gc);flex:none;box-shadow:0 0 0 3px color-mix(in srgb,var(--gc) 25%,transparent)}
.nv-toggle{display:none}
/* desktop: nav cuộn được nếu dài */
@media (min-width:901px){nav.tabs{flex:0 1 auto}}
/* điện thoại + iPad dọc: nút Menu xổ bảng */
@media (max-width:900px){
  nav.tabs{display:block!important;overflow:visible!important;margin:0!important;padding:0!important;position:static!important;height:0}
  .brand{padding-left:56px!important}
  .nv-toggle{all:unset;box-sizing:border-box;position:absolute;top:calc(8px + env(safe-area-inset-top,0px));left:max(16px,env(safe-area-inset-left,0px));width:44px;height:44px;display:grid;place-items:center;border-radius:12px;cursor:pointer;
    background:var(--surface);border:1.5px solid var(--line);box-shadow:0 3px 0 var(--line);color:var(--ink);touch-action:manipulation;-webkit-tap-highlight-color:transparent}
  .nv-toggle:active{transform:translateY(2px);box-shadow:0 1px 0 var(--line)}
  .nv-toggle .nv-ico,.nv-toggle .nv-tt{display:none}
  .nv-burger{display:grid;place-items:center}
  .nv-burger span{display:none}
  .nv-burger svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round}
  .nv{position:fixed;top:0;bottom:0;left:0;width:min(320px,86vw);z-index:80;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y;
    padding:0 12px calc(24px + env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px));background:var(--bg);border-right:1px solid var(--line);border-radius:0 18px 18px 0;box-shadow:var(--sh2);
    transform:translateX(-105%);visibility:hidden;transition:transform .25s ease-out,visibility 0s linear .25s}
  .side.nv-open .nv{transform:none;visibility:visible;transition:transform .25s ease-out}
  .nv-dhead{display:flex!important;align-items:center;justify-content:space-between;gap:10px;position:sticky;top:0;z-index:2;margin:0 -12px 4px;padding:calc(10px + env(safe-area-inset-top,0px)) 10px 10px 18px;background:var(--surface);border-bottom:1px solid var(--line);font:800 18px/1 var(--f-hd);color:var(--ink)}
  .nv-x{all:unset;box-sizing:border-box;width:44px;height:44px;display:grid;place-items:center;border-radius:12px;cursor:pointer;color:var(--muted)}
  .nv-x:hover{background:var(--surface2)}
  .nv-x svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round}
  .nv-scrim{position:fixed;inset:0;z-index:24;background:rgba(8,9,24,.6);opacity:0;pointer-events:none;transition:opacity .2s;touch-action:none}
  body.nv-lock{overflow:hidden}
  body.nv-lock .nv-scrim{opacity:1;pointer-events:auto}
}
.nv-dhead{display:none}
@media (max-width:900px){.side:has(#btnInstall:not([hidden])) .brand{padding-right:190px}.side:has(#btnInstall:not([hidden])) .brand h1{white-space:normal}}
@media (max-width:480px){.side:has(#btnInstall:not([hidden])) .brand{padding-right:150px}#btnInstall{padding:8px 10px;font-size:13px}}
"""

JS = r"""
/* ===== MENU NHÓM MÀU (nav2) ===== */
(function(){
  const GROUPS = [
    {g:'hoc', t:'Học theo bài', s:'Học, luyện, kiểm tra từng bài', ico:'bai-hoc', items:['bai-hoc','shadowing','luyen-tap','on-tap']},
    {g:'am', t:'Phát âm & chữ Hán', s:'Nghe, đọc, viết chữ', ico:'phat-am', items:['phat-am','bo-thu','luyen-viet']},
    {g:'cu', t:'Tổng hợp & công cụ', s:'Hệ thống hoá, tra dịch', ico:'he-thong', items:['he-thong','dich','tu-dien']}
  ];
  const DESC = {'tong-quan':'40 buổi · A1 (A) + A1 (B)','bai-hoc':'Từ vựng, ngữ pháp, hội thoại','shadowing':'Nghe - nói đuổi, thu âm, chấm thanh điệu','luyen-tap':'Bài tập theo bài đang học','on-tap':'Ôn chặng, đề Dễ - TB - Khó',
    'phat-am':'Thanh điệu, pinyin, bảng âm bồi','bo-thu':'Bộ thủ, sơ đồ chữ - từ','luyen-viet':'Thứ tự nét, tập viết, bảng viết','he-thong':'Ngữ pháp, từ vựng tổng hợp','dich':'Dịch từ, câu, đoạn kèm pinyin','tu-dien':'Hán tự → pinyin, nghĩa; tra 122.000 từ'};
  const NAME = Object.fromEntries(TABS);
  const groupOf = id => GROUPS.find(G => G.items.includes(id));
  const ico = id => `<span class="nv-ico"><svg viewBox="0 0 24 24" aria-hidden="true">${TAB_ICON[id] || ''}</svg></span>`;
  const CHEV = '<svg class="nv-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  let open; try { open = JSON.parse(localStorage.getItem('ddA1.nav') || 'null'); } catch (e) {}
  if (!open || typeof open !== 'object') open = {hoc:true};
  const saveOpen = () => { try { localStorage.setItem('ddA1.nav', JSON.stringify(open)); } catch (e) {} };
  let lastTab = null;
  const side = document.getElementById('side');
  const scrim = document.createElement('div'); scrim.className = 'nv-scrim'; document.body.appendChild(scrim);
  const mobile = () => window.innerWidth <= 900;
  function setMenu(on){
    side.classList.toggle('nv-open', on); document.body.classList.toggle('nv-lock', on);
    const b = side.querySelector('.nv-toggle'); if (b) b.setAttribute('aria-expanded', on ? 'true' : 'false');
  }
  const prev = renderTabs;
  renderTabs = function(){
    prev();
    const t = curTab(), cg = groupOf(t);
    if (t !== lastTab) { if (cg) open[cg.g] = true; if (lastTab !== null) setMenu(false); lastTab = t; }
    const link = id => `<a href="#${id}" ${id === t ? 'aria-current="page"' : ''}>${ico(id)}<span>${esc(NAME[id])}<small>${DESC[id] || ''}</small></span></a>`;
    const grp = G => { const on = !!open[G.g] || (mobile() && G === cg);
      return `<div class="nv-g${on ? ' open' : ''}" data-g="${G.g}"><button type="button" class="nv-gh" data-nvg="${G.g}" aria-expanded="${on}">${ico(G.ico)}<span class="nv-gt">${G.t}<small>${G.s}</small></span>${G === cg ? '<span class="nv-dot" title="Đang ở mục này"></span>' : `<span class="nv-cnt">${G.items.length}</span>`}${CHEV}</button><div class="nv-body"><div class="nv-in"><div class="nv-list">${G.items.map(link).join('')}</div></div></div></div>`; };
    const curG = cg ? cg.g : 'lo';
    const tog = `<button type="button" class="nv-toggle" data-g="${curG}" aria-expanded="${side.classList.contains('nv-open')}" aria-controls="nvPanel" aria-label="Mở menu">${ico(t)}<span class="nv-tt"><small>${cg ? cg.t : 'Bắt đầu'}</small>${esc(NAME[t])}</span><span class="nv-burger"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg><span>Menu</span></span></button>`;
    const hero = `<a class="nv-hero" data-g="lo" href="#tong-quan" ${t === 'tong-quan' ? 'aria-current="page"' : ''}>${ico('tong-quan')}<span>Lộ trình học<small>${DESC['tong-quan']}</small></span></a>`;
    $('#tabs').innerHTML = tog + `<div class="nv" id="nvPanel"><div class="nv-dhead">Menu<button type="button" class="nv-x" aria-label="Đóng menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>${hero}${GROUPS.map(grp).join('')}</div>`;
  };
  document.getElementById('tabs').addEventListener('click', e => {
    const gh = e.target.closest('[data-nvg]');
    if (gh) { const g = gh.dataset.nvg, box = gh.parentElement, on = !box.classList.contains('open');
      box.classList.toggle('open', on); gh.setAttribute('aria-expanded', on); open[g] = on; saveOpen(); return; }
    if (e.target.closest('.nv-x')) { setMenu(false); return; }
    if (e.target.closest('.nv-toggle')) { setMenu(!side.classList.contains('nv-open')); return; }
    const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href') === location.hash) setMenu(false);
  });
  scrim.addEventListener('click', () => setMenu(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && side.classList.contains('nv-open')) setMenu(false); });
  window.addEventListener('resize', () => { if (!mobile() && side.classList.contains('nv-open')) setMenu(false); });
})();
"""

# remove previous injection
h = re.sub(r"\n/\* ===== MENU NHÓM MÀU \(nav2\) ===== \*/.*?(?=</style>)", "\n", h, count=1, flags=re.S)
h = re.sub(r"\n/\* ===== MENU NHÓM MÀU \(nav2\) ===== \*/\n\(function\(\)\{.*?\n\}\)\(\);\n", "\n", h, count=1, flags=re.S)
i = h.index('</style>'); h = h[:i] + CSS + h[i:]
anchor = "/* ================= DỊCH TRUNG - VIỆT"
assert h.count(anchor) == 1
h = h.replace(anchor, JS + anchor)
open(p, 'w', encoding='utf-8').write(h)
print('ok')
