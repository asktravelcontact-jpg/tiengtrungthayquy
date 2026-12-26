/* ===== TỪ ĐIỂN HÁN VIỆT (2026-12-26) =====
   Hai chức năng: (1) Dịch câu: Hán tự -> pinyin, âm bồi, âm Hán Việt, nghĩa từng từ, nghĩa cả câu, nghe đọc
                  (2) Tra từ điển: toàn bộ từ phồn thể của CVDICT, tìm theo chữ Hán, pinyin hoặc nghĩa tiếng Việt
   Dữ liệu: dict/dict.v1.txt + dict/hv.json (dựng bằng dict_src/build_dict.py). */
const DT_FILE = 'dict/dict.v1.txt';
const DT = {sub: 'dich', text: '', q: '', mode: 'auto', lim: 40, sel: null, back: null,
  loaded: false, loading: false, pct: 0, err: '', res: null, mt: {}, mtBusy: false, playing: -1, stop: false};
let DE = null, DBT = null, DBS = null, DHV = null, DPK = null, DVN = null, DVA = null;

function dtLoad(){
  if (DT.loaded) return Promise.resolve();
  if (DT.loadP) return DT.loadP;
  DT.loading = true; DT.err = '';
  const hvP = fetch('dict/hv.json').then(r => r.json()).then(j => { DHV = j; }).catch(() => { DHV = {}; });
  const txtP = fetch(DT_FILE).then(async r => {
    if (!r.ok) throw new Error('http ' + r.status);
    const total = +r.headers.get('content-length') || 0;
    if (!r.body || !r.body.getReader || !total) return r.text();
    const rd = r.body.getReader(); const parts = []; let got = 0;
    for (;;) { const {done, value} = await rd.read(); if (done) break; parts.push(value); got += value.length; DT.pct = Math.min(99, Math.round(got / total * 100)); dtProgress(); }
    const all = new Uint8Array(got); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; }
    return new TextDecoder('utf-8').decode(all);
  });
  DT.loadP = Promise.all([txtP, hvP, getPy()]).then(([txt]) => {
    const lines = txt.split('\n'); DE = []; DBT = new Map(); DBS = new Map();
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i]; if (!ln) continue;
      const a = ln.split('\t');
      const e = {t: a[0], s: a[1] || '', p: a[2], d: a[3] || '', r: DE.length};
      DE.push(e);
      (DBT.get(e.t) || DBT.set(e.t, []).get(e.t)).push(e);
      if (e.s && e.s !== e.t) (DBS.get(e.s) || DBS.set(e.s, []).get(e.s)).push(e);
    }
    DT.loaded = true; DT.loading = false; DT.pct = 100;
  }).catch(err => { DT.loading = false; DT.loadP = null; DT.err = 'Chưa tải được dữ liệu từ điển. Kiểm tra mạng rồi bấm Thử lại.'; });
  return DT.loadP;
}
function dtProgress(){ const b = document.getElementById('dtBar'); if (b) { b.style.width = DT.pct + '%'; const t = document.getElementById('dtPct'); if (t) t.textContent = DT.pct + '%'; } }

/* ---- tiện ích ---- */
const DT_VN_ONLY = /[ăâđêôơưạảãẹẻẽịỉĩọỏõụủũỳỷỹỵýắằẳẵặấầẩẫậếềểễệốồổỗộớờởỡợứừửữựĂÂĐÊÔƠƯ]/i;
const DT_PY_ONLY = /[1-5āǎēěīǐōǒūǔǖǘǚǜüv]/i;
const dtStrip = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const dtNorm = s => s.toLowerCase().normalize('NFC').replace(/\s+/g, ' ').trim();
const dtCourse = h => TR_DICT.get(h) || null;
function dtBest(h){                      /* cách đọc chính của một từ */
  const L = DBT.get(h) || (DBS.get(h) || []).filter(e => e.s === h);
  if (!L || !L.length) return null;
  const low = L.filter(e => !/^[A-ZĀÁǍÀĒÉĚÈŌÓǑÒ]/.test(e.p));
  const pool = low.length ? low : L;
  if (h.length === 1) {
    const want = TR_FIX[h] || (PYM && PYM[h]) || (D.chars[h] && D.chars[h].p);
    const m = want && pool.find(e => e.p === want); if (m) return m;
  }
  return pool[0];
}
/* âm Hán Việt của một chữ theo pinyin */
function dtHvChar(c, syl){
  const course = D.chars[c] && D.chars[c].hv ? D.chars[c].hv.toLowerCase() : '';
  const raw = DHV && DHV[c]; if (!raw) return course;
  const opts = raw.split('|').map(x => { const i = x.indexOf(':'); return [x.slice(0, i), x.slice(i + 1).split(',')]; });
  if (syl) {
    let b = plain(syl).replace(/ü/g, 'u:'); const t = toneOf(syl);
    const keys = [b + t]; if (b === 'er' && t === 5) keys.push('r5');
    const m = opts.find(([k]) => keys.includes(k.toLowerCase())); if (m) return m[1][0];
  }
  const star = opts.find(([k]) => k === '*'); if (star) return star[1][0];
  if (course) return course;
  return opts[0] ? opts[0][1][0] : '';
}
function dtHvWord(h, py){
  const hz = [...h].filter(isHan); const sy = sylls(py || '') || [];
  return hz.map((c, i) => dtHvChar(c, sy.length === hz.length ? sy[i] : null) || '?').join(' ');
}
const dtDefs = d => d.split('/').filter(Boolean);
const dtShort = d => { const x = dtDefs(d).filter(s => !/^LT:/.test(s)); return (x[0] || '') + (x[1] && (x[0] || '').length < 18 ? '; ' + x[1] : ''); };
function dtDefHTML(s){                    /* LT: = lượng từ; [pinyin] trong nghĩa */
  const lt = s.match(/^LT:(.*)$/);
  if (lt) return `<span class="dt-lt">Lượng từ:</span> ${esc(lt[1].replace(/,/g, ', '))}`;
  return esc(s).replace(/\[([^\]]+)\]/g, '<span class="dt-ipy">[$1]</span>');
}

