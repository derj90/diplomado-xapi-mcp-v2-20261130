import {writeFile,readFile} from 'node:fs/promises';import assert from 'node:assert/strict';
const base=process.env.BASE_URL||'http://127.0.0.1:8787',file=new URL('../../evidencias/persistence-snapshot.json',import.meta.url),snapshot={};
for(const project of ['evidencia-digital-v2','convivencia-v2']){snapshot[project]={};for(const kind of ['summary','breakdown','questions']){const r=await fetch(base+'/api/'+kind+'?project='+project);assert.equal(r.status,200);const data=await r.json();delete data.generated_at;snapshot[project][kind]=data;}}
if(process.argv[2]==='capture'){await writeFile(file,JSON.stringify(snapshot,null,2));console.log(JSON.stringify({ok:true,stage:'captured',projects:Object.keys(snapshot)}));}
else {assert.deepEqual(snapshot,JSON.parse(await readFile(file,'utf8')));console.log(JSON.stringify({ok:true,stage:'verified-after-runtime-restart',projects:Object.keys(snapshot),same_persistent_data:true}));}
