/* ================= SHADOWING (nói đuổi) ================= */
/* 5 cấp: 1 nghe hiểu, 2 nhẩm theo (karaoke), 3 nhại sau (thu + chấm từng câu), 4 nói đuổi liên tục (thu cả lượt), 5 đóng vai.
   Chấm: thanh điệu đo từ cao độ bản thu (window.TONE), âm đọc từ máy nhận dạng nếu có, nhịp so với giọng mẫu. */
const SH = {i: 0, run: false, tok: 0, phase: '', msg: '', rec: {}, res: {}, model: {}, open: null, recogFail: 0, level: 0, kara: -1, hp: false};
const SH_DEF = {src: 'bk', lv: 3, rate: 1, rep: 1, gap: 1.3, show: 'full', auto: true, role: null, recog: true};
function shCfg(){ if (!S.sh || typeof S.sh !== 'object') S.sh = {}; for (const k in SH_DEF) if (!(k in S.sh)) S.sh[k] = SH_DEF[k]; return S.sh; }
const SH_LV = [
  [1, 'Nghe hiểu', 'Nghe cả đoạn, đọc nghĩa'],
  [2, 'Nhẩm theo', 'Chữ sáng dần theo lời đọc'],
  [3, 'Nhại sau', 'Mẫu dừng, bạn nói lại, máy chấm'],
  [4, 'Nói đuổi', 'Nói chậm hơn mẫu nửa nhịp'],
  [5, 'Đóng vai', 'Máy đọc vai kia, bạn đọc vai mình']];
const shSleep = ms => new Promise(r => setTimeout(r, ms));
function shItems(L, src){
  if (src === 'bk') return (D.dial[L] || []).map(l => ({zh: l.zh, py: l.py, vi: l.vi, who: l.spv, sp: l.sp}));
  if (src === 'mc') { const o = []; (D.grammar[L] || []).forEach(g => g.ex.forEach(([zh, py, vi]) => o.push({zh, py, vi}))); return o; }
  return (D.vocab[L] || []).filter(w => /^[\u4e00-\u9fff]+$/.test(w.h)).map(w => ({zh: w.h, py: w.p, vi: w.m}));
}
function shList(){ const c = shCfg(); return shItems(S.lesson, c.src); }
function shTones(it){ const hz = [...it.zh].filter(isHan), sy = sylls(it.py || ''); return sy && sy.length === hz.length ? sy.map(toneOf) : null; }
const shKey = it => audKey(it.zh);
function shRoles(){ const r = []; (D.dial[S.lesson] || []).forEach(l => { if (!r.some(x => x[0] === l.sp)) r.push([l.sp, l.spv]); }); return r; }

