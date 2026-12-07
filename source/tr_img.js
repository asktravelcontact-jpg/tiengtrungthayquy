/* ================= DỊCH: ĐỌC CHỮ TRONG ẢNH (OCR) ================= */
const TRI = {src: '', text: '', status: '', busy: false, lang: 'chi_tra', pct: 0, err: ''};
const TESS_URL = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
let tessP = null;
function loadTess(){
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  return tessP || (tessP = new Promise((res, rej) => { const s = document.createElement('script'); s.src = TESS_URL; s.onload = () => window.Tesseract ? res(window.Tesseract) : rej(new Error('load')); s.onerror = () => { tessP = null; rej(new Error('load')); }; document.head.appendChild(s); }));
}
function triPanel(){
  const langs = [['chi_tra', 'Chữ Trung (phồn thể)'], ['vie', 'Chữ tiếng Việt']];
  return `<div class="trimg" id="trImgDrop">
    <div class="row" style="justify-content:space-between;gap:8px">
      <div class="row" style="gap:8px">
        <label class="btn sm pri" for="trImgIn">📷 Tải ảnh / chụp ảnh để dịch</label>
        <input type="file" id="trImgIn" accept="image/*" hidden>
        <select id="trImgLang" class="sel" style="font-family:var(--f-ui);font-size:14px" aria-label="Ngôn ngữ trong ảnh">${langs.map(([v, n]) => `<option value="${v}" ${TRI.lang === v ? 'selected' : ''}>${n}</option>`).join('')}</select>
      </div>
      <span class="small muted">Hoặc kéo thả ảnh vào đây, hay dán ảnh (Ctrl/⌘ + V)</span>
    </div>
    ${TRI.src || TRI.status || TRI.err ? `<div class="trimg-body">
      ${TRI.src ? `<img src="${TRI.src}" alt="Ảnh cần dịch" class="trimg-prev">` : ''}
      <div class="trimg-side">
        ${TRI.busy ? `<div class="small"><span class="tr-spin" aria-hidden="true"></span> ${esc(TRI.status)}</div><div class="bar" style="margin-top:6px"><i style="width:${TRI.pct}%"></i></div>` : ''}
        ${TRI.err ? `<div class="fb no">${esc(TRI.err)}</div>` : ''}
        ${!TRI.busy && TRI.text ? `<label class="small muted" for="trImgText">Chữ nhận được từ ảnh (sửa lại nếu có chữ sai):</label>
          <textarea id="trImgText" class="tr-ta" rows="4">${esc(TRI.text)}</textarea>
          <div class="row" style="gap:8px;margin-top:8px"><button type="button" class="btn pri" data-tri="go">Dịch chữ trong ảnh</button><button type="button" class="btn" data-tri="say">▶ Nghe</button><button type="button" class="btn" data-tri="clear">Xóa ảnh</button></div>` : ''}
        ${!TRI.busy && !TRI.text && TRI.src && !TRI.err ? '<div class="small muted">Không đọc được chữ nào trong ảnh. Thử ảnh rõ hơn, chụp thẳng, đủ sáng, chữ không quá nhỏ.</div>' : ''}
      </div></div>` : ''}
  </div>`;
}
function drawTri(){ const b = $('#triBox'); if (b) b.innerHTML = triPanel(); }
function shrinkImage(file){
  return new Promise((res, rej) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => { const M = 2200; let {width: w, height: h} = img; const k = Math.min(1, M / Math.max(w, h)); const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); res({canvas: c, url}); };
    img.onerror = () => rej(new Error('img')); img.src = url;
  });
}
function cleanOcr(t, lang){
  t = (t || '').replace(/\r/g, '');
  if (lang.startsWith('chi')) t = t.replace(/([㐀-鿿，。！？、：；「」『』（）])[ \t]+(?=[㐀-鿿，。！？、：；「」『』（）])/g, '$1').replace(/[ \t]+/g, ' ');
  return t.split('\n').map(s => s.trim()).filter(Boolean).join('\n').trim();
}
async function triRun(file){
  if (!file || !/^image\//.test(file.type)) { TRI.err = 'Hãy chọn một tệp ảnh (JPG, PNG, HEIC...).'; drawTri(); return; }
  if (TRI.src) { try { URL.revokeObjectURL(TRI.src); } catch (e) {} }
  TRI.err = ''; TRI.text = ''; TRI.busy = true; TRI.pct = 0; TRI.status = 'Đang chuẩn bị ảnh…';
  let shot;
  try { shot = await shrinkImage(file); TRI.src = shot.url; } catch (e) { TRI.busy = false; TRI.err = 'Không mở được ảnh này. Thử chụp lại hoặc chọn ảnh JPG/PNG.'; drawTri(); return; }
  TRI.status = 'Đang tải bộ nhận dạng chữ (lần đầu hơi lâu)…'; drawTri();
  try {
    const T = await loadTess();
    const r = await T.recognize(shot.canvas, TRI.lang, {logger: m => { if (m.status) { TRI.status = m.status === 'recognizing text' ? 'Đang đọc chữ trong ảnh…' : /load|init/i.test(m.status) ? 'Đang tải dữ liệu chữ ' + (TRI.lang === 'vie' ? 'tiếng Việt' : 'tiếng Trung') + '…' : TRI.status; TRI.pct = Math.round((m.progress || 0) * 100); const st = document.querySelector('.trimg-side .small'); const bar = document.querySelector('.trimg-side .bar i'); if (st) st.lastChild.textContent = ' ' + TRI.status + (TRI.pct ? ' ' + TRI.pct + '%' : ''); if (bar) bar.style.width = TRI.pct + '%'; } }});
    TRI.text = cleanOcr(r && r.data && r.data.text, TRI.lang);
  } catch (e) {
    TRI.err = 'Không chạy được bộ nhận dạng chữ ở đây. Hãy mở trang web tiengtrungthayquy.vercel.app bằng trình duyệt (cần mạng cho lần dùng đầu).';
  }
  TRI.busy = false; drawTri();
  const ta = $('#trImgText'); if (ta) ta.focus();
}
const _vTranslate2 = vTranslate;
vTranslate = function(app){
  _vTranslate2(app);
  const anchor = $('#imeBox') || $('#trText'); if (!anchor) return;
  const box = document.createElement('div'); box.id = 'triBox'; box.innerHTML = triPanel();
  anchor.insertAdjacentElement('afterend', box);
};
document.addEventListener('change', e => {
  if (e.target.id === 'trImgIn') { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) triRun(f); }
  else if (e.target.id === 'trImgLang') { TRI.lang = e.target.value; }
});
document.addEventListener('input', e => { if (e.target.id === 'trImgText') TRI.text = e.target.value; });
document.addEventListener('click', e => {
  const t = e.target.closest('[data-tri]'); if (!t) return;
  const k = t.dataset.tri;
  if (k === 'go') { const txt = (TRI.text || '').trim(); if (!txt) return; TR.text = txt; TR.dir = TRI.lang === 'vie' ? 'vi' : 'zh'; const n = (txt.match(/[。！？.!?\n]/g) || []).length; TR.mode = txt.length <= 6 && !/\s/.test(txt) ? 'tu' : n > 1 || txt.length > 60 ? 'doan' : 'cau'; TR.res = null; TR.err = ''; render(); trRun(); setTimeout(() => { const o = $('#trOut'); if (o) o.scrollIntoView({block: 'start', behavior: 'smooth'}); }, 80); }
  else if (k === 'say') { const zh = hanOnly(TRI.text); if (zh) say(zh); }
  else if (k === 'clear') { if (TRI.src) { try { URL.revokeObjectURL(TRI.src); } catch (er) {} } TRI.src = ''; TRI.text = ''; TRI.err = ''; TRI.status = ''; drawTri(); }
});
document.addEventListener('dragover', e => { if (e.target.closest && e.target.closest('#trImgDrop')) { e.preventDefault(); e.target.closest('#trImgDrop').classList.add('drag'); } });
document.addEventListener('dragleave', e => { const d = e.target.closest && e.target.closest('#trImgDrop'); if (d) d.classList.remove('drag'); });
document.addEventListener('drop', e => { const d = e.target.closest && e.target.closest('#trImgDrop'); if (!d) return; e.preventDefault(); d.classList.remove('drag'); const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f) triRun(f); });
document.addEventListener('paste', e => {
  if (curTab() !== 'dich') return;
  const items = (e.clipboardData && e.clipboardData.items) || [];
  for (const it of items) if (it.kind === 'file' && /^image\//.test(it.type)) { e.preventDefault(); triRun(it.getAsFile()); return; }
});
