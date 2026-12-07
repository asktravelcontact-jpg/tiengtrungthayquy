/* ================= MẸO NHỚ CHỮ & NGHE LẠI CẢ BÀI ================= */
function mnemo(c){
  const h = D.mn && D.mn[c]; if (h) return {icon: h[0], tip: h[1]};
  const d = D.chars[c]; if (!d) return null;
  const parts = (d.cp || []).filter(x => x !== '？' && !STROKE_ONLY.has(x));
  if (parts.length < 2) return {icon: '✍️', tip: `${c} (${d.hv}): ${d.m}. Viết ${d.n} nét, bộ ${d.r}.`, auto: true};
  const info = x => { const R = D.radicals[x]; const K = (typeof RADMAP !== 'undefined') && RADMAP[x]; const C = D.chars[x];
    const nm = R ? 'bộ ' + R.name : K ? 'bộ ' + K.hv : C ? C.hv : ''; const mm = (R ? R.m : K ? K.m : C ? C.m : '').split(/[;,(]/)[0].trim();
    return {x, nm, mm, py: C ? C.p : K ? K.py : ''}; };
  const ps = parts.map(info);
  const base = plain(d.p);
  const ph = ps.find(p => p.py && plain(p.py) === base && p.x !== d.r);
  const sem = ps.find(p => p.x === d.r) || ps.find(p => p.nm.startsWith('bộ'));
  let tip = `= ${ps.map(p => `${p.x}${p.nm || p.mm ? ` (${[p.nm, p.mm].filter(Boolean).join(': ')})` : ''}`).join(' + ')}.`;
  if (sem && ph && sem.x !== ph.x) tip += ` ${sem.x} gợi nghĩa, ${ph.x} gợi âm đọc ${d.p}: nghĩa "${d.m.split(/[;(]/)[0].trim()}".`;
  else if (sem) tip += ` Bộ ${sem.x} gợi nghĩa liên quan "${sem.mm}"; chữ nghĩa là "${d.m.split(/[;(]/)[0].trim()}".`;
  return {icon: '🧩', tip, auto: true};
}
function mnLine(h){
  if (S.mn === false) return '';
  const cs = [...new Set([...h].filter(c => D.chars[c]))]; if (!cs.length) return '';
  return `<div class="mnline">${cs.map(c => { const m = mnemo(c); return m ? `<span class="mn ${m.auto ? 'auto' : ''}"><span class="mnicon" aria-hidden="true">${m.icon}</span><button class="zh mnc" data-act="char" data-c="${c}">${c}</button><span>${esc(m.tip)}</span></span>` : ''; }).join('')}</div>`;
}
function mnBox(c){
  const m = mnemo(c); if (!m) return '';
  return `<div class="mnbox"><span class="mnicon big" aria-hidden="true">${m.icon}</span><div><div class="eyebrow">${m.auto ? 'Phân tích chữ' : 'Mẹo nhớ'}</div><div>${esc(m.tip)}</div></div></div>`;
}
const LSN = {on: false};
function lsnMark(i){
  document.querySelectorAll('.vrow.speaking').forEach(e => e.classList.remove('speaking'));
  const el = document.getElementById('vw' + i);
  if (el) { el.classList.add('speaking'); el.scrollIntoView({block: 'center', behavior: 'smooth'}); }
  const b = document.querySelector('[data-act="lsnPlay"]'); if (b) b.textContent = LSN.on ? '⏹ Dừng' : '▶ Phát cả bài';
  const now = $('#lsnNow'); if (now) { const ws = D.vocab[S.lesson]; now.innerHTML = i >= 0 && ws[i] ? `Đang đọc ${i + 1}/${ws.length}: <span class="zh" style="font-size:18px;color:var(--ink)">${esc(ws[i].h)}</span> ${S.lsnVi ? '· ' + esc(ws[i].m) : ''}` : ''; }
}
async function lsnPlay(){
  if (LSN.on) { LSN.on = false; try { speechSynthesis.cancel(); } catch (e) {} lsnMark(-1); return; }
  try { speechSynthesis.cancel(); } catch (e) {}
  LSN.on = true; const ws = D.vocab[S.lesson].filter(w => /[\u4e00-\u9fff]/.test(w.h));
  const all = D.vocab[S.lesson];
  const rate = +(S.lsnRate || S.rate || 0.8), rep = +(S.lsnRep || 1), gap = +(S.lsnGap != null ? S.lsnGap : 1);
  for (let i = 0; i < all.length && LSN.on; i++) {
    if (!/[\u4e00-\u9fff]/.test(all[i].h)) continue;
    lsnMark(i);
    for (let r = 0; r < rep && LSN.on; r++) { await say(all[i].h, {rate, queue: true}); if (gap && LSN.on) await new Promise(res => setTimeout(res, gap * 1000)); }
  }
  LSN.on = false; lsnMark(-1);
}
function listenBar(){
  const opt = (k, vals, cur) => vals.map(([v, n]) => `<option value="${v}" ${String(cur) === String(v) ? 'selected' : ''}>${n}</option>`).join('');
  return `<div class="card listenbar"><b>Nghe lại cả bài</b>
    <label>Tốc độ <select class="sel" id="lsnRate" data-lsn="lsnRate">${opt('r', [['0.5','Rất chậm'],['0.65','Chậm'],['0.8','Vừa'],['0.95','Bình thường'],['1.1','Nhanh']], S.lsnRate || '0.8')}</select></label>
    <label>Lặp mỗi từ <select class="sel" id="lsnRep" data-lsn="lsnRep">${opt('p', [['1','1 lần'],['2','2 lần'],['3','3 lần']], S.lsnRep || '1')}</select></label>
    <label>Nghỉ để nói theo <select class="sel" id="lsnGap" data-lsn="lsnGap">${opt('g', [['0','Không nghỉ'],['1','1 giây'],['2','2 giây'],['3','3 giây'],['5','5 giây']], S.lsnGap != null ? S.lsnGap : '1')}</select></label>
    <label class="toggle"><input type="checkbox" id="lsnVi" data-lsn="lsnVi" ${S.lsnVi ? 'checked' : ''}> Hiện nghĩa khi đọc</label>
    <button class="btn sm pri" data-act="lsnPlay">${LSN.on ? '⏹ Dừng' : '▶ Phát cả bài'}</button>
    <span class="small muted" id="lsnNow"></span></div>`;
}
document.addEventListener('click', e => { const t = e.target.closest('[data-act="lsnPlay"]'); if (t) lsnPlay(); });
document.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.lsn; if (!k) return; S[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; save(); });
window.addEventListener('hashchange', () => { if (LSN.on) { LSN.on = false; try { speechSynthesis.cancel(); } catch (e) {} } });
