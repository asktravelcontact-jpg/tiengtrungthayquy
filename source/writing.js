/* ================= LUYỆN VIẾT (Hán tự, bộ thủ, nét bút) ================= */
const WV = {sub: 'rules', c: null, mode: 'trace', strict: false, pencil: false, warm: 0, rStroke: 0, test: null, board: '永', boardGuide: true, boardGrid: 'mi', rad: null};
try { const sv = JSON.parse(localStorage.getItem('ddA1.wv') || '{}'); if (sv.pencil != null) WV.pencil = sv.pencil; if (sv.strict != null) WV.strict = sv.strict; } catch (e) {}
const wvSave = () => { try { localStorage.setItem('ddA1.wv', JSON.stringify({pencil: WV.pencil, strict: WV.strict})); } catch (e) {} };
S.wr = S.wr || {}; S.wrBad = S.wrBad || [];
const RAD214 = D.rad214 || [];
const RADMAP = {}; RAD214.forEach(r => { RADMAP[r.c] = r; if (r.v) RADMAP[r.v] = RADMAP[r.v] || r; });
const VAR2K = {'亻':'人','氵':'水','扌':'手','忄':'心','艹':'艸','辶':'辵','刂':'刀','灬':'火','礻':'示','衤':'衣','糹':'糸','釒':'金','飠':'食','訁':'言','犭':'犬','⺮':'竹','罒':'网','王':'玉','⺼':'肉','覀':'襾','攵':'攴','耂':'老','户':'戶','母':'毋','乚':'乙','⺀':'冫','⻊':'足','阝':'阜'};
function a1CountForK(k){ let n = 0; for (const r in radGroups) { const kk = VAR2K[r] || r; if (kk === k || (k === '邑' && r === '阝' && false)) n += radGroups[r].length; } return n; }

const BASIC = [
  ['一', 0, 'Ngang (橫)', 'Từ trái sang phải, hơi nghiêng lên.'],
  ['丨', 0, 'Sổ (豎)', 'Từ trên xuống dưới, thẳng.'],
  ['丿', 0, 'Phẩy (撇)', 'Từ trên phải xuống dưới trái.'],
  ['八', 1, 'Mác (捺)', 'Từ trên trái xuống dưới phải, cuối nét đè mạnh rồi nhấc.'],
  ['丶', 0, 'Chấm (點)', 'Chấm nhỏ từ trên xuống, hơi nghiêng phải.'],
  ['打', 2, 'Hất (提)', 'Từ dưới trái hất lên trên phải (nét thứ 3 của 扌).'],
  ['口', 1, 'Gập (折)', 'Ngang rồi gập xuống sổ trong một nét.'],
  ['亅', 0, 'Móc (鉤)', 'Sổ xuống rồi móc lên ở cuối nét.'],
];
const RULES = [
  ['Ngang trước, sổ sau', ['十', '下']],
  ['Phẩy trước, mác sau', ['八', '人']],
  ['Trên trước, dưới sau', ['三', '足']],
  ['Trái trước, phải sau', ['紅', '你']],
  ['Ngoài trước, trong sau', ['月', '用']],
  ['Vào trước, đóng sau', ['國', '四']],
  ['Giữa trước, hai bên sau', ['小', '水']],
  ['Bộ 辶 và 廴 viết sau cùng', ['這', '建']],
];
const WARM = [
  {name: 'Ngang', tip: 'Kéo từ trái sang phải', lines: () => [0.2, 0.4, 0.6, 0.8].map(y => [[0.1, y], [0.9, y]])},
  {name: 'Sổ', tip: 'Kéo từ trên xuống', lines: () => [0.15, 0.32, 0.5, 0.68, 0.85].map(x => [[x, 0.1], [x, 0.9]])},
  {name: 'Phẩy', tip: 'Từ trên phải xuống dưới trái', lines: () => [0.25, 0.5, 0.75].map(x => Array.from({length: 12}, (_, i) => { const t = i / 11; return [x + 0.15 - 0.3 * t - 0.05 * t * t, 0.15 + 0.7 * t]; }))},
  {name: 'Mác', tip: 'Từ trên trái xuống dưới phải', lines: () => [0.25, 0.5, 0.75].map(x => Array.from({length: 12}, (_, i) => { const t = i / 11; return [x - 0.15 + 0.3 * t, 0.15 + 0.7 * t]; }))},
  {name: 'Răng cưa', tip: 'Đi lên xuống liên tục, không nhấc bút', lines: () => [0.25, 0.5, 0.75].map(y => Array.from({length: 9}, (_, i) => [0.1 + 0.1 * i, y + (i % 2 ? -0.08 : 0.08)]))},
  {name: 'Gập', tip: 'Ngang rồi gập xuống trong một nét', lines: () => [[0.12, 0.2], [0.42, 0.2], [0.72, 0.2]].flatMap(([x, y]) => [[[x, y], [x + 0.2, y], [x + 0.2, y + 0.55]]])},
  {name: 'Sóng', tip: 'Uốn lượn đều tay', lines: () => [0.25, 0.5, 0.75].map(y => Array.from({length: 40}, (_, i) => { const t = i / 39; return [0.1 + 0.8 * t, y + 0.07 * Math.sin(t * Math.PI * 4)]; }))},
  {name: 'Xoắn ốc', tip: 'Đi từ ngoài vào trong', lines: () => [Array.from({length: 120}, (_, i) => { const t = i / 119; const a = t * Math.PI * 6; const r = 0.4 * (1 - t) + 0.03; return [0.5 + r * Math.cos(a), 0.5 + r * Math.sin(a)]; })]},
];

