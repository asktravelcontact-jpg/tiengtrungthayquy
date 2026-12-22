const fs=require('fs'),path=require('path');const TONE=require('../tone.js');const DIR=process.argv[2], PAIR=process.argv[3]||'1→4', N=+(process.argv[4]||8);
function readWav(f){const b=fs.readFileSync(f);let o=12,sr=16000;while(o<b.length){const id=b.toString('ascii',o,o+4),sz=b.readUInt32LE(o+4);if(id==='fmt ')sr=b.readUInt32LE(o+12);if(id==='data'){const n=Math.floor(sz/2),x=new Float32Array(n);for(let i=0;i<n;i++)x[i]=b.readInt16LE(o+8+i*2)/32768;return{x,sr};}o+=8+sz+(sz&1);}}
const man=JSON.parse(fs.readFileSync(path.join(DIR,'manifest.json')));const L=f=>readWav(path.join(DIR,f));const f=v=>v?v.map(x=>x.toFixed(1)).join(','):'-';
let c=0;
for(const m of man){ if(m.kind!=='wrong'||m.voice!=='tt')continue; const se=TONE.surface(m.tones), sp=TONE.surface(m.saidTones);
  const i=m.wrong.find(i=>se[i]+'→'+sp[i]===PAIR); if(i==null)continue; if(c++>=N)break;
  const base=m.file.split('_')[0]; const mm=L(base+'_m.wav'); const M=TONE.model(mm.x,mm.sr,m.tones,m.sy);
  const cw=L(base+'_ttc.wav'), ww=L(m.file);
  const rc=TONE.score(cw.x,cw.sr,m.tones,M,null), rw=TONE.score(ww.x,ww.sr,m.tones,M,null);
  // đường cao độ thô của cả câu (bản sai) quanh chữ i
  const it=rw.items[i], ic=rc.items[i];
  const tr=TONE.track(ww.x,ww.sr); const a=Math.floor(it.t0*100), b=Math.ceil(it.t1*100);
  const raw=[];for(let k=a;k<b;k++)raw.push(isNaN(tr.st[k])?'_':tr.st[k].toFixed(0));
  const trc=TONE.track(cw.x,cw.sr); const a2=Math.floor(ic.t0*100), b2=Math.ceil(ic.t1*100); const raw2=[];for(let k=a2;k<b2;k++)raw2.push(isNaN(trc.st[k])?'_':trc.st[k].toFixed(0));
  console.log(`${m.zh} → ${m.said} @${i} (${m.sy[i]}) ${PAIR}  sai:${it.st} gap ${it.gap&&it.gap.toFixed(2)}  | M ${f(M.items[i].c)} | đúng ${f(ic.c)} | sai ${f(it.c)}`);
  console.log('    thô bản đúng', ic.t0.toFixed(2),'-',ic.t1.toFixed(2), raw2.join(' '));
  console.log('    thô bản sai ', it.t0.toFixed(2),'-',it.t1.toFixed(2), raw.join(' '));
}
