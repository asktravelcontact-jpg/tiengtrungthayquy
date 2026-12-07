/* ================= DỊCH: BỘ GÕ PINYIN + LUYỆN ĐỌC ================= */
const IME = {q: '', open: true};
try { const v = localStorage.getItem('ddA1.ime'); if (v != null) IME.open = v === '1'; } catch (e) {}
let IME_W = null, IME_C = null;
const imePlain = p => plain(p).replace(/[^a-zü]/g, '');
function imeBuild(){
  if (IME_W) return;
  IME_W = []; const seen = new Set(); let order = 0;
  const add = (h, p, src) => { if (!h || !p || seen.has(h) || !/^[一-鿿]+$/.test(h)) return; seen.add(h); const sy = sylls(p) || []; IME_W.push({h, p, key: imePlain(p), tones: sy.map(toneOf), n: [...h].length, src, o: order++}); };
  ALLW.forEach(w => add(w.h, w.p, w.L));
  Object.entries(D.extra || {}).forEach(([L, x]) => x.w.forEach(([h, p]) => add(h, p, +L)));
  IME_C = new Map();
  const addC = (c, p, pri) => { const b = imePlain(p); if (!b) return; if (!IME_C.has(b)) IME_C.set(b, []); const arr = IME_C.get(b); if (!arr.some(x => x.c === c)) arr.push({c, p, t: toneOf(p), pri}); };
  D.order.forEach(c => addC(c, D.chars[c].p, 0));
  Object.values(D.extra || {}).forEach(x => x.w.forEach(([h, p]) => { const sy = sylls(p) || []; const hs = [...h]; if (sy.length === hs.length) hs.forEach((c, i) => addC(c, sy[i], 1)); }));
  (D.rad214 || []).forEach(r => addC(r.c, r.py, 2));
  IME_C.forEach(arr => arr.sort((a, b) => a.pri - b.pri));
}
function imeParse(q){
  q = (q || '').toLowerCase().replace(/u:|v/g, 'ü').replace(/[\s']/g, '');
  const tonesWanted = []; let letters = '';
  for (const ch of q) {
    if (/[1-5]/.test(ch)) { tonesWanted[letters.length] = +ch; continue; }
    if (TM[ch]) { letters += TM[ch][0]; tonesWanted[letters.length] = TM[ch][1]; continue; }
    if (/[a-zü]/.test(ch)) letters += ch;
  }
  return {letters, tonesWanted};
}
function imeCands(){
  imeBuild();
  const {letters} = imeParse(IME.q); if (!letters) return [];
  const toneSeq = []; { const segs = segWord(letters) || []; let pos = 0; const tw = imeParse(IME.q).tonesWanted; segs.forEach(s => { pos += s.length; toneSeq.push(tw[pos] || 0); }); }
  const okTones = w => toneSeq.every((t, i) => !t || w.tones[i] === t);
  const exact = IME_W.filter(w => w.key === letters && okTones(w)).sort((a, b) => a.o - b.o);
  const prefix = IME_W.filter(w => w.key !== letters && w.key.startsWith(letters) && okTones(w)).sort((a, b) => a.n - b.n || a.o - b.o).slice(0, 10);
  const segs = segWord(letters);
  let first = [];
  if (segs && segs.length) {
    const s0 = segs[0]; const t0 = toneSeq[0] || 0;
    first = (IME_C.get(s0) || []).filter(x => !t0 || x.t === t0).slice(0, 24).map(x => ({h: x.c, p: x.p, eat: s0.length, single: true}));
    for (let L = segs.length - 1; L >= 2; L--) {
      const k = segs.slice(0, L).join(''); const more = IME_W.filter(w => w.key === k).slice(0, 4).map(w => ({h: w.h, p: w.p, eat: k.length}));
      first = more.concat(first);
    }
  }
  const all = exact.map(w => ({h: w.h, p: w.p, eat: letters.length, src: w.src})).concat(first, prefix.map(w => ({h: w.h, p: w.p, eat: letters.length, src: w.src})));
  const seen = new Set(); return all.filter(x => !seen.has(x.h) && seen.add(x.h)).slice(0, 36);
}
function imePanel(){
  return `<div class="ime ${IME.open ? '' : 'closed'}">
    <div class="row" style="justify-content:space-between;gap:8px">
      <button type="button" class="btn sm" data-ime="toggle" aria-expanded="${IME.open}">⌨️ Bộ gõ pinyin ra chữ Hán ${IME.open ? '▴' : '▾'}</button>
      ${IME.open ? '<span class="small muted">Gõ không dấu: nihao, xiexie, yigong · thêm số để lọc thanh: ni3</span>' : ''}
    </div>
    ${IME.open ? `<div class="ime-row"><input id="imeIn" class="typein ime-in" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Gõ pinyin ở đây…" value="${esc(IME.q)}">
      <button type="button" class="btn sm" data-ime="space">Cách</button><button type="button" class="btn sm" data-ime="back">⌫ Xóa chữ</button></div>
      <div class="pykeys ime-keys">${[[1,'ā'],[2,'á'],[3,'ǎ'],[4,'à']].map(([t, g]) => `<button type="button" class="pyk t${t}" data-imet="${t}"><b>${g}</b><span>thanh ${t}</span></button>`).join('')}<button type="button" class="pyk" data-imeu="1"><b>ü</b><span>chữ ü</span></button></div>
      <div class="ime-cands" id="imeCands">${imeCandsHTML()}</div>` : ''}
  </div>`;
}
function imeCandsHTML(){
  if (!IME.q) return '<span class="small muted">Gợi ý chữ Hán sẽ hiện ở đây. Bấm vào gợi ý để chèn vào ô dịch.</span>';
  const cs = imeCands();
  if (!cs.length) return '<span class="small muted">Chưa có gợi ý cho "' + esc(IME.q) + '". Thử gõ đúng âm tiết, ví dụ: wo, ni, ta, shi.</span>';
  return cs.map((x, i) => `<button type="button" class="ime-c" data-imepick="${i}"><span class="zh">${esc(x.h)}</span><span class="small">${esc(x.p)}</span>${x.src ? `<span class="tr-src">B${x.src}</span>` : ''}</button>`).join('');
}
function imeRefresh(){ const el = $('#imeCands'); if (el) el.innerHTML = imeCandsHTML(); }
function imeInsert(text){
  const ta = $('#trText'); if (!ta) return;
  const s = ta.selectionStart != null ? ta.selectionStart : ta.value.length, e = ta.selectionEnd != null ? ta.selectionEnd : ta.value.length;
  ta.value = ta.value.slice(0, s) + text + ta.value.slice(e); TR.text = ta.value;
  ta.dispatchEvent(new Event('input'));
  try { ta.setSelectionRange(s + text.length, s + text.length); } catch (er) {}
}
/* gắn vào trang Dịch */
const _vTranslate = vTranslate;
vTranslate = function(app){
  _vTranslate(app);
  const ta = $('#trText'); if (!ta) return;
  const box = document.createElement('div'); box.id = 'imeBox'; box.innerHTML = imePanel();
  ta.insertAdjacentElement('afterend', box);
  getPy().then(() => { IME_W = null; imeRefresh(); });
};
document.addEventListener('input', e => { if (e.target.id === 'imeIn') { IME.q = e.target.value; imeRefresh(); } });
document.addEventListener('keydown', e => {
  if (e.target.id !== 'imeIn') return;
  if (e.key === 'Enter' || (e.key === ' ' && IME.q)) { e.preventDefault(); const cs = imeCands(); if (cs.length) pickIme(0); else if (e.key === ' ') imeInsert(' '); }
  else if (e.key === 'Backspace' && !IME.q) { e.preventDefault(); const ta = $('#trText'); if (ta && ta.value) { ta.value = [...ta.value].slice(0, -1).join(''); TR.text = ta.value; ta.dispatchEvent(new Event('input')); } }
});
function pickIme(i){
  const x = imeCands()[i]; if (!x) return;
  imeInsert(x.h); say(x.h);
  const {letters} = imeParse(IME.q);
  const rest = letters.slice(x.eat);
  IME.q = rest; const inp = $('#imeIn'); if (inp) { inp.value = rest; inp.focus(); }
  imeRefresh();
}
document.addEventListener('pointerdown', e => { if (e.target.closest('[data-imepick],[data-imet],[data-imeu],[data-ime="space"],[data-ime="back"]')) e.preventDefault(); });
document.addEventListener('click', e => {
  const t = e.target.closest('[data-ime],[data-imepick],[data-imet],[data-imeu]'); if (!t) return;
  if (t.dataset.imepick != null) { pickIme(+t.dataset.imepick); return; }
  const inp = $('#imeIn');
  if (t.dataset.imet) { if (!inp) return; const m = IME.q.match(/([a-zü]+)$/i); if (m) { IME.q = IME.q.slice(0, -m[1].length) + markTone(plain(m[1]).replace(/v/g, 'ü'), +t.dataset.imet); inp.value = IME.q; imeRefresh(); } inp.focus(); return; }
  if (t.dataset.imeu) { if (!inp) return; IME.q += 'ü'; inp.value = IME.q; imeRefresh(); inp.focus(); return; }
  const k = t.dataset.ime;
  if (k === 'toggle') { IME.open = !IME.open; try { localStorage.setItem('ddA1.ime', IME.open ? '1' : '0'); } catch (er) {} const b = $('#imeBox'); if (b) b.innerHTML = imePanel(); if (IME.open) { const i2 = $('#imeIn'); if (i2) i2.focus(); } }
  else if (k === 'space') { if (IME.q) pickIme(0); else imeInsert(' '); }
  else if (k === 'back') { if (IME.q) { IME.q = IME.q.slice(0, -1); if (inp) inp.value = IME.q; imeRefresh(); } else { const ta = $('#trText'); if (ta && ta.value) { ta.value = [...ta.value].slice(0, -1).join(''); TR.text = ta.value; ta.dispatchEvent(new Event('input')); } } if (inp) inp.focus(); }
});

/* luyện đọc kết quả dịch */
const TRP = {on: false};
const _drawTr = drawTr;
drawTr = function(){
  _drawTr();
  const out = $('#trOut'); if (!out || !TR.res || TR.busy || TR.err) return;
  const items = TR.res.items.filter(it => it.zh && /[一-鿿]/.test(it.zh));
  if (!items.length) return;
  document.querySelectorAll('.trs').forEach((row, i) => { const it = TR.res.items[i]; const act = row.querySelector('.trs-act'); if (act && it && /[一-鿿]/.test(it.zh || '') && !act.querySelector('[data-trp]')) act.insertAdjacentHTML('beforeend', `<button type="button" class="btn sm" data-trp="${i}">🎤 Luyện đọc</button>`); });
  const bar = $('#trBar'); if (bar && !bar.querySelector('[data-trp]')) bar.insertAdjacentHTML('beforeend', `<button type="button" class="btn sm pri" data-trp="all">🎤 Luyện đọc ${items.length > 1 ? 'các câu' : TR.res.mode === 'tu' ? 'từ này' : 'câu này'}</button>`);
  if (TRP.on) out.insertAdjacentHTML('beforeend', `<section class="trp" id="trp"><h3 style="margin:16px 0 8px">Luyện đọc bản dịch</h3><p class="small muted" style="margin:0 0 8px">Nghe mẫu, bấm Nói rồi đọc to. Máy chấm theo từng âm tiết giống mục Luyện nói.</p><div id="spCard"></div></section>`);
  if (TRP.on) drawSpeak();
};
document.addEventListener('click', e => {
  const t = e.target.closest('[data-trp]'); if (!t) return;
  const items = TR.res.items.map((it, i) => ({it, i})).filter(x => x.it.zh && /[一-鿿]/.test(x.it.zh));
  if (!items.length) return;
  const list = items.map(x => { const r = TR.res.mode === 'tu' ? x.it.toks.filter(k => k.han) : null; const zh = r ? r.map(k => k.h).join('') : x.it.zh; const py = r ? trPy(r) : x.it.py; return {src: 'tr', zh, py: py || pyOf(zh), vi: x.it.vi || (TR.res.text || '')}; });
  if (SP.listening) stopSpeak();
  SP.ctx = 'tr'; SP.list = list; SP.result = null; SP.msg = ''; SP.hint = false;
  SP.i = t.dataset.trp === 'all' ? 0 : Math.max(0, items.findIndex(x => x.i === +t.dataset.trp));
  TRP.on = true; drawTr();
  setTimeout(() => { const s = $('#trp'); if (s) s.scrollIntoView({block: 'start', behavior: 'smooth'}); }, 50);
});
