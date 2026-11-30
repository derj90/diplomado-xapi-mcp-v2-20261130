import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
const base=process.env.BASE_URL||'http://127.0.0.1:8787',pagesOrigin='http://127.0.0.1:8790',out=new URL('../../evidencias/',import.meta.url);await mkdir(out,{recursive:true});
let html=await readFile(new URL('../public/convivencia.html',import.meta.url),'utf8');
html=html.replace('<head>','<head>\n<script src="'+base+'/adapter.js" data-api="'+base+'" data-project="convivencia-v2"></script>');
const pages=createServer((req,res)=>{if(req.url!=='/simulador/convivencia.html'){res.writeHead(404);res.end();return}res.writeHead(200,{'content-type':'text/html; charset=utf-8'});res.end(html)});
await new Promise(r=>pages.listen(8790,'127.0.0.1',r));
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true});
const errors=[],results=[];
try{
 const page=await browser.newPage({viewport:{width:1000,height:900}});page.on('pageerror',e=>errors.push(e.message));
 const get=async(kind,p)=>{const r=await fetch(base+'/api/'+kind+'?project='+p);assert.equal(r.status,200);return r.json()};
 const waitEmpty=()=>page.waitForFunction(()=>window.EduTrack?.pending()===0);
 const beforeA=await get('breakdown','evidencia-digital-v2');
 await page.goto(base);await page.getByRole('heading',{name:'Identificación de práctica'}).waitFor();await page.screenshot({path:new URL('ruta-a-identificacion.png',out).pathname,fullPage:true});await page.getByRole('button',{name:'Usar código de práctica'}).click();let failFirst=true;await page.route('**/api/event?*',route=>{if(failFirst){failFirst=false;return route.abort('failed')}return route.continue()});await page.getByRole('button',{name:'Iniciar intento',exact:true}).click();await page.getByText('Registro pendiente (1)',{exact:false}).waitFor();await page.getByRole('button',{name:'Reintentar registro',exact:true}).click();await waitEmpty();await page.locator('[data-response=decision-1]').first().waitFor({state:'visible'});assert.equal(await page.locator('[data-response=decision-1]').first().isEnabled(),true);await page.unroute('**/api/event?*');
 await page.locator('input[name=decision-1][value=a]').check();await page.locator('[data-response=decision-1]').first().click();await waitEmpty();await page.getByText('Finalizar no acredita dominio ni identifica personas.').waitFor();
 await page.getByRole('button',{name:'Ver pista',exact:true}).first().click();await waitEmpty();
 await page.locator('input[name=decision-1][value=b]').check();await page.locator('[data-response=decision-1]').first().click();await waitEmpty();
 await page.locator('input[name=decision-2][value=a]').check();await page.locator('[data-response=decision-2]').first().click();await waitEmpty();
 await page.getByRole('button',{name:'Finalizar intento',exact:true}).click();await page.getByText('Intento finalizado y persistido.',{exact:false}).waitFor();await waitEmpty();
 await page.screenshot({path:new URL('ruta-a-completada.png',out).pathname,fullPage:true});
 const afterA=await get('breakdown','evidencia-digital-v2');assert.equal(afterA.total-beforeA.total,9);assert.equal(afterA.counts.answered-beforeA.counts.answered,3);
 results.push({route:'A',delta_events:9,delta_answers:3});
 const beforeB=await get('breakdown','convivencia-v2'),beforeIdentity=await get('summary','convivencia-v2'),aStable=afterA.total,actorA='LAB-'+crypto.randomUUID().slice(0,8).toUpperCase(),actorB='LAB-'+crypto.randomUUID().slice(0,8).toUpperCase();
 await page.goto(pagesOrigin+'/simulador/convivencia.html');await page.getByLabel('Código ficticio').fill(actorA);await page.screenshot({path:new URL('ruta-b-identificacion.png',out).pathname,fullPage:true});await page.getByRole('button',{name:'Usar código de práctica'}).click();await page.getByRole('button',{name:'Comenzar',exact:true}).click();await waitEmpty();
 await page.locator('input[name=pregunta-1][value=A]').check();await page.getByRole('button',{name:'Responder',exact:true}).click();await waitEmpty();
 await page.getByRole('button',{name:'Ver pista',exact:true}).click();await waitEmpty();
 await page.locator('input[name=pregunta-1][value=B]').check();await page.getByRole('button',{name:'Responder',exact:true}).click();await waitEmpty();await page.getByRole('button',{name:'Seguir',exact:true}).click();await waitEmpty();
 await page.locator('input[name=pregunta-2][value=A]').check();await page.getByRole('button',{name:'Responder',exact:true}).click();await waitEmpty();await page.getByRole('button',{name:'Terminar',exact:true}).click();await waitEmpty();
 await page.getByRole('heading',{name:'Lo que te llevas'}).waitFor();await page.screenshot({path:new URL('ruta-b-pages-cruzado.png',out).pathname,fullPage:true});
 const afterB=await get('breakdown','convivencia-v2');assert.equal(afterB.total-beforeB.total,9);assert.equal(afterB.counts.answered-beforeB.counts.answered,3);assert.equal((await get('breakdown','evidencia-digital-v2')).total,aStable);
 assert.equal((await get('questions','convivencia-v2')).questions['pregunta-1'].corrected_after_error>=1,true);
 const cors=await fetch(base+'/api/event?project=convivencia-v2',{method:'OPTIONS',headers:{Origin:pagesOrigin,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type'}});assert.equal(cors.status,204);assert.equal(cors.headers.get('access-control-allow-origin'),pagesOrigin);
 const bad=await fetch(base+'/api/event?project=convivencia-v2',{method:'OPTIONS',headers:{Origin:'https://evil.example','Access-Control-Request-Method':'POST'}});assert.equal(bad.status,403);
 results.push({route:'B',frontend:pagesOrigin+'/simulador/convivencia.html',api:base,delta_events:9,delta_answers:3,cors_preflight:204,foreign_origin:403,other_project_unchanged:true});
 for(const actor of [actorA,actorB]){
  await page.reload();await page.getByLabel('Código ficticio').waitFor();assert.equal(await page.getByLabel('Código ficticio').inputValue(),actorA);await page.getByLabel('Código ficticio').fill(actor);await page.getByRole('button',{name:'Usar código de práctica'}).click();await page.getByRole('button',{name:'Comenzar',exact:true}).click();await waitEmpty();
  await page.locator('input[name=pregunta-1][value=B]').check();await page.getByRole('button',{name:'Responder',exact:true}).click();await waitEmpty();await page.getByRole('button',{name:'Seguir',exact:true}).click();await waitEmpty();
  await page.locator('input[name=pregunta-2][value=A]').check();await page.getByRole('button',{name:'Responder',exact:true}).click();await waitEmpty();await page.getByRole('button',{name:'Terminar',exact:true}).click();await waitEmpty();
 }
 const identityAfter=await get('summary','convivencia-v2');assert.equal(identityAfter.sessions_started-beforeIdentity.sessions_started,3);assert.equal(identityAfter.sessions_completed-beforeIdentity.sessions_completed,3);assert.equal(identityAfter.practice_actors-beforeIdentity.practice_actors,2);assert.ok(identityAfter.practice_actors_with_multiple_attempts>beforeIdentity.practice_actors_with_multiple_attempts);assert.ok(!JSON.stringify(identityAfter).includes(actorA));assert.ok(!JSON.stringify(identityAfter).includes(actorB));
 results.push({route:'B-identity',new_actors:2,new_attempts:3,completed_attempts:3,same_actor_reused:true,actor_not_in_public_summary:true});
 // Reflujo y teclado, sin declarar auditoría WCAG completa.
 await page.setViewportSize({width:320,height:700});await page.goto(base);await page.getByRole('button',{name:'Usar código de práctica'}).click();await page.getByRole('button',{name:'Iniciar intento',exact:true}).waitFor();
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await page.keyboard.press('Tab');assert.ok(await page.evaluate(()=>document.activeElement.tagName!=='BODY'));
 await page.screenshot({path:new URL('ruta-a-320px.png',out).pathname,fullPage:true});
 assert.deepEqual(errors,[]);console.log(JSON.stringify({ok:true,results,browser_errors:errors,reflow_320px:true,keyboard_focus:true},null,2));
}finally{await browser.close();await new Promise(r=>pages.close(r));}
