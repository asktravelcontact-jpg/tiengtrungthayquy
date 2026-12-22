// Đo độ chính xác bộ chấm thanh điệu (so với giọng mẫu). node eval.js <corpus_dir> [--detail] [--json]
const fs = require('fs'), path = require('path');
const TONE = require('../tone.js');
const DIR = process.argv[2], DETAIL = process.argv.includes('--detail');
function readWav(f) { const b = fs.readFileSync(f); let o = 12, sr = 16000;
  while (o < b.length) { const id = b.toString('ascii', o, o + 4), sz = b.readUInt32LE(o + 4);
    if (id === 'fmt ') sr = b.readUInt32LE(o + 12);
    if (id === 'data') { const n = Math.floor(sz / 2), x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = b.readInt16LE(o + 8 + i * 2) / 32768; return {x, sr}; }
    o += 8 + sz + (sz & 1); } }
const man = JSON.parse(fs.readFileSync(path.join(DIR, 'manifest.json')));
const t0 = Date.now(); let audioSec = 0;
// 1) phân tích giọng mẫu + trung vị cao độ của từng giọng (mô phỏng "giọng quen thuộc của người dùng")
const models = {}, voiceMed = {};
const cache = {};
const load = f => cache[f] || (cache[f] = readWav(path.join(DIR, f)));
for (const m of man) { if (m.kind !== 'model') continue; const {x, sr} = load(m.file); models[m.file.split('_')[0]] = TONE.model(x, sr, m.tones, m.sy); }
const meds = {}; for (const m of man) { const {x, sr} = load(m.file); const tr = TONE.track(x, sr); if (tr.voiced > 20) (meds[m.voice] = meds[m.voice] || []).push(tr.med); }
for (const [v, a] of Object.entries(meds)) { a.sort((p, q) => p - q); voiceMed[v] = a[a.length >> 1]; }
const MEIJIA = voiceMed.Meijia;
Object.values(models).forEach(M => { M.ref = {med: MEIJIA}; });
const st = {model: {syl: 0, ok: 0, near: 0, bad: 0, unk: 0}, correct: {syl: 0, ok: 0, near: 0, bad: 0, unk: 0}, wrong: {target: 0, caught: 0, near: 0, missed: 0, otherBad: 0, other: 0}};
const scores = {model: [], correct: [], wrong: []}, bySrc = {}, byVoice = {}, errs = {};
for (const m of man) {
  const M = models[m.file.split('_')[0]]; const {x, sr} = load(m.file); audioSec += x.length / sr;
  const r = TONE.score(x, sr, m.tones, M, {med: voiceMed[m.voice]});
  if (r.err) { errs[r.err] = (errs[r.err] || 0) + 1; if (DETAIL) console.log('ERR', m.file, m.zh, r.err); continue; }
  scores[m.kind].push(r.toneScore);
  r.items.forEach((it, i) => {
    if (it.st === 'skip') return;
    if (m.kind !== 'wrong') { const s = st[m.kind]; s.syl++; s[it.st === 'unk' ? 'unk' : it.st]++;
      if (m.kind === 'correct' && it.st !== 'unk') { const b = (bySrc[m.src] = bySrc[m.src] || {n: 0, bad: 0}); b.n++; if (it.st === 'bad') b.bad++; const v = m.voice.split(' ')[0]; const c = (byVoice[v] = byVoice[v] || {n: 0, bad: 0}); c.n++; if (it.st === 'bad') c.bad++; } }
    else { const s = st.wrong; if (m.wrong.includes(i)) { s.target++; if (it.st === 'bad') s.caught++; else if (it.st === 'near') s.near++; else s.missed++; } else if (it.st !== 'unk') { s.other++; if (it.st === 'bad') s.otherBad++; } }
  });
  if (DETAIL && m.kind !== 'model') console.log(m.kind.padEnd(7), m.voice.split(' ')[0].padEnd(8), m.zh, m.said || '', 'exp', TONE.surface(m.tones).join(''), 'got', r.items.map(it => it.st === 'skip' ? '.' : it.st === 'unk' ? '?' : (it.st === 'ok' ? it.t : it.heard) + (it.st === 'bad' ? '!' : it.st === 'near' ? '~' : '')).join(' '), m.wrong.length ? 'sai@' + m.wrong.join(',') : '', 'đ', r.toneScore);
}
const pc = (a, b) => b ? (100 * a / b).toFixed(1) + '%' : '-';
const avg = a => a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : '-';
for (const k of ['model', 'correct']) { const s = st[k], n = s.syl - s.unk; console.log(`${k.padEnd(8)} âm tiết ${s.syl}, đo được ${pc(n, s.syl)} | đúng ${pc(s.ok, n)} | lưng chừng ${pc(s.near, n)} | CHẤM OAN ${pc(s.bad, n)} | điểm TB ${avg(scores[k])}`); }
const w = st.wrong; console.log(`wrong    chữ đọc sai ${w.target}: BẮT ĐƯỢC ${pc(w.caught, w.target)} | lưng chừng ${pc(w.near, w.target)} | bỏ sót ${pc(w.missed, w.target)} | chữ đúng bị oan ${pc(w.otherBad, w.other)} | điểm TB ${avg(scores.wrong)}`);
console.log('oan theo loại:', Object.entries(bySrc).map(([k, v]) => `${k} ${pc(v.bad, v.n)}`).join(' · '), '| theo giọng:', Object.entries(byVoice).map(([k, v]) => `${k} ${pc(v.bad, v.n)}`).join(' · '));
console.log('lỗi:', JSON.stringify(errs), `| ${(Date.now() - t0) / 1000}s cho ${audioSec.toFixed(0)}s audio | Meijia med ${MEIJIA.toFixed(2)}`);
