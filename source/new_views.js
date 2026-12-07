/* ================= HOME ================= */
function vHome(app){
  const uniq = new Map(); ALLW.forEach(w => { if (/[一-鿿]/.test(w.h)) uniq.set(wkey(w.L, w.h), w); });
  const kw = [...uniq.keys()].filter(k => S.known[k]).length;
  const kc = D.order.filter(c => S.kc[c]).length;
  const acc = S.stats.a ? Math.round(100 * S.stats.c / S.stats.a) : 0;
  const sp = Object.values(S.speak || {}); const spAvg = sp.length ? Math.round(sp.reduce((a, b) => a + b, 0) / sp.length) : 0;
  const l = D.lessons[S.lesson - 1];
  const step = (k, n, d) => `<a href="#bai-hoc" data-act="goSub" data-k="${k}"><b>${n}</b><span>${d}</span></a>`;
  app.innerHTML = `
  <div class="row" style="gap:6px;margin-bottom:10px"><span class="small muted">Cấp độ:</span><span class="chip acc">A1 · 14 bài</span><span class="chip">A2 · sẽ thêm</span><span class="chip">B1 · sẽ thêm</span></div>
  <div class="eyebrow">Hôm nay học gì</div>
  <h2 class="pg">Đang học Bài ${l.n}: <span class="zh">${esc(l.zh)}</span></h2>
  <p class="lead">${esc(l.vi)} · phần ${l.part}/2. Mỗi buổi đi theo 6 bước dưới đây, tất cả nằm trong mục Bài học.</p>
  <div class="steps" style="margin-bottom:22px">
    ${step('tv', 'Từ vựng', D.vocab[S.lesson].length + ' từ, pinyin + âm bồi')}
    ${step('fc', 'Bộ thẻ', 'Lật thẻ ghi nhớ')}
    ${step('ht', 'Hán tự', charsOf(S.lesson).length + ' chữ mới, thứ tự nét')}
    ${step('mc', 'Mẫu câu', D.grammar[S.lesson].length + ' mẫu ngữ pháp')}
    ${step('bk', 'Bài khóa', 'Nghe, đọc, nhập vai')}
    ${step('ln', 'Luyện nói', 'Đọc và được chấm điểm')}
  </div>
  <div class="stats">
    <div class="card stat"><div class="eyebrow">Từ đã thuộc</div><div class="num">${kw} <small>/ ${uniq.size}</small></div><div class="bar" style="margin-top:8px"><i style="width:${uniq.size ? 100 * kw / uniq.size : 0}%"></i></div></div>
    <div class="card stat"><div class="eyebrow">Chữ Hán đã viết</div><div class="num">${kc} <small>/ ${D.order.length}</small></div><div class="bar" style="margin-top:8px"><i style="width:${100 * kc / D.order.length}%"></i></div></div>
    <div class="card stat"><div class="eyebrow">Điểm nói trung bình</div><div class="num">${spAvg} <small>/ 100</small></div><div class="small muted" style="margin-top:6px">${sp.length} câu đã luyện nói</div></div>
    <div class="card stat"><div class="eyebrow">Luyện tập</div><div class="num">${acc}<small>% đúng</small></div><div class="small muted" style="margin-top:6px">${S.stats.c}/${S.stats.a} câu · chuỗi ${streak()} ngày</div></div>
  </div>
  <div class="row" style="justify-content:space-between;margin-bottom:10px"><h3>14 bài cấp độ A1</h3><span class="small muted">Chọn bài để vào học</span></div>
  <div class="grid g3">${D.lessons.map(l => {
    const ws = D.vocab[l.n].filter(w => /[一-鿿]/.test(w.h)); const k = ws.filter(w => S.known[wkey(l.n, w.h)]).length;
    return `<button class="card lcard ${l.n === S.lesson ? 'cur' : ''}" data-act="goLesson" data-l="${l.n}">
      <span class="eyebrow">A1 · Bài ${l.n} · 第${CN_NUM[l.n - 1]}課</span>
      <span class="zh">${esc(l.zh)}</span>
      <span class="small muted">${esc(l.vi)} · phần ${l.part}</span>
      <span class="row small muted" style="gap:8px"><span>${ws.length} từ</span><span>${charsOf(l.n).length} chữ</span><span>${D.grammar[l.n].length} mẫu câu</span></span>
      <span class="bar" style="width:100%"><i style="width:${ws.length ? 100 * k / ws.length : 0}%"></i></span>
    </button>`; }).join('')}</div>`;
}

