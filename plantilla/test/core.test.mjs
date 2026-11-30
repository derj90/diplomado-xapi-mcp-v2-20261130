import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {init,record,summary,breakdown,questionStatistics} from '../src/core.mjs';
import {activity,convivencia} from '../src/activity.mjs';
import {mkdtempSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';
export function setup(file=':memory:') { const sql=new DatabaseSync(file); const db={exec:s=>sql.exec(s),all:(s,...a)=>sql.prepare(s).all(...a),run:(s,...a)=>sql.prepare(s).run(...a)}; init(db); return {db,sql}; }
const origin='https://example.test';
const event=(session,step,extra={})=>({id:crypto.randomUUID(),project:'evidencia-digital-v2',session,actor:'LAB-00000001',step,...extra});
test('ruta A: dos preguntas, error/reintento, cierre y statements coherentes',()=>{
 const {db,sql}=setup(),session=crypto.randomUUID(),post=(step,x)=>record(db,event(session,step,x),origin);
 assert.equal(post('initialized').ok,true);
 assert.equal(post('answered',{item:'decision-1',answer:'a'}).score,0);
 assert.equal(post('answered',{item:'decision-1',answer:'b'}).score,100);
 assert.equal(post('answered',{item:'decision-2',answer:'a'}).ok,true);
 assert.equal(post('completed').ok,true);
 assert.equal(summary(db).sessions_started,1);
 assert.equal(summary(db).sessions_completed,1);
 assert.equal(summary(db).average_final_score_percent,100);
 assert.equal(breakdown(db).counts.answered,3);
 const st=JSON.parse(db.all("SELECT statement FROM events WHERE step='completed'")[0].statement);
 assert.equal(st.result.completion,true);assert.equal(st.context.registration,session);
 sql.close();
});
test('rechaza inicio sin id de evento: no hay idempotencia sin clave estable',()=>{const {db,sql}=setup();assert.equal(record(db,{session:crypto.randomUUID(),step:'initialized'},origin).ok,false);sql.close()});

test('idempotencia exacta y conflicto; no duplica ni sobreescribe',()=>{
 const {db,sql}=setup(),s=crypto.randomUUID(),e=event(s,'initialized');
 assert.equal(record(db,e,origin).ok,true);assert.equal(record(db,e,origin).duplicate,true);
 assert.equal(record(db,{...e,session:crypto.randomUUID()},origin).status,409);
 assert.equal(breakdown(db).total,1);sql.close();
});
test('validación, secuencia, cierre incompleto, puntaje cliente y final inmutable',()=>{
 const {db,sql}=setup(),s=crypto.randomUUID(),post=(step,x={})=>record(db,event(s,step,x),origin);
 assert.equal(post('answered',{item:'decision-1',answer:'b'}).status,409);
 assert.equal(post('initialized',{score:100}).ok,false);assert.equal(post('initialized').ok,true);
 assert.equal(post('completed').status,409);assert.equal(post('answered',{item:'missing',answer:'b'}).ok,false);
 assert.equal(post('answered',{item:'decision-1',answer:'texto libre'}).ok,false);
 assert.equal(post('answered',{item:'decision-1',answer:'b',duration_ms:-1}).ok,false);
 post('answered',{item:'decision-1',answer:'b'});post('answered',{item:'decision-2',answer:'a'});post('completed');
 assert.equal(post('answered',{item:'decision-1',answer:'a'}).status,409);sql.close();
});
test('B: convivencia conserva decisiones/reintentos y aísla proyectos',()=>{
 const {db,sql}=setup(),s=crypto.randomUUID(),post=(step,x={})=>record(db,{...event(s,step,x),project:convivencia.project},origin,convivencia);
 post('initialized');post('answered',{item:'pregunta-1',answer:'A'});post('interacted',{item:'pista-1'});
 post('answered',{item:'pregunta-1',answer:'B'});post('answered',{item:'pregunta-2',answer:'A'});post('completed');
 assert.equal(breakdown(db,convivencia).total,6);assert.equal(breakdown(db).total,0);
 const q=questionStatistics(db,convivencia).questions['pregunta-1'];assert.equal(q.corrected_after_error,1);assert.equal(q.attempts_with_retries,1);assert.equal(q.first_correct_percent,0);
 const st=JSON.parse(db.all("SELECT statement FROM events WHERE step='answered' ORDER BY rowid")[1].statement);
 assert.equal(st.result.response,'B');assert.equal(st.result.score.scaled,1);assert.equal(st.object.definition.interactionType,'choice');assert.equal(st.context.extensions[origin+'/xapi/extensions/response-number'],2);sql.close();
});
test('decisión sin clave no inventa éxito/puntaje; denominadores vacíos null',()=>{
 const {db,sql}=setup(),s=crypto.randomUUID(),cfg={...activity,questions:[{id:'ruta',type:'choice',options:[{id:'a',text:'A'}],correct:null}]};
 assert.equal(summary(db).average_final_score_percent,null);assert.equal(summary(db).completion_rate_percent,null);
 record(db,event(s,'initialized'),origin,cfg);record(db,event(s,'answered',{item:'ruta',answer:'a',duration_ms:1500}),origin,cfg);record(db,event(s,'completed'),origin,cfg);
 const st=JSON.parse(db.all("SELECT statement FROM events WHERE step='answered'")[0].statement);
 assert.equal(st.result.success,undefined);assert.equal(st.result.score,undefined);assert.equal(st.result.duration,'PT1.5S');assert.equal(summary(db,cfg).score_denominator,0);sql.close();
});
test('cuotas 429; reenvío idempotente sigue permitido al llenar cupo',()=>{
 const {db,sql}=setup(),s=crypto.randomUUID(),cfg={...activity,dailyLimit:1,totalLimit:1},e=event(s,'initialized');
 record(db,e,origin,cfg);assert.equal(record(db,e,origin,cfg).duplicate,true);
 assert.equal(record(db,event(crypto.randomUUID(),'initialized'),origin,cfg).status,429);sql.close();
});
test('SQLite en disco persiste tras cierre y reapertura',()=>{
 const dir=mkdtempSync(join(tmpdir(),'kit-xapi-')),file=join(dir,'events.sqlite');try{let x=setup(file);record(x.db,event(crypto.randomUUID(),'initialized'),origin);x.sql.close();x=setup(file);assert.equal(summary(x.db).sessions_started,1);x.sql.close();}finally{rmSync(dir,{recursive:true,force:true})}
});
