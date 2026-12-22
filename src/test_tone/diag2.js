const fs=require('fs'),path=require('path');const TONE=require('../tone.js');const DIR=process.argv[2];
function readWav(f){const b=fs.readFileSync(f);let o=12,sr=16000;while(o<b.length){const id=b.toString('ascii',o,o+4),sz=b.readUInt32LE(o+4);if(id==='fmt ')sr=b.readUInt32LE(o+12);if(id==='data'){const n=Math.floor(sz/2),x=new Float32Array(n);for(let i=0;i<n;i++)x[i]=b.readInt16LE(o+8+i*2)/32768;return{x,sr};}o+=8+sz+(sz&1);}}
const man=JSON.parse(fs.readFileSync(path.join(DIR,'manifest.json')));let c=0;
const f=v=>v?v.map(x=>x.toFixed(1)).join(','):'-';
for(const m of man){ if(m.kind!=='wrong'||m.src!=='tv') continue; if(c++>=14)break;
 const base=m.file.split('_')[0]; const mm=man.find(x=>x.file===base+'_m.wav'); const a=readWav(path.join(DIR,mm.file)); const M=TONE.model(a.x,a.sr,m.tones,m.sy); M.ref={med:13.18};
 const b=readWav(path.join(DIR,m.file)); const r=TONE.score(b.x,b.sr,m.tones,M,null);
 console.log(m.zh,'→',m.said, 'exp',TONE.surface(m.tones).join(''),'said',TONE.surface(m.saidTones).join(''),'segsM',M.segs&&M.segs.map(s=>s.join('-')).join(' '));
 if(r.err){console.log('  ERR',r.err);continue;}
 r.items.forEach((it,i)=>{ const mi=M.items[i]; console.log(`  [${i}] exp ${it.t} ${m.wrong.includes(i)?'SAI→'+TONE.surface(m.saidTones)[i]:''} st ${it.st} gap ${it.gap!=null?it.gap.toFixed(2):'-'} M ${f(mi&&mi.c)} S ${f(it.c)} t ${it.t0.toFixed(2)}-${it.t1.toFixed(2)} d ${it.d?Object.entries(it.d).map(([k,v])=>k+':'+v.toFixed(1)).join(' '):''}`); });
}