/* ---------- vẽ chữ từ dữ liệu nét ---------- */
function strokeSVG(data, upto, opt){
  opt = opt || {};
  const n = data.strokes.length; const k = upto == null ? n : upto;
  const paths = data.strokes.map((p, i) => i < k ? `<path d="${p}" fill="${i === k - 1 && opt.hl ? 'var(--accent)' : (opt.color || 'var(--ink)')}"/>` : (opt.ghost ? `<path d="${p}" fill="var(--line)"/>` : '')).join('');
  return `<svg viewBox="0 0 1024 1024" aria-hidden="true"><g transform="translate(0,900) scale(1,-1)">${paths}</g></svg>`;
}
function fillSteps(){
  const els = document.querySelectorAll('[data-steps]'); if (!els.length) return;
  getStrokes().then(dd => els.forEach(el => {
    const d = dd[el.dataset.steps]; if (!d) { el.textContent = el.dataset.steps; return; }
    el.innerHTML = d.strokes.map((_, i) => `<span class="stp">${strokeSVG(d, i + 1, {ghost: true, hl: true})}</span>`).join('');
  })).catch(() => {});
}

/* ---------- chặn tay khi chỉ dùng bút ---------- */
function guardPencil(el){
  const blockTouch = e => { if (!WV.pencil) return; const t = e.touches && e.touches[0]; if (t && t.touchType && t.touchType !== 'stylus') { e.stopPropagation(); e.preventDefault(); } };
  const blockPtr = e => { if (WV.pencil && e.pointerType === 'touch') { e.stopPropagation(); e.preventDefault(); } };
  ['touchstart', 'touchmove'].forEach(ev => el.addEventListener(ev, blockTouch, {capture: true, passive: false}));
  ['pointerdown', 'pointermove'].forEach(ev => el.addEventListener(ev, blockPtr, {capture: true}));
}

/* ---------- khung viết chấm điểm (HanziWriter quiz) ---------- */
let wvWriter = null;
function mountQuiz(c, mode, onDone){
  const box = $('#wvBox'); if (!box) return;
  const hw = box.querySelector('.hw'); hw.innerHTML = '';
  guardPencil(box);
  const size = hw.clientWidth || 320;
  const msg = $('#wvMsg'); const res = $('#wvRes'); if (res) res.innerHTML = '';
  if (!window.HanziWriter) { hw.innerHTML = `<div class="fallback">${c}</div>`; if (msg) msg.textContent = 'Không tải được bộ chấm nét. Kiểm tra kết nối mạng.'; return; }
  const misses = {};
  wvWriter = HanziWriter.create(hw, c, {
    width: size, height: size, padding: Math.round(size * 0.06), showCharacter: false, showOutline: mode === 'trace',
    strokeColor: cssVar('--ink'), outlineColor: cssVar('--line'), drawingColor: cssVar('--ink'), highlightColor: cssVar('--accent'), radicalColor: null,
    drawingWidth: Math.max(10, Math.round(size / 26)), strokeAnimationSpeed: 1.1, delayBetweenStrokes: 180,
    charDataLoader: (ch, onLoad, onErr) => getStrokes().then(d => d[ch] ? onLoad(d[ch]) : onErr()).catch(onErr)
  });
  const start = () => wvWriter.quiz({
    leniency: WV.strict ? 0.75 : 1.1,
    showHintAfterMisses: mode === 'trace' ? 1 : mode === 'look' ? 2 : 3,
    highlightOnComplete: true,
    onMistake: s => { misses[s.strokeNum] = (misses[s.strokeNum] || 0) + 1; if (msg) msg.innerHTML = `<span class="no">✗ Nét ${s.strokeNum + 1} chưa đúng</span> · viết lại nét này theo đúng hướng${s.mistakesOnStroke >= 2 ? ' (đã hiện gợi ý)' : ''}`; },
    onCorrectStroke: s => { if (msg) msg.innerHTML = `<span class="ok">✓ Nét ${s.strokeNum + 1}</span> · còn ${s.strokesRemaining} nét`; },
    onComplete: s => {
      getStrokes().then(dd => {
        const n = dd[c] ? dd[c].strokes.length : 1;
        const badStrokes = Object.keys(misses).map(Number).sort((a, b) => a - b);
        const score = Math.max(0, Math.round(100 * (n - badStrokes.length) / n - 5 * Math.max(0, s.totalMistakes - badStrokes.length)));
        S.wr[c] = Math.max(S.wr[c] || 0, score);
        if (score < 70) { if (!S.wrBad.includes(c)) S.wrBad.push(c); } else S.wrBad = S.wrBad.filter(x => x !== c);
        if (D.chars[c] && score >= 70) S.kc[c] = 1;
        S.stats.a++; if (score >= 70) S.stats.c++; markDay(); save();
        const grade = score >= 90 ? ['Rất đẹp!', 'ok'] : score >= 70 ? ['Đạt', 'ok'] : ['Chưa đạt, viết lại nhé', 'no'];
        if (msg) msg.innerHTML = '';
        if (res) res.innerHTML = `<div class="wv-score ${grade[1]}"><b>${score}</b><span>điểm</span></div><div><div class="${grade[1]}" style="font-weight:700">${grade[0]}</div>
          <div class="small">Đúng ngay lần đầu ${n - badStrokes.length}/${n} nét · sai ${s.totalMistakes} lần</div>
          ${badStrokes.length ? `<div class="small">Nét viết sai: ${badStrokes.map(i => `<button class="chip" data-act="wvShowStroke" data-i="${i}" style="border:0;cursor:pointer">nét ${i + 1}</button>`).join(' ')} <span class="muted">(bấm để xem lại)</span></div>` : '<div class="small ok">Không sai nét nào.</div>'}</div>`;
        onDone && onDone(score, s.totalMistakes, badStrokes);
      });
    }
  });
  WV.restart = start;
  start();
}

