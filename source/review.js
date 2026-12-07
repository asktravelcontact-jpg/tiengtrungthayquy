/* ================= ROADMAP (Lộ trình 20 buổi) ================= */
function planStatus(item){
  if (item[0] === 'L') return LEVELS.filter(L => exPassed('L' + item[1], L.k)).length;
  if (item[0] === 'R' || item[0] === 'K') return LEVELS.filter(L => exPassed('R' + item[1] + '-' + item[2], L.k)).length;
  return -1;
}
function vHome(app){
  const uniq = new Map(); ALLW.forEach(w => { if (/[一-鿿]/.test(w.h)) uniq.set(wkey(w.L, w.h), w); });
  const kw = [...uniq.keys()].filter(k => S.known[k]).length;
  const kc = D.order.filter(c => S.kc[c]).length;
  const acc = S.stats.a ? Math.round(100 * S.stats.c / S.stats.a) : 0;
  const sp = Object.values(S.speak || {}); const spAvg = sp.length ? Math.round(sp.reduce((a, b) => a + b, 0) / sp.length) : 0;
  const c = view.homeC || courseOf(S.lesson); const l = D.lessons[S.lesson - 1];
  app.innerHTML = `
  <div class="eyebrow">Tiếng Trung phồn thể · Thầy Quý</div>
  <h2 class="pg">Lộ trình học</h2>
  <p class="lead">Hai khóa, mỗi khóa 20 buổi: học bài, ôn tập và luyện phản xạ, kiểm tra cuối khóa. Bấm vào từng buổi để học.</p>
  <div class="card row" style="justify-content:space-between;margin-bottom:18px">
    <div><div class="eyebrow">Học tiếp</div><div style="font-size:17px;font-weight:600">${COURSE_NAME[courseOf(l.n)]} · Bài ${l.n}: <span class="zh">${esc(l.zh)}</span></div><div class="small muted">${esc(l.vi)} · phần ${l.part}/2</div></div>
    <button class="btn pri" data-act="goLesson" data-l="${l.n}">Vào học →</button></div>
  <div class="stats">
    <div class="card stat"><div class="eyebrow">Từ đã thuộc</div><div class="num">${kw} <small>/ ${uniq.size}</small></div><div class="bar" style="margin-top:8px"><i style="width:${uniq.size ? 100 * kw / uniq.size : 0}%"></i></div></div>
    <div class="card stat"><div class="eyebrow">Chữ Hán đã viết</div><div class="num">${kc} <small>/ ${D.order.length}</small></div><div class="bar" style="margin-top:8px"><i style="width:${100 * kc / D.order.length}%"></i></div></div>
    <div class="card stat"><div class="eyebrow">Điểm nói trung bình</div><div class="num">${spAvg} <small>/ 100</small></div><div class="small muted" style="margin-top:6px">${sp.length} câu đã luyện nói</div></div>
    <div class="card stat"><div class="eyebrow">Luyện tập</div><div class="num">${acc}<small>% đúng</small></div><div class="small muted" style="margin-top:6px">${S.stats.c}/${S.stats.a} câu · chuỗi ${streak()} ngày</div></div>
  </div>
  <div class="row" style="justify-content:space-between;margin-bottom:10px"><div class="seg">${['A','B'].map(k => `<button data-act="homeC" data-k="${k}" aria-pressed="${c === k}">Phồn thể ${COURSE_NAME[k]}</button>`).join('')}</div><span class="small muted">★ = số mức kiểm tra đã qua (Dễ, Trung bình, Khó)</span></div>
  <div class="plan">${PLAN[c].map((it, i) => {
    const st = planStatus(it); const stars = st >= 0 ? `<span class="pstars">${'★'.repeat(st)}<span>${'★'.repeat(3 - st)}</span></span>` : '';
    let title, sub, act, cls = '';
    if (it[0] === 'P') { title = it[1]; sub = 'Thanh mẫu, vận mẫu, thanh điệu, ghép âm'; act = `href="#phat-am"`; }
    else if (it[0] === 'L') { const x = D.lessons[it[1] - 1]; title = `${esc(x.vi)} (${x.part})`; sub = `Bài ${x.n} · <span class="zh">${esc(x.zh)}</span> · ${D.vocab[x.n].length} từ · ${D.grammar[x.n].length} mẫu câu`; act = `href="#bai-hoc" data-act="goLesson" data-l="${x.n}"`; cls = x.n === S.lesson ? 'cur' : ''; }
    else if (it[0] === 'R') { title = 'Ôn tập và luyện phản xạ'; sub = `Bài ${it[1]} - ${it[2]}`; act = `href="#on-tap" data-act="goReview" data-k="R" data-a="${it[1]}" data-b="${it[2]}"`; cls = 'rv'; }
    else { title = 'Kiểm tra cuối khóa'; sub = `Toàn bộ bài ${it[1]} - ${it[2]}`; act = `href="#on-tap" data-act="goReview" data-k="K" data-a="${it[1]}" data-b="${it[2]}"`; cls = 'kt'; }
    return `<a class="prow ${cls}" ${act}><span class="pnum">${i + 1}</span><span class="ptxt"><b>${title}</b><span class="small muted">${sub}</span></span>${stars}</a>`;
  }).join('')}</div>`;
}

