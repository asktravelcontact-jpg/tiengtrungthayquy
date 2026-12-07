/* ================= DỊCH: NÚT XÓA NHANH + ẢNH RÕ HƠN ================= */
function addClearBtn(ta, onClear){
  if (!ta || ta.parentElement.classList.contains('ta-wrap')) return;
  const w = document.createElement('div'); w.className = 'ta-wrap';
  ta.parentNode.insertBefore(w, ta); w.appendChild(ta);
  const b = document.createElement('button'); b.type = 'button'; b.className = 'ta-clear'; b.setAttribute('aria-label', 'Xóa nội dung'); b.innerHTML = '✕ Xóa';
  b.hidden = !ta.value; w.appendChild(b);
  ta.addEventListener('input', () => { b.hidden = !ta.value; });
  b.addEventListener('pointerdown', e => e.preventDefault());
  b.addEventListener('click', () => { onClear(); });
}
const _vTranslate3 = vTranslate;
vTranslate = function(app){
  _vTranslate3(app);
  addClearBtn($('#trText'), () => { const c = document.querySelector('[data-tr="clear"]'); if (c) c.click(); else { TR.text = ''; TR.res = null; render(); } });
  addTriClear();
};
function addTriClear(){ addClearBtn($('#trImgText'), () => { TRI.text = ''; const t = $('#trImgText'); if (t) { t.value = ''; t.dispatchEvent(new Event('input')); t.focus(); } }); }
const _drawTri = drawTri;
drawTri = function(){ _drawTri(); addTriClear(); };
/* làm rõ ảnh trước khi đọc: đen trắng, tăng tương phản, phóng to ảnh nhỏ, tự đảo nền tối */
const _shrinkImage = shrinkImage;
shrinkImage = function(file){
  return _shrinkImage(file).then(({canvas, url}) => {
    let c = canvas; const minSide = Math.min(c.width, c.height);
    if (minSide < 900) { const k = Math.min(3, 1200 / minSide); const c2 = document.createElement('canvas'); c2.width = Math.round(c.width * k); c2.height = Math.round(c.height * k); const g2 = c2.getContext('2d'); g2.imageSmoothingQuality = 'high'; g2.drawImage(c, 0, 0, c2.width, c2.height); c = c2; }
    const g = c.getContext('2d'); const im = g.getImageData(0, 0, c.width, c.height); const d = im.data;
    let sum = 0; const n = d.length / 4; const gray = new Float32Array(n);
    for (let i = 0; i < n; i++) { const v = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]; gray[i] = v; sum += v; }
    const mean = sum / n; const dark = mean < 110;
    let lo = 255, hi = 0; for (let i = 0; i < n; i += 7) { const v = dark ? 255 - gray[i] : gray[i]; if (v < lo) lo = v; if (v > hi) hi = v; }
    const span = Math.max(40, hi - lo);
    for (let i = 0; i < n; i++) { let v = dark ? 255 - gray[i] : gray[i]; v = (v - lo) * 255 / span; v = v < 0 ? 0 : v > 255 ? 255 : v; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; }
    g.putImageData(im, 0, 0);
    return {canvas: c, url};
  });
};
/* lọc rác khi đọc chữ Trung */
const _cleanOcr = cleanOcr;
cleanOcr = function(t, lang){
  t = _cleanOcr(t, lang);
  if (!lang.startsWith('chi')) return t;
  return t.split('\n').map(line => {
    let s = line.replace(/[|_^*~`<>\\\/=+#@$%&{}\[\]()\-]/g, ' ')
      .replace(/(^|[\s㐀-鿿，。！？、：；])[A-Za-z]{1,6}(?=[\s㐀-鿿，。！？、：；]|$)/g, '$1')
      .replace(/(^|[\s㐀-鿿])\d(?=[\s㐀-鿿]|$)/g, '$1')
      .replace(/[ \t]*,[ \t]*/g, '，').replace(/\s+/g, ' ')
      .replace(/([㐀-鿿，。！？、：；])\s+(?=[㐀-鿿，。！？、：；])/g, '$1').trim();
    const han = (s.match(/[㐀-鿿]/g) || []).length;
    return han >= 2 && han / Math.max(1, s.replace(/\s/g, '').length) >= 0.5 ? s : '';
  }).filter(Boolean).join('\n');
};