/* ---------- khung tô nét (warm-up) và bảng tự do ---------- */
function makePad(canvas, onEnd){
  const ctx = canvas.getContext('2d'); const dpr = window.devicePixelRatio || 1;
  const fit = () => { const r = canvas.getBoundingClientRect(); canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); redraw(); };
  const pad = {strokes: [], cur: null, ctx, canvas, color: cssVar('--ink'), base: 6};
  function seg(a, b){ ctx.strokeStyle = pad.color; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = a.w; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  function redraw(){ ctx.clearRect(0, 0, canvas.width, canvas.height); pad.strokes.forEach(st => { for (let i = 1; i < st.length; i++) seg(st[i - 1], st[i]); if (st.length === 1) seg(st[0], {x: st[0].x + .1, y: st[0].y, w: st[0].w}); }); }
  const pt = e => { const r = canvas.getBoundingClientRect(); const p = e.pointerType === 'pen' && e.pressure > 0 ? e.pressure : 0.5; return {x: e.clientX - r.left, y: e.clientY - r.top, w: pad.base * (0.45 + p * 1.3)}; };
  canvas.addEventListener('pointerdown', e => { if (WV.pencil && e.pointerType === 'touch') return; e.preventDefault(); canvas.setPointerCapture(e.pointerId); pad.cur = [pt(e)]; pad.strokes.push(pad.cur); seg(pad.cur[0], {x: pad.cur[0].x + .1, y: pad.cur[0].y, w: pad.cur[0].w}); });
  canvas.addEventListener('pointermove', e => { if (!pad.cur) return; e.preventDefault(); const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; evs.forEach(ev => { const p = pt(ev); seg(pad.cur[pad.cur.length - 1], p); pad.cur.push(p); }); });
  const up = () => { if (pad.cur) { pad.cur = null; onEnd && onEnd(pad); } };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('pointerleave', up);
  pad.clear = () => { pad.strokes = []; redraw(); }; pad.undo = () => { pad.strokes.pop(); redraw(); }; pad.redraw = redraw; pad.fit = fit;
  fit();
  return pad;
}
let wvPad = null;
function warmGuide(){
  const w = WARM[WV.warm]; const el = $('#wvWarm'); if (!el) return;
  const W = el.clientWidth, H = el.clientHeight;
  const lines = w.lines().map(l => l.map(([x, y]) => [x * W, y * H]));
  const svg = `<svg viewBox="0 0 ${W} ${H}" class="wv-guide" aria-hidden="true">${lines.map(l => `<polyline points="${l.map(p => p.join(',')).join(' ')}" fill="none" stroke="var(--muted)" stroke-width="2.5" stroke-dasharray="7 7" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${l[0][0]}" cy="${l[0][1]}" r="7" fill="var(--accent)"/>`).join('')}</svg>`;
  el.querySelector('.wv-guide-holder').innerHTML = svg;
  WV.warmLines = lines;
}
function scoreWarm(){
  const lines = WV.warmLines || []; const st = wvPad ? wvPad.strokes : [];
  const userPts = st.flat(); if (!userPts.length) return null;
  const W = $('#wvWarm').clientWidth; const tol = Math.max(14, W * 0.035);
  const guidePts = [];
  lines.forEach(l => { for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]); const k = Math.max(1, Math.round(d / 6)); for (let j = 0; j <= k; j++) guidePts.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]); } });
  const near = (p, arr, getx, gety) => arr.some(q => Math.hypot(getx(q) - p[0], gety(q) - p[1]) <= tol);
  const cov = guidePts.filter(g => near(g, userPts, q => q.x, q => q.y)).length / guidePts.length;
  const prec = userPts.filter(u => near([u.x, u.y], guidePts, q => q[0], q => q[1])).length / userPts.length;
  let reversed = 0;
  st.forEach(s => { if (s.length < 3) return; const a = s[0], b = s[s.length - 1]; let best = null, bd = 1e9; lines.forEach(l => { const d = Math.hypot(l[0][0] - a.x, l[0][1] - a.y) + Math.hypot(l[l.length - 1][0] - b.x, l[l.length - 1][1] - b.y); const dr = Math.hypot(l[l.length - 1][0] - a.x, l[l.length - 1][1] - a.y) + Math.hypot(l[0][0] - b.x, l[0][1] - b.y); if (Math.min(d, dr) < bd) { bd = Math.min(d, dr); best = dr < d; } }); if (best) reversed++; });
  const score = Math.max(0, Math.min(100, Math.round(100 * (0.6 * cov + 0.4 * prec) - 8 * reversed)));
  return {score, cov: Math.round(cov * 100), prec: Math.round(prec * 100), reversed};
}

