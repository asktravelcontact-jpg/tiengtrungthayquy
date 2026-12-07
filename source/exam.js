/* ================= LESSON RADICALS ================= */
function lessonChars(L){ const set = new Set(); D.vocab[L].forEach(w => [...w.h].forEach(c => { if (D.chars[c]) set.add(c); })); return [...set]; }
function radicalsLessonBody(){
  const cs = lessonChars(S.lesson); const g = {};
  cs.forEach(c => { const r = D.chars[c].r; (g[r] = g[r] || []).push(c); });
  const rs = Object.keys(g).sort((a, b) => g[b].length - g[a].length || radGroups[b].length - radGroups[a].length);
  return `<p class="lead" style="margin-bottom:12px">${rs.length} bộ thủ có trong ${cs.length} chữ của bài ${S.lesson}. Học bộ trước, chữ sau: nhìn bộ đoán nghĩa, nhìn chữ tìm bộ.</p>
  <div class="grid g2">${rs.map(r => { const R = D.radicals[r]; const others = radGroups[r].filter(c => !g[r].includes(c)); return `
    <div class="card radc" style="cursor:default"><button class="rg zh" data-act="radOpen" data-r="${esc(r)}" style="border:0;cursor:pointer">${r}</button>
      <span><b>Bộ ${esc(R.name)}</b><br><span class="small muted">${esc(R.m)}</span><br><span class="small muted">Dạng gốc: <span class="zh">${esc(R.f)}</span></span></span>
      <span class="cnt" title="Số chữ trong bài">${g[r].length}</span>
      <span class="cs zh" style="grid-column:1/-1"><span class="small muted" style="font-family:var(--f-ui);letter-spacing:0">Trong bài: </span>${g[r].map(c => `<span class="hz" data-act="char" data-c="${c}">${c}</span>`).join(' ')}
      ${others.length ? `<br><span class="small muted" style="font-family:var(--f-ui);letter-spacing:0">Chữ A1 khác: </span><span style="font-size:19px;color:var(--muted)">${others.slice(0, 12).map(c => `<span class="hz" data-act="char" data-c="${c}">${c}</span>`).join(' ')}</span>` : ''}</span>
    </div>`; }).join('')}</div>
  <div class="row" style="margin-top:16px"><button class="btn" data-act="lPrac" data-k="radmean">Luyện nghĩa bộ thủ</button><button class="btn" data-act="lPrac" data-k="which">Chữ thuộc bộ nào</button><button class="btn" data-act="lPrac" data-k="build">Ghép bộ thành chữ</button><button class="btn" data-act="lPrac" data-k="family">Tìm chữ cùng bộ</button></div>`;
}

