import {activity} from './activity.mjs';
import {createHash} from 'node:crypto';
export const steps=['initialized','answered','completed','experienced','interacted'];
export function normalizarAlias(v){
 if(v===undefined||v===null)return {vacio:true};
 if(typeof v!=='string')return {error:'Alias inválido'};
 const t=v.normalize('NFKC').replace(/[\u0000-\u001f\u007f-\u009f]/g,' ').replace(/\s+/g,' ').trim();
 if(!t)return {error:'Alias vacío'};
 if(t.length>40)return {error:'Alias demasiado largo (máximo 40 caracteres)'};
 if(/[@<>]|https?:|www\./i.test(t))return {error:'Usa un alias ficticio, sin correo ni enlaces'};
 if(/^[\d.\-kK]+$/.test(t))return {error:'No uses un número de documento'};
 return {texto:t,norm:t.toLocaleLowerCase('es')};
}
const pidDe=(project,actor)=>createHash('sha256').update('pid|'+project+'|'+actor).digest('hex').slice(0,12);
// Límite más estricto opcional para una demostración remota aislada.
export function effectiveLimits(cfg,cap){if(cap==null)return cfg;const parsed=Number(cap),n=Number.isInteger(parsed)&&parsed>0?parsed:0;return {...cfg,totalLimit:Math.min(cfg.totalLimit,n),dailyLimit:Math.min(cfg.dailyLimit,n)};}
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const fail=(error,status=400)=>({ok:false,error,status});
export function init(db){db.exec(`CREATE TABLE IF NOT EXISTS events(id TEXT PRIMARY KEY,project TEXT NOT NULL,session TEXT NOT NULL,actor TEXT,step TEXT NOT NULL,item TEXT,answer TEXT,score REAL,ordinal INTEGER,at TEXT NOT NULL,payload TEXT NOT NULL,statement TEXT NOT NULL); CREATE INDEX IF NOT EXISTS by_attempt ON events(project,session,step); CREATE TABLE IF NOT EXISTS identities(project TEXT NOT NULL,actor TEXT NOT NULL,alias TEXT NOT NULL,alias_norm TEXT NOT NULL,first_at TEXT NOT NULL,last_at TEXT NOT NULL,PRIMARY KEY(project,actor));`);if(!db.all('PRAGMA table_info(events)').some(c=>c.name==='actor'))db.exec('ALTER TABLE events ADD COLUMN actor TEXT');}
export function record(db,b,origin,cfg=activity){
 if(!b||Array.isArray(b)||typeof b!=='object'||Object.keys(b).some(k=>!['id','project','session','actor','step','item','answer','duration_ms','alias'].includes(k)))return fail('Campos no admitidos');
 const {id,project,session,actor,step}=b,item=b.item??null,ms=b.duration_ms??null;let answer=b.answer??null;
 const alias=normalizarAlias(b.alias);
 if(b.alias!==undefined&&step!=='initialized')return fail('El alias solo se envía al iniciar');
 if(b.alias!==undefined&&alias.error)return fail(alias.error);
 if(typeof actor!=='string'||!(/^anon-[a-f0-9]{64}$/.test(actor)||/^LAB-[0-9A-F]{8}$/.test(actor)))return fail('Identificación interna de práctica inválida');
 if(!uuid.test(id||'')||!uuid.test(session||'')||project!==cfg.project||!steps.includes(step))return fail('Identificadores o evento inválidos');
 if(ms!==null&&(!Number.isInteger(ms)||ms<0||ms>7200000))return fail('Duración inválida');
 const q=cfg.questions.find(q=>q.id===item);
 if(step==='answered'){
  if(!q||typeof answer!=='string')return fail('Pregunta/alternativa inválida');
  if(q.type==='multiple-choice'){const selected=answer===''?[]:answer.split('[,]');if(new Set(selected).size!==selected.length||selected.some(id=>!q.options.some(o=>o.id===id)))return fail('Multiselección inválida');answer=selected.sort().join('[,]');}
  else if(!q.options.some(o=>o.id===answer))return fail('Pregunta/alternativa inválida');
 }
 if(step==='experienced'&&(!cfg.screens.includes(item)||answer!==null))return fail('Pantalla inválida');
 if(step==='interacted'&&(!cfg.hints.includes(item)||answer!==null))return fail('Ayuda inválida');
 if(['initialized','completed'].includes(step)&&(item!==null||answer!==null))return fail('Inicio/cierre no admiten respuesta');
 const payload=JSON.stringify({project,session,actor,step,item,answer,duration_ms:ms});
 const old=db.all('SELECT payload,statement,score,ordinal FROM events WHERE id=?',id)[0];
 if(old){if(old.payload!==payload)return fail('Id reutilizado con otro contenido',409);return {ok:true,duplicate:true,id,score:old.score,ordinal:old.ordinal,feedback:q?.feedback?.[answer]??null};}
 const rows=db.all('SELECT actor,step,item,score,ordinal FROM events WHERE project=? AND session=? ORDER BY rowid',project,session);
 if(rows.some(r=>r.actor!==actor))return fail('El actor no puede cambiar dentro del mismo intento',409);
 if(step==='initialized'&&rows.some(r=>r.step==='initialized'))return fail('Intento ya iniciado: reenvía el mismo id',409);
 if(step!=='initialized'&&!rows.some(r=>r.step==='initialized'))return fail('Primero inicia',409);
 if(rows.some(r=>r.step==='completed'))return fail('Intento cerrado: crea otro UUID',409);
 const answers=rows.filter(r=>r.step==='answered');
 if(step==='completed'&&cfg.questions.some(q=>!answers.some(r=>r.item===q.id)))return fail('Faltan decisiones',409);
 const at=new Date().toISOString();
 if(db.all('SELECT COUNT(*) n FROM events WHERE project=?',project)[0].n>=cfg.totalLimit||db.all('SELECT COUNT(*) n FROM events WHERE project=? AND substr(at,1,10)=?',project,at.slice(0,10))[0].n>=cfg.dailyLimit)return fail('Cupo sintético alcanzado',429);
 let score=null,ordinal=null;
 if(step==='answered'){ordinal=answers.filter(r=>r.item===item).length+1;if(q.correct!==null&&q.correct!==undefined)score=answer===q.correct?100:0;}
 if(step==='completed'){const graded=cfg.questions.filter(q=>q.correct!=null).map(q=>answers.filter(a=>a.item===q.id).at(-1).score);score=graded.length?graded.reduce((a,b)=>a+b,0)/graded.length:null;}
 const root=origin+'/actividad/'+project,objectId=item?root+'/'+(['answered'].includes(step)?'pregunta/':step==='interacted'?'ayuda/':'pantalla/')+item:root;
 const st={id,actor:{objectType:'Agent',account:{homePage:origin,name:actor}},verb:{id:'http://adlnet.gov/expapi/verbs/'+step,display:{es:step}},object:{id:objectId,objectType:'Activity',definition:{name:{es:q?.prompt??item??cfg.title}}},context:{registration:session},timestamp:at,version:'1.0.3'};
 if(item)st.context.contextActivities={parent:[{id:root,objectType:'Activity'}]};
 if(step==='answered'){st.object.definition.type='http://adlnet.gov/expapi/activities/cmi.interaction';st.object.definition.interactionType='choice';st.object.definition.choices=q.options.map(o=>({id:o.id,description:{es:o.text??o.id}}));if(q.correct!=null)st.object.definition.correctResponsesPattern=[q.correct];st.result={response:answer};st.context.extensions={[origin+'/xapi/extensions/response-number']:ordinal};}
 if(step==='completed')st.result={completion:true};
 if(score!==null)st.result={...st.result,success:score===100,score:{raw:score,min:0,max:100,scaled:score/100}};
 if(ms!==null)st.result={...st.result,duration:'PT'+(ms/1000)+'S'};
 db.run('INSERT INTO events(id,project,session,actor,step,item,answer,score,ordinal,at,payload,statement) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',id,project,session,actor,step,item,answer,score,ordinal,at,payload,JSON.stringify(st));
 if(step==='initialized'&&alias.texto)db.run('INSERT INTO identities(project,actor,alias,alias_norm,first_at,last_at) VALUES(?,?,?,?,?,?) ON CONFLICT(project,actor) DO UPDATE SET alias=excluded.alias,alias_norm=excluded.alias_norm,last_at=excluded.last_at',project,actor,alias.texto,alias.norm,at,at);
 return {ok:true,id,score,ordinal,feedback:q?.feedback?.[answer]??null};
}
const meta=cfg=>({project:cfg.project,data_type:'synthetic-laboratory',source:'Durable Object SQLite (node:sqlite en pruebas)',generated_at:new Date().toISOString(),note:'Intentos ficticios, no personas. Finalizar o usar ayudas no demuestra aprendizaje.'});
export function breakdown(db,cfg=activity){const counts=Object.fromEntries(steps.map(s=>[s,0]));for(const r of db.all('SELECT step,COUNT(*) n FROM events WHERE project=? GROUP BY step',cfg.project))counts[r.step]=r.n;const by_item={};for(const r of db.all('SELECT item,step,COUNT(*) n FROM events WHERE project=? AND item IS NOT NULL GROUP BY item,step',cfg.project)){by_item[r.item]??={};by_item[r.item][r.step]=r.n;}return {...meta(cfg),counts,by_item,total:Object.values(counts).reduce((a,b)=>a+b,0)};}
export function summary(db,cfg=activity){
 const rows=db.all('SELECT actor,session,step,score FROM events WHERE project=?',cfg.project),n=s=>new Set(rows.filter(r=>r.step===s).map(r=>r.session)).size,completed=rows.filter(r=>r.step==='completed'&&r.score!==null);
 const actors=[...new Set(rows.filter(r=>r.actor&&r.step==='initialized').map(r=>r.actor))],repeatActors=actors.filter(a=>new Set(rows.filter(r=>r.actor===a&&r.step==='initialized').map(r=>r.session)).size>1);
 return {...meta(cfg),practice_actors:actors.length,practice_actors_with_multiple_attempts:repeatActors.length,identity_note:'Alias ficticios autoidentificados mediante identificador interno; no autentican personas ni equivalen a estudiantes únicos.',sessions_started:n('initialized'),sessions_answered:n('answered'),sessions_completed:n('completed'),completion_rate_percent:n('initialized')?100*n('completed')/n('initialized'):null,completion_denominator:n('initialized'),average_final_score_percent:completed.length?completed.reduce((s,r)=>s+r.score,0)/completed.length:null,score_denominator:completed.length,score_policy:'Media del último puntaje por pregunta evaluable, solo intentos completados. No es nota estudiantil.'};
}
export function questionStatistics(db,cfg=activity){return {...meta(cfg),questions:Object.fromEntries(cfg.questions.map(q=>{
 const rows=db.all("SELECT session,answer,score,ordinal FROM events WHERE project=? AND step='answered' AND item=? ORDER BY rowid",cfg.project,q.id),first=rows.filter(r=>r.ordinal===1),sessions=new Set(rows.map(r=>r.session)),retry=[...sessions].filter(s=>rows.filter(r=>r.session===s).length>1),corrected=[...sessions].filter(s=>{const a=rows.filter(r=>r.session===s);return a[0].score===0&&a.some(r=>r.score===100)});
 return [q.id,{answers:rows.length,attempts:sessions.size,distribution:Object.fromEntries(q.options.map(o=>[o.id,rows.filter(r=>q.type==='multiple-choice'?r.answer.split('[,]').includes(o.id):r.answer===o.id).length])),first_response_denominator:first.length,first_correct_percent:q.correct!=null&&first.length?100*first.filter(r=>r.score===100).length/first.length:null,attempts_with_retries:retry.length,corrected_after_error:q.correct!=null?corrected.length:null}];}))};}