/* ---------- các trang con ---------- */
function wvInfoChar(c){
  const d = D.chars[c]; const r = RADMAP[c];
  if (r && !d) return {title: `${r.c}${r.v ? ' (' + r.v + ')' : ''}`, line: `Bộ ${esc(r.hv)} · ${r.py} · ${esc(r.m)}`, sub: `Bộ số ${r.k} · ${r.n} nét`, say: r.c};
  if (r && r.v === c && !d) return {title: c, line: `Dạng biến thể của bộ ${esc(r.hv)} (${r.c}) · ${esc(r.m)}`, sub: '', say: r.c};
  if (!d) { const rr = RAD214.find(x => x.v === c); return {title: c, line: rr ? `Dạng biến thể của bộ ${esc(rr.hv)} (${rr.c}) · ${esc(rr.m)}` : '', sub: '', say: rr ? rr.c : c}; }
  return {title: c, line: `${d.p} ${abHTML(d.p)} · Hán Việt <b>${esc(d.hv)}</b> · ${esc(d.m)}`, sub: `${d.n} nét · bộ ${esc(d.r)} · bài ${d.L}`, say: c};
}
function practiceArea(c, ctxLabel){
  const info = wvInfoChar(c); const blind = WV.mode === 'blind';
  return `<div class="wv-practice">
    <div class="wv-side">
      <div class="eyebrow">${ctxLabel}</div>
      <div class="wv-target">${blind ? '<span class="wv-hidden">？</span>' : `<span class="zh">${info.title}</span>`}</div>
      <div>${info.line}</div><div class="small muted">${info.sub}</div>
      ${WV.mode === 'look' ? `<div class="wv-model"><div class="small muted">Chữ mẫu</div><div class="wv-model-svg" data-model="${c}"></div></div>` : ''}
      <div class="row" style="margin-top:12px">
        ${playBtn(info.say, 'Nghe')}
        <button class="btn sm" data-act="wvAnim">Xem nét mẫu</button>
        <button class="btn sm" data-act="wvRestart">Viết lại</button>
        <button class="btn sm" data-act="wvHint">Gợi ý nét tiếp</button>
      </div>
      <div id="wvRes" class="wv-res"></div>
    </div>
    <div class="wv-main">
      <div class="wv-box" id="wvBox">${gridSVG(WV.boardGrid)}<div class="hw"></div></div>
      <div class="small muted" id="wvMsg" style="text-align:center;margin-top:8px">Viết từng nét vào ô. Máy chấm ngay từng nét: đúng hiện xanh, sai phải viết lại.</div>
    </div></div>`;
}
function gridSVG(type){
  const mi = type !== 'tian';
  return `<svg class="mi" viewBox="0 0 100 100" aria-hidden="true"><rect x="0.5" y="0.5" width="99" height="99" fill="none" stroke="var(--seal, #B91C1C)" stroke-width="1" opacity=".55"/><g stroke="var(--seal, #B91C1C)" stroke-width=".5" stroke-dasharray="2 2" fill="none" opacity=".45"><line x1="0" y1="50" x2="100" y2="50"/><line x1="50" y1="0" x2="50" y2="100"/>${mi ? '<line x1="0" y1="0" x2="100" y2="100"/><line x1="100" y1="0" x2="0" y2="100"/>' : ''}</g></svg>`;
}
function modeBar(){
  return `<div class="row" style="justify-content:space-between;margin-bottom:12px">
    <div class="seg">${[['trace','Tô theo mẫu'],['look','Nhìn mẫu'],['blind','Chính tả']].map(([k, n]) => `<button data-act="wvMode" data-k="${k}" aria-pressed="${WV.mode === k}">${n}</button>`).join('')}</div>
    <div class="row" style="gap:14px">
      <label class="toggle"><input type="checkbox" id="wvStrict" data-wv="strict" ${WV.strict ? 'checked' : ''}> Chấm khó</label>
      <label class="toggle"><input type="checkbox" id="wvPencil" data-wv="pencil" ${WV.pencil ? 'checked' : ''}> Chỉ nhận bút (Apple Pencil)</label>
    </div></div>`;
}
function vWriting(app){
  const subs = [['rules','Quy tắc viết'],['warm','Khởi động nét bút'],['rad','Viết 214 bộ thủ'],['char','Viết chữ Hán'],['test','Bài tập viết (chấm)'],['board','Bảng viết tự do']];
  let body = '';
  if (WV.sub === 'rules') {
    body = `<h3 style="margin:4px 0 10px">8 nét cơ bản</h3>
    <div class="grid g4">${BASIC.map(([c, i, n, d], k) => `<button class="card wv-basic" data-act="wvBasic" data-k="${k}"><span class="wv-basic-svg" data-basic="${k}"></span><b>${n}</b><span class="small muted">${d}</span></button>`).join('')}</div>
    <h3 style="margin:22px 0 10px">8 quy tắc thứ tự nét</h3>
    <div class="stack">${RULES.map(([r, ex], k) => `<div class="card wv-rule"><div class="wv-rule-h"><span class="pnum">${k + 1}</span><b>${r}</b></div>
      <div class="stack" style="gap:8px">${ex.map(c => `<div class="wv-rule-row"><button class="zh wv-big" data-act="wvPick" data-c="${c}" title="Luyện viết chữ ${c}">${c}</button><div class="wv-steps" data-steps="${c}"></div></div>`).join('')}</div></div>`).join('')}</div>
    <p class="small muted" style="margin-top:12px">Bấm vào chữ to để chuyển sang luyện viết chữ đó. Nét màu là nét vừa thêm ở mỗi bước.</p>`;
  } else if (WV.sub === 'warm') {
    const w = WARM[WV.warm];
    body = `<p class="lead" style="margin-bottom:10px">Luyện kiểm soát nét bút trước khi viết chữ: tô theo đường chấm, bắt đầu từ chấm tròn màu. Máy chấm độ phủ, độ chính xác và hướng nét.</p>
    <div class="row" style="justify-content:space-between;margin-bottom:10px"><div class="seg">${WARM.map((x, i) => `<button data-act="wvWarm" data-k="${i}" aria-pressed="${WV.warm === i}">${x.name}</button>`).join('')}</div>
    <label class="toggle"><input type="checkbox" id="wvPencil2" data-wv="pencil" ${WV.pencil ? 'checked' : ''}> Chỉ nhận bút (Apple Pencil)</label></div>
    <div class="wv-warm" id="wvWarm"><div class="wv-guide-holder"></div><canvas id="wvCanvas"></canvas></div>
    <div class="row" style="justify-content:space-between;margin-top:10px"><span class="small muted">${esc(w.tip)}</span>
      <div class="row"><button class="btn sm" data-act="wvUndo">Hoàn tác</button><button class="btn sm" data-act="wvClear">Xóa</button><button class="btn sm pri" data-act="wvScoreWarm">Chấm điểm</button></div></div>
    <div id="wvWarmRes" class="wv-res"></div>`;
  } else if (WV.sub === 'rad') {
    const groups = {}; RAD214.forEach(r => (groups[r.n] = groups[r.n] || []).push(r));
    const c = WV.rad || '人';
    body = modeBar() + practiceArea(c, 'Viết bộ thủ') + `
    <h3 style="margin:22px 0 8px">Dạng biến thể thường gặp</h3>
    <div class="wv-radgrid">${RAD214.filter(r => r.v && r.v !== '阝' || r.c === '阜').map(r => r.c === '阜' ? {c: '阝', py: 'fù', hv: 'Phụ / Ấp'} : {c: r.v, py: r.py, hv: r.hv}).map(x => `<button data-act="wvRad" data-c="${x.c}" class="${c === x.c ? 'on' : ''} ${S.wr[x.c] >= 70 ? 'done' : ''}"><span class="small">${x.py}</span><span class="zh">${x.c}</span><span class="small muted">${esc(x.hv)}</span></button>`).join('')}</div>
    <h3 style="margin:22px 0 8px">214 bộ thủ theo số nét</h3>
    <p class="small muted" style="margin:0 0 8px">Chấm xanh: đã viết đạt. Số nhỏ góc trên: số chữ A1 dùng bộ này.</p>
    ${Object.keys(groups).map(Number).sort((a, b) => a - b).map(n => `<div class="wv-radrow"><span class="wv-n">${n} nét</span><div class="wv-radgrid">${groups[n].map(r => { const a1 = a1CountForK(r.c); return `<button data-act="wvRad" data-c="${r.c}" class="${c === r.c ? 'on' : ''} ${S.wr[r.c] >= 70 ? 'done' : ''}" title="Bộ ${esc(r.hv)}: ${esc(r.m)}"><span class="small">${r.py}</span><span class="zh">${r.c}</span><span class="small muted">${esc(r.hv)}</span>${a1 ? `<i class="wv-a1">${a1}</i>` : ''}</button>`; }).join('')}</div></div>`).join('')}`;
  } else if (WV.sub === 'char') {
    const cs = charsOf(S.lesson); if (!WV.c || !D.chars[WV.c]) WV.c = cs[0];
    body = `<div class="row" style="margin-bottom:10px"><label class="small muted" for="wvLesson">Bài:</label><select id="wvLesson" data-wv="lesson" class="sel">${D.lessons.map(l => `<option value="${l.n}" ${l.n === S.lesson ? 'selected' : ''}>${COURSE_NAME[courseOf(l.n)]} · Bài ${l.n}: ${esc(l.zh)}</option>`).join('')}</select></div>
    <div class="wv-chars">${cs.map(x => `<button data-act="wvPick" data-c="${x}" class="${x === WV.c ? 'on' : ''} ${S.wr[x] >= 70 ? 'done' : ''}"><span class="zh">${x}</span><span class="small">${S.wr[x] != null ? S.wr[x] : ''}</span></button>`).join('')}</div>
    ${modeBar()}${practiceArea(WV.c, `Bài ${S.lesson} · chữ ${cs.indexOf(WV.c) + 1}/${cs.length}`)}
    <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" data-act="wvPrevChar">← Chữ trước</button><button class="btn pri" data-act="wvNextChar">Chữ tiếp →</button></div>`;
  } else if (WV.sub === 'test') {
    body = testBody();
  } else {
    body = `<p class="lead" style="margin-bottom:10px">Bảng cho thầy minh họa trên iPad: chọn chữ để hiện mẫu mờ, viết bằng Apple Pencil (nét đậm nhạt theo lực bấm). Bật "Chỉ nhận bút" để tay đặt lên màn hình không vẽ nhầm.</p>
    <div class="row" style="margin-bottom:10px"><label class="small muted" for="wvBoardChar">Chữ mẫu:</label><input id="wvBoardChar" class="typein" style="width:120px;font-family:var(--f-zh);font-size:24px;text-align:center" maxlength="1" value="${esc(WV.board)}" data-wv="board">
      <label class="toggle"><input type="checkbox" id="wvGuide" data-wv="guide" ${WV.boardGuide ? 'checked' : ''}> Hiện chữ mẫu mờ</label>
      <div class="seg"><button data-act="wvGrid" data-k="mi" aria-pressed="${WV.boardGrid !== 'tian'}">Ô 米</button><button data-act="wvGrid" data-k="tian" aria-pressed="${WV.boardGrid === 'tian'}">Ô 田</button></div>
      <label class="toggle"><input type="checkbox" id="wvPencil3" data-wv="pencil" ${WV.pencil ? 'checked' : ''}> Chỉ nhận bút</label></div>
    <div class="wv-board-wrap"><div class="wv-board" id="wvBoard">${gridSVG(WV.boardGrid)}<div class="wv-board-guide" data-guide="${esc(WV.board)}"></div><canvas id="wvBoardCanvas"></canvas></div>
      <div class="stack" style="gap:8px;min-width:0">
        <button class="btn" data-act="wvUndo">Hoàn tác</button><button class="btn" data-act="wvClear">Xóa bảng</button><button class="btn" data-act="wvBoardAnim">Xem nét mẫu</button>
        <div class="small muted">Gợi ý: chữ trong bài: ${charsOf(S.lesson).slice(0, 12).map(x => `<button class="chip zh" style="border:0;cursor:pointer;font-size:16px" data-act="wvBoardSet" data-c="${x}">${x}</button>`).join(' ')}</div>
      </div></div>`;
  }
  app.innerHTML = `<div class="eyebrow">Hán tự</div><h2 class="pg">Luyện viết chữ Hán & bộ thủ</h2>
  <p class="lead">Viết bằng ngón tay, chuột hoặc Apple Pencil trên iPad. Máy kiểm tra từng nét theo đúng thứ tự và hướng viết, chấm điểm và chỉ ra nét sai.</p>
  <nav class="lsub" aria-label="Phần luyện viết">${subs.map(([k, n]) => `<button data-act="wvSub" data-k="${k}" aria-pressed="${WV.sub === k}">${n}</button>`).join('')}</nav>
  <div style="margin-top:16px">${body}</div>`;
  setTimeout(afterWritingRender, 20);
}
function afterWritingRender(){
  if (curTab() !== 'luyen-viet') return;
  fillSteps();
  getStrokes().then(dd => {
    document.querySelectorAll('[data-basic]').forEach(el => { const [c, i] = BASIC[+el.dataset.basic]; const d = dd[c]; if (d) el.innerHTML = strokeSVG(d, i + 1, {ghost: true, hl: true}); });
    document.querySelectorAll('[data-model]').forEach(el => { const d = dd[el.dataset.model]; if (d) el.innerHTML = strokeSVG(d); });
    document.querySelectorAll('[data-guide]').forEach(el => { const d = dd[el.dataset.guide]; el.innerHTML = d && WV.boardGuide ? strokeSVG(d, null, {color: 'var(--line)'}) : ''; });
  }).catch(() => {});
  if (WV.sub === 'rad') mountQuiz(WV.rad || '人', WV.mode);
  if (WV.sub === 'char' && WV.c) mountQuiz(WV.c, WV.mode);
  if (WV.sub === 'test' && WV.test && !WV.test.done) { const t = WV.test; mountQuiz(t.items[t.i], t.mode, score => testRecord(score)); }
  if (WV.sub === 'warm') { warmGuide(); wvPad = makePad($('#wvCanvas')); }
  if (WV.sub === 'board') { wvPad = makePad($('#wvBoardCanvas')); wvPad.base = 9; }
}

