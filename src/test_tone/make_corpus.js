// Tạo bộ thử: giọng mẫu (Meijia) + 9 giọng "học viên" đọc đúng + đọc sai thanh có chủ đích.
// node make_corpus.js <web_dir> <out_dir> [nItems]
const fs = require('fs'), path = require('path'), cp = require('child_process');
const WEB = process.argv[2], OUT = process.argv[3], NI = +(process.argv[4] || 160);
fs.mkdirSync(OUT, {recursive: true});
const h = fs.readFileSync(path.join(WEB, 'index.html'), 'utf8');
const D = JSON.parse(h.match(/<script id="dd-data" type="application\/json">([\s\S]*?)<\/script>/)[1]);
const PY = JSON.parse(fs.readFileSync(path.join(WEB, 'pinyin.json'), 'utf8'));
const isHan = c => /[\u3400-\u9fff]/.test(c);
const TM = {}; 'āáǎà|a ēéěè|e īíǐì|i ōóǒò|o ūúǔù|u ǖǘǚǜ|ü'.split(' ').forEach(g => { const [m, b] = g.split('|'); [...m].forEach((ch, i) => { TM[ch] = [b, i + 1]; TM[ch.toUpperCase()] = [b, i + 1]; }); });
const toneOf = s => { for (const ch of s) if (TM[ch]) return TM[ch][1]; return 5; };
const plain = s => [...s].map(ch => TM[ch] ? TM[ch][0] : ch.toLowerCase()).join('');
const BASES = new Set(Object.keys(D.syl).map(k => k.slice(0, -1)));
'me ne ma de le ba zi men ge a li fu si qi mo ya la yi shi zhe jie mei hou xi qing kan yu dei'.split(' ').forEach(b => BASES.add(b));
function segWord(w) { const p = plain(w), n = p.length, memo = {}; if (p.length !== w.length) return null;
  function go(i) { if (i === n) return []; if (i in memo) return memo[i]; for (let L = Math.min(6, n - i); L >= 1; L--) if (BASES.has(p.slice(i, i + L))) { const r = go(i + L); if (r) return (memo[i] = [[i, i + L]].concat(r)); } return (memo[i] = null); }
  const r = go(0); return r ? r.map(([a, b]) => w.slice(a, b)) : null; }
function sylls(py) { const out = []; for (const tok of py.split(/[^A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüÜĀÁǍÀĒÉĚÈŌÓǑÒŪÚǓÙ]+/)) { if (!tok) continue; if (/^[A-Z]{2,}$/.test(tok)) continue; const s = segWord(tok); if (!s) return null; out.push(...s); } return out; }
const audKey = t => ((t || '').match(/[\u3400-\u9fff]/g) || []).join('');

// danh sách câu
let items = [];
Object.values(D.dial).forEach(ls => ls.forEach(l => items.push({src: 'bk', zh: l.zh, py: l.py})));
Object.values(D.grammar).forEach(gs => gs.forEach(g => g.ex.forEach(([zh, py]) => items.push({src: 'mc', zh, py}))));
Object.values(D.vocab).forEach(vs => vs.forEach(w => { if (/^[\u4e00-\u9fff]+$/.test(w.h)) items.push({src: 'tv', zh: w.h, py: w.p}); }));
items = items.filter(it => { const hz = [...it.zh].filter(isHan), sy = sylls(it.py || ''); if (!sy || sy.length !== hz.length || hz.length > 16) return false; it.hz = hz; it.sy = sy; it.tones = sy.map(toneOf); it.id = D.aud[audKey(it.zh)]; return !!it.id && /^[^A-Za-z0-9]*$/.test(it.zh.replace(/[\u3400-\u9fff，。？！、：；「」…—\s]/g, '')); });
// chọn đều: 50% bài khóa, 25% câu mẫu, 25% từ vựng
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pickN = (src, n) => shuf(items.filter(x => x.src === src)).slice(0, n);
const sel = [...pickN('bk', Math.round(NI * .5)), ...pickN('mc', Math.round(NI * .25)), ...pickN('tv', Math.round(NI * .25))];

