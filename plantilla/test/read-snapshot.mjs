import {writeFile} from 'node:fs/promises';import assert from 'node:assert/strict';
assert.ok(process.env.BASE_URL,'Proporciona BASE_URL explícita');const base=process.env.BASE_URL,out=new URL('../../evidencias/',import.meta.url);let counts={};
for(const project of ['evidencia-digital-v2','convivencia-v2'])for(const kind of ['summary','breakdown','questions']){const r=await fetch(base+'/api/'+kind+'?project='+project);assert.equal(r.status,200);const j=await r.json();await writeFile(new URL('public-'+project+'-'+kind+'.json',out),JSON.stringify(j,null,2));if(kind==='breakdown')counts[project]=j.total;}
assert.ok(Object.values(counts).reduce((a,b)=>a+b,0)<=100);console.log(JSON.stringify({ok:true,counts,total_events:Object.values(counts).reduce((a,b)=>a+b,0)}));