/* ---------- bài tập viết có chấm ---------- */
function testBody(){
  const t = WV.test;
  if (!t) {
    const srcs = [
      ['lesson', `Chữ mới bài ${S.lesson}`, `${charsOf(S.lesson).length} chữ`],
      ['courseA', 'Chữ A1 (A) ngẫu nhiên', 'bài 1 - 14'],
      ['courseB', 'Chữ A1 (B) ngẫu nhiên', 'bài 15 - 30'],
      ['rad', 'Bộ thủ ngẫu nhiên', '214 bộ'],
      ['radA1', 'Bộ thủ hay gặp trong A1', 'bộ có trong chữ đã học'],
      ['wrong', 'Chữ đã viết sai', `${S.wrBad.length} chữ cần viết lại`],
    ];
    return `<p class="lead" style="margin-bottom:12px">Mỗi lượt 10 chữ, viết theo kiểu chính tả: chỉ có nghĩa, âm đọc và giọng đọc, không có mẫu. Chữ nào đạt từ 70 điểm trở lên là qua; chữ chưa đạt được đưa vào danh sách "Chữ đã viết sai" để luyện lại, không giới hạn số lần.</p>
      <div class="row" style="margin-bottom:12px"><span class="small muted">Kiểu viết:</span><div class="seg">${[['blind','Chính tả (khó)'],['look','Nhìn mẫu'],['trace','Tô theo mẫu (dễ)']].map(([k, n]) => `<button data-act="wvTestMode" data-k="${k}" aria-pressed="${(WV.testMode || 'blind') === k}">${n}</button>`).join('')}</div>
      <label class="toggle"><input type="checkbox" id="wvStrict2" data-wv="strict" ${WV.strict ? 'checked' : ''}> Chấm khó</label></div>
      <div class="modes">${srcs.map(([k, n, d]) => `<button class="card mode" data-act="wvTestStart" data-k="${k}" ${k === 'wrong' && !S.wrBad.length ? 'disabled' : ''}><span class="glyph">${k.startsWith('rad') ? '部' : k === 'wrong' ? '改' : '寫'}</span><b>${n}</b><span>${d}</span></button>`).join('')}</div>`;
  }
  if (t.done) {
    const pass = t.scores.every(s => s >= 70); const avg = Math.round(t.scores.reduce((a, b) => a + b, 0) / t.scores.length);
    const bad = t.items.filter((c, i) => t.scores[i] < 70);
    return `<div class="card" style="text-align:center;padding:24px"><div class="eyebrow">Kết quả bài tập viết</div>
      <div class="sp-score ${pass ? 'ok' : 'no'}" style="margin:12px auto"><b>${avg}</b><span>điểm TB</span></div>
      <h3 class="${pass ? 'ok' : 'no'}">${pass ? 'Đạt! Tất cả chữ đều từ 70 điểm' : `Chưa đạt: ${bad.length} chữ dưới 70 điểm`}</h3>
      <div class="wv-chars" style="justify-content:center;margin-top:12px">${t.items.map((c, i) => `<button data-act="wvPick" data-c="${c}" class="${t.scores[i] >= 70 ? 'done' : 'bad'}"><span class="zh">${c}</span><span class="small">${t.scores[i]}</span></button>`).join('')}</div>
      <div class="row" style="justify-content:center;margin-top:16px">${bad.length ? `<button class="btn pri" data-act="wvTestRedo">Viết lại ${bad.length} chữ chưa đạt</button>` : ''}<button class="btn ${bad.length ? '' : 'pri'}" data-act="wvTestStart" data-k="${t.src}">Làm lượt mới</button><button class="btn" data-act="wvTestExit">Chọn bài khác</button></div></div>`;
  }
  const c = t.items[t.i]; const info = wvInfoChar(c);
  return `<div class="row" style="justify-content:space-between;margin-bottom:8px"><span class="eyebrow">Chữ ${t.i + 1}/${t.items.length} · đạt ${t.scores.filter(s => s >= 70).length}</span><button class="btn sm" data-act="wvTestExit">Thoát</button></div>
    <div class="bar" style="margin-bottom:12px"><i style="width:${100 * t.i / t.items.length}%"></i></div>
    <div class="wv-practice"><div class="wv-side">
      <div class="eyebrow">Viết chữ có nghĩa</div>
      <div class="wv-target">${t.mode === 'blind' ? '<span class="wv-hidden">？</span>' : `<span class="zh">${c}</span>`}</div>
      <div>${info.line}</div><div class="small muted">${info.sub}</div>
      ${t.mode === 'look' ? `<div class="wv-model"><div class="small muted">Chữ mẫu</div><div class="wv-model-svg" data-model="${c}"></div></div>` : ''}
      <div class="row" style="margin-top:12px">${playBtn(info.say, 'Nghe')}<button class="btn sm" data-act="wvHint">Gợi ý nét tiếp (trừ điểm)</button><button class="btn sm" data-act="wvRestart">Viết lại</button></div>
      <div id="wvRes" class="wv-res"></div>
      <div id="wvNext"></div>
    </div><div class="wv-main"><div class="wv-box" id="wvBox">${gridSVG('mi')}<div class="hw"></div></div>
      <div class="small muted" id="wvMsg" style="text-align:center;margin-top:8px">Viết từng nét theo đúng thứ tự.</div></div></div>`;
}
function testRecord(score){
  const t = WV.test; t.scores[t.i] = score;
  const el = $('#wvNext'); if (el) el.innerHTML = `<div class="row" style="margin-top:12px"><button class="btn pri" data-act="wvTestNext">${t.i < t.items.length - 1 ? 'Chữ tiếp →' : 'Xem kết quả'}</button></div>`;
}
function startWriteTest(src, items){
  const mode = WV.testMode || 'blind';
  if (!items) {
    let pool;
    if (src === 'lesson') pool = charsOf(S.lesson);
    else if (src === 'courseA') pool = D.order.filter(c => D.chars[c].L <= 14);
    else if (src === 'courseB') pool = D.order.filter(c => D.chars[c].L >= 15);
    else if (src === 'rad') pool = RAD214.map(r => r.c);
    else if (src === 'radA1') pool = RAD214.filter(r => a1CountForK(r.c) >= 2).map(r => r.c);
    else if (src === 'group') pool = (WV.groupItems || []).slice();
    else pool = S.wrBad.slice();
    items = pick(pool, Math.min(10, pool.length));
  }
  if (!items.length) return;
  WV.test = {src, items, i: 0, scores: [], mode, done: false};
  render();
}