/* ---- (1) tách từ + pinyin cho câu ---- */
const DT_UNK = Math.log(400000);
function dtCost(h){
  const c = dtCourse(h); let best = Infinity;
  const L = DBT.get(h); if (L) best = Math.log(L[0].r + 8);
  const S2 = DBS.get(h); if (S2) best = Math.min(best, Math.log(S2[0].r + 8) + 0.2);
  if (c) best = Math.min(best, Math.log(60));
  if (TR_FIX[h] && h.length > 1) best = Math.min(best, Math.log(60));
  return best;
}
function dtSeg(run){
  const n = run.length; const cost = new Array(n + 1).fill(Infinity), from = new Array(n + 1).fill(0);
  cost[0] = 0;
  for (let i = 0; i < n; i++) {
    if (cost[i] === Infinity) continue;
    for (let L = 1; L <= Math.min(10, n - i); L++) {
      const w = run.slice(i, i + L); let c = dtCost(w);
      if (c === Infinity) { if (L > 1) continue; c = DT_UNK; }
      c += 1.5;                                        /* phạt mỗi lần cắt: ưu tiên từ dài hơn */
      if (cost[i] + c < cost[i + L]) { cost[i + L] = cost[i] + c; from[i + L] = i; }
    }
  }
  const out = []; for (let k = n; k > 0; k = from[k]) out.unshift(run.slice(from[k], k));
  return out;
}
function dtTokens(text){
  const toks = [];
  for (const r of text.match(/[㐀-鿿]+|[^㐀-鿿]+/g) || []) {
    if (!hasHan(r)) { toks.push({h: r, han: false}); continue; }
    for (const w of dtSeg(r)) {
      const c = dtCourse(w); let e = dtBest(w);
      const tradW = e && e.t !== w && e.s === w ? e.t : w;     /* nhập giản thể: đổi sang phồn thể để tra */
      let p = c ? c.p : (TR_FIX[w] || (e ? e.p : ''));
      if (!p) p = [...w].map(ch => TR_FIX[ch] || (PYM && PYM[ch]) || '').reduce((a, x) => a + sylApos(a, x), '');
      toks.push({h: w, t: tradW, p, e, c, han: true, fixed: !!c || !!TR_FIX[w]});
    }
  }
  /* biến điệu 不 / 一 cho từ ngoài giáo trình (từ điển ghi thanh gốc) */
  const flat = []; toks.forEach(t => { if (t.han) { const sy = sylls(t.p); t.sy = sy && sy.length === [...t.h].length ? sy : null; [...t.h].forEach((ch, ci) => flat.push({t, ch, ci})); } });
  flat.forEach((x, k) => {
    if (x.t.fixed || !x.t.sy || (x.ch !== '不' && x.ch !== '一')) return;
    const nx = flat[k + 1]; if (!nx || /[一二三四五六七八九十〇零百千萬兩]/.test(nx.ch)) return;
    const prev = flat[k - 1]; if (x.ch === '一' && prev && /[一二三四五六七八九十第初]/.test(prev.ch)) return;
    const np = nx.t.sy ? nx.t.sy[nx.ci] : ''; const tn = toneOf(np || 'a');
    if (x.ch === '不') x.t.sy[x.ci] = tn === 4 ? 'bú' : 'bù';
    if (x.ch === '一') x.t.sy[x.ci] = tn === 4 ? 'yí' : (tn >= 1 && tn <= 3 ? 'yì' : 'yī');
  });
  toks.forEach(t => { if (t.han && t.sy && !t.fixed) t.p = t.sy.reduce((a, x) => a + sylApos(a, x), ''); if (t.han) t.hv = dtHvWord(t.t || t.h, t.p); });
  return toks;
}
const dtMean = t => t.c ? t.c.m : t.e ? dtShort(t.e.d) : '';