/* ================= EXAM (trắc nghiệm theo mức độ) ================= */
const LEVELS = [
  {k:1, name:'Dễ', n:10, pass:70, types:['zh2vi','vi2zh','tf','listen','hv','radmean','match'], d:'Nhận biết: nghĩa của từ, nghe chọn từ, âm Hán Việt, bộ thủ, ghép cặp.'},
  {k:2, name:'Trung bình', n:15, pass:85, types:['pinyin','cpy','which','fill','order','dialog','build','match','tf','listen'], d:'Thông hiểu: thanh điệu, bộ thủ, điền mẫu câu, sắp xếp câu, nghe hiểu bài khóa.'},
  {k:3, name:'Khó', n:20, pass:100, types:['type','order','sentvi','fill','dialog','build','pinyin','listen','vi2zh','match'], d:'Vận dụng: gõ pinyin, chọn câu đúng ngữ pháp, nghe hiểu. Phải đúng tất cả mới qua.'},
];
const E = {st:null};
const exKey = inLesson => inLesson ? 'L' + S.lesson : 'G-' + S.scope + (S.scope === 'all' ? '' : S.lesson);
function exPassed(key, lv){ return !!(S.pass && S.pass[key] && S.pass[key][lv] != null && S.pass[key][lv] >= LEVELS[lv - 1].pass); }
function exBest(key, lv){ return S.pass && S.pass[key] ? S.pass[key][lv] : null; }
function exUnlocked(key, lv){ return lv === 1 || exPassed(key, lv - 1); }
function charsInScope(){ let cs = D.order.filter(c => inScope(D.chars[c].L)); if (cs.length < 8) { const set = new Set(); wordsInScope().forEach(w => [...w.h].forEach(c => { if (D.chars[c]) set.add(c); })); cs = [...set]; } return cs; }
function mcQ(prompt, correct, others, fmt, reveal, sayText){
  const opts = shuffle([correct].concat(others.slice(0, 3))).map(o => ({html: fmt(o), ok: o === correct}));
  return {type:'mc', prompt, opts, reveal, sayText};
}
function examQ(type){
  const ws = wordsInScope(); const cs = charsInScope();
  const uniqBy = (arr, f) => arr.filter((x, i, a) => a.findIndex(y => f(y) === f(x)) === i);
  switch (type) {
    case 'zh2vi': case 'vi2zh': case 'listen': case 'pinyin': case 'fill': return makeQ(type);
    case 'order': { const q = makeQ('order'); return q; }
    case 'tf': {
      const w = pick(ws, 1)[0]; if (!w) return null; const truth = Math.random() < .5;
      const other = pick(ws.filter(x => x.m !== w.m), 1)[0]; const m = truth || !other ? w.m : other.m;
      return {type:'mc', prompt: `<div class="small muted">Đúng hay sai?</div><div class="zh big" style="font-size:56px">${esc(w.h)}</div><div class="mid">nghĩa là "${esc(m)}"</div>`,
        opts: [{html:'<b>Đúng</b>', ok: m === w.m}, {html:'<b>Sai</b>', ok: m !== w.m}], reveal: `${w.h} · ${w.p} · ${w.m}`, sayText: w.h};
    }
    case 'hv': { const c = pick(cs, 1)[0]; if (!c) return null; const d = D.chars[c];
      return mcQ(`<div class="small muted">Âm Hán Việt của chữ này là gì?</div><div class="zh big">${c}</div><div class="muted">${d.p} · ${esc(d.m)}</div>`, d.hv, shuffle(uniqBy(D.order.map(x => D.chars[x].hv).filter(h => h !== d.hv), h => h)), esc, `${c}: Hán Việt ${d.hv}`, c); }
    case 'cpy': { const c = pick(cs.filter(x => toneOf(D.chars[x].p) < 5), 1)[0]; if (!c) return null; const d = D.chars[c]; const b = plain(d.p);
      const others = [1, 2, 3, 4].map(t => markTone(b, t)).filter(x => x !== d.p);
      return mcQ(`<div class="small muted">Chữ này đọc là gì?</div><div class="zh big">${c}</div><div class="muted">${esc(d.m)}</div>`, d.p, others, x => `<span style="font-size:20px">${esc(x)}</span>`, `${c} đọc ${d.p} (${amboi(d.p)})`, c); }
    case 'radmean': { const rs = [...new Set(cs.map(c => D.chars[c].r))]; const r = pick(rs, 1)[0]; if (!r) return null;
      return mcQ(`<div class="small muted">Bộ thủ này tên là gì?</div><div class="zh big">${r}</div>`, r, pick(RADS.filter(x => x !== r && radGroups[x].length >= 2), 3), x => `<b>Bộ ${esc(D.radicals[x].name)}</b> <span class="small muted">· ${esc(D.radicals[x].m.split(/[;(]/)[0])}</span>`, `${r}: bộ ${D.radicals[r].name} (${D.radicals[r].m})`); }
    case 'which': { const c = pick(cs, 1)[0]; if (!c) return null; const r = D.chars[c].r;
      return mcQ(`<div class="small muted">Chữ này thuộc bộ nào?</div><div class="zh big">${c}</div><div class="muted">${D.chars[c].p} · ${esc(D.chars[c].m)}</div>`, r, pick(RADS.filter(x => x !== r && radGroups[x].length >= 2), 3), x => `<span class="zh" style="font-size:26px">${x}</span> Bộ ${esc(D.radicals[x].name)}`, `${c} thuộc bộ ${r} (${D.radicals[r].name})`, c); }
    case 'build': { const cand = cs.filter(c => charComps(c).length >= 2); const c = pick(cand.length ? cand : D.order.filter(c => charComps(c).length >= 2 && D.chars[c].L <= S.lesson), 1)[0]; if (!c) return null;
      const parts = charComps(c); const near = D.order.filter(x => x !== c && (D.chars[x].ca || []).some(y => parts.includes(y)));
      const others = uniqBy(pick(near, 3).concat(pick(D.order.filter(x => x !== c), 6)), x => x).slice(0, 3);
      return mcQ(`<div class="small muted">Ghép các thành phần thành chữ nào?</div><div class="eq">${parts.map((x, i) => `${i ? '<span class="op">+</span>' : ''}<span class="comp"><b>${esc(x)}</b><span>${esc(compName(x)) || '&nbsp;'}</span></span>`).join('')}<span class="op">=</span><span class="q">？</span></div>`, c, others, x => `<span class="zh" style="font-size:34px">${x}</span>`, `${parts.join(' + ')} = ${c} (${D.chars[c].hv}, ${D.chars[c].p})`, c); }
    case 'match': {
      const pool = uniqBy(ws, w => w.m); if (pool.length < 4) return null; const pairs = pick(pool, 4);
      return {type:'match', pairs, left: shuffle(pairs.map((p, i) => i)), right: shuffle(pairs.map((p, i) => i)), sel: null, done: new Set(), err: 0, bad: null};
    }
    case 'type': { const w = pick(ws.filter(x => [...x.h].length <= 3 && sylls(x.p)), 1)[0]; if (!w) return null;
      return {type:'type', w, prompt: `<div class="small muted">Gõ pinyin có thanh điệu (dùng số: ni3 hao3, hoặc dấu: nǐ hǎo)</div><div class="zh big">${esc(w.h)}</div><div class="muted">${esc(w.m)}</div>`, reveal: `${w.h} · ${w.p}`, sayText: w.h}; }
    case 'dialog': {
      const lines = []; for (let L = 1; L <= 14; L++) if (inScope(L)) lines.push(...D.dial[L]);
      if (lines.length < 4) return null; const l = pick(lines, 1)[0];
      const others = uniqBy(pick(lines.filter(x => x.vi !== l.vi), 6), x => x.vi).map(x => x.vi);
      const q = mcQ(`<div class="small muted">Nghe câu trong bài khóa, chọn nghĩa đúng</div><button class="btn pri" data-act="say" data-text="${esc(l.zh)}" style="font-size:16px;padding:12px 20px;margin-top:8px">▶ Nghe lại</button>`, l.vi, others, esc, `${l.zh} · ${l.py}`, l.zh);
      q.autoSay = l.zh; return q;
    }
    case 'sentvi': {
      const it = pick(sentencesInScope().filter(x => x.tokens.length >= 4), 1)[0]; if (!it) return null;
      const right = it.tokens.join(''); const vars = new Set(); let g = 0;
      while (vars.size < 3 && g++ < 60) { const t = it.tokens.slice(); const a = Math.floor(Math.random() * t.length); let b = Math.floor(Math.random() * t.length); if (a === b) b = (b + 1) % t.length; [t[a], t[b]] = [t[b], t[a]]; const v = t.join(''); if (v !== right) vars.add(v); }
      if (vars.size < 3) return null;
      return mcQ(`<div class="small muted">Chọn câu tiếng Trung đúng ngữ pháp</div><div class="mid">${esc(it.vi)}</div>`, right, [...vars], x => `<span class="zh" style="font-size:22px">${esc(x)}</span>`, `${it.zh} · ${it.py}`, it.zh);
    }
  }
  return null;
}
function buildExam(lv){
  const L = LEVELS[lv - 1]; const qs = []; let guard = 0;
  const order = []; while (order.length < L.n) order.push(...shuffle(L.types));
  for (let i = 0; qs.length < L.n && guard < L.n * 6; guard++) {
    const t = order[i % order.length]; i++;
    const q = examQ(t); if (q) { q.kind = t; qs.push(q); }
  }
  return qs;
}
function startExam(lv, inLesson){
  const key = exKey(inLesson);
  if (!exUnlocked(key, lv)) return;
  const qs = buildExam(lv);
  E.st = {lv, key, inLesson, qs, i: 0, ok: 0, ans: null, wrong: [], done: false};
  render(); window.scrollTo(0, 0); afterExamRender();
}
function afterExamRender(){ const st = E.st; if (!st || st.done) return; const q = st.qs[st.i]; if (q && q.autoSay && !st.ans) say(q.autoSay); const inp = $('#exType'); if (inp) inp.focus(); }
function exRecord(ok){
  const st = E.st; st.ans = ok ? 'ok' : 'no'; if (ok) st.ok++; else st.wrong.push(st.qs[st.i]);
  S.stats.a++; if (ok) S.stats.c++; markDay(); save(); render();
}
function exNext(){
  const st = E.st; st.i++; st.ans = null;
  if (st.i >= st.qs.length) {
    st.done = true; const pct = Math.round(100 * st.ok / st.qs.length); st.pct = pct;
    S.pass = S.pass || {}; S.pass[st.key] = S.pass[st.key] || {}; S.pass[st.key][st.lv] = Math.max(S.pass[st.key][st.lv] || 0, pct); save();
  }
  render(); window.scrollTo(0, 0); afterExamRender();
}
function pyUser(s){
  s = s.trim().toLowerCase().replace(/u:|v/g, 'ü');
  if (/\d/.test(s)) {
    const toks = s.match(/[a-zü]+[0-5]?/g) || []; const out = [];
    for (const t of toks) { const m = t.match(/^([a-zü]+)([0-5]?)$/); const segs = segWord(m[1]); if (!segs) return null; segs.forEach((x, i) => out.push([x, i === segs.length - 1 && m[2] ? (+m[2] || 5) : (segs.length === 1 && !m[2] ? 5 : (i === segs.length - 1 ? 5 : -1))])); }
    return out;
  }
  const sy = sylls(s); return sy ? sy.map(x => [plain(x), toneOf(x)]) : null;
}
function checkTyped(q, input){
  const u = pyUser(input); const sy = sylls(q.w.p); if (!u || !sy || u.length !== sy.length) return false;
  const hz = [...q.w.h];
  return sy.every((x, i) => { const b = plain(x), t = toneOf(x); const [ub, ut] = u[i]; if (ub !== b) return false; if (ut === t || (t === 5 && (ut === 5 || ut === 0))) return true; return (hz[i] === '不' || hz[i] === '一') && ut > 0; });
}
function examLevelsHTML(inLesson){
  const key = exKey(inLesson);
  return `<div class="levels">${LEVELS.map(L => { const un = exUnlocked(key, L.k); const ps = exPassed(key, L.k); const best = exBest(key, L.k); return `
    <div class="card level ${ps ? 'passed' : ''} ${un ? '' : 'locked'}">
      <div class="row" style="justify-content:space-between"><span class="lvname">${'★'.repeat(L.k)}<span style="opacity:.25">${'★'.repeat(3 - L.k)}</span> ${L.name}</span>${ps ? '<span class="chip okc">Đã qua</span>' : un ? '' : '<span class="chip">Khóa</span>'}</div>
      <div class="small">${L.n} câu · cần đúng <b>${L.pass === 100 ? 'tất cả' : L.pass + '%'}</b></div>
      <div class="small muted">${L.d}</div>
      <div class="small muted">${best != null ? `Điểm cao nhất: <b style="color:var(--ink)">${best}%</b>` : 'Chưa làm'}</div>
      <button class="btn ${un ? 'pri' : ''}" data-act="exStart" data-lv="${L.k}" data-in="${inLesson ? 1 : 0}" ${un ? '' : 'disabled'}>${un ? (best != null ? 'Làm lại' : 'Bắt đầu') : `Qua mức ${LEVELS[L.k - 2].name} để mở`}</button>
    </div>`; }).join('')}</div>`;
}
function examBody(){
  const st = E.st; const L = LEVELS[st.lv - 1];
  if (st.done) {
    const passed = st.pct >= L.pass; const nextL = LEVELS[st.lv];
    return `<div class="card" style="text-align:center;padding:28px">
      <div class="eyebrow">Kiểm tra mức ${L.name}</div>
      <div class="sp-score ${passed ? 'ok' : 'no'}" style="margin:12px auto"><b>${st.ok}/${st.qs.length}</b><span>${st.pct}%</span></div>
      <h3 class="${passed ? 'ok' : 'no'}" style="font-size:20px">${passed ? 'Đạt! Bạn đã qua mức ' + L.name : `Chưa đạt: cần ${L.pass === 100 ? 'đúng tất cả' : L.pass + '%'}`}</h3>
      <p class="muted">${passed ? (nextL ? `Mức ${nextL.name} đã mở.` : 'Bạn đã hoàn thành mức cao nhất.') : 'Ôn lại các câu sai bên dưới rồi làm lại. Không giới hạn số lần.'}</p>
      ${st.wrong.length ? `<h3 style="margin:14px 0 8px">Câu sai cần ôn</h3><div class="stack" style="text-align:left;max-width:640px;margin:0 auto">${st.wrong.map(q => `<div class="note">${esc(q.reveal || (q.type === 'match' ? q.pairs.map(p => p.h + ' = ' + p.m).join(' · ') : (q.it ? q.it.zh + ' · ' + q.it.py : '')))}</div>`).join('')}</div>` : ''}
      <div class="row" style="justify-content:center;margin-top:16px"><button class="btn pri" data-act="exStart" data-lv="${st.lv}" data-in="${st.inLesson ? 1 : 0}">Làm lại mức ${L.name}</button>
      ${passed && nextL ? `<button class="btn pri" data-act="exStart" data-lv="${nextL.k}" data-in="${st.inLesson ? 1 : 0}">Lên mức ${nextL.name} →</button>` : ''}
      <button class="btn" data-act="exExit">Về danh sách mức</button></div></div>`;
  }
  const q = st.qs[st.i]; let inner = '';
  const fb = st.ans ? `<div class="fb ${st.ans === 'ok' ? 'ok' : 'no'}">${st.ans === 'ok' ? 'Chính xác!' : 'Chưa đúng.'} ${esc(q.reveal || (q.it ? q.it.zh + ' · ' + q.it.py : (q.type === 'match' ? q.pairs.map(p => p.h + ' = ' + p.m).join(' · ') : '')))}</div>
    <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn pri" data-act="exNext">${st.i === st.qs.length - 1 ? 'Xem kết quả' : 'Câu tiếp →'}</button></div>` : '';
  if (q.type === 'mc') {
    inner = `<div class="qprompt">${q.prompt}</div><div class="opts">${q.opts.map((o, i) => `<button class="opt ${st.ans ? (o.ok ? 'right' : st.pick === i ? 'wrong' : '') : ''}" data-act="exAns" data-i="${i}" ${st.ans ? 'disabled' : ''}>${o.html}</button>`).join('')}</div>` + fb;
  } else if (q.type === 'order') {
    const it = q.it;
    inner = `<div class="qprompt"><div class="small muted">Sắp xếp thành câu đúng</div><div class="mid">${esc(it.vi)}</div></div>
    <div class="tokens ans">${q.built.map((b, i) => `<button class="tok" data-act="exOBack" data-i="${i}" ${st.ans ? 'disabled' : ''}>${esc(b.t)}</button>`).join('') || '<span class="small muted" style="align-self:center">Chạm từ bên dưới</span>'}</div>
    <div class="tokens">${q.pool.map((p, i) => `<button class="tok" data-act="exOPick" data-i="${i}" ${st.ans ? 'disabled' : ''}>${esc(p.t)}</button>`).join('')}</div>
    ${st.ans ? fb : `<div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn" data-act="exOReset">Xếp lại</button><button class="btn pri" data-act="exOCheck" ${q.pool.length ? 'disabled' : ''}>Kiểm tra</button></div>`}`;
  } else if (q.type === 'match') {
    inner = `<div class="qprompt" style="padding-bottom:10px"><div class="mid">Ghép từ với nghĩa đúng</div><div class="small muted">Chạm một từ bên trái rồi chạm nghĩa bên phải. ${st.lv === 3 ? 'Mức Khó: không được ghép sai lần nào.' : 'Ghép sai một lần trở lên là câu này sai.'}</div></div>
    <div class="match"><div class="stack">${q.left.map(i => `<button class="opt ${q.done.has(i) ? 'right' : q.sel === i ? 'sel' : ''}" data-act="exML" data-i="${i}" ${q.done.has(i) || st.ans ? 'disabled' : ''}><span class="zh">${esc(q.pairs[i].h)}</span></button>`).join('')}</div>
    <div class="stack">${q.right.map(i => `<button class="opt ${q.done.has(i) ? 'right' : q.bad === i ? 'wrong' : ''}" data-act="exMR" data-i="${i}" ${q.done.has(i) || st.ans ? 'disabled' : ''}>${esc(q.pairs[i].m)}</button>`).join('')}</div></div>
    ${q.err ? `<div class="small no" style="margin-top:8px">Ghép sai ${q.err} lần</div>` : ''}` + fb;
  } else if (q.type === 'type') {
    inner = `<div class="qprompt">${q.prompt}</div>
    <form class="row" data-act="exTypeForm" style="justify-content:center" onsubmit="return false"><input id="exType" class="typein" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ví dụ: ni3 hao3" ${st.ans ? 'disabled' : ''} value="${esc(st.typed || '')}"><button class="btn pri" data-act="exTypeOk" ${st.ans ? 'disabled' : ''}>Kiểm tra</button></form>` + fb;
  }
  return `<div class="card"><div class="qhead"><span class="eyebrow">Kiểm tra mức ${L.name} · câu ${st.i + 1}/${st.qs.length} · đúng ${st.ok}</span><button class="btn sm" data-act="exExit">Thoát</button></div>
    <div class="bar" style="margin-bottom:10px"><i style="width:${100 * (st.i + (st.ans ? 1 : 0)) / st.qs.length}%"></i></div>${inner}</div>`;
}
function examLessonBody(){
  if (E.st && E.st.inLesson) return examBody();
  return `<p class="lead" style="margin-bottom:12px">Trắc nghiệm nhiều dạng (nghĩa, nghe, đúng/sai, ghép cặp, thanh điệu, bộ thủ, ghép chữ, điền mẫu câu, sắp xếp câu, nghe hiểu bài khóa, gõ pinyin) chỉ trong bài ${S.lesson}. Qua mức dưới mới mở mức trên; làm lại bao nhiêu lần cũng được.</p>` + examLevelsHTML(true);
}
