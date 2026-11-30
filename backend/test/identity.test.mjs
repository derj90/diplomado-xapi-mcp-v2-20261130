import {test} from 'node:test';import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';import {mkdtempSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {init,record,summary,breakdown,questionStatistics} from '../src/core.mjs';import {convivencia} from '../src/activity.mjs';
function dbOpen(file=':memory:'){const sql=new DatabaseSync(file),db={exec:s=>sql.exec(s),all:(s,...a)=>sql.prepare(s).all(...a),run:(s,...a)=>sql.prepare(s).run(...a)};init(db);return {sql,db};}
const event=(actor,session,step,extra={})=>({id:crypto.randomUUID(),project:'evidencia-digital-v2',actor,session,step,...extra});
const origin='https://example.test';
test('actor estable distinto de registro: statement conserva código de práctica',()=>{const {db,sql}=dbOpen(),session=crypto.randomUUID(),actor='LAB-1A2B3C4D';try{const r=record(db,event(actor,session,'initialized'),origin);assert.equal(r.ok,true);const st=JSON.parse(db.all('SELECT statement FROM events')[0].statement);assert.equal(st.actor.account.name,actor);assert.equal(st.context.registration,session);assert.notEqual(st.actor.account.name,session)}finally{sql.close()}});
test('dos actores y dos intentos del mismo actor persisten; agregados no exponen identidad',()=>{
 const dir=mkdtempSync(join(tmpdir(),'kit-identity-')),file=join(dir,'identity.sqlite'),actors=['LAB-11111111','LAB-22222222'];let x=dbOpen(file);
 try{
  for(const [actor,n] of [[actors[0],2],[actors[1],1]])for(let i=0;i<n;i++){
   const session=crypto.randomUUID();for(const [step,extra] of [['initialized',{}],['answered',{item:'decision-1',answer:'b'}],['answered',{item:'decision-2',answer:'a'}],['completed',{}]])assert.equal(record(x.db,event(actor,session,step,extra),origin).ok,true);
  }
  const s=summary(x.db);assert.equal(s.sessions_started,3);assert.equal(s.sessions_completed,3);assert.equal(s.practice_actors,2);assert.equal(s.practice_actors_with_multiple_attempts,1);
  assert.equal(summary(x.db,convivencia).practice_actors,0);
  const output=JSON.stringify([summary(x.db),breakdown(x.db),questionStatistics(x.db)]);assert.ok(actors.every(a=>!output.includes(a)));
  const sessions=x.db.all('SELECT DISTINCT session FROM events');assert.equal(sessions.length,3);assert.ok(sessions.every(s=>!output.includes(s.session)));
  x.sql.close();x=dbOpen(file);assert.equal(summary(x.db).practice_actors,2);assert.equal(summary(x.db).practice_actors_with_multiple_attempts,1);
 }finally{x.sql.close();rmSync(dir,{recursive:true,force:true})}
});
test('autoidentificación no permite cambiar actor dentro de registration; PII y ausencia rechazadas',()=>{
 const {db,sql}=dbOpen(),session=crypto.randomUUID();try{
  assert.equal(record(db,event('LAB-11111111',session,'initialized'),origin).ok,true);
  assert.equal(record(db,event('LAB-22222222',session,'answered',{item:'decision-1',answer:'b'}),origin).status,409);
  for(const actor of [null,'Nombre Apellido','persona@example.test','12345678-9'])assert.equal(record(db,event(actor,crypto.randomUUID(),'initialized'),origin).ok,false);
 }finally{sql.close()}
});
