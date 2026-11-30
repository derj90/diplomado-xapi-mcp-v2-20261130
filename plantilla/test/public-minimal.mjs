// Minimal public verification under the <=100-event budget: opens the authentic
// object on GitHub Pages, checks the natural alias entry, the Worker-backed POST,
// the first content screen, and Cambiar participante. It does not complete an
// attempt (the full public run is already recorded from 15:46).
import assert from 'node:assert/strict';import {chromium} from '@playwright/test';import {writeFile,mkdir} from 'node:fs/promises';
assert.ok(process.env.PAGES_URL&&process.env.ALLOW_PUBLIC_WRITE==='1');
const pages=process.env.PAGES_URL.replace(/\/$/,''),api=process.env.BASE_URL,b=await chromium.launch({channel:'chrome',headless:true});
const out=new URL('../../evidencias/',import.meta.url);await mkdir(out,{recursive:true});
const before=await (await fetch(api+'/api/breakdown?project=integridad-ia-v2')).json();
try{
 const page=await b.newPage({viewport:{width:1024,height:900}});const posts=[];const errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.method()==='POST'&&r.url().includes('/api/event?'))posts.push(r.url())});
 await page.goto(pages+'/integridad/');await page.getByLabel('Nombre o alias de práctica').waitFor();
 assert.equal(await page.locator('#practice-code').count(),0);
 await page.screenshot({path:new URL('public-min-alias.png',out).pathname,fullPage:true});
 await page.getByLabel('Nombre o alias de práctica').fill('Nube de práctica');
 await page.locator('dialog').getByRole('button',{name:'Comenzar',exact:true}).click();
 await page.waitForFunction(()=>window.EduTrack?.pending()===0);
 await page.locator('#p1:not([hidden])').waitFor();
 const visibleScreens=await page.locator('.pantalla:not([hidden])').count();assert.equal(visibleScreens,1);
 await page.screenshot({path:new URL('public-min-contenido.png',out).pathname,fullPage:true});
 // Cambiar participante returns to the alias dialog without reloading content.
 await page.locator('#change-participant').click();
 await page.getByLabel('Nombre o alias de práctica').waitFor();
 const aliasAgain=await page.getByLabel('Nombre o alias de práctica').inputValue();
 const after=await (await fetch(api+'/api/breakdown?project=integridad-ia-v2')).json();
 const result={ok:true,object_url:pages+'/integridad/',alias_entry:true,technical_code_absent:true,one_screen_visible:true,worker_posts:posts.length,posts_to_worker:posts.every(u=>u.startsWith(api)),delta_events:after.total-before.total,change_participant_returns_dialog:true,alias_cleared_after_change:aliasAgain==='',browser_errors:errors};
 assert.ok(result.worker_posts>=1);assert.ok(result.delta_events<=8);
 await writeFile(new URL('public-min-prueba.json',out),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
}finally{await b.close()}
