// Tinh chỉnh: đo khả năng tách chữ đúng / chữ sai thanh theo "gap". node tune.js <corpus> [key=val ...]
const fs = require('fs'), path = require('path');
const TONE = require('../tone.js');
const DIR = process.argv[2];
for (const kv of process.argv.slice(3)) { const [k, v] = kv.split('='); TONE.P[k] = +v; }
function readWav(f) { const b = fs.readFileSync(f); let o = 12, sr = 16000; while (o < b.length) { const id = b.toString('ascii', o, o + 4), sz = b.readUInt32LE(o + 4); if (id === 'fmt ') sr = b.readUInt32LE(o + 12); if (id === 'data') { const n = Math.floor(sz / 2), x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = b.readInt16LE(o + 8 + i * 2) / 32768; return {x, sr}; } o += 8 + sz + (sz & 1); } }
const man = JSON.parse(fs.readFileSync(path.join(DIR, 'manifest.json')));
const load = f => readWav(path.join(DIR, f));
const models = {}, meds = {};
for (const m of man) { const {x, sr} = load(m.file); const tr = TONE.track(x, sr); if (tr.voiced > 20) (meds[m.voice] = meds[m.voice] || []).push(tr.med); if (m.kind === 'model') models[m.file.split('_')[0]] = TONE.model(x, sr, m.tones, m.sy); }
const vmed = {}; for (const [v, a] of Object.entries(meds)) { a.sort((p, q) => p - q); vmed[v] = a[a.length >> 1]; }
Object.values(models).forEach(M => { M.ref = {med: vmed.Meijia}; });
const good = [], bad = [], gv = {}, bv = {};
for (const m of man) { if (m.kind === 'model') continue; const M = models[m.file.split('_')[0]]; const {x, sr} = load(m.file);
  const r = TONE.score(x, sr, m.tones, M, {med: vmed[m.voice]}); if (r.err) continue;
  r.items.forEach((it, i) => { if (it.gap == null) return; if (m.kind === 'wrong' && m.wrong.includes(i)) { bad.push(it.gap); (bv[m.voice] = bv[m.voice] || []).push(it.gap); } else if (m.kind === 'correct' || !m.wrong.includes(i)) { good.push(it.gap); (gv[m.voice] = gv[m.voice] || []).push(it.gap); } }); }
good.sort((a, b) => a - b); bad.sort((a, b) => a - b);
function AUC(g, b) { g = g.slice().sort((x, y) => x - y); let a = 0, j = 0; for (const v of b.slice().sort((x, y) => x - y)) { while (j < g.length && g[j] < v) j++; a += j; } return a / (g.length * b.length || 1); }
const TH = +(process.env.TH || 1);
console.log('theo giọng:', Object.keys(bv).map(v => `${v} AUC ${AUC(gv[v], bv[v]).toFixed(3)} oan ${(100 * gv[v].filter(x => x >= TH).length / gv[v].length).toFixed(1)}% bắt ${(100 * bv[v].filter(x => x >= TH).length / bv[v].length).toFixed(1)}%`).join(' | '));
// AUC
let auc = 0; { let j = 0; for (const g of bad) { while (j < good.length && good[j] < g) j++; auc += j; } auc /= (good.length * bad.length || 1); }
const at = (arr, th) => arr.filter(v => v >= th).length / arr.length;
console.log(`n good ${good.length} bad ${bad.length} AUC ${auc.toFixed(3)}`);
for (const th of [0.3, 0.6, 1, 1.5, 2, 2.5, 3]) console.log(`  ngưỡng ${th}: oan ${(100 * at(good, th)).toFixed(1)}% | bắt ${(100 * at(bad, th)).toFixed(1)}%`);