/* ================= LESSON (all-in-one) ================= */
const LSUB = [['tv','1. Từ vựng'],['fc','2. Bộ thẻ'],['ht','3. Hán tự'],['mc','4. Mẫu câu'],['bk','5. Bài khóa'],['ln','6. Luyện nói'],['lt','Kiểm tra bài']];
function vLesson(app){
  const sub = view.ls;
  let body = '';
  if (sub === 'tv') { view.tv = 'list'; body = vocabBody(); }
  else if (sub === 'fc') { view.tv = 'fc'; body = vocabBody(); }
  else if (sub === 'ht') body = hanziLessonBody();
  else if (sub === 'mc') body = grammarBody();
  else if (sub === 'bk') body = dialogBody();
  else if (sub === 'ln') body = speakLessonBody();
  else body = practiceBody(true);
  const l = D.lessons[S.lesson - 1];
  app.innerHTML = `<div class="eyebrow">A1 · Bài ${l.n} · 第${CN_NUM[l.n - 1]}課 · phần ${l.part}/2</div>
  <h2 class="pg"><span class="zh">${esc(l.zh)}</span> <span class="muted" style="font-weight:500">${esc(l.vi)}</span></h2>
  <nav class="lsub" aria-label="Các phần của bài">${LSUB.map(([k, n]) => `<button data-act="ls" data-k="${k}" aria-pressed="${sub === k}">${n}</button>`).join('')}</nav>
  <div style="margin-top:16px">${body}</div>
  <div class="row" style="justify-content:space-between;margin-top:22px;border-top:1px solid var(--line);padding-top:14px">${lessonNav()}</div>`;
  if (sub === 'ln') drawSpeak();
}
function lessonNav(){
  const i = LSUB.findIndex(x => x[0] === view.ls);
  const prev = LSUB[i - 1], next = LSUB[i + 1];
  return `<span>${prev ? `<button class="btn" data-act="ls" data-k="${prev[0]}">← ${prev[1]}</button>` : (S.lesson > 1 ? `<button class="btn" data-act="lesson" data-l="${S.lesson - 1}">← Bài ${S.lesson - 1}</button>` : '')}</span>
    <span>${next ? `<button class="btn pri" data-act="ls" data-k="${next[0]}">${next[1]} →</button>` : (S.lesson < 14 ? `<button class="btn pri" data-act="lesson" data-l="${S.lesson + 1}">Sang bài ${S.lesson + 1} →</button>` : '')}</span>`;
}
function hanziLessonBody(){
  const cs = charsOf(S.lesson);
  return `<p class="lead" style="margin-bottom:12px">${cs.length} chữ phồn thể xuất hiện lần đầu ở bài này. Bấm chữ để xem hoạt hình thứ tự nét (bộ thủ tô màu riêng), cấu tạo, âm Hán Việt và luyện viết. Chấm xanh là chữ đã viết xong.</p>
  <div class="grid g-c">${cs.map(ctile).join('')}</div>
  <div class="row" style="margin-top:16px"><button class="btn" data-act="lPrac" data-k="write">Luyện viết các chữ này</button><button class="btn" data-act="lPrac" data-k="hv">Luyện âm Hán Việt</button><button class="btn" data-act="lPrac" data-k="which">Luyện nhận bộ thủ</button></div>`;
}

/* ================= RADICALS & MIND MAPS ================= */
function radicalsBody(){
  return `<p class="lead" style="margin-bottom:12px">${RADS.length} bộ thủ xuất hiện trong ${D.order.length} chữ A1, xếp theo số chữ. Nhớ bộ giúp đoán nghĩa chữ mới: 氵 liên quan nước (湯, 海, 游泳), 言 liên quan lời nói (請, 謝, 說, 課).</p>
    <div class="grid g2">${RADS.map(r => { const R = D.radicals[r]; const cs = radGroups[r]; return `
    <button class="card radc" data-act="radOpen" data-r="${esc(r)}"><span class="rg zh">${r}</span>
      <span><b>Bộ ${esc(R.name)}</b><br><span class="small muted">${esc(R.m)}</span><br><span class="small muted">Dạng gốc: <span class="zh">${esc(R.f)}</span></span></span>
      <span class="cnt">${cs.length}</span>
      <span class="cs zh">${cs.join(' ')}</span></button>`; }).join('')}</div>`;
}
function vBoThu(app){
  const subs = [['rad','Danh sách bộ thủ'],['word','Sơ đồ: Chữ → Từ ghép'],['radmap','Sơ đồ: Bộ → Chữ → Từ'],['char','Sơ đồ: Chữ → Thành phần']];
  let body = '';
  if (view.so === 'rad') body = radicalsBody();
  else if (view.so === 'word') {
    const cands = D.order.map(c => [c, wordsWithChar(c).filter(w => w.h !== c && /^[一-鿿]+$/.test(w.h)).length]).filter(x => x[1] >= 2).sort((a, b) => b[1] - a[1]);
    const c = view.soWord; const d = D.chars[c]; const exs = examplesFor(c, 3);
    body = `<div class="row" style="margin-bottom:10px"><label class="small muted" for="selWord">Chữ ở giữa:</label>
      <select id="selWord" data-act="selWord" class="sel">${cands.map(([x, n]) => `<option value="${x}" ${x === c ? 'selected' : ''}>${x} ${D.chars[x].p} · ${esc(D.chars[x].hv)} (${n} từ)</option>`).join('')}</select>
      <button class="btn sm" data-act="soWordRandom">Chữ ngẫu nhiên</button>${playBtn(c)}</div>
      <div class="card" style="padding:12px 12px 4px"><h3 style="margin:2px 4px 6px"><span class="zh" style="font-size:22px">${c}</span> /${d.p}/ ${abHTML(d.p)}: ${esc(d.hv.toUpperCase())}, ${esc(d.m)}</h3>
      <div class="mm-wrap" style="border:0">${wordMap(c)}</div>
      ${exs.length ? `<div style="padding:4px 6px 10px"><div class="eyebrow" style="margin-bottom:4px">Ví dụ</div>${exs.map((e, i) => `<div class="ex">${playBtn(e.zh)}<div><div class="zhs" style="font-size:19px">${String.fromCharCode(97 + i)}. ${zhHTML(e.zh, e.py)}</div><div class="py">/${pyHTML(e.py)}/</div><div class="small">${abHTML(e.py)}</div><div class="vi">${esc(e.vi)}</div></div></div>`).join('')}</div>` : ''}</div>`;
  } else if (view.so === 'radmap') {
    body = `<div class="row" style="margin-bottom:10px"><label class="small muted" for="selRad">Chọn bộ:</label>
      <select id="selRad" data-act="selRad" class="sel">${RADS.filter(r => radGroups[r].length >= 2).map(r => `<option value="${esc(r)}" ${r === view.soRad ? 'selected' : ''}>${r} · Bộ ${esc(D.radicals[r].name)} (${radGroups[r].length} chữ)</option>`).join('')}</select>
      <button class="btn sm" data-act="soRandom">Bộ ngẫu nhiên</button></div>
      <div class="mm-wrap">${mapRad(view.soRad)}</div>
      <p class="small muted">Vòng trong: các chữ A1 có bộ ${view.soRad}. Vòng ngoài: từ ghép trong giáo trình (bấm để nghe).</p>`;
  } else {
    const recent = ['請','謝','說','們','媽','嗎','館','飯','錢','銀','樓','校','想','意','聽','時','明','好','妹','姐'];
    body = `<div class="row" style="margin-bottom:10px"><span class="small muted">Chữ ở giữa:</span>${recent.map(c => `<button class="btn sm zh" style="font-size:18px;${c === view.soChar ? 'border-color:var(--accent);color:var(--accent)' : ''}" data-act="mindChar" data-c="${c}">${c}</button>`).join('')}</div>
      <div class="mm-wrap">${mapChar(view.soChar)}</div>
      <p class="small muted">Nhánh là thành phần của chữ ${view.soChar}; lá là các chữ A1 khác cũng chứa thành phần đó. Bấm chữ ở lá để đổi tâm sơ đồ.</p>`;
  }
  app.innerHTML = `<div class="eyebrow">Hán tự</div><h2 class="pg">Bộ thủ & Sơ đồ tư duy</h2>
  <p class="lead">Một bộ thủ ghép được nhiều chữ, một chữ ghép được nhiều từ. Học theo mạng lưới thay vì học rời từng chữ. Bài luyện bộ thủ và Hán tự nằm ở mục <a href="#luyen-tap">Luyện tập</a>.</p>
  <div class="seg" style="margin-bottom:16px">${subs.map(([k, n]) => `<button data-act="so" data-k="${k}" aria-pressed="${view.so === k}">${n}</button>`).join('')}</div>` + body;
}

