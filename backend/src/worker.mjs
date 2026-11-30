import {DurableObject} from 'cloudflare:workers';
import {McpServer} from '@modelcontextprotocol/server';
import {createMcpHandler} from 'agents/mcp/server';
import {z} from 'zod';
import {init,record,summary,breakdown,questionStatistics,effectiveLimits} from './core.mjs';
import {activity,projects} from './activity.mjs';
export class EventStore extends DurableObject {
 constructor(ctx,env){super(ctx,env);this.cap=env.LAB_MAX_EVENTS;const sql=ctx.storage.sql;this.db={exec:s=>sql.exec(s),all:(s,...a)=>sql.exec(s,...a).toArray(),run:(s,...a)=>sql.exec(s,...a)};init(this.db)}
 record(b,origin,project){return this.ctx.storage.transactionSync(()=>record(this.db,b,origin,effectiveLimits(projects[project],this.cap)));}
 read(kind,project){const readers={summary,breakdown,questions:questionStatistics};return readers[kind](this.db,projects[project]);}
}
const json=(v,status=200,corsOrigin=null)=>Response.json(v,{status,headers:{'cache-control':'no-store','x-content-type-options':'nosniff',...(corsOrigin?{'access-control-allow-origin':corsOrigin,'vary':'Origin'}:{})}});
// Supresión básica por isolate, sin guardar IPs. No es tope global ni garantía de gasto.
let rateWindow=0,rateCount=0;
const output=z.object({project:z.string(),data_type:z.literal('synthetic-laboratory'),source:z.string(),generated_at:z.string(),note:z.string()}).passthrough();
function server(store,project){
 const s=new McpServer({name:'educativo-'+project,version:'2.0.0'},{instructions:'Solo datos sintéticos de '+project+'. Consultas agregadas, nunca personas. Finalizar no demuestra aprendizaje. No existen herramientas de escritura o borrado.'});
 for(const [name,kind,description] of [['get_activity_summary','summary','Usa para inicios y cierres de intentos sintéticos, tasa y media final con denominadores.'],['get_event_breakdown','breakdown','Usa para conteos por verbo y total de eventos sintéticos.'],['get_question_statistics','questions','Usa para alternativas, primer acierto y reintentos por pregunta, solo agregados sintéticos.']])
 s.registerTool(name,{description,inputSchema:z.object({}).strict(),outputSchema:output,annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},async()=>{const data=JSON.parse(JSON.stringify(await store.read(kind,project)));return {content:[{type:'text',text:JSON.stringify(data)}],structuredContent:data};});
 return s;
}
async function bounded(req,max){const reader=req.body?.getReader();if(!reader)return '';let n=0,parts=[];while(true){const {value,done}=await reader.read();if(done)break;n+=value.byteLength;if(n>max){await reader.cancel();throw Error('too-large')}parts.push(value)}const bytes=new Uint8Array(n);let i=0;for(const p of parts){bytes.set(p,i);i+=p.length}return new TextDecoder().decode(bytes)}
export default {async fetch(req,env,ctx){
 const u=new URL(req.url),project=u.searchParams.get('project')||activity.project;
 if(!Object.hasOwn(projects,project))return json({error:'Proyecto no disponible'},404);
 if((u.pathname.startsWith('/api/')||u.pathname==='/mcp')&&env.LAB_READS_PER_MINUTE){const win=Math.floor(Date.now()/60000);if(win!==rateWindow){rateWindow=win;rateCount=0}if(++rateCount>Number(env.LAB_READS_PER_MINUTE))return json({error:'Límite temporal de la demostración'},429);}
 const origin=req.headers.get('origin'),cfg=projects[project],store=env.EVENTS.getByName('v2:'+project);
 // Origin no es autenticación. La demo admite clientes HTTP sin Origin en MCP, no en escritura.
 const allowed=origin===u.origin||(env.PAGES_PROJECT===project&&origin===env.PAGES_ORIGIN);
 if(u.pathname==='/mcp'&&origin&&origin!==u.origin)return json({error:'Origen no permitido'},403);
 if(u.pathname==='/api/event'&&req.method==='OPTIONS'){
  if(!origin||!allowed)return json({error:'Origen no permitido'},403);
  return new Response(null,{status:204,headers:{'access-control-allow-origin':origin,'access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'content-type','access-control-max-age':'600','vary':'Origin'}});
 }
 if(u.pathname==='/mcp'){
  if(req.method==='POST'){let raw;try{raw=await bounded(req,8192)}catch{return json({error:'Solicitud grande'},413)}req=new Request(req.url,{method:req.method,headers:req.headers,body:raw});}
  return createMcpHandler(()=>server(store,project))(req,env,ctx);
 }
 if(req.method==='GET'&&u.pathname==='/api/config')return json({project,title:cfg.title,objective:cfg.objective,intro:cfg.intro,questions:cfg.questions.map(({correct,feedback,...q})=>q)});
 if(req.method==='GET'&&u.pathname==='/api/summary')return json(await store.read('summary',project));
 if(req.method==='GET'&&u.pathname==='/api/breakdown')return json(await store.read('breakdown',project));
 if(req.method==='GET'&&u.pathname==='/api/questions')return json(await store.read('questions',project));
 if(u.pathname==='/api/event'){
  if(req.method!=='POST')return json({error:'Usa POST'},405);
  if(!origin||!allowed)return json({error:'Origen no permitido'},403);
  const reply=(v,s=200)=>json(v,s,origin);
  if(env.LAB_WRITE_UNTIL&&!(Date.now()<Date.parse(env.LAB_WRITE_UNTIL)))return reply({error:'La ventana de escritura del laboratorio terminó'},410);
  if(!req.headers.get('content-type')?.toLowerCase().startsWith('application/json'))return reply({error:'Se requiere JSON'},415);
  let b;try{b=JSON.parse(await bounded(req,2048))}catch(e){return reply({error:e.message==='too-large'?'Solicitud grande':'JSON inválido'},e.message==='too-large'?413:400)}
  const r=await store.record(b,u.origin,project);return reply(r,r.ok?200:r.status||400);
 }
 if(req.method==='GET'){
  if(u.pathname==='/resultados')return env.ASSETS.fetch(new Request(new URL('/resultados.html',req.url),req));
  if(u.pathname==='/convivencia.html'){
   const asset=await env.ASSETS.fetch(req),html=(await asset.text()).replace('<head>','<head>\n<script src="/adapter.js" data-project="convivencia-v2"></script>');
   return new Response(html,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','x-frame-options':'DENY'}});
  }
  const response=await env.ASSETS.fetch(u.pathname==='/'?new Request(new URL('/index.html',req.url),req):req),headers=new Headers(response.headers);
  headers.set('x-content-type-options','nosniff');headers.set('referrer-policy','no-referrer');headers.set('x-frame-options','DENY');
  headers.set('content-security-policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'");
  return new Response(response.body,{status:response.status,headers});
 }
 return json({error:'No encontrado'},404);
}};