/* ---------- âm thanh ---------- */
const MIC = {ctx: null, stream: null, cur: null};
function shCtx(){
  if (!MIC.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; MIC.ctx = new C(); }
  if (MIC.ctx.state === 'suspended') { try { MIC.ctx.resume(); } catch (e) {} }
  return MIC.ctx;
}
function shBeep(f, ms){ const ctx = shCtx(); if (!ctx) return; try { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f || 880; g.gain.setValueAtTime(0.0001, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (ms || 120) / 1000); o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + (ms || 120) / 1000 + 0.02); } catch (e) {} }
async function shModel(it){
  const id = D.aud[shKey(it)]; if (!id) return null;
  if (SH.model[id]) return SH.model[id];
  const p = (async () => {
    const ctx = shCtx(); if (!ctx || !window.TONE) return null;
    const buf = await fetch('audio/' + id + '.m4a').then(r => r.arrayBuffer());
    const ab = await new Promise((ok, no) => { const q = ctx.decodeAudioData(buf, ok, no); if (q && q.then) q.then(ok, no); });
    const pcm = ab.getChannelData(0), tones = shTones(it);
    const an = tones ? TONE.model(pcm, ab.sampleRate, tones, sylls(it.py)) : null;
    if (an) an.ref = {med: 13.18};
    return {id, pcm, sr: ab.sampleRate, dur: ab.duration, an, voicedSec: an ? an.voicedSec : ab.duration * 0.7};
  })().catch(() => null);
  SH.model[id] = p; const r = await p; SH.model[id] = r; return r;
}
/* phát mẫu, báo thời gian để tô chữ karaoke */
function shPlay(it, onT){
  const c = shCfg(), id = D.aud[shKey(it)];
  if (!id || AUDIO.bad || S.voiceMode === 'tts') return say(it.zh, {rate: 0.85 * c.rate}).then(() => true);
  return new Promise(res => {
    const a = AUDIO.el || (AUDIO.el = new Audio());
    if (AUDIO.done) AUDIO.done(false);
    let fin = false, raf = 0;
    const done = ok => { if (fin) return; fin = true; cancelAnimationFrame(raf); clearTimeout(guard); AUDIO.done = null; a.onended = a.onerror = a.onplaying = null; if (onT) onT(-1); res(ok); };
    AUDIO.done = done;
    a.onended = () => done(true); a.onerror = () => done(false);
    a.src = 'audio/' + id + '.m4a';
    try { a.preservesPitch = true; a.webkitPreservesPitch = true; a.defaultPlaybackRate = c.rate; } catch (e) {}
    a.playbackRate = c.rate;
    const tick = () => { if (fin) return; if (onT) onT(a.currentTime, a.duration); raf = requestAnimationFrame(tick); };
    a.onplaying = () => { clearTimeout(guard); a.playbackRate = c.rate; tick(); const d = isFinite(a.duration) ? a.duration : 8; guard2 = setTimeout(() => done(true), (d / c.rate + 2) * 1000); };
    let guard2 = 0; const guard = setTimeout(() => { if (a.readyState < 2) { try { a.pause(); } catch (e) {} done(false); } }, 5000);
    const p = a.play(); if (p && p.catch) p.catch(() => done(false));
  });
}
function shStopAudio(){ try { if (AUDIO.el) AUDIO.el.pause(); if (AUDIO.done) AUDIO.done(false); } catch (e) {} try { if (SH.src) SH.src.stop(); } catch (e) {} }
function shPlayPcm(pcm, sr, a0, a1){
  const ctx = shCtx(); if (!ctx || !pcm) return Promise.resolve();
  const s = Math.max(0, Math.floor((a0 || 0) * sr)), e = Math.min(pcm.length, a1 ? Math.floor(a1 * sr) : pcm.length);
  if (e - s < 100) return Promise.resolve();
  const b = ctx.createBuffer(1, e - s, sr); b.getChannelData(0).set(pcm.subarray(s, e));
  return new Promise(res => { const src = ctx.createBufferSource(); src.buffer = b; src.connect(ctx.destination); src.onended = () => { if (SH.src === src) SH.src = null; res(); }; SH.src = src; src.start(); });
}
/* ---------- micro ---------- */
function shMicErr(e){
  const n = e && e.name;
  if (n === 'NotAllowedError' || n === 'SecurityError') return 'Chưa cho phép dùng micro. Bấm biểu tượng ổ khoá (hoặc "aA") cạnh thanh địa chỉ, chọn Cho phép micro, rồi thử lại.';
  if (n === 'NotFoundError') return 'Không tìm thấy micro trên máy này.';
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return 'Trình duyệt này không cho thu âm. Hãy mở trang bằng Safari (iPhone, iPad) hoặc Chrome, không mở trong Zalo/Messenger.';
  return 'Không mở được micro (' + (n || 'lỗi') + '). Thử tải lại trang.';
}
async function shMicOpen(){
  if (MIC.stream && MIC.stream.active) return MIC.stream;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw {name: 'NoMedia'};
  MIC.stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1}});
  return MIC.stream;
}
function shMicClose(){ try { if (MIC.stream) MIC.stream.getTracks().forEach(t => t.stop()); } catch (e) {} MIC.stream = null; }
/* thu âm: dừng khi im lặng sau khi đã nói, hoặc hết giờ. trả {pcm, sr, voiced, t0} */
async function shRecord(opt){
  const ctx = shCtx(); if (!ctx) throw {name: 'NoMedia'};
  const stream = await shMicOpen();
  return new Promise(res => {
    const src = ctx.createMediaStreamSource(stream), node = ctx.createScriptProcessor(4096, 1, 1), mute = ctx.createGain(); mute.gain.value = 0;
    const chunks = []; let n = 0, floor = 1, voiced = false, vFrames = 0, lastV = 0, stopped = false;
    const t0 = performance.now();
    node.onaudioprocess = e => {
      if (stopped) return;
      const x = e.inputBuffer.getChannelData(0); chunks.push(new Float32Array(x)); n++;
      let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * x[i]; const rms = Math.sqrt(s / x.length);
      if (n <= 3) floor = Math.min(floor, rms + 1e-4);
      const thr = Math.max(0.01, floor * 3.2), now = performance.now() - t0;
      if (rms > thr) { vFrames++; if (vFrames >= 2) voiced = true; lastV = now; } else vFrames = 0;
      SH.level = Math.min(1, rms * 8); shMeter();
      if ((opt.silence && voiced && now - lastV > opt.silence) || now > opt.max) stop();
    };
    src.connect(node); node.connect(mute); mute.connect(ctx.destination);
    function stop(){
      if (stopped) return; stopped = true; MIC.cur = null; SH.level = 0; shMeter();
      try { node.disconnect(); src.disconnect(); mute.disconnect(); } catch (e) {}
      if (!opt.keep) shMicClose();
      const len = chunks.reduce((a, c) => a + c.length, 0), pcm = new Float32Array(len); let o = 0; chunks.forEach(c => { pcm.set(c, o); o += c.length; });
      res({pcm, sr: ctx.sampleRate, voiced, t0});
    }
    MIC.cur = {stop, t0};
    if (opt.onStart) opt.onStart(t0);
  });
}
/* máy nhận dạng (nếu có): chấm âm đọc; lỗi 2 lần thì thôi dùng trên máy này */
function shRecog(){
  const c = shCfg(); if (!WSR || !c.recog || SH.recogFail >= 2) return null;
  try {
    const r = new WSR(); r.lang = 'zh-TW'; r.interimResults = true; r.continuous = true; r.maxAlternatives = 1;
    let fin = '', part = '', ended = false, err = '';
    r.onresult = ev => { fin = ''; part = ''; for (let i = 0; i < ev.results.length; i++) { const x = ev.results[i]; if (x.isFinal) fin += x[0].transcript; else part += x[0].transcript; } };
    r.onerror = ev => { err = ev.error; if (['audio-capture', 'not-allowed', 'service-not-allowed', 'network', 'language-not-supported'].includes(ev.error)) SH.recogFail++; };
    r.onend = () => { ended = true; };
    r.start();
    return {stop: () => new Promise(ok => { const out = () => ok(err && !fin && !part ? null : (fin + ' ' + part).trim()); if (ended) return out(); r.onend = () => out(); try { r.stop(); } catch (e) { out(); } setTimeout(out, 1800); })};
  } catch (e) { SH.recogFail++; return null; }
}