/* ================= GRAMMAR ================= */
function grammarBody(){
  const gs = D.grammar[S.lesson];
  return `<p class="lead" style="margin-bottom:10px">${gs.length} mẫu câu. Mỗi mẫu có công thức, lưu ý và ví dụ; bấm "Luyện mẫu này" để sắp xếp lại câu ví dụ.</p>` + dispToggles() +
  `<div class="stack ${S.py ? '' : 'hide-py'} ${S.vi ? '' : 'hide-vi'} ${S.ab ? '' : 'hide-ab'}">${gs.map((g, gi) => `
    <section class="card"><div class="row" style="justify-content:space-between"><div class="row" style="gap:8px"><span class="chip acc">Mẫu ${gi + 1}</span><h3>${esc(g.t)}</h3></div><button class="btn sm" data-act="gPrac" data-g="${gi}">Luyện mẫu này</button></div>
    ${formulaHTML(g.f, g.k)}
    <p class="small muted" style="margin:0 0 6px">${esc(g.n)}</p>
    ${g.ex.map(([zh, py, vi]) => `<div class="ex">${playBtn(zh)}<div><div class="zhs">${zhHTML(zh, py)}</div><div class="py">${pyHTML(py)}</div><div class="small">${abHTML(py)}</div><div class="vi">${esc(vi)}</div></div></div>`).join('')}
    <div id="gp${gi}"></div></section>`).join('')}</div>`;
}

/* ================= DIALOGUE ================= */
function dialogBody(){
  const lines = D.dial[S.lesson]; const sps = [...new Set(lines.map(l => l.sp))];
  if (dlg.L !== S.lesson) { dlg.L = S.lesson; dlg.role = ''; dlg.reveal = new Set(); }
  return `<p class="lead" style="margin-bottom:10px">Bài khóa (課文). Nghe từng câu hoặc cả bài; chế độ nhập vai che lời của nhân vật bạn chọn để bạn tự nói.</p>` + dispToggles() +
  `<div class="row" style="justify-content:space-between;margin-bottom:12px">
    <div class="row"><button class="btn pri" data-act="dlgPlay">${dlg.playing ? 'Dừng' : 'Nghe cả bài'}</button>
    <span class="small muted">Nhập vai:</span><div class="seg"><button data-act="dlgRole" data-r="" aria-pressed="${!dlg.role}">Tắt</button>${sps.map(s => `<button data-act="dlgRole" data-r="${esc(s)}" aria-pressed="${dlg.role === s}"><span class="zh">${esc(s)}</span></button>`).join('')}</div></div>
    <button class="btn" data-act="ls" data-k="ln">Luyện nói bài khóa →</button></div>
  <div class="dl ${S.py ? '' : 'hide-py'} ${S.vi ? '' : 'hide-vi'} ${S.ab ? '' : 'hide-ab'}">${lines.map((l, i) => { const si = sps.indexOf(l.sp); const veiled = dlg.role === l.sp && !dlg.reveal.has(i); return `
    <div class="line ${si % 2 ? 'b' : ''} ${dlg.idx === i ? 'speaking' : ''}" id="ln${i}"><div class="who">${esc(l.spv)}<small>${esc(l.sp)}</small></div>
    <div>${veiled ? `<button class="veil" data-act="dlgReveal" data-i="${i}">Lượt của bạn: nói câu này, rồi chạm để kiểm tra</button><div class="vi small muted" style="margin-top:4px">${esc(l.vi)}</div>` :
      `<div class="zhs">${zhHTML(l.zh, l.py)}</div><div class="py">${pyHTML(l.py)}</div><div class="small">${abHTML(l.py)}</div><div class="vi">${esc(l.vi)}</div>`}</div>
    <button class="play" data-act="sayLine" data-i="${i}" aria-label="Nghe câu ${i + 1}">${PLAY}</button></div>`; }).join('')}</div>`;
}