async function dtRun(){
  const text = DT.text.trim(); if (!text) return;
  if (!hasHan(text)) { DT.res = {err: 'Mục này dịch từ chữ Hán sang pinyin và tiếng Việt. Hãy nhập chữ Hán (phồn thể hoặc giản thể). Muốn dịch tiếng Việt sang tiếng Trung, dùng mục Dịch Trung - Việt.'}; drawDt(); return; }
  await dtLoad(); if (!DT.loaded) { drawDt(); return; }
  const sents = splitSents(text, true).slice(0, 40);
  DT.res = {items: sents.map(s => { const toks = dtTokens(s); return {zh: s, toks, py: trPy(toks), hv: toks.filter(t => t.han).map(t => t.hv).join(' ')}; }), open: new Set()};
  dtHist('dt-hist', text); drawDt(); dtTranslateAll();
}
async function dtTranslateAll(){
  const R = DT.res; if (!R || !R.items) return;
  R.mtErr = ''; R.mtBusy = true; drawDtMt();
  try {
    const sample = await trSampleP;
    if (sample) {
      const j = await claudeTranslate(sample, R.items.map(i => i.zh).join(''), true, R.items.length > 1 ? 'doan' : 'cau');
      const vi = j.items.map(x => String(x.vi || ''));
      if (vi.length === R.items.length) R.items.forEach((it, i) => { it.vi = vi[i]; });
      else R.items.forEach((it, i) => { it.vi = i === 0 ? vi.join(' ') : ''; });
      R.engine = 'Claude';
    } else {
      const vi = await pool(R.items, 3, it => mtText(it.zh, 'zh-TW', 'vi'));
      R.items.forEach((it, i) => { it.vi = vi[i]; }); R.engine = 'máy dịch MyMemory';
    }
  } catch (e) {
    R.mtErr = e && e.code === 'quota' ? 'Máy dịch miễn phí đã hết lượt hôm nay, nên chưa có nghĩa cả câu. Nghĩa từng từ bên dưới vẫn dùng được.'
      : 'Chưa lấy được nghĩa cả câu (kiểm tra mạng). Nghĩa từng từ bên dưới vẫn dùng được.';
  }
  R.mtBusy = false; if (DT.res === R) drawDt();
}
function dtHist(k, t){ let h = []; try { h = JSON.parse(lsGet(k) || '[]'); } catch (e) {} h = [t].concat(h.filter(x => x !== t)).slice(0, 8); lsSet(k, JSON.stringify(h)); }
const dtHistGet = k => { try { return JSON.parse(lsGet(k) || '[]'); } catch (e) { return []; } };
async function dtReadAll(){
  const R = DT.res; if (!R || !R.items) return;
  DT.stop = false;
  for (let i = 0; i < R.items.length; i++) {
    if (DT.stop) break;
    DT.playing = i; dtMarkPlaying();
    await say(R.items[i].zh, {queue: false});
    await new Promise(r => setTimeout(r, 250));
  }
  DT.playing = -1; dtMarkPlaying();
}
function dtStop(){ DT.stop = true; DT.playing = -1; try { speechSynthesis.cancel(); } catch (e) {} try { stopClip(); } catch (e) {} dtMarkPlaying(); }
function dtMarkPlaying(){
  document.querySelectorAll('.dts').forEach((el, i) => el.classList.toggle('speaking', i === DT.playing));
  const b = document.getElementById('dtReadBtn'); if (b) { b.textContent = DT.playing >= 0 ? 'Dừng đọc' : (DT.res && DT.res.items && DT.res.items.length > 1 ? 'Nghe cả đoạn' : 'Nghe câu'); b.dataset.dt = DT.playing >= 0 ? 'stop' : 'readAll'; }
}

