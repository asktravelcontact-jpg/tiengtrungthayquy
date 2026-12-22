const fs=require('fs'),path=require('path');const TONE=require('../tone.js');
const DIR=process.argv[2], kind=process.argv[3]||'model', src=process.argv[4]||'tv', N=+(process.argv[5]||25);
function readWav(f){const b=fs.readFileSync(f);let o=12;while(o<b.length){const id=b.toString('ascii',o,o+4),sz=b.readUInt32LE(o+4);if(id==='fmt '){var sr=b.readUInt32LE(o+12);}if(id==='data'){const n=sz/2,x=new Float32Array(n);for(let i=0;i<n;i++)x[i]=b.readInt16LE(o+8+i*2)/32768;return{x,sr};}o+=8+sz+(sz&1);}}
const man=JSON.parse(fs.readFileSync(path.join(DIR,'manifest.json')));let c=0;
for(const m of man){ if(m.kind!==kind||m.src!==src) continue; if(c++>=N) break;
 const {x,sr}=readWav(path.join(DIR,m.file)); const r=TONE.score(x,sr,m.tones);
 if(r.err){console.log(m.zh,'ERR',r.err);continue;}
 console.log(m.zh, TONE.surface(m.tones).join(''), 'lo/hi', r.ref.lo.toFixed(1), r.ref.hi.toFixed(1), r.items.map(it=>`[${it.t}→${it.heard||'-'} ${it.st} ${it.c?it.c.map(v=>v.toFixed(1)).join(','):''} ${(it.t0||0).toFixed(2)}-${(it.t1||0).toFixed(2)}]`).join(' '));
}
