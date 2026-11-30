import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {Client,StreamableHTTPClientTransport} from '@modelcontextprotocol/client';
import {mkdir,writeFile} from 'node:fs/promises';
const base=process.env.BASE_URL||'http://127.0.0.1:8787',url=process.env.OBJECT_URL||base+'/integridad/',project='integridad-ia-v2';
if(new URL(base).hostname!=='127.0.0.1'&&process.env.ALLOW_PUBLIC_WRITE!=='1')throw Error('Prueba con escritura: se requiere ALLOW_PUBLIC_WRITE=1 en laboratorio autorizado');
const out=new URL('../../evidencias/',import.meta.url);await mkdir(out,{recursive:true});const tag=new URL(base).hostname==='127.0.0.1'?'local':'public';
const read=async kind=>{const r=await fetch(base+'/api/'+kind+'?project='+project);assert.equal(r.status,200);return r.json()};
const before=await read('breakdown'),browser=await chromium.launch({channel:'chrome',headless:true});const errors=[],sent=[];
try{
 const page=await browser.newPage({viewport:{width:1024,height:900}});page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.method()==='POST'&&r.url().includes('/api/event?'))sent.push(JSON.parse(r.postData()))});
 const empty=()=>page.waitForFunction(()=>window.EduTrack?.pending()===0);const click=async selector=>{await page.locator(selector).click();await empty()};const next=()=>click('#btnCont');
 await page.goto(url);await page.getByLabel('Nombre o alias de práctica').waitFor();assert.equal(await page.locator('#practice-code').count(),0);await page.getByLabel('Nombre o alias de práctica').fill('Mar de práctica');await page.screenshot({path:new URL(tag+'-objeto-alias.png',out).pathname,fullPage:true});await page.locator('dialog').getByRole('button',{name:'Comenzar',exact:true}).click();await empty();
 await page.screenshot({path:new URL(tag+'-objeto-portada.png',out).pathname,fullPage:true});
 await next();await page.locator('#predDep').check();await empty();await next();assert.equal(await page.locator('#btnCont').isDisabled(),true);
 for(let i=1;i<=3;i++){await click('.ant[data-tar="'+(i-1)+'"][data-val="no"]');await click('#vol'+i);await page.locator('#dorso'+i).waitFor({state:'visible'})}
 await page.screenshot({path:new URL(tag+'-objeto-contenido-antes.png',out).pathname,fullPage:true});
 // Reload resumes the same attempt and learner-local content, not another actor/session.
 const firstSession=sent[0].session;await page.reload();await page.locator('dialog').getByRole('button',{name:'Comenzar',exact:true}).click();await empty();await page.locator('#p3:not([hidden])').waitFor();assert.equal(await page.evaluate(()=>window.EduTrack.attempt),firstSession);
 await next();await click('#compB');assert.equal(await page.locator('#btnCont').isDisabled(),true);assert.match(await page.locator('#fbComp').innerText(),/maquillaje/);await page.screenshot({path:new URL(tag+'-objeto-feedback-error.png',out).pathname,fullPage:true});await click('#compA');await next();
 for(let i=0;i<3;i++){await click('[data-caso="'+i+'"][data-opt="A"]');if(i<2)await click('#nxt'+(i+1))}await next();
 for(const id of ['decA','decB','decC'])await page.locator('#'+id).check();await click('#btnDecl');await next();
 for(let i=1;i<=4;i++)await click('#p'+i+'a');await next();
 for(const id of ['tarea','f1','f2','f3'])await page.locator('#'+id).fill('SITUACION_FICTICIA_LOCAL_NO_TRANSMITIR');await click('#btnCotejo');await next();
 await page.locator('#retCam').check();await empty();for(let i=1;i<=4;i++)await page.locator('#t'+i).selectOption('si');await click('#btnTest');await next();await page.locator('#p10:not([hidden])').waitFor();await empty();await page.screenshot({path:new URL(tag+'-objeto-cierre.png',out).pathname,fullPage:true});
 const after=await read('breakdown'),s=await read('summary'),q=await read('questions');assert.equal(after.counts.completed-before.counts.completed,1);assert.equal(after.counts.initialized-before.counts.initialized,1);assert.equal(q.questions.frontera.first_correct_percent,0);assert.ok(q.questions.frontera.corrected_after_error>=1);assert.equal(q.questions['autocotejo-1'].first_correct_percent,null);
 assert.ok(sent.every(e=>e.session===firstSession&&/^anon-[a-f0-9]{64}$/.test(e.actor)));assert.equal(new Set(sent.map(e=>e.actor)).size,1);assert.ok(!JSON.stringify(sent).includes('Mar de práctica'));assert.ok(!JSON.stringify(sent).includes('SITUACION_FICTICIA_LOCAL_NO_TRANSMITIR'));
 assert.ok(sent.findIndex(e=>e.item==='frontera')>sent.findIndex(e=>e.item==='definicion-declaracion'));assert.deepEqual(errors,[]);
 const client=new Client({name:'objeto-autentico-qa',version:'2.0.0'});await client.connect(new StreamableHTTPClientTransport(new URL(base+'/mcp?project='+project)));try{const tools=await client.listTools();assert.equal(tools.tools.length,3);for(const [name,api] of [['get_activity_summary',s],['get_event_breakdown',after],['get_question_statistics',q]]){const r=await client.callTool({name,arguments:{}});assert.ok(!r.isError);const a={...r.structuredContent},b={...api};delete a.generated_at;delete b.generated_at;assert.deepEqual(a,b);assert.ok(!JSON.stringify(a).includes(firstSession));assert.ok(!JSON.stringify(a).includes(sent[0].actor))}}finally{await client.close()}
 await page.goto(base+'/resultados?project='+project);await page.getByText('Datos leídos del almacenamiento persistente.',{exact:false}).waitFor();assert.match(await page.locator('#human-summary').innerText(),/finalizados/);assert.match(await page.locator('#human-events').innerText(),/definicion-integridad/);await page.screenshot({path:new URL(tag+'-objeto-tablero.png',out).pathname,fullPage:true});
 await page.setViewportSize({width:320,height:750});await page.goto(url);await page.getByLabel('Nombre o alias de práctica').waitFor();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await page.keyboard.press('Tab');assert.ok(await page.evaluate(()=>document.activeElement.tagName!=='BODY'));await page.screenshot({path:new URL(tag+'-objeto-320px.png',out).pathname,fullPage:true});
 const result={ok:true,object_url:url,base,project,delta_events:after.total-before.total,counts_before:before.counts,counts_after:after.counts,completed_delta:1,resume_same_attempt:true,content_before_graded_application:true,formative_error_retry:true,multi_choice:true,local_text_and_alias_not_transmitted:true,autocotejo_not_scored:true,mcp_api_equal:true,public_identity_not_exposed:true,reflow_320:true,browser_errors:errors};
 await writeFile(new URL(tag+'-objeto-prueba.json',out),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
}finally{await browser.close()}
