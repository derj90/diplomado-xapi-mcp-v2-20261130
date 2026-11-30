(() => {
 const api=window.EduTrack,send=p=>p.catch(()=>{});
 let finished=false;
 window.IntegridadTracking={screen(index){const content={3:'criterio-frontera',5:'declaracion-verificable',6:'protocolo-cuatro-pasos',9:'sintesis'};if(content[index])send(api.screen(content[index]));if(index===9&&!finished){finished=true;send(api.complete())}}};
 const answer=(item,value,feedback=true)=>{send(api.answer(item,value));if(feedback)send(api.hint('feedback-'+item));};
 document.addEventListener('change',event=>{
  const el=event.target;
  if(el.name==='pred')answer('intuicion-inicial',el.value,false);
  if(el.name==='retorno')answer('revision-inicial',el.value,false);
 });
 document.addEventListener('click',event=>{
  const el=event.target.closest('button');if(!el)return;
  const id=el.id;
  if(/^vol[123]$/.test(id))send(api.screen(['definicion-integridad','definicion-plagio','definicion-declaracion'][Number(id.slice(-1))-1]));
  if(/^comp[AB]$/.test(id))answer('frontera',id==='compA'?'a':'b');
  if(el.dataset.caso!==undefined)answer('escena-'+(Number(el.dataset.caso)+1),el.dataset.opt);
  if(/^p[1-4][ab]$/.test(id))answer('protocolo-'+id[1],id[2]);
  if(id==='btnDecl')answer('declaracion',['a','b','c','d'].filter((v,i)=>document.querySelector('#dec'+v.toUpperCase()).checked).join('[,]'));
  if(id==='btnCotejo')send(api.hint('aplicacion-cotejada'));
  if(id==='btnSalto8')send(api.hint('aplicacion-pospuesta'));
  if(id==='btnTest'){
   const values=[1,2,3,4].map(i=>document.querySelector('#t'+i).value);
   if(values.every(Boolean))values.forEach((v,i)=>answer('autocotejo-'+(i+1),v,false));
  }
 });
})();