/* ---------- chấm ---------- */
function shScore(it, rec, heard, model){
  const tones = shTones(it), n = [...it.zh].filter(isHan).length;
  const out = {at: Date.now(), n, heard};
  if (!rec || !rec.voiced) { out.score = 0; out.err = 'Không nghe thấy tiếng. Nói to, rõ và để micro gần miệng hơn.'; return out; }
  const T = tones && window.TONE && model && model.an && model.an.segs ? TONE.score(rec.pcm, rec.sr, tones, model.an, S.shRef) : null;
  out.T = T;
  if (T && T.err === 'quiet') { out.score = 0; out.err = 'Tiếng quá nhỏ hoặc quá ngắn, máy chưa đo được cao độ. Nói to và rõ hơn.'; return out; }
  if (T && T.err) { out.T = null; }
  const modelV = model && model.voicedSec ? model.voicedSec : n * 0.22;
  const ratio = T && !T.err ? T.voicedSec / modelV : (rec.voiced ? 1 : 0); out.ratio = ratio;
  out.flu = ratio < 0.45 ? Math.round(100 * ratio / 0.45 * 0.5) : ratio < 0.7 ? Math.round(50 + 50 * (ratio - 0.45) / 0.25) : ratio <= 1.8 ? 100 : Math.max(40, Math.round(100 - (ratio - 1.8) * 60));
  out.tone = T && !T.err && T.toneScore != null ? T.toneScore : null;
  if (heard === '' && T && !T.err && T.voicedSec > 0.25 * modelV) { heard = undefined; SH.recogFail += 0.5; out.recogEmpty = true; }
  if (heard != null && heard !== '') { const r = scoreSpeech(it, heard); out.snd = Math.round(100 * r.nb / (r.n || 1)); out.sitems = r.items; out.heardNorm = r.heard; }
  else if (heard === '') { out.snd = 0; out.sitems = null; }
  let sc;
  if (out.snd != null) sc = 0.5 * out.snd + 0.35 * (out.tone == null ? out.snd : out.tone) + 0.15 * out.flu;
  else sc = 0.85 * (out.tone == null ? 60 : out.tone) + 0.15 * out.flu;
  if (ratio < 0.45) sc = Math.min(sc, 40);
  out.score = Math.max(0, Math.min(100, Math.round(sc)));
  if (T && !T.err && n >= 4 && T.ref && isFinite(T.ref.med)) { const o = S.shRef && S.shRef.med; S.shRef = {med: o ? o * 0.7 + T.ref.med * 0.3 : T.ref.med}; }
  return out;
}
function shSave(it, r){
  S.shBest = S.shBest || {}; const k = it.zh; if (r.score != null) S.shBest[k] = Math.max(S.shBest[k] || 0, r.score);
  const d = new Date().toISOString().slice(0, 10); if (!S.shDay || S.shDay.d !== d) S.shDay = {d, n: 0}; S.shDay.n++;
  markDay(); save();
}

