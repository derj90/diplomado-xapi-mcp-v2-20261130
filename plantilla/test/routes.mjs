import assert from 'node:assert/strict';
const base=process.env.BASE_URL||'http://127.0.0.1:8787';
for(const [path,needle] of [['/','Objeto educativo'],['/convivencia.html','Mirar más allá de la conducta'],['/resultados?project=convivencia-v2','Resultados de práctica']]){
 const r=await fetch(base+path,{redirect:'manual'}),html=await r.text();assert.equal(r.status,200,'Debe responder 200 sin bucle de redirección: '+path);assert.ok(html.includes(needle),'Debe contener el HTML real: '+path);if(path==='/convivencia.html')assert.ok(html.includes('data-project="convivencia-v2"'));console.log(JSON.stringify({path,status:r.status,real_html:true}));
}
