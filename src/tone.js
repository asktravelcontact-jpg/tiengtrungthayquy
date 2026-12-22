/* tone.js v2 - chấm thanh điệu tiếng Trung bằng cách SO VỚI GIỌNG MẪU của chính câu đó.
   1) Đo cao độ (YIN) + đặc trưng âm (MFCC) từng khung 10 ms cho cả giọng mẫu và giọng học viên.
   2) Cắt âm tiết giọng mẫu (quy hoạch động, biết phụ âm đầu vô thanh/hữu thanh từ pinyin).
   3) Dò khớp giọng học viên với giọng mẫu (DTW trên MFCC) -> biết mỗi chữ của học viên nằm ở đâu.
   4) Mỗi âm tiết: so đường cao độ học viên với đường của mẫu và với "mẫu nếu đổi sang thanh khác";
      giống thanh khác rõ ràng hơn thì báo sai thanh.
   Dùng chung trình duyệt (window.TONE) và Node (module.exports). */
(function (root) {
  'use strict';
  const SR = 16000, HOP = 160, W = 400, NFFT = 512, FMIN = 65, FMAX = 480;
  const TMIN = Math.floor(SR / FMAX), TMAX = Math.ceil(SR / FMIN);
  const P = {
    yinTh: 0.2, yinMax: 0.42, minRun: 3, dynDb: 32,
    trimHead: 0.12, trimTail: 0.1, st1: 2.6,
    offLevel: 1.2, offFree: 99, okGap: 0.8, badGap: 1.8, band: 0.3, mix: 0, wT: 0, offChao: 0.8
  };
  const pct = (arr, p) => { if (!arr.length) return 0; const s = Float32Array.from(arr).sort(); return s[Math.min(s.length - 1, Math.max(0, Math.floor(p * (s.length - 1))))]; };
  const semi = hz => 12 * Math.log2(hz / 100);

  function resample(x, sr) {
    if (sr === SR) return x;
    const r = sr / SR, n = Math.floor(x.length / r), y = new Float32Array(n);
    for (let i = 0; i < n; i++) { const a = Math.floor(i * r), b = Math.max(a + 1, Math.floor((i + 1) * r)); let s = 0; for (let j = a; j < b && j < x.length; j++) s += x[j]; y[i] = s / (b - a); }
    return y;
  }
  /* FFT radix-2 tại chỗ */
  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let len = 2; len <= n; len <<= 1) { const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let j = 0; j < len / 2; j++) { const a = i + j, b = a + len / 2, xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } }
  }
  const NMEL = 24, NCEP = 12;
  const MEL = (() => { const m = f => 2595 * Math.log10(1 + f / 700), im = v => 700 * (Math.pow(10, v / 2595) - 1); const lo = m(80), hi = m(7600), pts = []; for (let i = 0; i < NMEL + 2; i++) pts.push(Math.floor((NFFT + 1) * im(lo + (hi - lo) * i / (NMEL + 1)) / SR));
    const fb = []; for (let k = 0; k < NMEL; k++) { const w = new Float32Array(NFFT / 2 + 1); for (let b = pts[k]; b < pts[k + 1]; b++) w[b] = (b - pts[k]) / Math.max(1, pts[k + 1] - pts[k]); for (let b = pts[k + 1]; b < pts[k + 2]; b++) w[b] = (pts[k + 2] - b) / Math.max(1, pts[k + 2] - pts[k + 1]); fb.push(w); } return fb; })();
  const HAMM = (() => { const w = new Float32Array(W); for (let i = 0; i < W; i++) w[i] = 0.54 - 0.46 * Math.cos(2 * Math.PI * i / (W - 1)); return w; })();

  /* phân tích: cao độ (nửa cung), năng lượng (dB), MFCC theo khung 10 ms */
  function track(pcm, sr) {
    const x = resample(pcm, sr);
    let mean = 0; for (let i = 0; i < x.length; i++) mean += x[i]; mean /= x.length || 1;
    const nF = Math.max(0, Math.floor((x.length - W - TMAX) / HOP));
    const f0 = new Float32Array(nF), db = new Float32Array(nF), mf = [];
    const d = new Float32Array(TMAX + 1), re = new Float32Array(NFFT), im = new Float32Array(NFFT);
    for (let f = 0; f < nF; f++) {
      const t = f * HOP;
      let e = 0; for (let j = 0; j < W; j++) { const v = x[t + j] - mean; e += v * v; }
      db[f] = 10 * Math.log10(e / W + 1e-10);
      // MFCC
      re.fill(0); im.fill(0); for (let j = 0; j < W; j++) re[j] = (x[t + j] - mean - (j ? 0.97 * (x[t + j - 1] - mean) : 0)) * HAMM[j];
      fft(re, im); const c = new Float32Array(NCEP), lm = new Float32Array(NMEL);
      for (let k = 0; k < NMEL; k++) { let s = 0; const w = MEL[k]; for (let b = 0; b <= NFFT / 2; b++) if (w[b]) s += w[b] * (re[b] * re[b] + im[b] * im[b]); lm[k] = Math.log(s + 1e-8); }
      for (let q = 1; q <= NCEP; q++) { let s = 0; for (let k = 0; k < NMEL; k++) s += lm[k] * Math.cos(Math.PI * q * (k + 0.5) / NMEL); c[q - 1] = s; }
      mf.push(c);
      // YIN
      let run = 0, best = -1, bestV = 9;
      for (let tau = 1; tau <= TMAX; tau++) { let s = 0; for (let j = 0; j < W; j++) { const v = x[t + j] - x[t + j + tau]; s += v * v; } run += s; d[tau] = run > 0 ? s * tau / run : 1; }
      for (let tau = TMIN; tau <= TMAX; tau++) {
        if (d[tau] < P.yinTh) { while (tau + 1 <= TMAX && d[tau + 1] < d[tau]) tau++; best = tau; bestV = d[tau]; break; }
        if (d[tau] < bestV) { bestV = d[tau]; best = tau; }
      }
      if (best > TMIN && best < TMAX && bestV < P.yinMax) { const a = d[best - 1], b = d[best], cc = d[best + 1], den = a - 2 * b + cc; f0[f] = SR / (best + (den ? Math.max(-1, Math.min(1, 0.5 * (a - cc) / den)) : 0)); }
    }
    return clean({f0, db, mf, n: nF, dur: x.length / SR});
  }
  function clean(tr) {
    const {f0, db, n} = tr;
    const peak = pct(Array.from(db), 0.98);
    let floor = pct(Array.from(db), 0.05); if (floor > peak - 20) floor = peak - 45;
    tr.peak = peak; tr.floor = floor;
    const thr = Math.max(peak - P.dynDb, -72); tr.thr = thr;
    const s = new Float32Array(n).fill(NaN);
    for (let i = 0; i < n; i++) if (f0[i] > 0 && db[i] > thr) s[i] = semi(f0[i]);
    const med0 = pct(Array.from(s).filter(v => !isNaN(v)), 0.5);
    for (let i = 0; i < n; i++) if (!isNaN(s[i])) { if (s[i] - med0 > 9) s[i] -= 12; else if (med0 - s[i] > 12) s[i] += 12; }
    const m = new Float32Array(n).fill(NaN);
    for (let i = 0; i < n; i++) if (!isNaN(s[i])) { const w = []; for (let k = -2; k <= 2; k++) { const v = s[i + k]; if (v !== undefined && !isNaN(v)) w.push(v); } w.sort((a, b) => a - b); m[i] = w[w.length >> 1]; }
    for (let k = 1; k < n - 1; k++) if (!isNaN(m[k]) && !isNaN(m[k - 1]) && !isNaN(m[k + 1]) && Math.abs(m[k] - m[k - 1]) > 4 && Math.abs(m[k] - m[k + 1]) > 4) m[k] = NaN;
    let i = 0; while (i < n) { if (isNaN(m[i])) { i++; continue; } let j = i; while (j < n && !isNaN(m[j])) j++; if (j - i < P.minRun) for (let k = i; k < j; k++) m[k] = NaN; i = j; }
    tr.st = m;
    const v2 = Array.from(m).filter(v => !isNaN(v));
    tr.voiced = v2.length; tr.lo = pct(v2, 0.08); tr.hi = pct(v2, 0.92); tr.med = pct(v2, 0.5);
    // vùng có tiếng nói
    let a = 0, b = n - 1; while (a < n && db[a] < thr) a++; while (b > a && db[b] < thr) b--;
    tr.a = Math.max(0, a - 4); tr.b = Math.min(n - 1, b + 4);
    // MFCC trừ trung bình (bỏ khác biệt micro/giọng)
    if (tr.mf.length) { const mu = new Float32Array(NCEP); let c = 0; for (let f = tr.a; f <= tr.b; f++) { for (let q = 0; q < NCEP; q++) mu[q] += tr.mf[f][q]; c++; } for (let q = 0; q < NCEP; q++) mu[q] /= c || 1; tr.mf = tr.mf.map(v => v.map((x, q) => x - mu[q])); }
    return tr;
  }

  const VOICELESS = /^(zh|ch|sh|b|p|d|t|g|k|j|q|x|z|c|s|f|h)/;
  /* cắt âm tiết (dùng cho giọng mẫu): ranh giới trước phụ âm vô thanh -> ưu tiên chỗ mất cao độ; trước m n l r y w -> chỗ năng lượng trũng */
  function segment(tr, sy, weights) {
    const n = weights.length, {db, st: s} = tr;
    let a = tr.a, b = tr.b; const L = b - a + 1; if (L < n * 4) return null;
    const e = new Float32Array(L);
    for (let i = 0; i < L; i++) { let acc = 0, c = 0; for (let k = -2; k <= 2; k++) { const v = db[a + i + k]; if (v !== undefined) { acc += v; c++; } } e[i] = Math.max(0, Math.min(1, (acc / c - tr.floor) / (tr.peak - tr.floor + 1e-6))); }
    const unv = i => isNaN(s[a + i]) ? 1 : 0;
    const bc = (i, k) => { const vl = sy && sy[k] && VOICELESS.test(sy[k]); return vl ? (unv(i) ? 0.1 * e[i] : 0.9 + 0.3 * e[i]) : e[i]; };
    const vc = new Int32Array(L + 1); for (let i = 0; i < L; i++) vc[i + 1] = vc[i] + (unv(i) ? 0 : 1);
    const ws = weights.reduce((x, y) => x + y, 0), exp = weights.map(w => w / ws * L), INF = 1e9;
    let F = new Float64Array(L + 1).fill(INF); F[0] = 0; const back = [];
    for (let k = 0; k < n; k++) {
      const G = new Float64Array(L + 1).fill(INF), B = new Int32Array(L + 1).fill(-1);
      const lo = Math.max(3, Math.floor(exp[k] * 0.35)), hi = Math.ceil(exp[k] * 2.6) + 4;
      for (let t = 1; t <= L; t++) {
        const endCost = k === n - 1 ? (t === L ? 0 : INF) : bc(Math.min(L - 1, t), k + 1);
        if (endCost >= INF) continue;
        for (let len = lo; len <= hi && len <= t; len++) { const p0 = t - len; if (F[p0] >= INF) continue; const dv = (len - exp[k]) / exp[k]; const nv = vc[t] - vc[p0]; const c = F[p0] + endCost + 0.6 * dv * dv + (weights[k] >= 1 && nv < 6 ? 3 + (6 - nv) * 0.5 : 0); if (c < G[t]) { G[t] = c; B[t] = p0; } }
      }
      back.push(B); F = G;
    }
    if (F[L] >= INF) return null;
    const cuts = []; let t = L; for (let k = n - 1; k >= 0; k--) { const p0 = back[k][t]; cuts.unshift([a + p0, a + t]); t = p0; }
    return cuts;
  }
  /* DTW giọng mẫu (A) -> giọng học viên (B) trên MFCC, trả hàm ánh xạ khung A -> khung B */
  function dtw(A, B) {
    const a0 = A.a, a1 = A.b, b0 = B.a, b1 = B.b, N = a1 - a0 + 1, M = b1 - b0 + 1;
    if (N < 5 || M < 5) return null;
    const band = Math.max(20, Math.ceil(P.band * Math.max(N, M)));
    const INF = 1e18, C = new Float64Array(N * M).fill(INF), dist = (i, j) => { const x = A.mf[a0 + i], y = B.mf[b0 + j]; let s = 0; for (let q = 0; q < NCEP; q++) { const v = x[q] - y[q]; s += v * v; } return Math.sqrt(s); };
    for (let i = 0; i < N; i++) { const jc = Math.round(i * (M - 1) / Math.max(1, N - 1)); for (let j = Math.max(0, jc - band); j <= Math.min(M - 1, jc + band); j++) {
      const dd = dist(i, j); let best;
      if (i === 0 && j === 0) best = 0; else { best = INF; if (i && j) best = Math.min(best, C[(i - 1) * M + j - 1]); if (i) best = Math.min(best, C[(i - 1) * M + j] + dd * 0.5); if (j) best = Math.min(best, C[i * M + j - 1] + dd * 0.5); }
      C[i * M + j] = best + dd; } }
    if (C[N * M - 1] >= INF) return null;
    const map = new Float32Array(N); const cnt = new Float32Array(N); let i = N - 1, j = M - 1;
    while (true) { map[i] += j; cnt[i]++; if (i === 0 && j === 0) break; let ni = i, nj = j, bv = INF;
      if (i && j && C[(i - 1) * M + j - 1] < bv) { bv = C[(i - 1) * M + j - 1]; ni = i - 1; nj = j - 1; }
      if (i && C[(i - 1) * M + j] < bv) { bv = C[(i - 1) * M + j]; ni = i - 1; nj = j; }
      if (j && C[i * M + j - 1] < bv) { bv = C[i * M + j - 1]; ni = i; nj = j - 1; }
      i = ni; j = nj; }
    const cost = C[N * M - 1] / (N + M);
    return {f: fa => { const k = Math.max(0, Math.min(N - 1, fa - a0)); return b0 + map[k] / cnt[k]; }, cost};
  }
  /* 5 điểm đường cao độ trong đoạn [a,b) (nửa cung, trừ mốc rel) */
  function c5(tr, a, b, rel) {
    const v = []; for (let i = Math.floor(a); i < Math.ceil(b); i++) if (i >= 0 && i < tr.n && !isNaN(tr.st[i])) v.push(tr.st[i] - rel);
    if (v.length < 3) return null;
    const h = Math.floor(v.length * P.trimHead), tl = Math.floor(v.length * P.trimTail), c = v.slice(h, v.length - tl);
    if (c.length < 3) return null;
    const out = []; for (let k = 0; k < 5; k++) { const x0 = Math.floor(k * c.length / 5), x1 = Math.max(x0 + 1, Math.floor((k + 1) * c.length / 5)); let s = 0; for (let j = x0; j < x1; j++) s += c[j]; out.push(s / (x1 - x0)); }
    return out;
  }
  function curve(tr, a, b, lo, R) {
    const v = []; for (let i = Math.floor(a); i < Math.ceil(b); i++) v.push(i >= 0 && i < tr.n && !isNaN(tr.st[i]) ? 1 + 4 * (tr.st[i] - lo) / R : null);
    while (v.length && v[0] === null) v.shift(); while (v.length && v[v.length - 1] === null) v.pop();
    if (v.length < 3) return null;
    const out = [], k = Math.max(1, Math.ceil(v.length / 24));
    for (let i = 0; i < v.length; i += k) { const w = v.slice(i, i + k).filter(x => x !== null); out.push(w.length ? w.reduce((x, y) => x + y, 0) / w.length : null); }
    return out;
  }
  const TPL = {1: [4.6, 4.6, 4.6, 4.6, 4.6], 2: [2.6, 2.5, 2.9, 3.7, 4.6], 3: [2.2, 1.7, 1.3, 1.1, 1.0], 4: [4.7, 4.3, 3.5, 2.5, 1.6]};
  const TPLV = {1: [[4.6, 4.6, 4.6, 4.6, 4.6], [4.4, 4.4, 4.3, 4.2, 4.0]], 2: [[2.6, 2.5, 2.9, 3.7, 4.6], [3.2, 3.2, 3.6, 4.2, 4.8], [2.8, 2.4, 2.4, 3.0, 3.8]],
    3: [[2.2, 1.7, 1.3, 1.1, 1.0], [2.2, 1.4, 1.1, 1.6, 2.8], [1.6, 1.3, 1.1, 1.1, 1.3]], 4: [[4.7, 4.3, 3.5, 2.5, 1.6], [4.0, 3.7, 3.0, 2.2, 1.5], [4.6, 4.4, 3.9, 3.2, 2.6]]};
  function dist(s, c, offMax) {
    let off = 0; for (let k = 0; k < 5; k++) off += s[k] - c[k]; off /= 5;
    const o = Math.max(-offMax, Math.min(offMax, off));
    let e = 0; for (let k = 0; k < 5; k++) { const dd = s[k] - c[k] - o; e += dd * dd; }
    const sl = (s[4] - s[0]) - (c[4] - c[0]);
    return Math.sqrt(e / 5) + 0.3 * Math.abs(sl) + 0.5 * Math.abs(off - o);
  }
  function surface(tones) { const t = tones.slice(); for (let i = 0; i < t.length - 1; i++) if (tones[i] === 3 && tones[i + 1] === 3) t[i] = 2; return t; }

  /* phân tích giọng mẫu (làm 1 lần mỗi câu) */
  function model(pcm, sr, tones, sy) {
    const tr = track(pcm, sr); const exp = surface(tones);
    const segs = segment(tr, sy, exp.map(t => t === 5 ? 0.6 : 1));
    const R = Math.max(5, Math.min(14, tr.hi - tr.lo));
    const items = segs ? exp.map((t, i) => { const c = c5(tr, segs[i][0], segs[i][1], tr.med); return {t, t0: segs[i][0] * HOP / SR, t1: segs[i][1] * HOP / SR, c, lvl: c && TPL[t] ? c.reduce((x, y) => x + y, 0) / 5 - (TPL[t].reduce((x, y) => x + y, 0) / 5 - 3) * R / 4 : 0, curve: curve(tr, segs[i][0], segs[i][1], tr.lo, R)}; }) : null;
    return {tr, segs, exp, items, R, voicedSec: tr.voiced / 100, dur: tr.dur};
  }
  /* chấm giọng học viên so với giọng mẫu. userRef = {med} cao độ trung vị quen thuộc của người dùng (cho từ 1-2 chữ) */
  function score(pcm, sr, tones, M, userRef) {
    const tr = track(pcm, sr); const exp = surface(tones);
    const res = {n: tones.length, voicedSec: tr.voiced / 100, dur: tr.dur, items: [], ok: 0, bad: 0, unsure: 0, measured: 0, ref: {lo: tr.lo, hi: tr.hi, med: tr.med}};
    if (tr.voiced < 8) { res.err = 'quiet'; return res; }
    if (!M || !M.segs) { res.err = 'nomodel'; return res; }
    const D = dtw(M.tr, tr); if (!D) { res.err = 'short'; return res; }
    res.align = D.cost;
    const nNon5 = exp.filter(t => t !== 5).length;
    const short = nNon5 <= 2;
    // mốc cao độ: câu dài dùng trung vị của chính câu; từ ngắn dùng trung vị quen thuộc của người dùng nếu có
    const relS = short && userRef && userRef.med ? userRef.med : tr.med;
    const relM = short && M.ref && M.ref.med ? M.ref.med : M.tr.med;
    const offMax = short && !(userRef && userRef.med) ? P.offFree : P.offLevel;
    const R = Math.max(5, Math.min(14, tr.hi - tr.lo));
    let tot = 0;
    exp.forEach((t, i) => {
      const [ma, mb] = M.segs[i], sa = D.f(ma), sb = D.f(mb);
      const it = {t, orig: tones[i], t0: sa * HOP / SR, t1: sb * HOP / SR, curve: curve(tr, sa, sb, tr.lo, R)};
      if (t === 5) { it.st = 'skip'; res.items.push(it); return; }
      const m = c5(M.tr, ma, mb, relM), s = c5(tr, sa, sb, relS);
      if (!m || !s) { it.st = 'unk'; it.s = 0.75; res.unk = (res.unk || 0) + 1; res.measured++; tot += 0.75; res.items.push(it); return; }
      it.c = s;
      // (a) so với giọng mẫu: mẫu pha với hình chuẩn (theo âm vực mẫu), rồi dịch sang các thanh khác
      const mR = M.R || 10, base = m.map((v, k) => (1 - P.mix) * v + P.mix * ((TPL[t][k] - 3) * mR / 4 + (M.items[i].lvl || 0)));
      const d = {}; for (const x of [1, 2, 3, 4]) { const cand = base.map((v, k) => v + P.st1 * (TPL[x][k] - TPL[t][k])); d[x] = dist(s, cand, offMax); }
      // (b) hình dạng theo âm vực riêng của học viên
      const sc = s.map(v => 3 + 4 * v / R);
      const dT = {}; for (const x of [1, 2, 3, 4]) dT[x] = Math.min(...TPLV[x].map(tp => dist(sc, tp, short && !(userRef && userRef.med) ? 99 : P.offChao)));
      const g = {}; for (const x of [1, 2, 3, 4]) g[x] = (1 - P.wT) * d[x] + P.wT * dT[x] * (R / 4);
      it.d = g;
      let bo = 0, bd = 1e9; for (const x of [1, 2, 3, 4]) if (x !== t && g[x] < bd) { bd = g[x]; bo = x; }
      const gap = g[t] - bd; it.gap = gap; it.heard = gap > 0 ? bo : t;
      if (gap <= P.okGap) { it.st = 'ok'; it.s = 1; } else if (gap >= P.badGap) { it.st = 'bad'; it.s = 0; } else { it.st = 'near'; it.s = 0.5; }
      res.measured++; tot += it.s; if (it.st === 'ok') res.ok++; else if (it.st === 'bad') res.bad++; else res.unsure++;
      res.items.push(it);
    });
    res.toneScore = res.measured ? Math.max(0, Math.round(100 * (1 - 2 * (res.measured - tot) / res.measured))) : null;
    return res;
  }
  const API = {track, segment, dtw, model, score, surface, P, TPL, SR, HOP};
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.TONE = API;
})(typeof window !== 'undefined' ? window : globalThis);
