async function refresh(){
 const p=document.getElementById('project').value;
 const add=(root,text)=>{const li=document.createElement('li');li.textContent=text;root.append(li)};
 try{
  const data={};for(const kind of ['summary','breakdown','questions']){const r=await fetch('/api/'+kind+'?project='+encodeURIComponent(p),{cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);data[kind]=await r.json();document.getElementById(kind).textContent=JSON.stringify(data[kind],null,2)}
  const s=data.summary,summary=document.getElementById('human-summary');summary.replaceChildren();
  add(summary,`${s.practice_actors} participantes de práctica (alias ficticios, no personas verificadas); ${s.practice_actors_with_multiple_attempts} con varios intentos.`);
  add(summary,`${s.sessions_started} intentos iniciados; ${s.sessions_completed} finalizados. Finalización: ${s.completion_rate_percent===null?'sin datos':s.completion_rate_percent.toFixed(1)+' %'} (denominador ${s.completion_denominator}).`);
  add(summary,`Media final de decisiones evaluables: ${s.average_final_score_percent===null?'sin datos':s.average_final_score_percent.toFixed(1)+' %'} (${s.score_denominator} intentos completados). No es nota ni prueba de aprendizaje; el autocotejo no se puntúa.`);
  const questions=document.getElementById('human-questions');questions.replaceChildren();
  for(const [id,q] of Object.entries(data.questions.questions))add(questions,`${id}: ${q.answers} respuestas en ${q.attempts} intentos; primer acierto ${q.first_correct_percent===null?'no evaluable / sin datos':q.first_correct_percent.toFixed(1)+' %'} (n=${q.first_response_denominator}); ${q.attempts_with_retries} intentos con reintento; correcciones tras error ${q.corrected_after_error??'no evaluable'}.`);
  const events=document.getElementById('human-events');events.replaceChildren();add(events,`${data.breakdown.total} acciones registradas en este proyecto.`);
  for(const [item,counts] of Object.entries(data.breakdown.by_item||{}))add(events,`${item}: ${Object.entries(counts).map(([verb,n])=>verb+' '+n).join('; ')}`);
  document.getElementById('mcp').textContent='MCP de este proyecto: '+location.origin+'/mcp?project='+p;
  document.getElementById('status').textContent='Datos leídos del almacenamiento persistente. Fecha: '+s.generated_at+'. Abrir contenido o ver feedback no acredita lectura, comprensión ni autoría.';
 }catch(e){document.getElementById('status').textContent=e.message}
}
const selected=new URLSearchParams(location.search).get('project');if([...document.getElementById('project').options].some(o=>o.value===selected))document.getElementById('project').value=selected;document.getElementById('refresh').onclick=refresh;document.getElementById('project').onchange=refresh;refresh();
