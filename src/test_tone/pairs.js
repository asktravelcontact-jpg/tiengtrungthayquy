const fs=require('fs'),path=require('path');const TONE=require('../tone.js');const DIR=process.argv[2];
for (const kv of process.argv.slice(3)) { const [k, v] = kv.split('='); TONE.P[k] = +v; }
function readWav(f){const b=fs.readFileSync(f);let o=12,sr=16000;while(o<b.length){const id=b.toString('ascii',o,o+4),sz=b.readUInt32LE(o+4);if(id==='fmt ')sr=b.readUInt32LE(o+12);if(id==='data'){const n=Math.floor(sz/2),x=new Float32Array(n);for(let i=0;i<n;i++)x[i]=b.readInt16LE(o+8+i*2)/32768;return{x,sr};}o+=8+sz+(sz&1);}}
const man=JSON.parse(fs.readFileSync(path.join(DIR,'manifest.json')));const L=f=>readWav(path.join(DIR,f));
const models={};const meds={};for(const m of man){const {x,sr}=L(m.file);const tr=TONE.track(x,sr);if(tr.voiced>20)(meds[m.voice]=meds[m.voice]||[]).push(tr.med);if(m.kind==='model')models[m.file.split('_')[0]]=TONE.model(x,sr,m.tones,m.sy);}
const vm={};for(const[v,a]of Object.entries(meds)){a.sort((p,q)=>p-q);vm[v]=a[a.length>>1];}Object.values(models).forEach(M=>{M.ref={med:vm.Meijia};});
const pr={}, oracle={same:0,diff:0}, caughtByDiff={big:[0,0],small:[0,0]};
for(const m of man){ if(m.kind!=='wrong')continue; const base=m.file.split('_')[0], tag=m.voice; const M=models[base];
  const {x,sr}=L(m.file); const r=TONE.score(x,sr,m.tones,M,{med:vm[tag]}); if(r.err)continue;
  // oracle: cùng giọng, bản đúng làm mẫu
  const cf=man.find(q=>q.file===`${base}_${tag}c.wav`); let O=null; if(cf){ const c=L(cf.file); const Mc=TONE.model(c.x,c.sr,m.tones,m.sy); Mc.ref={med:vm[tag]}; O=TONE.score(x,sr,m.tones,Mc,{med:vm[tag]}); }
  const se=TONE.surface(m.tones), sp=TONE.surface(m.saidTones);
  m.wrong.forEach(i=>{ const it=r.items[i]; if(!it||it.st==='unk'||it.st==='skip')return; const k=se[i]+'→'+sp[i]; const p=(pr[k]=pr[k]||{n:0,c:0}); p.n++; if(it.st==='bad')p.c++;
    if(O&&O.items[i]&&O.items[i].c&&it.c){ const oc=O.items[i]; const big = oc.gap!=null && oc.gap>1.5; const b=caughtByDiff[big?'big':'small']; b[0]++; if(it.st==='bad')b[1]++; }
  });
}
console.log('theo cặp (đúng→đọc):',Object.entries(pr).sort().map(([k,v])=>`${k} ${v.c}/${v.n}=${(100*v.c/v.n).toFixed(0)}%`).join('  '));
console.log('dữ liệu: chữ sai mà so với CHÍNH bản đúng cùng giọng thấy khác rõ:',caughtByDiff.big[0],'→ bắt được',(100*caughtByDiff.big[1]/caughtByDiff.big[0]).toFixed(1)+'%','| khác không rõ (nhãn có thể không đổi thanh):',caughtByDiff.small[0],'→ bắt',(100*caughtByDiff.small[1]/caughtByDiff.small[0]).toFixed(1)+'%');