// chữ thay thế khác thanh, cùng vần (ưu tiên chữ có trong giáo trình)
const byPy = {}; for (const [c, p] of Object.entries(PY)) { if (!/^[\u4e00-\u9fff]$/.test(c)) continue; const k = plain(p) + toneOf(p); (byPy[k] = byPy[k] || []).push(c); }
const common = new Set(Object.keys(D.chars));
function alt(base, tone) { const opts = [1, 2, 3, 4].filter(t => t !== tone && byPy[base + t]); if (!opts.length) return null;
  const order = shuf(opts); for (const t of order) { const cs = byPy[base + t]; const c = cs.find(x => common.has(x)) || cs[0]; if (c) return {c, t}; } return null; }

const VOICES = ['Eddy (Tiếng Trung (Đài Loan))', 'Flo (Tiếng Trung (Đài Loan))', 'Grandpa (Tiếng Trung (Đài Loan))', 'Shelley (Tiếng Trung (Đài Loan))', 'Reed (Tiếng Trung (Đài Loan))', 'Tingting', 'Grandma (Tiếng Trung (Đài Loan))', 'Rocko (Tiếng Trung (Đài Loan))', 'Sandy (Tiếng Trung (Đài Loan))'];
const surface = t0 => { const t = t0.slice(); for (let i = 0; i < t.length - 1; i++) if (t0[i] === 3 && t0[i + 1] === 3) t[i] = 2; return t; };
const man = [];
function run(cmd, args, out){ if (fs.existsSync(out) && fs.statSync(out).size > 1000) return true; try { cp.execFileSync(cmd, args, {timeout: 20000}); return true; } catch (e) { try { fs.unlinkSync(out); } catch (_) {} return false; } }
sel.forEach((it, k) => {
  const base = `i${k}`;
  // giọng mẫu
  if (!run('afconvert', ['-f', 'WAVE', '-d', 'LEI16@16000', '-c', '1', path.join(WEB, 'audio', it.id + '.m4a'), path.join(OUT, base + '_m.wav')], path.join(OUT, base + '_m.wav'))) return;
  man.push({file: base + '_m.wav', kind: 'model', voice: 'Meijia', zh: it.zh, src: it.src, sy: it.sy, tones: it.tones, wrong: []});
  // giọng học viên đọc đúng
  const v1 = VOICES[k % VOICES.length];
  if (run('say', ['-v', v1, '-o', path.join(OUT, base + '_c.wav'), '--data-format=LEI16@16000', it.zh], path.join(OUT, base + '_c.wav'))) man.push({file: base + '_c.wav', kind: 'correct', voice: v1, zh: it.zh, src: it.src, sy: it.sy, tones: it.tones, wrong: []});
  // đọc sai 1-2 thanh
  const idx = shuf(it.tones.map((t, i) => i).filter(i => it.tones[i] !== 5 && !['一', '不'].includes(it.hz[i])));
  const nW = it.hz.length >= 5 ? 2 : 1; const zh2 = [...it.zh]; const t2 = it.tones.slice(); const hzPos = [...it.zh].map((c, i) => isHan(c) ? i : -1).filter(i => i >= 0);
  let done = 0;
  for (const i of idx) { if (done >= nW) break; const a = alt(plain(it.sy[i]), it.tones[i]); if (!a) continue; zh2[hzPos[i]] = a.c; t2[i] = a.t; done++; }
  if (!done) return;
  const se = surface(it.tones), sp = surface(t2);
  const wrong = se.map((t, i) => (t !== sp[i] && t !== 5 && sp[i] !== 5) ? i : -1).filter(i => i >= 0);
  if (!wrong.length) return;
  const v2 = VOICES[(k + 4) % VOICES.length];
  if (run('say', ['-v', v2, '-o', path.join(OUT, base + '_w.wav'), '--data-format=LEI16@16000', zh2.join('')], path.join(OUT, base + '_w.wav'))) man.push({file: base + '_w.wav', kind: 'wrong', voice: v2, zh: it.zh, said: zh2.join(''), src: it.src, sy: it.sy, tones: it.tones, saidTones: t2, wrong});
});
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(man, null, 1));
console.log('items', sel.length, 'files', man.length, 'wrong', man.filter(m => m.kind === 'wrong').length);