/* ---------- vẽ ---------- */
const TONE_NAME = {1: 'thanh 1 (ngang cao)', 2: 'thanh 2 (đi lên)', 3: 'thanh 3 (xuống thấp)', 4: 'thanh 4 (rơi mạnh)', 5: 'thanh nhẹ'};
function shCharStates(it, r){
  const hz = [...it.zh].filter(isHan);
  return hz.map((c, i) => {
    const ti = r.T && !r.T.err && r.T.items ? r.T.items[i] : null, si = r.sitems ? r.sitems[i] : null;
    if (si && si.st === 'miss') return {c, st: 'miss', si, ti};
    if (ti && ti.st === 'bad') return {c, st: 'bad', si, ti};
    if (ti && ti.st === 'near') return {c, st: 'near', si, ti};
    if (ti && ti.st === 'ok') return {c, st: 'ok', si, ti};
    if (si && si.st === 'ok') return {c, st: 'ok', si, ti};
    return {c, st: 'na', si, ti};
  });
}
function shGraph(it, r, model){
  const tones = shTones(it); if (!tones || !r.T || r.T.err || !r.T.items || !r.T.items.length) return '';
  const hz = [...it.zh].filter(isHan), sy = sylls(it.py) || [], n = hz.length;
  const W = Math.max(300, n * 58), H = 170, top = 14, bot = 46, ph = H - top - bot, sw = W / n;
  const y = v => top + ph * (1 - (Math.max(0.3, Math.min(5.7, v)) - 0.5) / 5);
  const path = (cv, i) => { if (!cv) return ''; const pts = cv.map((v, k) => v == null ? null : [i * sw + 8 + (sw - 16) * (cv.length === 1 ? 0.5 : k / (cv.length - 1)), y(v)]); let d = '', pen = false; pts.forEach(p => { if (!p) { pen = false; return; } d += (pen ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); pen = true; }); return d; };
  const exp = window.TONE ? TONE.surface(tones) : tones;
  const ideal = {1: [4.6, 4.6], 2: [2.6, 2.8, 4.6], 3: [2.2, 1.2, 1.0, 1.4], 4: [4.7, 1.6], 5: null};
  let g = '';
  for (let k = 1; k <= 5; k++) g += `<line x1="0" x2="${W}" y1="${y(k)}" y2="${y(k)}" class="shg-grid"/>`;
  hz.forEach((c, i) => {
    if (i) g += `<line x1="${i * sw}" x2="${i * sw}" y1="${top}" y2="${top + ph}" class="shg-sep"/>`;
    const st = r.T.items[i] || {};
    if (ideal[exp[i]]) g += `<path d="${path(ideal[exp[i]], i)}" class="shg-ideal"/>`;
    const mi = model && model.an && model.an.items ? model.an.items[i] : null;
    if (mi && mi.curve) g += `<path d="${path(mi.curve, i)}" class="shg-model"/>`;
    if (st.curve) g += `<path d="${path(st.curve, i)}" class="shg-me ${st.st || ''}"/>`;
    g += `<text x="${i * sw + sw / 2}" y="${H - 24}" class="shg-zh zh ${st.st || ''}">${c}</text><text x="${i * sw + sw / 2}" y="${H - 8}" class="shg-py">${esc(sy[i] ? markTone(plain(sy[i]), exp[i]) : '')}</text>`;
  });
  return `<div class="shg"><div class="shg-leg"><span><i class="l-ideal"></i>Hình thanh chuẩn</span><span><i class="l-model"></i>Giọng mẫu</span><span><i class="l-me"></i>Giọng bạn</span></div>
    <div class="shg-scroll"><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Đồ thị cao độ từng âm tiết">${g}</svg></div>
    <div class="small muted">Trục dọc là độ cao giọng theo âm vực của mỗi người (5 = cao nhất, 1 = thấp nhất). Đường của bạn càng giống hình thanh chuẩn càng tốt.</div></div>`;
}
function shResultHTML(it, r, idx){
  if (!r) return '';
  if (r.err) return `<div class="sh-res"><div class="fb no">${esc(r.err)}</div><div class="row" style="margin-top:8px"><button class="btn sm pri" data-sh="recOne" data-i="${idx}">🎙 Thu lại</button></div></div>`;
  const [g, cls] = gradeOf(r.score);
  const cs = shCharStates(it, r), sy = sylls(it.py) || [];
  const bad = cs.map((x, i) => Object.assign({i}, x)).filter(x => x.st === 'miss' || x.st === 'bad' || x.st === 'near');
  const model = SH.model[D.aud[shKey(it)]];
  const parts = [];
  if (r.snd != null) parts.push(`<span class="chip">Âm đọc <b>${r.snd}</b></span>`);
  if (r.tone != null) parts.push(`<span class="chip">Thanh điệu <b>${r.tone}</b></span>`);
  parts.push(`<span class="chip">Nhịp <b>${r.flu}</b></span>`);
  return `<div class="sh-res">
    <div class="sh-resh"><div class="sp-score ${cls}"><b>${r.score}</b><span>/100</span></div>
      <div style="min-width:0"><div class="sp-grade ${cls}">${g}</div>
        <div class="zh sh-chars">${cs.map(x => `<span class="shc-${x.st}">${x.c}</span>`).join('')}</div>
        <div class="row" style="gap:6px;margin-top:4px">${parts.join('')}</div></div></div>
    ${r.snd == null ? `<div class="small muted" style="margin-top:6px">Máy này không có nhận dạng giọng nói nên chỉ chấm <b>thanh điệu</b> (đo cao độ từ bản thu) và <b>nhịp</b>; chưa chấm được âm đầu, vần.</div>` : (r.heardNorm ? `<div class="small" style="margin-top:6px">Máy nghe được: <span class="zh" style="font-size:18px">${esc(r.heardNorm)}</span></div>` : '')}
    ${bad.length ? `<ul class="sp-fb">${bad.map(x => { const p = sy[x.i] || ''; const ti = x.ti || {}; return `<li><span class="zh" style="font-size:18px">${x.c}</span> <b>${esc(p)}</b>: ${x.st === 'miss' ? (x.si && x.si.h ? `nghe thành <span class="zh">${x.si.h.c}</span> <b>${esc(x.si.h.p)}</b>, đọc lại âm này` : 'máy không nghe thấy âm này') : `cần ${TONE_NAME[ti.t] || 'đúng thanh'}${ti.heard && ti.heard !== ti.t ? `, bạn đọc giống ${TONE_NAME[ti.heard]}` : ''}${x.st === 'near' ? ' (gần đúng)' : ''}`}</li>`; }).join('')}</ul>` : `<div class="fb ok" style="margin-top:8px">Các âm tiết đều ổn, tiếp tục giữ nhịp như vậy.</div>`}
    ${shGraph(it, r, model)}
    <div class="row" style="margin-top:10px">
      <button class="btn sm" data-sh="play" data-i="${idx}">▶ Mẫu</button>
      ${SH.rec[it.zh] ? `<button class="btn sm" data-sh="mine" data-i="${idx}">▶ Giọng mình</button><button class="btn sm" data-sh="ab" data-i="${idx}">▶ Mẫu → Mình</button>` : ''}
      <button class="btn sm pri" data-sh="recOne" data-i="${idx}">🎙 Thu lại</button>
    </div></div>`;
}
function shLineHTML(it, k){
  const c = shCfg(), best = S.shBest && S.shBest[it.zh];
  const show = c.lv === 1 ? 'full' : c.lv === 2 ? 'full' : c.show;
  const mine = c.lv === 5 && c.role && it.sp === c.role;
  const hideTxt = (show === 'hide' || (c.lv === 5 && !mine && show === 'hide')) && !SH.reveal?.[k];
  const zhPart = [...it.zh].map(ch => isHan(ch) ? `<span class="kc">${ch}</span>` : esc(ch)).join('');
  const tones = tonesFor(it.zh, it.py) || [];
  let ti = 0; const zhCol = [...it.zh].map(ch => { if (!isHan(ch)) return esc(ch); const t = tones[ti++]; return `<span class="kc ${S.tone && t ? 't' + t : ''}">${ch}</span>`; }).join('');
  return `<div class="sh-line${k === SH.i ? ' cur' : ''}${mine ? ' mine' : ''}" id="shl${k}" data-k="${k}">
    <div class="sh-num">${k + 1}</div>
    <div class="sh-body">
      ${it.who ? `<div class="sh-who">${esc(it.who)}${mine ? ' · <b>vai của bạn</b>' : ''}</div>` : ''}
      ${hideTxt ? `<button class="sh-hidden" data-sh="reveal" data-i="${k}">••• bấm để xem câu</button>` : `
        ${show !== 'py' ? `<div class="zh sh-zh">${zhCol}</div>` : ''}
        <div class="sh-py ${S.py || show === 'py' ? '' : 'hide-py'}">${pyHTML(it.py)}</div>
        ${show === 'full' && (c.lv <= 2 || S.vi) ? `<div class="sh-vi muted">${esc(it.vi)}</div>` : ''}`}
    </div>
    <div class="sh-act">
      ${best != null ? `<span class="sc ${gradeOf(best)[1]}" title="Điểm cao nhất">${best}</span>` : ''}
      <button class="play" data-sh="play" data-i="${k}" aria-label="Nghe câu ${k + 1}">${PLAY}</button>
      <button class="sh-mic" data-sh="recOne" data-i="${k}" aria-label="Thu âm và chấm câu ${k + 1}"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>
    </div>
    <div class="sh-resbox" id="shr${k}">${SH.open === k && SH.res[it.zh] ? shResultHTML(it, SH.res[it.zh], k) : ''}</div>
  </div>`;
}
function shadowBody(){
  const c = shCfg(), list = shList();
  if (c.src === 'bk' && !list.length) c.src = 'mc';
  const roles = shRoles();
  if (c.lv === 5 && c.src !== 'bk') c.src = 'bk';
  if (c.lv === 5 && (!c.role || !roles.some(r => r[0] === c.role)) && roles.length) c.role = roles[0][0];
  const done = list.filter(it => (S.shBest && S.shBest[it.zh]) >= 60).length;
  const seg = (k, opts, cur) => `<div class="seg">${opts.map(([v, n]) => `<button data-sh="set" data-k="${k}" data-v="${v}" aria-pressed="${String(cur) === String(v)}">${n}</button>`).join('')}</div>`;
  const recordLv = c.lv >= 3;
  return `<div class="sh">
  <p class="lead" style="margin-bottom:10px">Shadowing là nghe giọng mẫu rồi nói theo thật sát, đúng cao độ và nhịp. Làm lần lượt từ cấp 1 đến cấp 5. ${recordLv ? 'Nên <b>đeo tai nghe</b> khi thu âm.' : ''}</p>
  <div class="row sh-top">${seg('src', [['bk', 'Bài khóa'], ['mc', 'Mẫu câu'], ['tv', 'Từ vựng']], c.src)}
    <div class="sh-prog" title="Câu đạt từ 60 điểm"><div class="bar"><i style="width:${list.length ? 100 * done / list.length : 0}%"></i></div><span>Đạt ${done}/${list.length} câu${S.shDay && S.shDay.d === new Date().toISOString().slice(0, 10) ? ` · hôm nay ${S.shDay.n} lượt` : ''}</span></div></div>
  <div class="sh-lv">${SH_LV.map(([v, n, d]) => `<button data-sh="set" data-k="lv" data-v="${v}" aria-pressed="${c.lv === v}"${v === 5 && !roles.length ? ' disabled' : ''}><b>${v}</b><span>${n}<small>${d}</small></span></button>`).join('')}</div>
  <div class="sh-set card">
    <label>Tốc độ ${seg('rate', [[0.6, '0.6x'], [0.8, '0.8x'], [1, '1x']], c.rate)}</label>
    ${c.lv !== 4 && c.lv !== 5 ? `<label>Mỗi câu nghe ${seg('rep', [[1, '1'], [2, '2'], [3, '3']], c.rep)} lần</label>` : ''}
    ${c.lv === 3 || c.lv === 5 ? `<label>Thời gian nói ${seg('gap', [[1, 'Ngắn'], [1.3, 'Vừa'], [1.8, 'Dài']], c.gap)}</label>` : ''}
    ${c.lv >= 3 ? `<label>Hiện chữ ${seg('show', [['full', 'Đủ'], ['py', 'Pinyin'], ['hide', 'Ẩn']], c.show)}</label>` : ''}
    ${c.lv === 5 ? `<label>Vai của bạn ${seg('role', roles.map(r => [r[0], r[1]]), c.role)}</label>` : ''}
    ${c.lv === 3 ? `<label class="toggle"><input type="checkbox" data-sh="auto" ${c.auto ? 'checked' : ''}> Tự sang câu tiếp</label>` : ''}
    ${c.lv >= 3 && WSR ? `<label class="toggle"><input type="checkbox" data-sh="recog" ${c.recog ? 'checked' : ''}> Chấm cả âm đọc (cần mạng)</label>` : ''}
  </div>
  ${c.lv === 4 ? `<div class="note">Cấp 4: giọng mẫu chạy liên tục, bạn nói đuổi theo chậm hơn khoảng nửa giây. Máy thu cả lượt rồi chấm thanh điệu và nhịp từng câu. <b>Bắt buộc đeo tai nghe</b>, nếu không micro sẽ thu cả tiếng loa.</div>` : ''}
  <div class="sh-ctl">
    <button class="btn pri sh-go" data-sh="go">${SH.run ? '⏸ Dừng' : SH.i > 0 && SH.i < list.length ? `▶ Tiếp từ câu ${SH.i + 1}` : '▶ Bắt đầu'}</button>
    ${SH.i > 0 && !SH.run ? `<button class="btn" data-sh="restart">↺ Từ đầu</button>` : ''}
    <div class="sh-status" id="shStatus">${esc(SH.phase || SH.msg)}</div>
    <div class="sh-meter" id="shMeter"><i></i></div>
  </div>
  <div class="sh-list" id="shList">${list.map(shLineHTML).join('')}</div>
  <div id="shSum">${SH.sum ? SH.sum : ''}</div>
  </div>`;
}
function vShadow(app){
  const l = D.lessons[S.lesson - 1];
  app.innerHTML = `<div class="eyebrow">${COURSE_NAME[courseOf(l.n)]} · Bài ${l.n} · 第${CN_NUM[l.n - 1]}課</div>
  <h2 class="pg">Shadowing <span class="muted" style="font-weight:500">nói đuổi · <span class="zh">${esc(l.zh)}</span></span></h2>
  <div style="margin-top:12px">${shadowBody()}</div>`;
}
function shRedraw(){ const box = document.querySelector('.sh'); if (!box) return; const y = window.scrollY; box.outerHTML = shadowBody(); window.scrollTo(0, y); }
function shStatus(t){ SH.phase = t; const el = document.getElementById('shStatus'); if (el) el.textContent = t; }
function shMeter(){ const el = document.querySelector('#shMeter i'); if (el) el.style.width = Math.round(SH.level * 100) + '%'; const m = document.getElementById('shMeter'); if (m) m.classList.toggle('on', !!MIC.cur); }
function shFocus(k, scroll){
  SH.i = k; document.querySelectorAll('.sh-line').forEach(el => el.classList.toggle('cur', +el.dataset.k === k));
  const el = document.getElementById('shl' + k); if (el && scroll !== false) { const r = el.getBoundingClientRect(); if (r.top < 120 || r.bottom > window.innerHeight - 40) el.scrollIntoView({block: 'center', behavior: 'smooth'}); }
}
function shKara(k, it, t, dur){
  const el = document.getElementById('shl' + k); if (!el) return;
  const cs = el.querySelectorAll('.kc'); if (!cs.length) return;
  if (t < 0) { cs.forEach(x => x.classList.remove('on', 'now')); return; }
  const m = SH.model[D.aud[shKey(it)]], items = m && m.an && m.an.items;
  let idx = -1;
  if (items && items.length === cs.length) { for (let i = 0; i < items.length; i++) if (t >= items[i].t0 - 0.03) idx = i; }
  else if (dur) idx = Math.min(cs.length - 1, Math.floor(t / dur * cs.length));
  cs.forEach((x, i) => { x.classList.toggle('on', i < idx); x.classList.toggle('now', i === idx); });
}
function shShowRes(k, it){ SH.open = k; const box = document.getElementById('shr' + k); if (box) box.innerHTML = shResultHTML(it, SH.res[it.zh], k); const l = document.getElementById('shl' + k); if (l) { const sc = l.querySelector('.sh-act .sc'); const b = S.shBest && S.shBest[it.zh]; if (b != null) { if (sc) { sc.textContent = b; sc.className = 'sc ' + gradeOf(b)[1]; } else l.querySelector('.sh-act').insertAdjacentHTML('afterbegin', `<span class="sc ${gradeOf(b)[1]}">${b}</span>`); } } }

