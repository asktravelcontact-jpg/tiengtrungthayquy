/* ================= PINYIN CHO ĐÁP ÁN & BẤM ĐỂ NGHE KHẮP NƠI ================= */
const WPY = new Map();
ALLW.forEach(w => { if (/^[一-鿿]+$/.test(w.h) && !WPY.has(w.h)) WPY.set(w.h, w.p); });
Object.values(D.extra || {}).forEach(x => x.w.forEach(([h, p]) => { if (!WPY.has(h)) WPY.set(h, p); }));
for (const L in D.grammar) D.grammar[L].forEach(g => g.ex.forEach(([zh, py]) => { const k = zh.replace(/[，。！？、：；…\s]/g, ''); if (/^[一-鿿]+$/.test(k) && k.length <= 6 && !WPY.has(k)) { const sy = sylls(py); if (sy && sy.length === k.length) WPY.set(k, sy.join(' ')); } }));
setTimeout(() => getPy().then(() => enhanceZh(document.body)), 0);
function charPy(c){ if (D.chars[c]) return D.chars[c].p; const r = (typeof RADMAP !== 'undefined') && RADMAP[c]; if (r) return r.py; return (PYM && PYM[c]) || ''; }
function pyOf(text){
  const out = []; let i = 0; const s = [...text];
  while (i < s.length) {
    if (!/[㐀-鿿]/.test(s[i])) { i++; continue; }
    let hit = null;
    for (let L = Math.min(8, s.length - i); L >= 2; L--) { const w = s.slice(i, i + L).join(''); if (WPY.has(w)) { hit = [w, WPY.get(w)]; break; } }
    if (hit) { out.push(hit[1]); i += [...hit[0]].length; }
    else { const p = charPy(s[i]); if (p) out.push(p); i++; }
  }
  return out.join(' ');
}
const hanOnly = t => ((t || '').match(/[㐀-鿿][㐀-鿿，。！？、；：…]*/g) || []).join('，');
function enhanceZh(root){
  if (!root || !root.querySelectorAll) return;
  root.querySelectorAll('.opt, .pickgrid button').forEach(b => {
    if (b.dataset.zhx) return; b.dataset.zhx = '1';
    if (b.dataset.act === 'exML' || b.closest('.tokens') || b.closest('.qprompt')) return;
    const txt = hanOnly(b.textContent); if (!txt) return;
    const py = pyOf(txt.replace(/，/g, '')); if (!py) return;
    const box = document.createElement('span'); box.className = 'optpyrow';
    box.innerHTML = `<span class="optpy">${esc(py)}</span><span class="optsay" data-act="say" data-text="${esc(txt)}" role="button" aria-label="Nghe ${esc(py)}" title="Nghe">${PLAY}</span>`;
    b.appendChild(box);
  });
}
const zhObs = new MutationObserver(muts => { muts.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) enhanceZh(n.parentElement || n); })); });
zhObs.observe(document.getElementById('app'), {childList: true, subtree: true});
zhObs.observe(document.getElementById('ovRoot'), {childList: true, subtree: true});
/* nút loa trong đáp án đã khóa (sau khi trả lời) */
document.addEventListener('pointerup', e => { const s = e.target.closest('.optsay'); if (s && s.closest('[disabled]')) say(s.dataset.text); });
/* bấm vào chữ Hán bất kỳ để nghe */
document.addEventListener('click', e => {
  const t = e.target.nodeType === 1 ? e.target : e.target.parentElement; if (!t) return;
  if (t.closest('[data-act], a, button, input, select, textarea, label, canvas, .wv-box, .wv-board, .wv-warm, [data-nosay]')) return;
  const own = t.closest('.zh, .zhs, .zht, .fb, .note, .qprompt, .mn, .sysrow, td, .ex, .line, .wv-target, .comp, .eq, .lead, .pg, .mid, li, p, span, div, text');
  const el = own || t; const raw = (el.textContent || '').trim();
  if (!/[㐀-鿿]/.test(raw) || raw.length > 260) return;
  const zh = hanOnly(raw); if (!zh) return;
  say(zh); el.classList.add('zhflash'); setTimeout(() => el.classList.remove('zhflash'), 600);
});