/* Participantes: la identidad de práctica (alias) vive en su propia tabla.
   El tablero muestra alias y pid corto; nunca el actor interno. */
export function participants(db,cfg=activity){
 const ids=db.all('SELECT actor,alias,first_at FROM identities WHERE project=? ORDER BY first_at,actor',cfg.project);
 const rows=db.all('SELECT actor,session,step,item,score,at FROM events WHERE project=?',cfg.project);
 const totalPreg=cfg.questions.length;
 const lista=ids.map(i=>{
  const propias=rows.filter(r=>r.actor===i.actor);
  const sesiones=[...new Set(propias.map(r=>r.session))];
  const cerradas=sesiones.filter(s=>propias.some(r=>r.session===s&&r.step==='completed'));
  const ultima=sesiones[sesiones.length-1];
  const delUltima=propias.filter(r=>r.session===ultima);
  const respondidas=new Set(delUltima.filter(r=>r.step==='answered').map(r=>r.item)).size;
  const cierre=delUltima.find(r=>r.step==='completed');
  const ultimo=propias.reduce((a,r)=>r.at>a?r.at:a,i.first_at);
  return {pid:pidDe(cfg.project,i.actor),alias:i.alias,intentos:sesiones.length,completados:cerradas.length,
   estado:cerradas.length===sesiones.length&&sesiones.length?'con_cierre':'sin_cierre',
   primer_registro:i.first_at,ultimo_registro:ultimo,
   respuestas_ultimo_intento:respondidas,preguntas:totalPreg,
   avance_ultimo_intento:totalPreg?respondidas/totalPreg:0,
   puntaje_ultimo_intento:cierre?cierre.score:null};
 }).sort((a,b)=>a.primer_registro.localeCompare(b.primer_registro));
 return {...meta(cfg),total:lista.length,participants:lista};
}
export function participantDetail(db,cfg,pid){
 const ids=db.all('SELECT actor,alias,first_at,last_at FROM identities WHERE project=?',cfg.project);
 const yo=ids.find(i=>pidDe(cfg.project,i.actor)===pid);
 if(!yo)return null;
 const rows=db.all('SELECT session,step,item,answer,score,ordinal,at FROM events WHERE project=? AND actor=? ORDER BY rowid',cfg.project,yo.actor);
 const sesiones=[...new Set(rows.map(r=>r.session))];
 const intentos=sesiones.map((s,n)=>{
  const rs=rows.filter(r=>r.session===s);
  const ini=rs.find(r=>r.step==='initialized'),fin=rs.find(r=>r.step==='completed');
  const porPregunta=[];
  for(const q of cfg.questions){
   const resp=rs.filter(r=>r.step==='answered'&&r.item===q.id);
   if(!resp.length)continue;
   const primera=resp[0];
   porPregunta.push({pregunta:q.id,tipo:q.correct!=null?'evaluable':(q.id.startsWith('autocotejo')?'autocotejo':'diagnostica'),
    valor:primera.answer,acierto_primero:q.correct!=null?primera.score===100:null,
    reintentos:resp.slice(1).map(r=>({valor:r.answer,acierto:q.correct!=null?r.score===100:null,hora:r.at})),hora:primera.at});
  }
  return {n:n+1,session:s,inicio:ini?ini.at:(rs[0]?rs[0].at:null),fin:fin?fin.at:null,completo:!!fin,
   puntaje:fin?fin.score:null,respuestas:porPregunta,
   pantallas:rs.filter(r=>r.step==='experienced').map(r=>({id:r.item,hora:r.at})),
   ayudas:rs.filter(r=>r.step==='interacted').map(r=>({id:r.item,hora:r.at}))};
 });
 const a=intentos[0],b=intentos[intentos.length-1];
 let mejoro=0,empeoro=0,sinCambio=0,noComparable=intentos.length<2?cfg.questions.length:0;
 if(intentos.length>1)for(const q of a.respuestas){const o=b.respuestas.find(x=>x.pregunta===q.pregunta);if(!o){noComparable++;continue;}if(q.acierto_primero===null||o.acierto_primero===null){noComparable++;continue;}if(!q.acierto_primero&&o.acierto_primero)mejoro++;else if(q.acierto_primero&&!o.acierto_primero)empeoro++;else sinCambio++;}
 return {...meta(cfg),pid,alias:yo.alias,total_intentos:intentos.length,comparacion:{mejoro,empeoro,sin_cambio:sinCambio,no_comparable:noComparable},intentos};
}