/* ================= REVIEW & COURSE EXAM ================= */
function defaultRv(){
  const c = courseOf(S.lesson);
  const r = PLAN[c].find(it => it[0] === 'R' && S.lesson >= it[1] && S.lesson <= it[2]);
  return r ? {k: 'R', a: r[1], b: r[2]} : {k: 'K', a: c === 'A' ? 1 : 15, b: c === 'A' ? 14 : 30};
}
function reflexItems(a, b){
  const out = [];
  for (let L = a; L <= b; L++) { const ls = D.dial[L]; for (let i = 1; i < ls.length; i++) if (ls[i].sp !== ls[i - 1].sp && [...ls[i].zh].filter(isHan).length <= 18) out.push({src:'px', zh: ls[i].zh, py: ls[i].py, vi: ls[i].vi, who: ls[i].spv, cue: ls[i - 1].zh, cueVi: ls[i - 1].vi, cueWho: ls[i - 1].spv, L}); }
  return out;
}
function vReview(app){
  const rv = view.rv; const sub = view.rvs || (rv.k === 'K' ? 'kt' : 'tom');
  const all = ['A','B'].flatMap(c => PLAN[c].filter(it => it[0] === 'R' || it[0] === 'K').map(it => ({k: it[0], a: it[1], b: it[2], c})));
  const picker = `<div class="rvpick">${all.map(x => `<button data-act="goReview" data-k="${x.k}" data-a="${x.a}" data-b="${x.b}" aria-pressed="${x.a === rv.a && x.b === rv.b}">${x.k === 'K' ? 'Kiểm tra ' + COURSE_NAME[x.c] : 'Ôn bài ' + x.a + '-' + x.b}</button>`).join('')}</div>`;
  const subs = [['tom','Tóm tắt kiến thức'],['px','Luyện phản xạ'],['kt', rv.k === 'K' ? 'Kiểm tra cuối khóa' : 'Kiểm tra']];
  let body = '';
  if (sub === 'tom') {
    body = `<div class="stack">${Array.from({length: rv.b - rv.a + 1}, (_, i) => rv.a + i).map(L => { const l = D.lessons[L - 1]; return `
      <section class="card"><div class="row" style="justify-content:space-between"><h3>Bài ${L}: <span class="zh">${esc(l.zh)}</span> <span class="small muted" style="font-weight:400">${esc(l.vi)} (${l.part})</span></h3><button class="btn sm" data-act="goLesson" data-l="${L}">Vào bài</button></div>
      <div class="sysg" style="margin-top:8px">${D.grammar[L].map(g => `<div class="sysrow" style="grid-template-columns:minmax(0,1fr) auto"><div style="min-width:0"><b>${esc(g.t)}</b><div class="small" style="color:var(--accent)">${esc(g.f)}</div><div class="small"><span class="zh" style="font-size:17px">${esc(g.ex[0][0])}</span> <span class="muted">${esc(g.ex[0][2])}</span></div></div>${playBtn(g.ex[0][0])}</div>`).join('')}</div>
      <div class="row small" style="gap:6px;margin-top:10px">${D.vocab[L].filter(w => /^[一-鿿]+$/.test(w.h) && w.pos !== 'Tên riêng').map(w => `<button class="chip" style="border:0;cursor:pointer;font-size:13px" data-act="say" data-text="${esc(w.h)}" title="${esc(w.p)} · ${esc(w.m)}"><span class="zh" style="font-size:15px">${esc(w.h)}</span> ${esc(w.m.split(/[,;(]/)[0])}</button>`).join('')}</div></section>`; }).join('')}</div>`;
  } else if (sub === 'px') {
    const items = reflexItems(rv.a, rv.b); const key = 'px' + rv.a + '-' + rv.b;
    if (SP.ctx !== key) { SP.ctx = key; SP.list = items; SP.i = 0; SP.result = null; SP.msg = ''; SP.hint = false; }
    body = `<p class="lead" style="margin-bottom:10px">Luyện phản xạ: nghe một câu trong bài khóa, rồi tự nói câu đáp tiếp theo bằng tiếng Trung. Chỉ có nghĩa tiếng Việt làm gợi ý; máy chấm điểm phát âm và nội dung.</p>
      <div id="spCard"></div>
      <div class="splist">${items.map((x, k) => { const b = S.speak && S.speak[x.zh]; return `<button data-act="spGo" data-i="${k}" class="${k === SP.i ? 'cur' : ''}"><span class="small">B${x.L}</span>${b != null ? `<span class="sc ${gradeOf(b)[1]}">${b}</span>` : ''}</button>`; }).join('')}</div>`;
  } else {
    body = E.st && !E.st.inLesson ? examBody() : `<p class="lead" style="margin-bottom:12px">${rv.k === 'K' ? `Kiểm tra cuối khóa ${COURSE_NAME[courseOf(rv.a)]}: câu hỏi lấy ngẫu nhiên từ toàn bộ bài ${rv.a} - ${rv.b}.` : `Kiểm tra tổng hợp bài ${rv.a} - ${rv.b}.`} Ba mức Dễ, Trung bình, Khó; mức Khó phải đúng tất cả. Làm lại không giới hạn.</p>` + examLevelsHTML(false);
  }
  app.innerHTML = `<div class="eyebrow">Ôn tập & Kiểm tra</div><h2 class="pg">${rv.k === 'K' ? 'Kiểm tra cuối khóa ' + COURSE_NAME[courseOf(rv.a)] : 'Ôn tập và luyện phản xạ: bài ' + rv.a + ' - ' + rv.b}</h2>
  ${picker}
  <nav class="lsub" aria-label="Phần ôn tập">${subs.map(([k, n]) => `<button data-act="rvs" data-k="${k}" aria-pressed="${sub === k}">${n}</button>`).join('')}</nav>
  <div style="margin-top:16px">${body}</div>`;
  if (sub === 'px') drawSpeak();
}