/* ================= SPEAKING (chấm phát âm) ================= */
const WSR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
const SP = {d:null, ready:false, lang:'zh-TW', listening:false, text:'', partial:'', result:null, msg:'', list:[], i:0, rec:null, timer:null};
let PYM = null;
const getPy = () => PYM ? Promise.resolve(PYM) : fetch('pinyin.json').then(r => r.json()).then(j => (PYM = j)).catch(() => (PYM = {}));
const dictP = (window.claude && typeof window.claude.use === 'function') ? window.claude.use('dictation').catch(() => null) : Promise.resolve(null);
const ERRMSG = {not_granted:'Micro chưa được cho phép. Mở menu Quyền (Permissions) của trang để bật lại.', dismissed:'Bạn đã đóng hộp hỏi quyền micro. Bấm Nói lại để được hỏi lần nữa.', unavailable:'Nhận dạng giọng nói tiếng Trung chưa có cho tài khoản hoặc trình duyệt này.', rate_limited:'Micro đang bận, thử lại sau vài giây.', upstream_error:'Micro hoặc dịch vụ nhận dạng gặp lỗi, thử lại.', 'not-allowed':'Trình duyệt chặn micro ở trang này.', 'no-speech':'Chưa nghe thấy gì. Nói to và rõ hơn.', network:'Mất kết nối tới dịch vụ nhận dạng.'};
dictP.then(d => {
  SP.d = d; SP.ready = true;
  if (d) {
    d.onPartial(e => { SP.partial = e.text; drawSpeak(); });
    d.onFinal(e => { SP.text += e.text; SP.partial = ''; drawSpeak(); });
    d.onState(e => {
      if (e.state === 'idle') {
        if (e.reason === 'unavailable' && SP.lang === 'zh-TW') { SP.lang = 'zh'; if (!SP.text) SP.msg = 'Đã chuyển sang nhận dạng tiếng Trung chung, bấm Nói lại.'; }
        else if (e.reason && !['stopped', 'viewer_stopped', 'hidden'].includes(e.reason)) SP.msg = ERRMSG[e.reason] || ERRMSG.upstream_error;
        finishSpeak();
      }
      drawSpeak();
    });
  }
  drawSpeak();
});
function speakAvailable(){ return !!(SP.d || WSR); }
function startSpeak(){
  const t = SP.list[SP.i]; if (!t) return;
  SP.text = ''; SP.partial = ''; SP.result = null; SP.msg = '';
  const n = [...t.zh].filter(isHan).length;
  if (SP.d) {
    SP.listening = true;
    SP.d.start({language: SP.lang}).catch(err => {
      SP.listening = false; clearTimeout(SP.timer);
      if (err && err.code === 'unavailable' && SP.lang === 'zh-TW') { SP.lang = 'zh'; SP.msg = 'Đã chuyển sang nhận dạng tiếng Trung chung, bấm Nói lại.'; }
      else SP.msg = ERRMSG[err && err.code] || ERRMSG.upstream_error;
      drawSpeak();
    });
  } else if (WSR) {
    try {
      const rec = new WSR(); SP.rec = rec; rec.lang = 'zh-TW'; rec.interimResults = true; rec.maxAlternatives = 1;
      rec.onresult = ev => { let fin = '', part = ''; for (let i = 0; i < ev.results.length; i++) { const r = ev.results[i]; if (r.isFinal) fin += r[0].transcript; else part += r[0].transcript; } SP.text = fin; SP.partial = part; drawSpeak(); };
      rec.onerror = ev => { SP.msg = ERRMSG[ev.error] || ERRMSG.upstream_error; };
      rec.onend = () => { finishSpeak(); drawSpeak(); };
      SP.listening = true; rec.start();
    } catch (e) { SP.listening = false; SP.msg = ERRMSG['not-allowed']; }
  } else { SP.msg = 'Trình duyệt này không có nhận dạng giọng nói.'; }
  clearTimeout(SP.timer); if (SP.listening) SP.timer = setTimeout(stopSpeak, 3500 + 520 * n);
  drawSpeak();
}
function stopSpeak(){
  clearTimeout(SP.timer);
  try { if (SP.d && SP.d.active()) SP.d.stop(); else if (SP.rec) SP.rec.stop(); } catch (e) {}
}
function finishSpeak(){
  if (!SP.listening) return;
  SP.listening = false; clearTimeout(SP.timer); SP.rec = null;
  const heard = (SP.text + ' ' + SP.partial).trim(); SP.partial = '';
  if (!heard) { if (!SP.msg) SP.msg = ERRMSG['no-speech']; drawSpeak(); return; }
  const t = SP.list[SP.i];
  getPy().then(() => {
    SP.result = scoreSpeech(t, heard);
    S.speak = S.speak || {}; const k = t.zh; S.speak[k] = Math.max(S.speak[k] || 0, SP.result.score);
    markDay(); save(); drawSpeak();
  });
}
const ZD = '零一二三四五六七八九';
function numZh(n){
  n = +n; if (n < 10) return ZD[n];
  if (n < 100) return (n >= 20 ? ZD[Math.floor(n / 10)] : '') + '十' + (n % 10 ? ZD[n % 10] : '');
  if (n < 1000) return ZD[Math.floor(n / 100)] + '百' + (n % 100 ? (n % 100 < 10 ? '零' : '') + (n % 100 < 20 && n % 100 >= 10 ? '一' : '') + numZh(n % 100) : '');
  if (n < 10000) return ZD[Math.floor(n / 1000)] + '千' + (n % 1000 ? (n % 1000 < 100 ? '零' : '') + numZh(n % 1000) : '');
  return String(n).split('').map(d => ZD[+d]).join('');
}
const cpy = c => (D.chars[c] && D.chars[c].p) || (PYM && PYM[c]) || '';
function scoreSpeech(t, heard){
  const norm = heard.replace(/\d+/g, m => numZh(m));
  const tz = [...t.zh].filter(isHan);
  const sy = sylls(t.py); const okSy = sy && sy.length === tz.length;
  const T = tz.map((c, i) => { const p = okSy ? sy[i] : cpy(c); return {c, p, b: plain(p), t: toneOf(p)}; });
  const H = [...norm].filter(isHan).map(c => { const p = cpy(c); return {c, p, b: plain(p), t: toneOf(p)}; });
  const n = T.length, m = H.length;
  const L = Array.from({length: n + 1}, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = (T[i].b && T[i].b === H[j].b) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const match = new Array(n).fill(-1); let i = 0, j = 0;
  while (i < n && j < m) { if (T[i].b && T[i].b === H[j].b) { match[i] = j; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
  let nb = 0, nt = 0; const items = T.map((x, k) => {
    const h = match[k] >= 0 ? H[match[k]] : null;
    if (h) { nb++; const toneOk = h.c === x.c || h.t === x.t || x.t === 5 || h.t === 5; if (toneOk) nt++; return Object.assign({st: toneOk ? 'ok' : 'tone', h}, x); }
    return Object.assign({st: 'miss', h: null}, x);
  });
  // ghép chữ bị nghe sai với chữ thừa nằm cùng khoảng trống
  const used = new Set(match.filter(x => x >= 0));
  items.forEach((it, k) => {
    if (it.st !== 'miss') return;
    let lo = -1, hi = m; for (let a = k - 1; a >= 0; a--) if (match[a] >= 0) { lo = match[a]; break; } for (let a = k + 1; a < n; a++) if (match[a] >= 0) { hi = match[a]; break; }
    for (let q = lo + 1; q < hi; q++) if (!used.has(q)) { it.h = H[q]; used.add(q); break; }
  });
  const extra = m - used.size;
  const score = n ? Math.max(0, Math.min(100, Math.round(100 * (0.7 * nb + 0.3 * nt) / n - 4 * Math.max(0, extra)))) : 0;
  return {score, items, heard: norm, nb, nt, n};
}
function gradeOf(s){ return s >= 90 ? ['Xuất sắc', 'ok'] : s >= 75 ? ['Tốt', 'ok'] : s >= 50 ? ['Khá, cần luyện thêm', 'warn'] : ['Chưa đạt, nghe mẫu và nói lại', 'no']; }
function speakItems(L){
  const out = [];
  D.vocab[L].forEach(w => { if (/^[一-鿿]+$/.test(w.h)) out.push({src:'tv', zh: w.h, py: w.p, vi: w.m}); });
  D.grammar[L].forEach(g => g.ex.forEach(([zh, py, vi]) => out.push({src:'mc', zh, py, vi})));
  D.dial[L].forEach(l => out.push({src:'bk', zh: l.zh, py: l.py, vi: l.vi, who: l.spv}));
  return out;
}
function speakLessonBody(){
  const src = view.spSrc;
  const list = speakItems(S.lesson).filter(x => x.src === src);
  if (SP.ctx !== 'lesson' || SP.L !== S.lesson || SP.src !== src) { SP.ctx = 'lesson'; SP.L = S.lesson; SP.src = src; SP.list = list; SP.i = 0; SP.result = null; SP.msg = ''; }
  return `<p class="lead" style="margin-bottom:10px">Nghe câu mẫu, bấm <b>Nói</b> rồi đọc to. Máy nhận dạng giọng của bạn và chấm theo từng âm tiết.</p>
  <div class="row" style="margin-bottom:12px"><div class="seg"><button data-act="spSrc" data-k="tv" aria-pressed="${src === 'tv'}">Từ vựng</button><button data-act="spSrc" data-k="mc" aria-pressed="${src === 'mc'}">Câu mẫu</button><button data-act="spSrc" data-k="bk" aria-pressed="${src === 'bk'}">Bài khóa</button></div><span class="small muted">${list.length} câu · đã luyện ${list.filter(x => S.speak && S.speak[x.zh] != null).length}</span></div>
  <div id="spCard"></div>
  <div class="splist">${list.map((x, k) => { const b = S.speak && S.speak[x.zh]; return `<button data-act="spGo" data-i="${k}" class="${k === SP.i ? 'cur' : ''}"><span class="zh">${esc(x.zh.length > 14 ? x.zh.slice(0, 13) + '…' : x.zh)}</span>${b != null ? `<span class="sc ${gradeOf(b)[1]}">${b}</span>` : ''}</button>`; }).join('')}</div>`;
}
function speakCardHTML(){
  const t = SP.list[SP.i];
  if (!t) return '<p class="muted">Không có câu nào.</p>';
  const r = SP.result;
  const target = r ? `<div class="zh sp-target">${r.items.map(it => `<span class="sp-${it.st}" title="${esc(it.p)}">${it.c}</span>`).join('')}</div>` : `<div class="sp-target">${zhHTML(t.zh, t.py)}</div>`;
  let res = '';
  if (r) {
    const [g, cls] = gradeOf(r.score);
    const bad = r.items.filter(it => it.st !== 'ok');
    res = `<div class="sp-res"><div class="sp-score ${cls}"><b>${r.score}</b><span>/100</span></div><div style="min-width:0">
      <div class="sp-grade ${cls}">${g}</div>
      <div class="small">Máy nghe được: <span class="zh" style="font-size:18px">${esc(r.heard) || '(trống)'}</span></div>
      <div class="small muted">Đúng âm ${r.nb}/${r.n} · đúng thanh ${r.nt}/${r.n}</div></div></div>
      ${bad.length ? `<ul class="sp-fb">${bad.map(it => `<li><span class="zh" style="font-size:18px">${it.c}</span> <b>${esc(it.p)}</b> ${abHTML(it.p)}: ${it.st === 'tone' ? `âm đúng nhưng thanh chưa chuẩn (nghe như <b>${esc(it.h.p)}</b>)` : it.h ? `nghe thành <span class="zh">${it.h.c}</span> <b>${esc(it.h.p)}</b>` : 'chưa nghe thấy âm này'} <button class="play" data-act="say" data-text="${it.c}" aria-label="Nghe ${esc(it.p)}">${PLAY}</button></li>`).join('')}</ul>` : '<p class="small" style="color:var(--ok)">Tất cả âm tiết đều khớp.</p>'}`;
  }
  const live = SP.listening ? `<div class="sp-live"><span class="dot"></span> Đang nghe… <span class="zh">${esc(SP.text + SP.partial)}</span></div>` : '';
  const can = speakAvailable();
  const ready = SP.ready || WSR;
  return `<div class="card sp-card">
    <div class="row" style="justify-content:space-between"><span class="eyebrow">Câu ${SP.i + 1}/${SP.list.length}${t.who ? ' · ' + esc(t.who) : ''}</span><span class="row" style="gap:6px"><button class="btn sm" data-act="spMove" data-d="-1">←</button><button class="btn sm" data-act="spMove" data-d="1">→</button></span></div>
    ${target}
    <div class="${S.py ? '' : 'hide-py'}"><div class="py" style="font-size:18px">${pyHTML(t.py)}</div></div>
    <div>${abHTML(t.py)}</div>
    <div class="muted">${esc(t.vi)}</div>
    <div class="row" style="margin-top:14px">
      <button class="btn" data-act="say" data-text="${esc(t.zh)}">▶ Nghe mẫu</button>
      <button class="btn" data-act="saySlow" data-text="${esc(t.zh)}">▶ Nghe chậm</button>
      ${can ? `<button class="btn pri mic ${SP.listening ? 'on' : ''}" data-act="spRec"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg> ${SP.listening ? 'Dừng & chấm' : (r ? 'Nói lại' : 'Nói')}</button>` : (ready ? '' : '<span class="small muted">Đang kiểm tra micro…</span>')}
      ${r && SP.i < SP.list.length - 1 ? `<button class="btn" data-act="spMove" data-d="1">Câu tiếp →</button>` : ''}
    </div>
    ${live}
    ${SP.msg ? `<div class="fb no">${esc(SP.msg)}</div>` : ''}
    ${!can && ready ? `<div class="note" style="margin-top:12px">Chấm phát âm cần nhận dạng giọng nói: mở trang bằng Chrome hoặc Edge trên máy tính, hoặc cửa sổ chính của app Claude trên máy tính. Ở đây bạn vẫn nghe mẫu và tự đánh giá được.
      <div class="row" style="margin-top:8px"><span>Tự chấm:</span>${[['40','Chưa ổn'],['70','Tạm được'],['95','Đọc tốt']].map(([v, n]) => `<button class="btn sm" data-act="spSelf" data-v="${v}">${n}</button>`).join('')}</div></div>` : ''}
    ${res}
  </div>`;
}
function drawSpeak(){
  const el = $('#spCard'); if (!el) return;
  el.innerHTML = speakCardHTML();
  document.querySelectorAll('.splist button').forEach((b, k) => b.classList.toggle('cur', k === SP.i));
}

/* ================= PRACTICE ================= */
const PGROUPS = [
  ['Từ vựng & mẫu câu', [['zh2vi','Hán tự → Nghĩa','字','Nhìn từ, chọn nghĩa.'],['vi2zh','Nghĩa → Hán tự','義','Đọc nghĩa, chọn từ.'],['listen','Nghe → chọn từ','聽','Nghe máy đọc, chọn từ.'],['pinyin','Chọn pinyin đúng','音','Phân biệt dấu thanh.'],['order','Sắp xếp câu','排','Ghép từ thành câu.'],['fill','Điền vào mẫu câu','填','Chọn từ khóa ngữ pháp.']]],
  ['Hán tự & bộ thủ', [['write','Viết chữ Hán','寫','Viết từng nét theo thứ tự.'],['hv','Âm Hán Việt','漢','Nhìn chữ, chọn âm Hán Việt.'],['cpy','Đọc chữ (pinyin)','讀','Nhìn chữ, chọn pinyin và thanh.'],['radmean','Nghĩa của bộ thủ','部','Nhìn bộ, chọn tên và nghĩa.'],['which','Chữ thuộc bộ nào','謝','Nhìn chữ, chọn bộ thủ.'],['build','Ghép bộ thành chữ','言＋射','Cho các thành phần, chọn chữ.'],['family','Tìm chữ cùng bộ','氵','Chọn tất cả chữ có bộ cho trước.'],['center','Đoán chữ trung tâm','今＿','Từ ghép bị che một chữ, đoán chữ.'],['fillmap','Điền sơ đồ bộ thủ','？','Sơ đồ bộ thủ bị che một chữ.']]],
  ['Luyện nói', [['speak','Đọc và chấm điểm','說','10 câu ngẫu nhiên, máy chấm phát âm.']]],
];
const MP_MODES = new Set(['hv','cpy','radmean','which','build','family','center','fillmap']);
const ALLMODES = PGROUPS.flatMap(g => g[1]);
function modeName(k){ const m = ALLMODES.find(x => x[0] === k); return m ? m[1] : ''; }
function practiceBody(inLesson){
  const st = P.st;
  const scope = inLesson ? `<p class="small muted" style="margin:0 0 12px">Kiểm tra trong phạm vi bài ${S.lesson}. Ôn nhiều bài cùng lúc ở mục <a href="#luyen-tap">Luyện tập</a>.</p>` :
    `<div class="row" style="margin-bottom:14px"><span class="small muted">Phạm vi:</span><div class="seg">
    <button data-act="scope" data-k="one" aria-pressed="${S.scope === 'one'}">Bài ${S.lesson}</button><button data-act="scope" data-k="upto" aria-pressed="${S.scope === 'upto'}">Bài 1 → ${S.lesson}</button><button data-act="scope" data-k="all" aria-pressed="${S.scope === 'all'}">Cả 14 bài</button></div></div>`;
  if (mindPrac.st) return scope + mindPrac.html();
  if (view.spSession) {
    return scope + `<div class="row" style="justify-content:space-between;margin-bottom:10px"><b>Luyện nói · ${SP.list.length} câu ngẫu nhiên</b><button class="btn sm" data-act="spExit">Thoát</button></div><div id="spCard"></div>`;
  }
  if (!st) {
    return scope + PGROUPS.map(([g, ms]) => `<h3 style="margin:16px 0 8px">${g}</h3><div class="modes">${ms.map(([k, n, gl, d]) => `<button class="card mode" data-act="pStart" data-k="${k}"><span class="glyph">${gl}</span><b>${n}</b><span>${d}</span></button>`).join('')}</div>`).join('');
  }
  if (st.done) {
    return scope + `<div class="card" style="text-align:center;padding:28px"><div class="eyebrow">${esc(modeName(st.mode))}</div>
      ${st.empty ? '<p>Phạm vi này chưa đủ dữ liệu cho dạng bài này. Hãy mở rộng phạm vi.</p>' : `<div style="font-size:44px;font-weight:700">${st.ok}/${st.total}</div>`}
      ${st.wrong.length ? `<h3 style="margin:14px 0 8px">Cần ôn lại</h3><div class="row" style="justify-content:center">${st.wrong.map(q => { const t = q.w ? q.w.h : q.c || (q.it && q.it.zh) || (q.fill && q.fill.zh); return `<button class="btn sm zh" data-act="say" data-text="${esc(t)}" style="font-size:17px">${esc(t)}</button>`; }).join('')}</div>` : ''}
      <div class="row" style="justify-content:center;margin-top:16px"><button class="btn pri" data-act="pStart" data-k="${st.mode}">Làm lại</button><button class="btn" data-act="pExit">Chọn dạng khác</button></div></div>`;
  }
  const q = st.q; let inner = '';
  if (q.type === 'mc') {
    inner = `<div class="qprompt">${q.prompt}</div><div class="opts">${q.opts.map((o, i) => `<button class="opt ${st.ans ? (o.ok ? 'right' : st.pick === i ? 'wrong' : '') : ''}" data-act="pAns" data-i="${i}" ${st.ans ? 'disabled' : ''}>${o.html}</button>`).join('')}</div>${st.ans ? afterHTML(st.ans === 'ok', q.reveal) : ''}`;
  } else if (q.type === 'order') {
    const it = q.it;
    inner = `<div class="qprompt"><div class="mid">${esc(it.vi)}</div><div class="small muted">Chạm các từ theo đúng thứ tự</div></div>
    <div class="tokens ans">${q.built.map((b, i) => `<button class="tok" data-act="oBack" data-i="${i}" ${st.ans ? 'disabled' : ''}>${esc(b.t)}</button>`).join('') || '<span class="small muted" style="align-self:center">Câu của bạn hiện ở đây</span>'}</div>
    <div class="tokens">${q.pool.map((p, i) => `<button class="tok" data-act="oPick" data-i="${i}" ${st.ans ? 'disabled' : ''}>${esc(p.t)}</button>`).join('')}</div>
    ${st.ans ? afterHTML(st.ans === 'ok', `${it.zh} · ${it.py}`) : `<div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn" data-act="oReset">Làm lại câu</button><button class="btn pri" data-act="oCheck" ${q.pool.length ? 'disabled' : ''}>Kiểm tra</button></div>`}`;
  } else if (q.type === 'write') {
    const d = D.chars[q.c];
    inner = `<div class="qprompt" style="padding-bottom:8px"><div class="mid">${esc(d.m)}</div><div class="muted">${d.p} ${abHTML(d.p)} · Hán Việt ${esc(d.hv)} · ${d.n} nét · bộ ${esc(d.r)}</div></div>
    <div class="writer" style="width:260px;height:260px">${riceGrid()}<div class="hw" id="hw"></div></div>
    <div class="small muted" id="wMsg" style="text-align:center;margin-top:8px">Viết từng nét vào ô. Sai 2 lần sẽ có gợi ý.</div>
    <div id="pAfter"><div class="row" style="justify-content:center;margin-top:10px"><button class="btn sm" data-act="wHint">Xem mẫu</button><button class="btn sm" data-act="wSkip">Bỏ qua</button></div></div>`;
  }
  return scope + `<div class="card"><div class="qhead"><span class="eyebrow">${esc(modeName(st.mode))} · câu ${Math.min(st.n + (st.ans ? 0 : 1), st.total)}/${st.total} · đúng ${st.ok}</span><button class="btn sm" data-act="pExit">Thoát</button></div>
    <div class="bar" style="margin-bottom:10px"><i style="width:${100 * st.n / st.total}%"></i></div>${inner}</div>`;
}
function vPractice(app){
  app.innerHTML = `<div class="eyebrow">Ôn tập tổng hợp</div><h2 class="pg">Luyện tập</h2><p class="lead">Ba nhóm bài: từ vựng và mẫu câu, Hán tự và bộ thủ, luyện nói có chấm điểm. Chọn phạm vi rồi chọn dạng bài; mỗi lượt 8-10 câu.</p>` + practiceBody(false);
  if (view.spSession) drawSpeak();
}
function startSpeakSession(){
  const items = [];
  for (let L = 1; L <= 14; L++) if (inScope(L)) items.push(...speakItems(L).filter(x => [...x.zh].filter(isHan).length <= 14));
  SP.ctx = 'prac'; SP.list = pick(items, 10); SP.i = 0; SP.result = null; SP.msg = ''; view.spSession = true; render();
}

/* ================= KNOWLEDGE SYSTEM ================= */
const GCATS = [
  ['Câu hỏi', /Câu hỏi|Hỏi|還是|好不好|怎麼樣|什麼時候|嗎|呢/],
  ['Thời gian & giờ', /thời gian|Nói giờ|點半|從 … 到|Thời gian/],
  ['Nơi chốn & phương hướng', /在 chỉ|Phương vị|Nơi chốn|到 \+|在 \+ nơi/],
  ['Số đếm & lượng từ', /Lượng từ|Số từ|兩|多 chỉ|家 làm/],
  ['Trợ động từ: muốn, biết, có thể, phải', /想|會|能|可以|得 \(děi\)|一定要/],
  ['Phó từ: mức độ, phạm vi, tần suất', /很|都|也|太|真|最|這麼|有一點|剛|每|不是|Phủ định|đang/],
  ['Cấu trúc câu khác', /./],
];
function vSystem(app){
  const allG = []; for (let L = 1; L <= 14; L++) D.grammar[L].forEach((g, i) => allG.push(Object.assign({L, i}, g)));
  const byCat = GCATS.map(([n, re]) => [n, []]);
  allG.forEach(g => { const k = GCATS.findIndex(([n, re]) => re.test(g.t)); byCat[k][1].push(g); });
  const POS_ORDER = ['Danh từ','Động từ','Tính từ','Đại từ','Phó từ','Trợ động từ','Lượng từ','Số từ','Giới từ','Liên từ','Trợ từ','Cụm từ','Tên riêng'];
  const byPos = POS_ORDER.map(p => [p, ALLW.filter(w => w.pos === p && /[一-鿿]/.test(w.h))]).filter(x => x[1].length);
  const topR = RADS.slice(0, 24);
  app.innerHTML = `<div class="eyebrow">Tổng hợp cấp độ A1</div><h2 class="pg">Hệ thống kiến thức</h2>
  <p class="lead">Toàn bộ kiến thức 14 bài gom theo chủ điểm, để ôn trước kiểm tra. Bấm từng mục để mở; bấm nhãn "Bài" để về đúng phần trong bài học.</p>
  <div class="stack sys">
  <details open><summary><b>1. Bản đồ 14 bài</b><span class="small muted">chủ đề, mẫu câu chính</span></summary>
    <div class="tbl-x"><table class="fjtable"><thead><tr><th>Bài</th><th>Chủ đề</th><th>Mẫu câu chính</th><th>Từ</th></tr></thead><tbody>
    ${D.lessons.map(l => `<tr><td><button class="chip acc" data-act="goSubL" data-l="${l.n}" data-k="tv">Bài ${l.n}</button></td><td><span class="zh" style="font-size:18px">${esc(l.zh)}</span><br><span class="small muted">${esc(l.vi)}</span></td><td class="small">${D.grammar[l.n].map(g => esc(g.t)).join(' · ')}</td><td class="small">${D.vocab[l.n].length}</td></tr>`).join('')}
    </tbody></table></div></details>
  <details><summary><b>2. Ngữ pháp theo chủ điểm</b><span class="small muted">${allG.length} mẫu câu</span></summary>
    ${byCat.filter(x => x[1].length).map(([n, gs]) => `<h3 style="margin:14px 0 6px">${n} <span class="small muted" style="font-weight:400">(${gs.length})</span></h3>
      <div class="sysg">${gs.map(g => `<div class="sysrow"><button class="chip acc" data-act="goSubL" data-l="${g.L}" data-k="mc">Bài ${g.L}</button><div style="min-width:0"><b>${esc(g.t)}</b><div class="small" style="color:var(--accent)">${esc(g.f)}</div><div class="small"><span class="zh" style="font-size:17px">${esc(g.ex[0][0])}</span> <span class="muted">${esc(g.ex[0][2])}</span></div></div>${playBtn(g.ex[0][0])}</div>`).join('')}</div>`).join('')}
  </details>
  <details><summary><b>3. Từ vựng theo từ loại</b><span class="small muted">${ALLW.length} mục</span></summary>
    ${byPos.map(([p, ws]) => `<h3 style="margin:14px 0 6px">${p} <span class="small muted" style="font-weight:400">(${ws.length})</span></h3>
      <div class="wchips">${ws.map(w => `<button data-act="say" data-text="${esc(w.h)}" title="${esc(w.p)} · ${esc(w.m)} · Bài ${w.L}"><span class="zh">${esc(w.h)}</span><span class="small">${esc(w.p)}</span><span class="small muted">${esc(w.m.split(/[,;(]/)[0])}</span></button>`).join('')}</div>`).join('')}
  </details>
  <details><summary><b>4. Phát âm cần nhớ</b><span class="small muted">thanh điệu, biến điệu, cặp bật hơi</span></summary>
    <div class="grid g2" style="margin-top:10px">
      <div class="card"><h3>4 thanh điệu</h3><ul class="small"><li><b class="t1">Thanh 1 (55)</b>: cao, bằng · 媽 mā</li><li><b class="t2">Thanh 2 (35)</b>: đi lên · 麻 má</li><li><b class="t3">Thanh 3 (214)</b>: xuống rồi lên · 馬 mǎ</li><li><b class="t4">Thanh 4 (51)</b>: rơi mạnh · 罵 mà</li><li><b class="t5">Thanh nhẹ</b>: ngắn, nhẹ · 嗎 ma</li></ul></div>
      <div class="card"><h3>Biến điệu</h3><ul class="small"><li>3 + 3 → <b>2 + 3</b>: 你好 ní hǎo</li><li>不 + thanh 4 → <b>bú</b>: 不是 bú shì</li><li>一 + thanh 4 → <b>yí</b>: 一個 yí ge</li><li>一 + thanh 1, 2, 3 → <b>yì</b>: 一杯 yì bēi</li></ul></div>
      <div class="card"><h3>Cặp không bật hơi / bật hơi</h3><p class="small">b-p · d-t · g-k · z-c · zh-ch · j-q</p><p class="small muted">Âm bồi đánh dấu bật hơi bằng chữ <sup>h</sup> nhỏ: p<sup>h</sup>, ch<sup>h</sup>, tr<sup>h</sup>, ts<sup>h</sup>.</p></div>
      <div class="card"><h3>Viết pinyin</h3><ul class="small"><li>ü sau j, q, x, y bỏ hai chấm: 去 qù</li><li>iou → iu, uei → ui, uen → un</li><li>Dấu thanh đặt trên a, rồi o/e</li></ul></div>
    </div></details>
  <details><summary><b>5. Bộ thủ quan trọng</b><span class="small muted">${topR.length} bộ gặp nhiều nhất</span></summary>
    <div class="tbl-x"><table class="fjtable"><thead><tr><th>Bộ</th><th>Tên · nghĩa</th><th>Chữ A1</th></tr></thead><tbody>
    ${topR.map(r => `<tr><td><button class="zh hz" data-act="radOpen" data-r="${esc(r)}" style="font-size:28px;border:0;background:none">${r}</button></td><td><b>${esc(D.radicals[r].name)}</b><br><span class="small muted">${esc(D.radicals[r].m)}</span></td><td class="zh" style="font-size:20px">${radGroups[r].map(c => `<span class="hz" data-act="char" data-c="${c}">${c}</span>`).join(' ')}</td></tr>`).join('')}
    </tbody></table></div></details>
  </div>`;
}