/* thu + chấm 1 câu (cấp 3, 5 và nút micro từng câu) */
async function shRecLine(it, k, tok){
  const c = shCfg();
  const model = await shModel(it);
  if (tok !== SH.tok) return false;
  const dur = model ? model.dur : Math.max(1.2, [...it.zh].filter(isHan).length * 0.32);
  shStatus('Đang mở micro…');
  let rg = null, rec;
  try {
    rec = await shRecord({max: (dur / Math.min(1, c.rate)) * c.gap * 1000 + 2200, silence: 900, onStart: () => { shBeep(880, 110); shStatus('🎙 Đến lượt bạn, nói ngay…'); rg = shRecog(); }});
  } catch (e) { SH.msg = shMicErr(e); shStatus(SH.msg); return false; }
  shStatus('Đang chấm…');
  const heard = rg ? await rg.stop() : undefined;
  if (tok !== SH.tok) return false;
  await getPy();
  const r = shScore(it, rec, heard === null ? undefined : heard, model);
  SH.res[it.zh] = r; SH.rec[it.zh] = {pcm: rec.pcm, sr: rec.sr, a: r.T && r.T.items && r.T.items.length ? Math.max(0, r.T.items[0].t0 - 0.25) : 0, b: r.T && r.T.items && r.T.items.length ? r.T.items[r.T.items.length - 1].t1 + 0.35 : 0};
  if (r.score != null && !r.err) shSave(it, r);
  shShowRes(k, it);
  shStatus(r.err ? r.err : `Câu ${k + 1}: ${r.score} điểm`);
  return true;
}
async function shPlayLine(it, k, tok, times){
  shModel(it);
  for (let r = 0; r < (times || 1); r++) {
    if (tok !== SH.tok) return;
    shStatus(`▶ Câu ${k + 1}${times > 1 ? ` (lần ${r + 1}/${times})` : ''}`);
    await shPlay(it, (t, d) => shKara(k, it, t, d));
    if (tok !== SH.tok) return;
    if (r < times - 1) await shSleep(350);
  }
}
async function shRun(){
  const c = shCfg(), list = shList(), tok = ++SH.tok;
  SH.run = true; SH.sum = ''; shRedraw();
  if (SH.i >= list.length) SH.i = 0;
  try {
    if (c.lv === 4) await shRunShadow(list, tok);
    else for (let k = SH.i; k < list.length; k++) {
      if (tok !== SH.tok) return;
      shFocus(k); const it = list[k];
      const mine = c.lv === 5 && it.sp === c.role;
      if (mine) { const ok = await shRecLine(it, k, tok); if (!ok && tok === SH.tok && SH.msg) break; await shSleep(500); continue; }
      await shPlayLine(it, k, tok, c.lv === 5 ? 1 : c.rep);
      if (tok !== SH.tok) return;
      if (c.lv === 3) { const ok = await shRecLine(it, k, tok); if (!ok) break; if (!c.auto) { SH.i = k + 1; break; } await shSleep(1400); }
      else await shSleep(c.lv === 1 ? 600 : 450);
      SH.i = k + 1;
    }
  } finally {
    if (tok === SH.tok) { SH.run = false; if (SH.i >= list.length) { SH.i = 0; shStatus(c.lv >= 3 ? 'Xong lượt. Xem điểm từng câu bên dưới, bấm vào câu để nghe lại Mẫu → Mình.' : 'Xong lượt nghe. Chuyển lên cấp tiếp theo khi đã quen.'); } const st = SH.phase; shRedraw(); shStatus(st); }
  }
}
function shStop(){ SH.tok++; SH.run = false; shStopAudio(); if (MIC.cur) MIC.cur.stop(); shMicClose(); }

