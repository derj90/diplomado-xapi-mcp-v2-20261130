import assert from 'node:assert/strict';
import {Client,StreamableHTTPClientTransport} from '@modelcontextprotocol/client';
const base=process.env.BASE_URL||'http://127.0.0.1:8787',origin=new URL(base).origin;
const projects=['evidencia-digital-v2','convivencia-v2'];
const read=async(kind,p)=>{const r=await fetch(base+'/api/'+kind+'?project='+p);assert.equal(r.status,200);return r.json()};
async function mcp(p){const client=new Client({name:'kit-v2-qa',version:'2.0.0'});await client.connect(new StreamableHTTPClientTransport(new URL(base+'/mcp?project='+p)));return client;}
async function write(e,p,headers={}){return fetch(base+'/api/event?project='+p,{method:'POST',headers:{'content-type':'application/json',origin,...headers},body:JSON.stringify(e)})}
const results=[];
for(const p of projects){
 const other=projects.find(x=>x!==p),before=await read('breakdown',p),otherBefore=await read('breakdown',other),session=crypto.randomUUID(),client=await mcp(p);
 try{
  const tools=await client.listTools();assert.deepEqual(tools.tools.map(t=>t.name).sort(),['get_activity_summary','get_event_breakdown','get_question_statistics'].sort());assert.ok(tools.tools.every(t=>t.annotations.readOnlyHint===true&&t.inputSchema.additionalProperties===false));
  const actor='LAB-'+crypto.randomUUID().slice(0,8).toUpperCase();
  const send=async(step,extra={})=>{const e={id:crypto.randomUUID(),session,actor,project:p,step,...extra},r=await write(e,p);assert.equal(r.status,200,await r.clone().text());const j=await r.json();return {e,j}};
  const init=await send('initialized');assert.equal((await (await write(init.e,p)).json()).duplicate,true);
  const first=p===projects[0]?'decision-1':'pregunta-1',second=p===projects[0]?'decision-2':'pregunta-2',wrong=p===projects[0]?'a':'A',right=p===projects[0]?'b':'B';
  await send('answered',{item:first,answer:wrong});await send('interacted',{item:'pista-1'});await send('answered',{item:first,answer:right});await send('answered',{item:second,answer:p===projects[0]?'a':'A'});await send('completed');
  const after=await read('breakdown',p),stats=await read('summary',p),q=await read('questions',p);
  assert.equal(after.total-before.total,6);assert.equal(after.counts.answered-before.counts.answered,3);assert.equal((await read('breakdown',other)).total,otherBefore.total);
  for(const [tool,api] of [['get_event_breakdown',after],['get_activity_summary',stats],['get_question_statistics',q]]){const r=await client.callTool({name:tool,arguments:{}});assert.ok(!r.isError);const a={...r.structuredContent},b={...api};delete a.generated_at;delete b.generated_at;assert.deepEqual(a,b);assert.ok(!JSON.stringify(r).includes(session));assert.ok(!JSON.stringify(r).includes(actor));}
  assert.equal(q.questions[first].corrected_after_error>=1,true);
  let bad=await write({id:crypto.randomUUID(),session:crypto.randomUUID(),step:'initialized',project:p},p,{origin:'https://evil.example'});assert.equal(bad.status,403);
  bad=await write({id:crypto.randomUUID(),session,actor,step:'answered',project:p,item:first,answer:wrong,score:100},p);assert.equal(bad.status,400);
  const rpc=await fetch(base+'/mcp?project='+p,{method:'POST',headers:{origin:'https://evil.example','content-type':'application/json'},body:'{}'});assert.equal(rpc.status,403);
  const extra=await client.callTool({name:'get_activity_summary',arguments:{session}}).catch(e=>({isError:true}));assert.equal(extra.isError,true);
  const unknown=await client.callTool({name:'delete_all_events',arguments:{}}).catch(e=>({isError:true}));assert.equal(unknown.isError,true);
  results.push({project:p,delta_events:after.total-before.total,delta_answers:after.counts.answered-before.counts.answered,mcp_tools:tools.tools.map(t=>t.name),mcp_api_equal:true,other_project_unchanged:true,origin_rejected:403,score_injection_rejected:400});
 }finally{await client.close();}
}
console.log(JSON.stringify({ok:true,base,results},null,2));
