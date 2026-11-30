/* Adaptador del contrato registrable del curso. No depende de framework. Solo valores cerrados. */
(()=>{
 const script=document.currentScript,project=script?.dataset.project||'evidencia-digital-v2';
 const apiOrigin=script?.dataset.api||new URL(script.src,location.href).origin;
 const endpoint=apiOrigin+'/api/event?project='+encodeURIComponent(project),key='edu-outbox-v2:'+apiOrigin+':'+project,identityKey='edu-actor-v2:'+apiOrigin;
 let session=crypto.randomUUID(),actor=null,started=false,queue=[],running=false;
 const waiters=new Map(),seenAt={};
 try{queue=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(queue))queue=[]}catch{}
 function save(){try{localStorage.setItem(key,JSON.stringify(queue))}catch{status('Sin almacenamiento local: conserva esta pestaña abierta.')}}
 function status(text){window.dispatchEvent(new CustomEvent('edu:status',{detail:text}));let el=document.getElementById('tracking-status');if(!el&&document.body){el=document.createElement('p');el.id='tracking-status';el.setAttribute('role','status');document.body.append(el)}if(el)el.textContent=text;}
 async function drain(){if(running)return;running=true;try{while(queue.length){const e=queue[0];let r;try{r=await fetch(endpoint,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(e),signal:AbortSignal.timeout(10000)});const j=await r.json();if(!r.ok||!j.ok)throw Error(j.error||'HTTP '+r.status);queue.shift();save();waiters.get(e.id)?.resolve(j);waiters.delete(e.id);status('Registro guardado. Pendientes: '+queue.length);}catch(error){status('Registro pendiente ('+queue.length+'): '+error.message+'. Pulsa Reintentar registro o vuelve a abrir esta página.');// Conserva la promesa y el id para que Reintentar complete la acción original, sin repetirla.
 break;}}}finally{running=false}}
 function emit(step,item,answer,duration_ms){if(!actor)return Promise.reject(Error('Confirma tu código de práctica antes de comenzar'));if(queue.length>=50){status('Cola llena: no se aceptan más registros hasta sincronizar.');return Promise.reject(Error('Cola llena'));}const e={id:crypto.randomUUID(),project,session,actor,step};if(item!=null)e.item=item;if(answer!=null)e.answer=answer;if(duration_ms!=null)e.duration_ms=Math.min(7200000,Math.max(0,Math.round(duration_ms)));queue.push(e);save();const p=new Promise((resolve,reject)=>waiters.set(e.id,{resolve,reject}));drain();return p;}
 const api={project,identify(code){if(started)throw Error('No cambies identidad dentro del intento');if(!/^LAB-[0-9A-F]{8}$/.test(code))throw Error('Usa el código ficticio asignado LAB-XXXXXXXX, solo cifras 0–9 y A–F. Nunca nombre o correo.');actor=code;try{localStorage.setItem(identityKey,code)}catch{}return code;},start(){if(!actor)return Promise.reject(Error('Confirma tu código de práctica antes de comenzar'));if(started)return Promise.reject(Error('Ya inició esta página'));started=true;return emit('initialized')},answer(item,answer){return emit('answered',item,answer,seenAt[item]?performance.now()-seenAt[item]:undefined)},screen(item){seenAt[item]=performance.now();return started?emit('experienced',item):Promise.resolve({not_recorded:'pantalla previa al inicio'})},hint(item){return emit('interacted',item)},complete(){return emit('completed')},retry:drain,newAttempt(){session=crypto.randomUUID();started=false;},pending(){return queue.length}};
 window.EduTrack=api;
 // Compatibilidad con disena-objeto-registrable y conecta-tu-interactivo.
 const quiet=p=>p.catch(()=>{});
 window.anotar=(tipo,d={})=>{if(tipo==='inicio')quiet(api.start());else if(tipo==='final')quiet(api.complete());else if(tipo==='pantalla')quiet(api.screen(d.objeto));else if(tipo==='ayuda')quiet(api.hint(d.objeto));};
 window.mostrarPregunta=id=>{seenAt[id]=performance.now()};
 window.anotarRespuesta=(id,value)=>{quiet(api.answer(id,value));seenAt[id]=performance.now()};
 addEventListener('online',drain);
 addEventListener('DOMContentLoaded',()=>{
  const b=document.createElement('button');b.type='button';b.textContent='Reintentar registro';b.onclick=drain;document.body.append(b);const link=document.createElement('a');link.href=apiOrigin+'/resultados?project='+encodeURIComponent(project);link.textContent='Resultados de este proyecto';link.style.margin='16px';document.body.append(link);if(queue.length)drain();
  if(script?.dataset.identity==='external')return;
  const dialog=document.createElement('dialog');dialog.setAttribute('aria-labelledby','identity-title');dialog.style.cssText='width:min(680px,calc(100% - 32px));box-sizing:border-box;padding:24px;font:18px/1.5 system-ui;color:#172d38;background:#fff;border:2px solid #172d38;';
  const form=document.createElement('form'),h=document.createElement('h2');h.id='identity-title';h.textContent='Identificación de práctica';
  const note=document.createElement('p');note.textContent='Usa este código ficticio asignado o uno de práctica anterior. Permite reconocer tus intentos sin pedir tu identidad real. No escribas nombre, RUT ni correo. Autoidentificarse no es autenticarse.';
  const label=document.createElement('label');label.textContent='Código ficticio';label.style.display='block';const input=document.createElement('input');input.style.cssText='display:block;font:18px monospace;min-height:44px;width:100%;max-width:20ch;margin:8px 0;padding:8px;box-sizing:border-box';input.id='practice-code';input.name='practice-code';input.required=true;input.pattern='LAB-[0-9A-F]{8}';input.maxLength=12;let saved;try{saved=localStorage.getItem(identityKey)}catch{}input.value=saved&&/^LAB-[0-9A-F]{8}$/.test(saved)?saved:'LAB-'+crypto.randomUUID().slice(0,8).toUpperCase();label.append(input);
  const submit=document.createElement('button');submit.type='submit';submit.textContent='Usar código de práctica';const err=document.createElement('p');err.setAttribute('role','status');
  form.append(h,note,label,submit,err);form.onsubmit=e=>{e.preventDefault();try{api.identify(input.value);dialog.close();dialog.remove();document.querySelector('#start,#comenzar')?.focus()}catch(error){err.textContent=error.message}};dialog.addEventListener('cancel',e=>e.preventDefault());dialog.append(form);document.body.append(dialog);dialog.showModal();input.focus();
 });
})();
