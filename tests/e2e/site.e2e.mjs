// Own critical review: what a visitor must never see, one left and right edge, translated names, page weight.
import {chromium,devices} from 'playwright';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {start} from './serve.mjs';
const S=await start(); const b=await chromium.launch(); let fails=0;
const check=async(n,fn)=>{ try{ await fn(); console.log('ok  ',n) }catch(e){ fails++; console.log('FAIL',n,'—',e.message.split('\n').slice(0,4).join(' ')) } };
for(const loc of ['/','/es/','/pt/','/fr/','/de/','/it/','/zh/','/ja/','/ko/','/hi/','/ar/','/mini/']){
 const html=readFileSync(new URL('../..'+loc+'index.html',import.meta.url),'utf8');
 await check(loc+' no drafts and no editor in the page',()=>{ for(const w of ['to fill in',' data-draft>','Edit layout','Edit text','TK-EMU','yandex','TK_LEADS','googleapis.com/css']) assert.ok(!html.includes(w),w) });
 await check(loc+' share preview',()=>{ const m=html.match(/og:image" content="https:\/\/time\.whytfnot\.studio(\/[^"]+)"/); assert.ok(m); assert.ok(readFileSync(new URL('../..'+m[1],import.meta.url)).length>5000) });
 for(const w of [390,820,1280,1440]){ const c=await b.newContext({viewport:{width:w,height:860}}); const p=await c.newPage(); await p.goto(S.url+loc+'?edit'); await p.waitForTimeout(700);
  await check(loc+' '+w+' one left and right edge',async()=>{ const g=await p.evaluate(()=>{ const r=q=>{ const e=[...document.querySelectorAll(q)].find(x=>x.getClientRects().length); return e&&e.getBoundingClientRect() }; const R=[r('.logo').left,r('#cartB svg').right], C=r('#mini .mini-t')||r('#device'), T=r('.ptiles'), u=[...document.querySelectorAll('#uses .u')].filter(x=>x.getClientRects().length).slice(innerWidth>860?-2:-1).map(e=>getComputedStyle(e).borderBottomWidth); return {nav:R,page:[C.left,C.right],tiles:T&&T.right,u,tog:[...document.querySelectorAll('.le-tog,.te-tog')].length} });
   const near=(a,b)=>Math.abs(a-b)<=1; assert.ok(near(g.nav[0],g.page[0])&&near(g.nav[1],g.page[1]),JSON.stringify(g)); if(g.tiles) assert.ok(near(g.tiles,g.page[1]),'tiles '+JSON.stringify(g)); assert.ok(g.u.every(x=>x==='0px'),'double line '+g.u); assert.equal(g.tog,0) }); await c.close() }
 const c=await b.newContext({...devices['iPhone 13']}); const p=await c.newPage(); let bytes=0; p.on('response',async r=>{ try{ bytes+=(await r.body()).length }catch(e){} }); await p.goto(S.url+loc); await p.waitForTimeout(3500);
 await check(loc+' weight on a phone under 3.2 MB',()=>assert.ok(bytes<3.2e6,(bytes/1e6).toFixed(2)+' MB'));
 if(loc!=='/mini/') await check(loc+' product names are the same on the tile and in the title',async()=>{ for(let k=0;k<4;k++){ const [a,t]=await p.evaluate(async k=>{ const e=document.querySelectorAll('.ptile')[k]; e.click(); await new Promise(r=>setTimeout(r,350)); return [e.querySelector(':scope > span').textContent.trim(),document.getElementById('pName').textContent.trim()] },k); assert.equal(t,a) } });
 if(loc!=='/mini/') await check(loc+' "examples" stands before the owners',async()=>assert.equal(await p.evaluate(()=>!!(document.querySelector('.own-ex').compareDocumentPosition(document.getElementById('ownList'))&4)&&document.querySelector('.own-ex').textContent.length>5),true));
 await c.close() }
await b.close(); S.close(); console.log(fails?'FAIL site: '+fails:'PASS site'); process.exit(fails?1:0);
