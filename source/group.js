/* ================= HỌC THEO NHÓM (5 từ / 5 cụm / 5 câu) ================= */
const GL = {type: 'tu', batch: 0, sel: null, ses: null, timerId: null};
const GLS = Object.assign({size: 5, max: 0, showAns: true, timer: 15, match: true, order: true, speak: false, write: false, vi2zhA: true, zh2viA: true}, S.gl || {});
const viKey = t => (t || '').toLowerCase().replace(/[^0-9a-zà-ỹđ]/g, '');
function sayVi2(t){ const id = D.audvi && D.audvi[viKey(t)]; if (id && !AUDIO.bad) return playClip(id, 0.9).then(ok => ok ? undefined : sayViTTS(t)); return sayViTTS(t); }
function sayViTTS(t){ return new Promise(res => { try { stopClip(); speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/\([^)]*\)/g, '')); const v = (speechSynthesis.getVoices() || []).find(x => /^vi/i.test(x.lang)); if (v) u.voice = v; u.lang = 'vi-VN'; u.onend = u.onerror = () => res(); speechSynthesis.speak(u); } catch (e) { res(); } }); }
GLS.timer = 0;
const glSave = () => { S.gl = GLS; save(); };
const hanLen = t => ((t || '').match(/[一-鿿]/g) || []).length;
function glPool(L, type){
  const out = []; const seen = new Set();
  const add = (h, p, m, extra) => { const k = h.replace(/[，。！？、：；…\s]/g, ''); if (!k || seen.has(k)) return; seen.add(k); out.push(Object.assign({h, p, m, L}, extra || {})); };
  const ws = D.vocab[L].filter(w => /^[一-鿿]+$/.test(w.h) && w.pos !== 'Tên riêng');
  if (type === 'tu') ws.filter(w => w.pos !== 'Cụm từ' && hanLen(w.h) <= 2).forEach(w => add(w.h, w.p, w.m, {pos: w.pos}));
  else if (type === 'cum') {
    ws.filter(w => w.pos === 'Cụm từ' || hanLen(w.h) >= 3).forEach(w => add(w.h, w.p, w.m, {pos: w.pos}));
    D.grammar[L].forEach(g => g.ex.forEach(([zh, py, vi]) => { const n = hanLen(zh); if (n >= 2 && n <= 8) add(zh.replace(/[。！？]$/, ''), py.replace(/[.!?]$/, ''), vi.replace(/[.!?]$/, '')); }));
    D.dial[L].forEach(l => { const n = hanLen(l.zh); if (n >= 2 && n <= 6 && !/[，。！？].+[，。！？]/.test(l.zh)) add(l.zh.replace(/[。！？]$/, ''), l.py.replace(/[.!?]$/, ''), l.vi.replace(/[.!?]$/, '')); });
  } else {
    D.grammar[L].forEach(g => g.ex.forEach(([zh, py, vi]) => { if (hanLen(zh) >= 9) add(zh, py, vi); }));
    D.dial[L].forEach(l => { const n = hanLen(l.zh); if (n >= 7 && n <= 20) add(l.zh, l.py, l.vi); });
  }
  return GLS.max ? out.slice(0, GLS.max) : out;
}
const GL_ALL = {};
function glGlobal(type){ if (!GL_ALL[type]) { GL_ALL[type] = []; for (let L = 1; L <= NL; L++) GL_ALL[type].push(...glPool(L, type)); } return GL_ALL[type]; }
function glBatchItems(L){
  const pool = glPool(L, GL.type);
  if (GL.sel) return pool.filter(x => GL.sel.has(x.h));
  return pool.slice(GL.batch * GLS.size, (GL.batch + 1) * GLS.size);
}
function glDistract(item, n, field){
  const same = glPool(item.L, GL.type).filter(x => x.h !== item.h);
  const glob = glGlobal(GL.type).filter(x => x.h !== item.h && x.L !== item.L);
  const seen = new Set([item[field]]); const out = [];
  for (const x of shuffle(same).concat(shuffle(glob))) { if (!seen.has(x[field])) { seen.add(x[field]); out.push(x); } if (out.length >= n) break; }
  return out;
}
function glMakeQuestions(items){
  const qs = []; const one = (kind, it) => ({kind, it});
  const r1 = shuffle(items).map(it => one('zh2vi', it));
  const r2 = shuffle(items).map(it => one('listen', it));
  const r3 = shuffle(items).map(it => one('vi2zh', it));
  const r4 = GLS.vi2zhA ? shuffle(items.filter(it => D.audvi && D.audvi[viKey(it.m)])).map(it => one('vilisten', it)) : [];
  const r5 = GLS.zh2viA ? shuffle(items).map(it => one('zhlisten', it)) : [];
  qs.push(...r1);
  if (GLS.match && items.length >= 3) qs.push({kind: 'match', items: items.slice(0, 6)});
  qs.push(...r2);
  if (GLS.order && GL.type !== 'tu') shuffle(items).forEach(it => { const t = tokenize(it.h); if (t.length >= 3 && t.length <= 9) qs.push({kind: 'order', it, tokens: t}); });
  qs.push(...r5);
  qs.push(...r3);
  qs.push(...r4);
  if (GLS.speak) shuffle(items).forEach(it => qs.push({kind: 'speak', it}));
  return qs.map(q => glPrepare(q));
}
function glPrepare(q){
  if (q.kind === 'zh2vi' || q.kind === 'zhlisten') q.opts = shuffle([q.it].concat(glDistract(q.it, 3, 'm')));
  else if (q.kind === 'vi2zh' || q.kind === 'listen' || q.kind === 'vilisten') q.opts = shuffle([q.it].concat(glDistract(q.it, 3, 'h')));
  else if (q.kind === 'match') { q.left = shuffle(q.items.map((_, i) => i)); q.right = shuffle(q.items.map((_, i) => i)); q.done = new Set(); q.sel = null; q.err = 0; q.bad = null; }
  else if (q.kind === 'order') { q.pool = shuffle(q.tokens.map((t, i) => ({t, i}))); q.built = []; }
  return q;
}
function glStart(items){
  if (!items.length) return;
  GL.ses = {items, qs: glMakeQuestions(items), i: 0, ok: 0, done: 0, ans: null, pick: null, t0: Date.now(), stat: Object.fromEntries(items.map(x => [x.h, {ok: 0, no: 0}])), requeued: new Set(), finished: false, left: GLS.timer};
  render(); glAfter();
}
function glCur(){ const s = GL.ses; return s && s.qs[s.i]; }
function glRecord(ok, it){
  const s = GL.ses; s.ans = ok ? 'ok' : 'no'; s.done++; if (ok) s.ok++;
  const its = it ? [it] : [];
  its.forEach(x => { const st = s.stat[x.h]; if (st) ok ? st.ok++ : st.no++; });
  if (!ok && it && !s.requeued.has(it.h)) { s.requeued.add(it.h); s.qs.push(glPrepare({kind: shuffle(['zh2vi', 'listen', 'vi2zh'].concat(GLS.vi2zhA ? ['vilisten'] : [], GLS.zh2viA ? ['zhlisten'] : []))[0], it})); }
  S.stats.a++; if (ok) S.stats.c++; markDay(); save();
  clearInterval(GL.timerId);
  if (!GLS.showAns && ok) setTimeout(() => { if (GL.ses === s && s.ans) glNext(); }, 800);
  render(); if (it && ['zh2vi', 'vi2zh', 'vilisten', 'zhlisten'].includes(glCur().kind)) say(it.h);
}
function glNext(){
  const s = GL.ses; s.i++; s.ans = null; s.pick = null; s.left = GLS.timer;
  if (s.i >= s.qs.length) { s.finished = true; s.secs = Math.round((Date.now() - s.t0) / 1000); glFinish(); }
  render(); glAfter();
}
function glFinish(){
  const s = GL.ses; const L = S.lesson;
  S.glm = S.glm || {}; const k = L + ':' + GL.type; S.glm[k] = S.glm[k] || {};
  Object.entries(s.stat).forEach(([h, st]) => { if (st.ok >= 2 && st.no === 0) S.glm[k][h] = 1; });
  save();
}
function glAfter(){
  const s = GL.ses; clearInterval(GL.timerId);
  if (!s || s.finished) return;
  const q = glCur(); if (!q) return;
  if (q.kind === 'listen' || q.kind === 'zhlisten') say(q.it.h);
  if (q.kind === 'vilisten') sayVi2(q.it.m);
  if (q.kind === 'write') setTimeout(() => mountQuiz(q.c, 'blind', score => { glRecord(score >= 70, q.it); }), 40);
  if (q.kind === 'speak') { if (SP.listening) stopSpeak(); SP.ctx = 'gl'; SP.list = [{src: 'gl', zh: q.it.h, py: q.it.p, vi: q.it.m}]; SP.i = 0; SP.result = null; SP.msg = ''; SP.hint = false; setTimeout(drawSpeak, 30); }
  if (GLS.timer && ['zh2vi', 'listen', 'vi2zh', 'match', 'order'].includes(q.kind)) {
    s.left = GLS.timer;
    GL.timerId = setInterval(() => {
      if (GL.ses !== s || s.ans || curTab() !== 'bai-hoc') { clearInterval(GL.timerId); return; }
      s.left -= 0.25; const b = $('#glTime'); if (b) b.style.width = Math.max(0, 100 * s.left / GLS.timer) + '%';
      if (s.left <= 0) { clearInterval(GL.timerId); s.timeout = true; glRecord(false, q.it || null); }
    }, 250);
  }
}
const GL_TYPES = [['tu', 'Từ'], ['cum', 'Cụm từ'], ['cau', 'Mẫu câu']];
function glSetupHTML(){
  const L = S.lesson; const pool = glPool(L, GL.type); const nb = Math.max(1, Math.ceil(pool.length / GLS.size));
  if (GL.batch >= nb) GL.batch = 0;
  const cur = new Set(glBatchItems(L).map(x => x.h));
  const mast = (S.glm && S.glm[L + ':' + GL.type]) || {};
  const nm = pool.filter(x => mast[x.h]).length;
  const tog = (k, label, dis) => `<label class="gl-tog ${dis ? 'dis' : ''}"><span>${label}</span><input type="checkbox" data-glo="${k}" ${GLS[k] && !dis ? 'checked' : ''} ${dis ? 'disabled' : ''}><i></i></label>`;
  const sel = (k, vals) => `<select class="sel gl-sel" data-glo="${k}">${vals.map(([v, n]) => `<option value="${v}" ${String(GLS[k]) === String(v) ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
  return `<p class="lead" style="margin-bottom:10px">Học từng nhóm nhỏ, mỗi mục được hỏi lặp lại nhiều dạng (nghĩa, nghe tiếng Trung, nghe tiếng Việt, chọn chữ, ghép cặp, sắp xếp${GLS.speak ? ', phát âm' : ''}) cho đến khi nhớ. Học hết nhóm này sang nhóm khác cho tới hết bài.</p>
  <div class="card gl-setup">
    <div class="row" style="justify-content:space-between;gap:10px">
      <div class="seg">${GL_TYPES.map(([k, n]) => `<button data-gl="type" data-v="${k}" aria-pressed="${GL.type === k}">${n} <span class="small">(${glPool(L, k).length})</span></button>`).join('')}</div>
      <div class="row" style="gap:10px"><label class="small muted">Mỗi nhóm ${sel('size', [[3, '3 mục'], [5, '5 mục'], [7, '7 mục'], [10, '10 mục']])}</label><label class="small muted">Tối đa ${sel('max', [[0, 'Tất cả'], [10, '10 mục'], [20, '20 mục'], [30, '30 mục']])}</label></div>
    </div>
    <div class="row" style="justify-content:space-between;margin-top:12px">
      <div class="row" style="gap:8px"><button class="btn sm" data-gl="prev" ${GL.sel || GL.batch === 0 ? 'disabled' : ''}>←</button><b>${GL.sel ? `Đã chọn ${GL.sel.size} mục` : `Nhóm ${GL.batch + 1}/${nb}`}</b><button class="btn sm" data-gl="next" ${GL.sel || GL.batch >= nb - 1 ? 'disabled' : ''}>→</button></div>
      <div class="row" style="gap:8px"><span class="small muted">Đã thuộc ${nm}/${pool.length}</span><button class="btn sm" data-gl="all">${GL.sel && GL.sel.size === pool.length ? 'Bỏ chọn' : 'Chọn tất cả'}</button></div>
    </div>
    <div class="bar" style="margin:8px 0 10px"><i style="width:${pool.length ? 100 * nm / pool.length : 0}%"></i></div>
    <div class="gl-chips">${pool.map(x => `<button data-gl="chip" data-v="${esc(x.h)}" class="${cur.has(x.h) ? 'on' : ''} ${mast[x.h] ? 'ms' : ''}"><span class="zh">${esc(GL.type === 'cau' && x.h.length > 12 ? x.h.slice(0, 11) + '…' : x.h)}</span></button>`).join('') || '<span class="small muted">Bài này không có mục loại này.</span>'}</div>
    <div class="gl-opts">
      ${tog('showAns', 'Hiển thị đáp án sau mỗi câu')}
      <label class="gl-tog dis"><span>Chọn đáp án (nghĩa, nghe, chọn chữ)</span><span class="small muted">luôn bật</span></label>
      ${tog('vi2zhA', 'Nghe tiếng Việt → chọn tiếng Trung')}
      ${tog('zh2viA', 'Nghe tiếng Trung → chọn nghĩa tiếng Việt')}
      ${tog('match', 'Ghép cặp')}
      ${tog('order', 'Sắp xếp câu', GL.type === 'tu')}
      ${tog('speak', 'Phát âm (máy chấm điểm)')}
    </div>
    <button class="btn pri gl-start" data-gl="start" ${cur.size ? '' : 'disabled'}>Bắt đầu (${cur.size} mục)</button>
  </div>`;
}
function glOptHTML(o, q, i, s){
  const right = q.kind === 'zh2vi' ? o === q.it : o === q.it;
  const cls = s.ans ? (right ? 'right' : s.pick === i ? 'wrong' : '') : '';
  const label = q.kind === 'zh2vi' || q.kind === 'zhlisten' ? esc(o.m) : `<span class="zh">${esc(o.h)}</span>`;
  return `<button class="opt gl-opt ${cls}" data-gl="ans" data-v="${i}" ${s.ans ? 'disabled' : ''}>${label}</button>`;
}
function glAnswerCard(it){
  return `<div class="gl-anscard"><div class="row" style="justify-content:space-between;align-items:flex-start;flex-wrap:nowrap"><div style="min-width:0">
    <div class="zh" style="font-size:30px;line-height:1.3">${zhHTML(it.h, it.p)}</div>
    <div>${pyHTML(it.p)} ${abHTML(it.p)}</div>
    ${hvWord(it.h) && GL.type !== 'cau' ? `<div class="small muted">Hán Việt: ${esc(hvWord(it.h))}</div>` : ''}
    <div style="font-size:16px;margin-top:4px">${esc(it.m)}</div></div>${playBtn(it.h)}</div></div>`;
}
function glQuestionHTML(){
  const s = GL.ses; const q = glCur(); const total = s.qs.length;
  let inner = '';
  if (['zh2vi', 'listen', 'vi2zh', 'vilisten', 'zhlisten'].includes(q.kind)) {
    const prompt = q.kind === 'vilisten' ? `<button class="gl-spk vi" data-gl="sayvi" aria-label="Nghe tiếng Việt">🔊</button><div class="gl-q">Nghe tiếng Việt, chọn tiếng Trung</div>`
      : q.kind === 'zhlisten' ? `<button class="gl-spk" data-act="say" data-text="${esc(q.it.h)}" aria-label="Nghe tiếng Trung">🔊</button><div class="gl-q">Nghe tiếng Trung, chọn nghĩa tiếng Việt</div>`
      : q.kind === 'zh2vi' ? `<div class="gl-q">Đâu là nghĩa của “<span class="zh gl-hl">${esc(q.it.h)}</span>”?</div>`
      : q.kind === 'listen' ? `<button class="gl-spk" data-act="say" data-text="${esc(q.it.h)}" aria-label="Nghe lại">🔊</button><div class="gl-q">Bạn nghe được gì?</div>`
      : `<div class="gl-q">“${esc(q.it.m)}” là ${GL.type === 'cau' ? 'câu' : 'từ'} nào?</div>`;
    inner = `<div class="qprompt">${prompt}</div><div class="opts gl-opts2">${q.opts.map((o, i) => glOptHTML(o, q, i, s)).join('')}</div>`;
  } else if (q.kind === 'match') {
    inner = `<div class="qprompt"><div class="gl-q">Ghép ${GL.type === 'cau' ? 'câu' : 'từ'} với nghĩa</div></div>
    <div class="match"><div class="stack">${q.left.map(i => `<button class="opt ${q.done.has(i) ? 'right' : q.sel === i ? 'sel' : ''}" data-gl="ml" data-v="${i}" ${q.done.has(i) || s.ans ? 'disabled' : ''}><span class="zh">${esc(q.items[i].h)}</span></button>`).join('')}</div>
    <div class="stack">${q.right.map(i => `<button class="opt ${q.done.has(i) ? 'right' : q.bad === i ? 'wrong' : ''}" data-gl="mr" data-v="${i}" ${q.done.has(i) || s.ans ? 'disabled' : ''}>${esc(q.items[i].m)}</button>`).join('')}</div></div>`;
  } else if (q.kind === 'order') {
    inner = `<div class="qprompt"><div class="gl-q">Sắp xếp thành câu: “${esc(q.it.m)}”</div></div>
    <div class="tokens ans">${q.built.map((b, i) => `<button class="tok" data-gl="ob" data-v="${i}" ${s.ans ? 'disabled' : ''}>${esc(b.t)}</button>`).join('') || '<span class="small muted" style="align-self:center">Chạm các từ bên dưới</span>'}</div>
    <div class="tokens">${q.pool.map((p, i) => `<button class="tok" data-gl="op" data-v="${i}" ${s.ans ? 'disabled' : ''}>${esc(p.t)}</button>`).join('')}</div>
    ${s.ans ? '' : `<div class="row" style="justify-content:flex-end"><button class="btn sm" data-gl="or">Xếp lại</button><button class="btn sm pri" data-gl="oc" ${q.pool.length ? 'disabled' : ''}>Kiểm tra</button></div>`}`;
  } else if (q.kind === 'write') {
    inner = `<div class="qprompt"><div class="gl-q">Viết chữ trong từ có nghĩa “${esc(q.it.m)}”</div><div class="small muted">Chữ thứ ${[...q.it.h].indexOf(q.c) + 1} của từ · ${D.chars[q.c].n} nét</div></div>
    <div class="wv-main"><div class="wv-box" id="wvBox" style="width:min(320px,calc(100vw - 48px))">${gridSVG('mi')}<div class="hw"></div></div><div class="small muted" id="wvMsg" style="text-align:center;margin-top:6px"></div><div id="wvRes" class="wv-res"></div></div>`;
  } else if (q.kind === 'speak') {
    inner = `<div class="qprompt"><div class="gl-q">Đọc to ${GL.type === 'cau' ? 'câu' : 'từ'} này, rồi bấm Tiếp tục</div></div><div id="spCard"></div>
    ${s.ans ? '' : `<div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn pri" data-gl="spdone">Tiếp tục</button></div>`}`;
  }
  const it = q.it || null;
  const after = s.ans ? `${s.timeout ? '<div class="fb no">Hết giờ!</div>' : ''}${GLS.showAns || s.ans === 'no' ? (it ? glAnswerCard(it) : '') : ''}
    <button class="btn pri gl-start" data-gl="cont">Tiếp tục</button>` : '';
  return `<div class="gl-top"><button class="btn sm" data-gl="quit" aria-label="Thoát">✕</button><div class="bar gl-prog"><i style="width:${100 * s.i / total}%"></i></div><span class="gl-score">+${s.ok}</span></div>
    ${GLS.timer && !s.ans && ['zh2vi', 'listen', 'vi2zh', 'match', 'order'].includes(q.kind) ? `<div class="bar gl-timer"><i id="glTime" style="width:100%"></i></div>` : ''}
    <div class="card gl-card">${inner}${after}</div>`;
}
function glResultHTML(){
  const s = GL.ses; const pct = s.done ? Math.round(100 * s.ok / s.done) : 0; const pass = pct >= 80;
  const pool = glPool(S.lesson, GL.type); const nb = Math.ceil(pool.length / GLS.size);
  const mm = String(Math.floor(s.secs / 60)).padStart(2, '0') + ':' + String(s.secs % 60).padStart(2, '0');
  return `<div class="card gl-res"><div class="gl-ring ${pass ? 'ok' : 'no'}" style="--p:${pct}"><b>${pct}%</b><span class="chip ${pass ? 'okc' : ''}">${pass ? 'Đạt' : 'Chưa đạt'}</span></div>
    <div class="stack" style="gap:4px"><div class="small muted">Bài ${S.lesson} · ${GL_TYPES.find(t => t[0] === GL.type)[1]} · ${GL.sel ? 'tự chọn' : `nhóm ${GL.batch + 1}/${nb}`}</div><div><span class="small muted">Câu hỏi</span><div style="font-size:24px;font-weight:700">${s.done}</div></div><div><span class="small muted">Thời gian</span><div style="font-size:24px;font-weight:700">${mm}</div></div></div></div>
    <h3 style="margin:16px 0 8px">Thẻ đáp án</h3>
    <div class="stack">${s.items.map(it => { const st = s.stat[it.h]; return `<div class="card gl-item"><div class="row" style="justify-content:space-between;align-items:flex-start;flex-wrap:nowrap"><div style="min-width:0">
      <div class="zh" style="font-size:24px">${zhHTML(it.h, it.p)}</div><div class="small">${pyHTML(it.p)} ${abHTML(it.p)}</div><div>${esc(it.m)}</div>
      <div class="row" style="gap:6px;margin-top:6px"><span class="chip okc">${st.ok} ✓</span><span class="chip ${st.no ? 'nobad' : ''}">${st.no} ✗</span></div></div>${playBtn(it.h)}</div></div>`; }).join('')}</div>
    <div class="gl-menu"><span class="small muted">Học tiếp:</span>${GL_TYPES.filter(([k]) => k !== GL.type).map(([k, n]) => `<button class="btn" data-gl="switch" data-v="${k}">${n} (${glPool(S.lesson, k).length}) →</button>`).join('')}<button class="btn" data-gl="back">← Quay lại</button></div>
    <div class="row gl-endbtns"><button class="btn" data-gl="again">Làm lại</button>${!GL.sel && GL.batch < nb - 1 ? `<button class="btn pri" data-gl="nextbatch">Tiếp tục: nhóm ${GL.batch + 2}/${nb} →</button>` : `<button class="btn pri" data-gl="back">${GL.sel ? 'Về danh sách' : 'Đã học hết ' + GL_TYPES.find(t => t[0] === GL.type)[1].toLowerCase() + ' của bài'}</button>`}</div>`;
}
function glChars(items){ return [...new Set(items.flatMap(it => [...it.h].filter(c => D.chars[c])))].slice(0, 20); }
function groupBody(){
  const s = GL.ses;
  if (s && s.L === undefined) s.L = S.lesson;
  if (s && s.L !== S.lesson) GL.ses = null;
  if (!GL.ses) return glSetupHTML();
  return GL.ses.finished ? glResultHTML() : glQuestionHTML();
}
document.addEventListener('change', e => {
  const k = e.target.dataset && e.target.dataset.glo; if (!k) return;
  GLS[k] = e.target.type === 'checkbox' ? e.target.checked : +e.target.value;
  if (k === 'size' || k === 'max') { GL.batch = 0; GL.sel = null; Object.keys(GL_ALL).forEach(x => delete GL_ALL[x]); }
  glSave(); render();
});
document.addEventListener('click', e => {
  const t = e.target.closest('[data-gl]'); if (!t) return;
  const a = t.dataset.gl, v = t.dataset.v; const s = GL.ses; const q = s && glCur();
  if (a === 'sayvi') { if (q) sayVi2(q.it.m); }
  else if (a === 'type') { GL.type = v; GL.batch = 0; GL.sel = null; render(); }
  else if (a === 'prev') { GL.batch = Math.max(0, GL.batch - 1); render(); }
  else if (a === 'next') { GL.batch++; render(); }
  else if (a === 'all') { const pool = glPool(S.lesson, GL.type); GL.sel = GL.sel && GL.sel.size === pool.length ? null : new Set(pool.map(x => x.h)); render(); }
  else if (a === 'chip') { const cur = GL.sel || new Set(glBatchItems(S.lesson).map(x => x.h)); cur.has(v) ? cur.delete(v) : cur.add(v); GL.sel = cur.size ? cur : null; say(v); render(); }
  else if (a === 'start') glStart(glBatchItems(S.lesson));
  else if (a === 'quit' || a === 'back') { clearInterval(GL.timerId); if (SP.listening) stopSpeak(); GL.ses = null; if (a === 'back') GL.sel = null; render(); }
  else if (a === 'again') glStart(s.items);
  else if (a === 'switch') { if (SP.listening) stopSpeak(); GL.type = v; GL.batch = 0; GL.sel = null; GL.ses = null; const its = glBatchItems(S.lesson); if (its.length) glStart(its); else render(); window.scrollTo(0, 0); }
  else if (a === 'nextbatch') { GL.batch++; GL.ses = null; glStart(glBatchItems(S.lesson)); }
  else if (a === 'cont') glNext();
  else if (a === 'ans' && q && !s.ans) { s.pick = +v; glRecord(q.opts[+v] === q.it, q.it); }
  else if (a === 'ml' && q) { q.sel = +v; q.bad = null; say(q.items[+v].h); render(); }
  else if (a === 'mr' && q && q.sel != null) { const i = +v; if (i === q.sel) { q.done.add(i); q.sel = null; if (q.done.size === q.items.length) { const ok = q.err === 0; s.ans = ok ? 'ok' : 'no'; s.done++; if (ok) s.ok++; q.items.forEach(x => { const st = s.stat[x.h]; if (st) ok ? st.ok++ : 0; }); clearInterval(GL.timerId); S.stats.a++; if (ok) S.stats.c++; save(); } render(); } else { q.err++; q.bad = i; render(); } }
  else if (a === 'op' && q) { q.built.push(q.pool.splice(+v, 1)[0]); render(); }
  else if (a === 'ob' && q) { q.pool.push(q.built.splice(+v, 1)[0]); render(); }
  else if (a === 'or' && q) { q.pool = shuffle(q.pool.concat(q.built)); q.built = []; render(); }
  else if (a === 'oc' && q) { say(q.it.h); glRecord(q.built.map(b => b.t).join('') === q.tokens.join(''), q.it); }
  else if (a === 'spdone' && q) { if (SP.listening) stopSpeak(); const sc = SP.result ? SP.result.score : (S.speak && S.speak[q.it.h]) || 0; glRecord(sc >= 70, q.it); }
});