/* ---------- sự kiện ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act^="wv"]'); if (!t) return;
  const a = t.dataset.act;
  switch (a) {
    case 'wvSub': WV.sub = t.dataset.k; if (WV.sub !== 'test') WV.test = WV.test && WV.test.done ? null : WV.test; render(); break;
    case 'wvMode': WV.mode = t.dataset.k; render(); break;
    case 'wvPick': WV.c = t.dataset.c; if (D.chars[WV.c]) { WV.sub = 'char'; S.lesson = D.chars[WV.c].L; save(); } else { WV.sub = 'rad'; WV.rad = t.dataset.c; } WV.test = WV.test && !WV.test.done ? WV.test : null; render(); window.scrollTo(0, 0); break;
    case 'wvRad': WV.rad = t.dataset.c; render(); setTimeout(() => { const b = $('#wvBox'); if (b) b.scrollIntoView({block: 'center', behavior: 'smooth'}); }, 60); break;
    case 'wvAnim': if (wvWriter) { try { wvWriter.cancelQuiz(); } catch (er) {} wvWriter.showOutline(); wvWriter.animateCharacter({onComplete: () => { if (WV.mode !== 'trace') wvWriter.hideOutline(); wvWriter.hideCharacter(); WV.restart && WV.restart(); }}); } break;
    case 'wvRestart': if (wvWriter) { try { wvWriter.cancelQuiz(); } catch (er) {} wvWriter.hideCharacter(); const r = $('#wvRes'); if (r) r.innerHTML = ''; WV.restart && WV.restart(); } break;
    case 'wvHint': if (wvWriter) { try { const st = wvWriter._quiz && wvWriter._quiz._currentStrokeIndex; wvWriter.highlightStroke(st || 0); } catch (er) { try { wvWriter.showOutline(); } catch (er2) {} } } break;
    case 'wvShowStroke': if (wvWriter) { try { wvWriter.animateStroke(+t.dataset.i); } catch (er) { wvWriter.highlightStroke(+t.dataset.i); } } break;
    case 'wvBasic': { const [c, i] = BASIC[+t.dataset.k]; const el = t.querySelector('.wv-basic-svg'); getStrokes().then(dd => { const d = dd[c]; if (!d) return; let k = 0; const step = () => { if (k > i) return; el.innerHTML = strokeSVG(d, k + 1, {ghost: true, hl: k === i}); k++; setTimeout(step, 450); }; step(); }); break; }
    case 'wvWarm': WV.warm = +t.dataset.k; render(); break;
    case 'wvClear': if (wvPad) wvPad.clear(); { const r = $('#wvWarmRes'); if (r) r.innerHTML = ''; } break;
    case 'wvUndo': if (wvPad) wvPad.undo(); break;
    case 'wvScoreWarm': { const r = scoreWarm(); const el = $('#wvWarmRes'); if (!el) break; if (!r) { el.innerHTML = '<div class="fb no">Hãy tô theo đường chấm trước khi chấm điểm.</div>'; break; }
      const g = r.score >= 85 ? ['Rất tốt', 'ok'] : r.score >= 65 ? ['Đạt', 'ok'] : ['Chưa đạt, tô lại chậm và sát đường chấm hơn', 'no'];
      el.innerHTML = `<div class="wv-score ${g[1]}"><b>${r.score}</b><span>điểm</span></div><div><div class="${g[1]}" style="font-weight:700">${g[0]}</div><div class="small">Phủ kín đường mẫu ${r.cov}% · nét nằm trên đường mẫu ${r.prec}%${r.reversed ? ` · <span class="no">${r.reversed} nét đi ngược hướng</span>` : ''}</div></div>`;
      S.stats.a++; if (r.score >= 65) S.stats.c++; markDay(); save(); break; }
    case 'wvGrid': WV.boardGrid = t.dataset.k; render(); break;
    case 'wvBoardSet': WV.board = t.dataset.c; render(); break;
    case 'wvBoardAnim': { const g = document.querySelector('.wv-board-guide'); getStrokes().then(dd => { const d = dd[WV.board]; if (!d || !g) return; let k = 0; const step = () => { if (k > d.strokes.length) { g.innerHTML = WV.boardGuide ? strokeSVG(d, null, {color: 'var(--line)'}) : ''; return; } g.innerHTML = strokeSVG(d, k, {ghost: true, hl: true}); k++; setTimeout(step, 550); }; step(); }); break; }
    case 'wvPrevChar': case 'wvNextChar': { const cs = charsOf(S.lesson); let i = cs.indexOf(WV.c) + (a === 'wvNextChar' ? 1 : -1);
      if (i >= cs.length && S.lesson < NL) { S.lesson++; save(); WV.c = charsOf(S.lesson)[0]; } else if (i < 0 && S.lesson > 1) { S.lesson--; save(); const c2 = charsOf(S.lesson); WV.c = c2[c2.length - 1]; } else WV.c = cs[Math.max(0, Math.min(cs.length - 1, i))];
      render(); break; }
    case 'wvTestMode': WV.testMode = t.dataset.k; render(); break;
    case 'wvTestStart': startWriteTest(t.dataset.k); break;
    case 'wvTestRedo': { const tt = WV.test; startWriteTest(tt.src, tt.items.filter((c, i) => tt.scores[i] < 70)); break; }
    case 'wvTestNext': { const tt = WV.test; if (tt.i < tt.items.length - 1) tt.i++; else tt.done = true; render(); break; }
    case 'wvTestExit': WV.test = null; render(); break;
  }
});
document.addEventListener('change', e => {
  const k = e.target.dataset && e.target.dataset.wv; if (!k) return;
  if (k === 'strict') { WV.strict = e.target.checked; wvSave(); render(); }
  else if (k === 'pencil') { WV.pencil = e.target.checked; wvSave(); }
  else if (k === 'lesson') { S.lesson = +e.target.value; save(); WV.c = null; render(); }
  else if (k === 'guide') { WV.boardGuide = e.target.checked; afterWritingRender(); }
  else if (k === 'board') { const v = (e.target.value || '').trim(); if (v) { WV.board = [...v][0]; render(); } }
});
