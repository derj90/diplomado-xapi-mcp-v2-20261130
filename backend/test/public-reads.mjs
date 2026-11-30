// Read-only verification of the public Worker: API vs MCP for all three projects.
import assert from 'node:assert/strict';import {writeFile} from 'node:fs/promises';
import {Client,StreamableHTTPClientTransport} from '@modelcontextprotocol/client';
assert.ok(process.env.BASE_URL);const base=process.env.BASE_URL,out=new URL('../../evidencias/',import.meta.url);
const projects=['evidencia-digital-v2','convivencia-v2','integridad-ia-v2'];const report={};
for(const project of projects){
 const api={};for(const kind of ['summary','breakdown','questions'])api[kind]=await (await fetch(base+'/api/'+kind+'?project='+project)).json();
 const client=new Client({name:'lectura-publica-qa',version:'2.0.0'});await client.connect(new StreamableHTTPClientTransport(new URL(base+'/mcp?project='+project)));
 try{const tools=await client.listTools();const names=tools.tools.map(t=>t.name).sort();assert.deepEqual(names,['get_activity_summary','get_event_breakdown','get_question_statistics']);
  const mcp={};for(const [name,kind] of [['get_activity_summary','summary'],['get_event_breakdown','breakdown'],['get_question_statistics','questions']]){const r=await client.callTool({name,arguments:{}});assert.ok(!r.isError);const a={...r.structuredContent},b={...api[kind]};delete a.generated_at;delete b.generated_at;assert.deepEqual(a,b);mcp[kind]=true}
  const text=JSON.stringify(api);assert.ok(!/anon-[a-f0-9]{64}/.test(text));assert.ok(!/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/.test(text));
  report[project]={tools:names,total:api.breakdown.total,counts:api.breakdown.counts,mcp_matches_api:mcp,identity_exposed:false};
 }finally{await client.close()}
}
const total=Object.values(report).reduce((a,r)=>a+r.total,0);assert.ok(total<=100);
const result={ok:true,base,projects:report,total_events:total,note:'Solo lectura; no se escribieron eventos.'};
await writeFile(new URL('public-remote-reads.json',out),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