/* ---- (2) tra từ điển ---- */
function dtDetect(q){
  if (hasHan(q)) return 'han';
  if (DT_VN_ONLY.test(q)) return 'vi';
  if (DT_PY_ONLY.test(q) && dtPyQuery(q)) return 'py';
  return dtPyQuery(q) ? 'py' : 'vi';
}
function dtPyQuery(q){                   /* -> [{b, t}] hoặc null */
  const out = [];
  const s = q.toLowerCase().replace(/v/g, 'ü').replace(/u:/g, 'ü');
  for (const m of s.matchAll(/([a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü']+)([1-5])?/g)) {
    const segs = segWord(m[1].replace(/'/g, '')); if (!segs) return null;
    segs.forEach((x, i) => { const tm = toneOf(x); out.push({b: plain(x), t: tm !== 5 ? tm : (i === segs.length - 1 && m[2] ? +m[2] : null)}); });
  }
  if (!out.length || s.replace(/[\s'1-5]/g, '').replace(/[^a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/g, '') !== s.replace(/[\s'1-5]/g, '')) return null;
  return out;
}
function dtSearch(q, mode){
  q = q.trim(); if (!q) return null;
  const kind = mode === 'auto' ? dtDetect(q) : mode;
  const A = [], B = [], C = [], seen = new Set();
  const push = (arr, e) => { if (!seen.has(e)) { seen.add(e); arr.push(e); } };
  if (kind === 'han') {
    const qh = q.replace(/[^㐀-鿿]/g, ''); if (!qh) return {kind, list: []};
    (DBT.get(qh) || []).forEach(e => push(A, e)); (DBS.get(qh) || []).forEach(e => push(A, e));
    for (const e of DE) { if (seen.has(e)) continue; if (e.t.startsWith(qh) || (e.s && e.s.startsWith(qh))) push(B, e); else if (qh.length > 0 && (e.t.includes(qh) || (e.s && e.s.includes(qh)))) push(C, e); }
    if (!A.length && qh.length > 1) { dtSeg(qh).forEach(w => (DBT.get(w) || DBS.get(w) || []).forEach(e => push(A, e))); }
  } else if (kind === 'py') {
    const qs = dtPyQuery(q); if (!qs) return {kind, list: []};
    if (!DPK) DPK = DE.map(e => plain(e.p).replace(/[^a-zü]/g, ''));
    const qk = qs.map(x => x.b).join('');
    const toneOk = e => { if (!qs.some(x => x.t)) return true; const sy = sylls(e.p); if (!sy) return false; return qs.every((x, i) => !x.t || (sy[i] && toneOf(sy[i]) === x.t)); };
    for (let i = 0; i < DE.length; i++) { const k = DPK[i]; if (k === qk) push(toneOk(DE[i]) ? A : C, DE[i]); else if (k.startsWith(qk) && B.length < 400) { if (toneOk(DE[i])) push(B, DE[i]); } }
    if (!A.length) { A.push(...C); C.length = 0; }     /* thanh gõ vào khác từ điển (ví dụ thanh nhẹ): vẫn hiện từ cùng âm */
  } else {
    const plainQ = !DT_VN_ONLY.test(q) && !/[áàéèíìóòúù]/i.test(q);
    const nq = plainQ ? dtStrip(q) : dtNorm(q);
    if (plainQ && !DVA) DVA = DE.map(e => dtStrip(e.d));
    if (!plainQ && !DVN) DVN = DE.map(e => e.d.toLowerCase().normalize('NFC'));
    const H = plainQ ? DVA : DVN;
    const reW = new RegExp('(^|[^\\p{L}])' + nq.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^\\p{L}])', 'u');
    for (let i = 0; i < DE.length; i++) {
      const h = H[i]; if (!h.includes(nq)) continue;
      const segs = h.split(/[/;]/).map(x => x.replace(/\(.*?\)/g, '').trim());
      if (segs.includes(nq)) push(A, DE[i]); else if (segs.some(x => x.startsWith(nq + ' ') || reW.test(x) && x.length < nq.length + 12)) push(B, DE[i]); else if (reW.test(h)) push(C, DE[i]);
    }
    const cr = e => dtCourse(e.t) ? 0 : 1;                /* từ trong giáo trình lên trước */
    A.sort((x, y) => cr(x) - cr(y) || x.r - y.r);
  }
  return {kind, list: A.concat(B, C)};
}

/* ---- giao diện ---- */
const DT_SAMPLES = {dich: ['你週末想做什麼？', '這家牛肉麵真好吃，可是有一點辣。', '我們明天早上一起去圖書館看書，好不好？'],
  tra: ['學', '電影院', 'xuéshēng', 'ni hao', 'cảm ơn', 'bệnh viện']};
function vDict(app){
  if (!DT.loaded && !DT.loading && !DT.err) dtLoad().then(() => { if (curTab() === 'tu-dien') drawDt(); });
  const seg = (k, opts, cur) => `<div class="seg" role="group">${opts.map(([v, n]) => `<button type="button" data-dt="${k}" data-v="${v}" aria-pressed="${cur === v}">${n}</button>`).join('')}</div>`;
  app.innerHTML = `<div class="eyebrow">Công cụ</div><h2 class="pg">Từ điển Hán Việt</h2>
  <p class="lead">Hai chức năng: <b>Dịch câu</b> chuyển chữ Hán sang pinyin, âm bồi, âm Hán Việt và nghĩa tiếng Việt, có nghe đọc. <b>Tra từ điển</b> gồm hơn 122.000 từ phồn thể, mỗi từ có pinyin, âm Hán Việt và nghĩa tiếng Việt.</p>
  <div class="dt-tabs">${seg('sub', [['dich', 'Dịch câu → pinyin, nghĩa'], ['tra', 'Tra từ điển']], DT.sub)}</div>
  <div id="dtMain"></div>
  <p class="small muted dt-credit">Dữ liệu từ điển: CVDICT của Phong Phan (giấy phép CC BY-SA 4.0), dịch từ CC-CEDICT; âm Hán Việt theo pinyin: hanviet-pinyin-wordlist (MIT). Nghĩa trong CVDICT được dịch tự động rồi rà soát, có thể còn sai sót. Từ có nhãn "Bài ..." lấy nghĩa và pinyin theo giáo trình.</p>`;
  app.onclick = dtClick;
  app.onkeydown = e => { if (e.target.id === 'dtText' && e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); dtGo(); } if (e.target.id === 'dtQ' && e.key === 'Enter') { e.preventDefault(); e.target.blur(); } };
  app.oninput = e => {
    if (e.target.id === 'dtText') { DT.text = e.target.value; const c = document.getElementById('dtCount'); if (c) c.textContent = DT.text.length + '/2000'; }
    if (e.target.id === 'dtQ') { DT.q = e.target.value; DT.lim = 40; DT.sel = null; clearTimeout(DT.tm); DT.tm = setTimeout(drawDtList, 220); }
  };
  drawDt();
}
function dtGo(){ dtStop(); DT.res = null; dtRun(); }
function dtClick(e){
  const b = e.target.closest('[data-dt]'); if (!b) return;
  const k = b.dataset.dt, v = b.dataset.v;
  if (k === 'sub') { DT.sub = v; dtStop(); render(); }
  else if (k === 'go') dtGo();
  else if (k === 'try') { if (DT.sub === 'dich') { DT.text = v; render(); dtGo(); } else { DT.q = v; DT.sel = null; DT.lim = 40; render(); } }
  else if (k === 'clear') { if (DT.sub === 'dich') { DT.text = ''; DT.res = null; dtStop(); render(); const t = document.getElementById('dtText'); if (t) t.focus(); } else { DT.q = ''; DT.sel = null; render(); const t = document.getElementById('dtQ'); if (t) t.focus(); } }
  else if (k === 'mode') { DT.mode = v; DT.lim = 40; DT.sel = null; drawDt(); }
  else if (k === 'more') { DT.lim += 60; drawDtList(); }
  else if (k === 'open') { if (DT.q.trim()) dtHist('dt-qhist', DT.q.trim()); DT.back = window.scrollY; DT.sel = v; drawDtList(); const m = document.getElementById('dtMain'); if (m) m.scrollIntoView({block: 'start'}); }
  else if (k === 'back') { DT.sel = null; drawDtList(); if (DT.back != null) window.scrollTo(0, DT.back); }
  else if (k === 'look') { DT.sub = 'tra'; DT.q = v; DT.sel = v; DT.mode = 'auto'; dtStop(); render(); window.scrollTo(0, 0); }
  else if (k === 'readAll') dtReadAll();
  else if (k === 'stop') dtStop();
  else if (k === 'vi') { if (typeof sayVi2 === 'function') sayVi2(v); else sayVi(v); }
  else if (k === 'words') { const i = +v; const o = DT.res.open; o.has(i) ? o.delete(i) : o.add(i); drawDt(); }
  else if (k === 'retry') { DT.err = ''; render(); }
  else if (k === 'mt') dtTranslateAll();
  else if (k === 'copy') { const R = DT.res; const t = R.items.map(i => i.zh + '\n' + i.py + '\n' + (i.vi || '')).join('\n\n'); try { navigator.clipboard.writeText(t).then(() => { b.textContent = 'Đã chép'; }); } catch (err) {} }
}
function dtLoadingHTML(){
  if (DT.err) return `<div class="fb no">${esc(DT.err)} <button type="button" class="btn sm" data-dt="retry">Thử lại</button></div>`;
  return `<div class="card dt-load"><div class="row" style="justify-content:space-between"><span>Đang tải từ điển (khoảng 4 MB, chỉ tải lần đầu)…</span><b id="dtPct">${DT.pct}%</b></div><div class="dt-prog"><div id="dtBar" style="width:${DT.pct}%"></div></div></div>`;
}
function drawDt(){
  const m = document.getElementById('dtMain'); if (!m) return;
  if (DT.sub === 'dich') {
    m.innerHTML = `<section class="card tr-in">
      <label class="tr-lbl" for="dtText">Chữ Hán (cụm từ, câu hoặc đoạn)</label>
      <textarea id="dtText" class="tr-ta" rows="3" maxlength="2000" placeholder="Dán hoặc gõ chữ Hán, ví dụ: 我們明天一起去看電影吧！" spellcheck="false" lang="zh-Hant">${esc(DT.text)}</textarea>
      <div class="row" style="justify-content:space-between;gap:10px">
        <div class="row tr-try" style="gap:6px"><span class="small muted">Thử:</span>${DT_SAMPLES.dich.map(s => `<button type="button" class="chip" data-dt="try" data-v="${esc(s)}">${esc(s.length > 16 ? s.slice(0, 15) + '…' : s)}</button>`).join('')}</div>
        <div class="row" style="gap:8px"><span class="small muted" id="dtCount">${DT.text.length}/2000</span>
          <button type="button" class="btn" data-dt="clear">Xóa</button>
          <button type="button" class="btn pri" data-dt="go">Dịch</button></div>
      </div>
      ${dtHistGet('dt-hist').length ? `<div class="row tr-hist" style="gap:6px"><span class="small muted">Gần đây:</span>${dtHistGet('dt-hist').map(s => `<button type="button" class="chip" data-dt="try" data-v="${esc(s)}">${esc(s.length > 14 ? s.slice(0, 13) + '…' : s)}</button>`).join('')}</div>` : ''}
    </section>
    <div class="row tr-tg">
      <label class="toggle"><input type="checkbox" data-act="tg" data-k="py" ${S.py ? 'checked' : ''}> Pinyin</label>
      <label class="toggle"><input type="checkbox" data-act="tg" data-k="ab" ${S.ab ? 'checked' : ''}> Âm bồi</label>
      <label class="toggle"><input type="checkbox" data-act="tg" data-k="tone" ${S.tone ? 'checked' : ''}> Màu thanh</label>
    </div>
    <div id="dtOut" aria-live="polite"></div>`;
    drawDtOut();
  } else {
    m.innerHTML = `<section class="card tr-in">
      <label class="tr-lbl" for="dtQ">Tìm theo chữ Hán, pinyin hoặc nghĩa tiếng Việt</label>
      <div class="dt-qrow"><input id="dtQ" class="tr-ta one" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Ví dụ: 學生, xuesheng, xue2sheng1, học sinh" value="${esc(DT.q)}">
        <button type="button" class="btn" data-dt="clear">Xóa</button></div>
      <div class="row" style="justify-content:space-between;gap:10px">
        <div class="seg" role="group">${[['auto', 'Tự nhận'], ['han', 'Chữ Hán'], ['py', 'Pinyin'], ['vi', 'Tiếng Việt']].map(([v, n]) => `<button type="button" data-dt="mode" data-v="${v}" aria-pressed="${DT.mode === v}">${n}</button>`).join('')}</div>
        <div class="row tr-try" style="gap:6px"><span class="small muted">Thử:</span>${DT_SAMPLES.tra.map(s => `<button type="button" class="chip" data-dt="try" data-v="${esc(s)}">${esc(s)}</button>`).join('')}</div>
      </div>
      ${dtHistGet('dt-qhist').length ? `<div class="row tr-hist" style="gap:6px"><span class="small muted">Đã tra:</span>${dtHistGet('dt-qhist').map(s => `<button type="button" class="chip" data-dt="try" data-v="${esc(s)}">${esc(s)}</button>`).join('')}</div>` : ''}
    </section>
    <div class="row tr-tg">
      <label class="toggle"><input type="checkbox" data-act="tg" data-k="ab" ${S.ab ? 'checked' : ''}> Âm bồi</label>
      <label class="toggle"><input type="checkbox" data-act="tg" data-k="tone" ${S.tone ? 'checked' : ''}> Màu thanh</label>
    </div>
    <div id="dtList" aria-live="polite"></div>`;
    drawDtList();
  }
}
/* ---- kết quả dịch câu ---- */
function dtWordChip(t){
  const m = dtMean(t);
  return `<div class="tr-w dt-w">
    <button type="button" class="dt-wsay" data-act="say" data-text="${esc(t.h)}" title="Nghe ${esc(t.h)}">
      <span class="zh">${zhHTML(t.h, t.p)}</span><span class="py small">${pyHTML(t.p)}</span>${abHTML(t.p)}
      <span class="small dt-hv">${esc(t.hv)}</span>
      <span class="small tr-m">${m ? esc(m) : '<span class="muted">chưa có trong từ điển</span>'}</span></button>
    <span class="tr-src">${t.c ? 'Bài ' + t.c.L : t.e ? 'từ điển' : ''}${t.e || t.c ? ` · <button type="button" class="dt-look" data-dt="look" data-v="${esc(t.t || t.h)}">Tra chi tiết</button>` : ''}</span></div>`;
}
function dtSentHTML(it, i, many){
  const R = DT.res; const open = !many || R.open.has(i);
  return `<div class="trs dts ${DT.playing === i ? 'speaking' : ''}">
    ${many ? `<span class="trn">${i + 1}</span>` : ''}
    <div class="trs-body">
      <div class="tr-zh zh">${zhHTML(it.zh, it.py)}</div>
      <div class="py tr-py">${pyHTML(it.py)}</div>
      <div class="tr-ab">${abHTML(it.py)}</div>
      <div class="dt-hvline"><span class="dt-lbl">Hán Việt</span> ${esc(it.hv)}</div>
      <div class="tr-vi">${it.vi ? `<span class="dt-lbl">Nghĩa</span> ${esc(it.vi)}` : R.mtBusy ? '<span class="muted">Đang dịch nghĩa cả câu…</span>' : ''}</div>
      ${open ? `<div class="tr-words">${it.toks.filter(t => t.han).map(dtWordChip).join('')}</div>` : ''}
    </div>
    <div class="trs-act">${playBtn(it.zh, 'Nghe câu tiếng Trung')}
      ${it.vi && (findViVoice() || (typeof sayVi2 === 'function')) ? `<button type="button" class="play vi-play" data-dt="vi" data-v="${esc(it.vi)}" aria-label="Nghe nghĩa tiếng Việt" title="Nghe tiếng Việt">${trIcon(IC_SPK)}</button>` : ''}
      ${many ? `<button type="button" class="btn sm" data-dt="words" data-v="${i}" aria-expanded="${open}">${open ? 'Ẩn từ' : 'Từng từ'}</button>` : ''}</div>
  </div>`;
}
function drawDtMt(){ if (DT.sub === 'dich') drawDtOut(); }
function drawDtOut(){
  const out = document.getElementById('dtOut'); if (!out) return;
  const R = DT.res;
  if (!R) {
    if (DT.loading || DT.err) { out.innerHTML = dtLoadingHTML(); return; }
    out.innerHTML = `<div class="note">Gõ hoặc dán chữ Hán rồi bấm <b>Dịch</b> (hoặc Ctrl/⌘ + Enter). Kết quả gồm pinyin tô màu thanh, âm bồi, âm Hán Việt, nghĩa cả câu và nghĩa từng từ. Bấm vào từ để nghe, bấm <b>Tra chi tiết</b> để xem đủ nghĩa trong từ điển.</div>`; return;
  }
  if (R.err) { out.innerHTML = `<div class="fb no">${esc(R.err)}</div>`; return; }
  const many = R.items.length > 1;
  out.innerHTML = `<div class="${trCls()}">
    <div class="row tr-bar"><span class="small muted">${R.items.length} câu · pinyin theo giáo trình và từ điển${R.engine ? ' · nghĩa cả câu: ' + esc(R.engine) : ''}</span>
      <div class="row" style="gap:8px"><button type="button" class="btn sm" id="dtReadBtn" data-dt="${DT.playing >= 0 ? 'stop' : 'readAll'}">${DT.playing >= 0 ? 'Dừng đọc' : many ? 'Nghe cả đoạn' : 'Nghe câu'}</button>
      <button type="button" class="btn sm" data-dt="copy">${trIcon(IC_COPY)} Chép kết quả</button></div></div>
    ${R.mtErr ? `<div class="fb no small">${esc(R.mtErr)} <button type="button" class="btn sm" data-dt="mt">Thử lại</button></div>` : ''}
    <div class="stack">${R.items.map((it, i) => dtSentHTML(it, i, many)).join('')}</div>
    <p class="small muted">Lưu ý: nghĩa cả câu do máy dịch nên có thể chưa tự nhiên; pinyin của từ trong giáo trình theo cách đọc Đài Loan, từ ngoài giáo trình theo từ điển (đã đổi biến điệu 不, 一).</p>
  </div>`;
}
/* ---- kết quả tra ---- */
function dtRowHTML(e){
  const c = dtCourse(e.t);
  return `<button type="button" class="dt-row" data-dt="open" data-v="${esc(e.t)}">
    <span class="dt-rzh zh">${zhHTML(e.t, e.p)}${e.s ? `<span class="dt-simp">${esc(e.s)}</span>` : ''}</span>
    <span class="dt-rmid"><span class="py">${pyHTML(e.p)}</span> ${abHTML(e.p)} <span class="dt-hv small">${esc(dtHvWord(e.t, e.p))}</span>${c ? ` <span class="chip acc sm">Bài ${c.L}</span>` : ''}
      <span class="dt-rdef">${esc(dtDefs(e.d).filter(s => !/^LT:/.test(s)).slice(0, 3).join('; '))}</span></span></button>`;
}
function drawDtList(){
  const el = document.getElementById('dtList'); if (!el) return;
  el.className = trCls();
  if (!DT.loaded) { el.innerHTML = dtLoadingHTML(); return; }
  if (DT.sel) { el.innerHTML = dtEntryHTML(DT.sel); return; }
  const q = DT.q.trim();
  if (!q) {
    el.innerHTML = `<div class="note">Gõ chữ Hán (phồn thể hoặc giản thể), pinyin (có dấu, có số hoặc không dấu, ví dụ <b>xuesheng</b>) hoặc nghĩa tiếng Việt (có dấu hoặc không dấu). Kết quả xếp từ thông dụng lên trước.</div>
    <section class="card"><h3>Từ thông dụng</h3><div class="dt-list">${DE.filter(e => e.t.length > 1 && !/^[A-ZĀÁǍÀĒÉĚÈŌÓǑÒ]/.test(e.p)).slice(0, 24).map(dtRowHTML).join('')}</div></section>`;
    return;
  }
  const r = dtSearch(q, DT.mode);
  const kindName = {han: 'chữ Hán', py: 'pinyin', vi: 'nghĩa tiếng Việt'}[r.kind];
  const other = DT.mode === 'auto' && r.kind === 'py' ? `<button type="button" class="btn sm" data-dt="mode" data-v="vi">Tìm "${esc(q)}" theo nghĩa tiếng Việt</button>` : DT.mode === 'auto' && r.kind === 'vi' && dtPyQuery(q) ? `<button type="button" class="btn sm" data-dt="mode" data-v="py">Tìm theo pinyin</button>` : '';
  el.innerHTML = `<div class="row tr-bar"><span class="small muted">Tìm theo ${kindName} · ${r.list.length >= 400 ? 'hơn 400' : r.list.length} kết quả</span>${other}</div>
    ${r.list.length ? `<div class="dt-list">${r.list.slice(0, DT.lim).map(dtRowHTML).join('')}</div>
    ${r.list.length > DT.lim ? `<div class="row" style="justify-content:center;margin-top:12px"><button type="button" class="btn" data-dt="more">Xem thêm</button></div>` : ''}`
    : `<div class="note">Không tìm thấy "${esc(q)}". Thử bỏ bớt chữ, gõ pinyin không dấu, hoặc chọn kiểu tìm khác.</div>`}`;
}
function dtEntryHTML(h){
  let L = DBT.get(h) || [];
  if (!L.length) { const s = DBS.get(h); if (s && s.length) { h = s[0].t; L = DBT.get(h) || s; } }
  const c = dtCourse(h);
  const chars = [...h].filter(isHan);
  const head = L[0] || {t: h, p: c ? c.p : '', d: '', s: ''};
  const comp = h.length <= 4 ? DE.filter(e => e.t !== h && e.t.includes(h)).slice(0, 18) : [];
  const readings = (c ? [{t: h, p: c.p, d: c.m, s: '', course: true}] : []).concat(L);
  return `<div class="row tr-bar"><button type="button" class="btn sm" data-dt="back">← Kết quả tìm</button><span class="small muted">${L.length} cách đọc trong từ điển</span></div>
  <section class="card tr-word dt-entry ${trCls()}">
    <div class="tr-word-top">
      <div class="tr-big zh">${zhHTML(h, head.p)}</div>
      <div class="stack" style="gap:4px;min-width:0">
        ${head.s ? `<div class="small muted">Giản thể: <b class="zh" style="color:var(--ink)">${esc(head.s)}</b></div>` : ''}
        <div class="small muted">Hán Việt: <b style="color:var(--ink)">${esc(dtHvWord(h, head.p))}</b></div>
        <div class="row" style="gap:6px">${c ? `<span class="chip acc">Bài ${c.L}${c.pos ? ' · ' + esc(c.pos) : ''}</span>` : '<span class="chip">ngoài giáo trình</span>'}</div>
      </div>
      <div class="trs-act">${playBtn(h, 'Nghe ' + h)}</div>
    </div>
    ${readings.map(e => `<div class="dt-read">
      <div class="row" style="gap:10px;align-items:center">${playBtn(h, 'Nghe ' + h)}<span class="py" style="font-size:20px">${pyHTML(e.p)}</span> ${abHTML(e.p)} <span class="dt-hv small">${esc(dtHvWord(h, e.p))}</span>${e.course ? ' <span class="chip acc sm">nghĩa trong giáo trình</span>' : ''}</div>
      <ol class="dt-defs">${(e.course ? [e.d] : dtDefs(e.d)).map(s => `<li>${dtDefHTML(s)}</li>`).join('')}</ol></div>`).join('')}
    ${chars.length > 1 ? `<div><span class="eyebrow">Từng chữ</span><div class="row" style="gap:8px;margin-top:6px">${chars.map((ch, i) => { const sy = sylls(head.p) || []; const p = sy.length === chars.length ? sy[i] : ((PYM && PYM[ch]) || ''); return `<button type="button" class="comp" data-dt="look" data-v="${ch}"><b>${ch}</b><span>${esc(p)} · ${esc(dtHvChar(ch, p))}</span></button>`; }).join('')}</div></div>` : ''}
    ${chars.length === 1 && D.chars[h] ? `<div><button type="button" class="btn sm" data-act="char" data-c="${h}">Xem bộ thủ, nét viết của ${h}</button></div>` : ''}
  </section>
  ${comp.length ? `<section class="card"><h3>Từ ghép có chữ ${esc(h)}</h3><div class="dt-list">${comp.map(dtRowHTML).join('')}</div></section>` : ''}`;
}
TAB_ICON['tu-dien'] = '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M9 7h7"/><path d="M9 11h5"/>';
window.__DT = () => ({DT, dtMean, D, audKey});