/* cấp 4: thu liên tục, tách từng câu theo độ trễ, chấm thanh điệu + nhịp */
async function shRunShadow(list, tok){
  const c = shCfg();
  shStatus('Đang tải giọng mẫu…');
  const models = []; for (const it of list) models.push(await shModel(it));
  if (tok !== SH.tok) return;
  let recP, t0 = 0; const marks = [];
  try { recP = shRecord({max: 15 * 60 * 1000, keep: true, onStart: t => { t0 = t; }}); await shSleep(250); }
  catch (e) { SH.msg = shMicErr(e); shStatus(SH.msg); return; }
  if (!MIC.cur) { const r = await recP.catch(e => e); SH.msg = shMicErr(r); shStatus(SH.msg); return; }
  shBeep(660, 90); await shSleep(400);
  for (let k = SH.i; k < list.length; k++) {
    if (tok !== SH.tok) break;
    shFocus(k); const it = list[k];
    const a = (performance.now() - t0) / 1000;
    shStatus(`🎙 Nói đuổi theo câu ${k + 1}/${list.length}`);
    await shPlay(it, (t, d) => shKara(k, it, t, d));
    marks.push({k, a, b: (performance.now() - t0) / 1000});
    await shSleep(450);
  }
  await shSleep(1600);
  if (MIC.cur) MIC.cur.stop();
  const rec = await recP; shMicClose();
  if (!marks.length) return;
  shStatus('Đang chấm cả lượt…');
  await shSleep(30);
  // đường năng lượng 10 ms của bản thu và của mẫu (đặt theo thời điểm phát)
  const sr = rec.sr, hop = Math.round(sr / 100), nF = Math.floor(rec.pcm.length / hop);
  const env = new Float32Array(nF); for (let f = 0; f < nF; f++) { let s = 0; for (let j = 0; j < hop; j++) { const v = rec.pcm[f * hop + j]; s += v * v; } env[f] = Math.sqrt(s / hop); }
  const menv = new Float32Array(nF);
  marks.forEach(m => { const md = models[m.k]; if (!md) return; const mh = Math.round(md.sr / 100), len = Math.floor(md.pcm.length / mh); const span = (m.b - m.a) * 100;
    for (let f = 0; f < span; f++) { const src = Math.floor(f / span * len); let s = 0; for (let j = 0; j < mh; j++) { const v = md.pcm[src * mh + j] || 0; s += v * v; } const at = Math.round(m.a * 100) + f; if (at < nF) menv[at] = Math.sqrt(s / mh); } });
  const corr = lag => { let sxy = 0, sxx = 0, syy = 0; for (let f = 0; f + lag < nF; f++) { const x = menv[f], y = env[f + lag]; sxy += x * y; sxx += x * x; syy += y * y; } return sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0; };
  let best = 0, bestLag = 50, echo = 0; for (let L = 0; L <= 150; L += 2) { const v = corr(L); if (L <= 12) echo = Math.max(echo, v); else if (L >= 15 && v > best) { best = v; bestLag = L; } }
  const lag = bestLag / 100;
  const echoWarn = echo > 0.55 && echo > best + 0.05;
  let tot = 0, cnt = 0;
  marks.forEach(m => {
    const it = list[m.k], md = models[m.k], tones = shTones(it);
    const a0 = Math.max(0, m.a + lag - 0.25), a1 = Math.min(rec.pcm.length / sr, m.b + lag + 0.6);
    const pcm = rec.pcm.subarray(Math.floor(a0 * sr), Math.floor(a1 * sr));
    let vo = false; for (let f = Math.floor(a0 * 100); f < Math.floor(a1 * 100) && f < nF; f++) if (env[f] > 0.02) { vo = true; break; }
    const r = shScore(it, {pcm, sr, voiced: vo}, undefined, md);
    if (echoWarn) { r.err = 'Micro thu lẫn tiếng loa nên không chấm được. Hãy đeo tai nghe rồi làm lại cấp 4.'; r.score = null; }
    SH.res[it.zh] = r; SH.rec[it.zh] = {pcm, sr, a: 0, b: 0};
    if (r.score != null && !r.err) { shSave(it, r); tot += r.score; cnt++; }
  });
  SH.sum = `<div class="card sh-sum"><b>Kết quả lượt nói đuổi</b><div>${echoWarn ? 'Micro thu lẫn tiếng loa, chưa chấm được. Hãy đeo tai nghe.' : `Điểm trung bình <b>${cnt ? Math.round(tot / cnt) : 0}</b> · bạn nói chậm hơn mẫu khoảng ${lag.toFixed(1)} giây ${lag > 1.2 ? '(hơi chậm, cố bám sát hơn)' : lag < 0.25 ? '(rất sát)' : '(tốt)'}`}</div><div class="small muted">Bấm micro ở từng câu để luyện riêng câu điểm thấp.</div></div>`;
  SH.i = list.length;
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-sh]'); if (!b) return;
  const a = b.dataset.sh, c = shCfg(), list = shList(), k = +b.dataset.i;
  shCtx();
  if (a === 'set') {
    if (SH.run) shStop();
    let v = b.dataset.v; if (['lv', 'rep'].includes(b.dataset.k)) v = +v; if (['rate', 'gap'].includes(b.dataset.k)) v = parseFloat(v);
    c[b.dataset.k] = v;
    if (b.dataset.k === 'lv') { if (v === 4) c.show = 'hide'; else if (v === 3 && c.show === 'hide') c.show = 'full'; if (v === 5) c.src = 'bk'; SH.i = 0; SH.sum = ''; }
    if (b.dataset.k === 'src') { SH.i = 0; SH.sum = ''; SH.open = null; }
    save(); shRedraw(); return;
  }
  if (a === 'go') { if (SH.run) { shStop(); SH.phase = 'Đã dừng.'; shRedraw(); } else shRun(); return; }
  if (a === 'restart') { SH.i = 0; SH.sum = ''; shRun(); return; }
  if (a === 'reveal') { SH.reveal = SH.reveal || {}; SH.reveal[k] = true; shRedraw(); return; }
  const it = list[k]; if (!it) return;
  if (a === 'play') { if (SH.run) shStop(); const tok = ++SH.tok; shFocus(k, false); shPlayLine(it, k, tok, 1).then(() => { if (tok === SH.tok) shStatus(''); }); return; }
  if (a === 'recOne') { if (SH.run) shStop(); const tok = ++SH.tok; shFocus(k, false); (async () => { await shPlayLine(it, k, tok, 1); if (tok === SH.tok) await shRecLine(it, k, tok); })(); return; }
  if (a === 'mine') { const r = SH.rec[it.zh]; if (r) { shStopAudio(); shPlayPcm(r.pcm, r.sr, r.a, r.b); } return; }
  if (a === 'ab') { const r = SH.rec[it.zh]; if (!r) return; const tok = ++SH.tok; (async () => { await shPlayLine(it, k, tok, 1); if (tok !== SH.tok) return; await shSleep(300); shStatus('▶ Giọng của bạn'); await shPlayPcm(r.pcm, r.sr, r.a, r.b); shStatus(''); })(); return; }
});
document.addEventListener('change', e => {
  const b = e.target.closest('[data-sh]'); if (!b) return;
  const c = shCfg(); if (b.dataset.sh === 'auto') c.auto = b.checked; if (b.dataset.sh === 'recog') c.recog = b.checked; save();
});
document.addEventListener('click', e => { const l = e.target.closest('.sh-line'); if (!l || e.target.closest('button,input,a,.sh-resbox')) return; const k = +l.dataset.k, it = shList()[k]; if (it && SH.res[it.zh]) { SH.open = SH.open === k ? null : k; document.querySelectorAll('.sh-resbox').forEach(x => { x.innerHTML = ''; }); if (SH.open === k) shShowRes(k, it); } });
window.addEventListener('hashchange', () => { if (SH.run || MIC.cur) shStop(); });
