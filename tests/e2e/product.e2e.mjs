// TK-02 / TK-03: chosen product = shown product = sent product; still photo when 3D is missing; time counted from the start date.
import {chromium,devices} from 'playwright';
import assert from 'node:assert/strict';
import {start} from './serve.mjs';
const S=await start(); const b=await chromium.launch(); let fails=0;
S.all=true // see serve.mjs: versions are tested on the watch, which is not on sale
const check=async(name,fn)=>{ try{ await fn(); console.log('ok  ',name) }catch(e){ fails++; console.log('FAIL',name,'—',e.message.split('\n').slice(0,3).join(' ')) } };
const PROD=[['Keychain',96],['Pendant',133],['Watch',345],['Painting',477]];
const ES=['Llavero','Colgante','Reloj','Cuadro']; // the page under test is Spanish: the name is shown in its language, the request keeps the product code
const toDevice=p=>p.evaluate(()=>{ dispatchEvent(new Event('pointerdown')); /* the page holds the top for 3 s until the visitor touches it */ const y=document.getElementById('device').getBoundingClientRect().top+scrollY-60; window._navJump=true; if(window._lenis) window._lenis.scrollTo(y,{immediate:true,force:true}); scrollTo(0,y); setTimeout(()=>window._navJump=false,150) });
// what the visitor sees: the marked tile, its picture, the name and the price beside it
const shown=p=>p.evaluate(()=>{ const t=document.querySelector('#dtabs [aria-selected=true]'), im=t.querySelector('img.fi')||t.querySelector('img'); return {n:document.querySelectorAll('#dtabs [aria-selected=true]').length,i:+t.dataset.i,name:document.getElementById('pName').textContent,price:document.getElementById('pPrice').textContent,src:im.src,ok:im.complete&&im.naturalWidth>0} });
const tab=(p,i)=>p.evaluate(i=>document.querySelector(`#dtabs [data-i="${i}"]`).click(),i);
const same=(s,i,pic=true)=>{ const [n,pr]=PROD[i]; assert.equal(s.n,1); assert.equal(s.i,i); assert.equal(s.name,ES[i]); assert.ok(s.price.includes('$'+pr),n+' price '+s.price); if(pic){ assert.ok(s.src.includes(n.toLowerCase()),n+' picture '+s.src); assert.ok(s.ok,'broken picture '+s.src) } };
const scrolled=async p=>assert.ok(await p.evaluate(()=>scrollY)>1500,'test did not scroll');
for(const dev of ['iPhone 13','Desktop Chrome']){
 const D={...devices[dev]}; if(!D.hasTouch) D.viewport={width:1440,height:900};
 const c=await b.newContext(D); const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); let all=0,hid=0; const hidU=[]; p.on('response',async r=>{ const n=(await r.body().catch(()=>Buffer.alloc(0))).length; all+=n; if(/img\/(xv|3d)/.test(r.url())){ hid+=n; hidU.push(r.url().split('/img/')[1]) } });
 await p.goto(S.url+'/es/'); await p.waitForTimeout(1500); await toDevice(p); await p.waitForTimeout(2500);
 await check(dev+' every product: tile, name, price; A→B→A',async()=>{ await scrolled(p); for(const i of [3,0,1,2,0,3,0]){ await tab(p,i); await p.waitForTimeout(250); same(await shown(p),i) } });
 await check(dev+' 41 fast switches end on the right product',async()=>{ await p.evaluate(()=>{ for(let k=0;k<41;k++) document.querySelector(`#dtabs [data-i="${k%4}"]`).click() }); await p.waitForTimeout(400); same(await shown(p),0) });
 await check(dev+' watch: the version on the tile is the version in the cart and in the request',async()=>{
  await p.evaluate(()=>localStorage.removeItem('tk_cart')); await p.reload(); await p.waitForTimeout(1500); await toDevice(p); await p.waitForTimeout(800);
  await p.evaluate(()=>document.querySelector('#dtabs .tc-mini').click()); await p.waitForTimeout(900); const w=await shown(p); same(w,2); assert.ok(w.src.includes('watch2'),'tile '+w.src);
  await tab(p,0); await tab(p,2); await p.evaluate(()=>{ document.getElementById('pAdd').click(); document.getElementById('pPl').click() }); await tab(p,0);
  await p.evaluate(()=>document.getElementById('pBuy').click()); await p.waitForTimeout(500);
  const tot=await p.evaluate(()=>document.getElementById('coTot').textContent); assert.ok(tot.replace(/\D/g,'').includes(String(2*345+96)),'total '+tot);
  await p.evaluate(()=>{ coEmail.value='b@example.org'; coName.value='T'; coForm.requestSubmit() }); await p.waitForTimeout(1200);
  const body=JSON.parse(S.posts.at(-1).body); assert.deepEqual(body.order.items,[{product:'Watch',version:'watch2',qty:2},{product:'Keychain',version:'',qty:1}]);
  assert.equal(JSON.parse(S.db.prepare('select payload from requests order by rowid desc').get().payload).order.total,786) });
 await check(dev+' a damaged saved cart does not break the page',async()=>{ for(const bad of ['[null]','{"a":1}','[{"i":99,"q":1},{"i":2,"v":9,"q":3},{"i":0,"q":1.5}]','broken']){ await p.evaluate(x=>localStorage.setItem('tk_cart',x),bad); await p.reload(); await p.waitForTimeout(900); await p.evaluate(()=>document.getElementById('cartB').click()); await p.waitForTimeout(350); assert.ok(await p.evaluate(()=>!co.hidden)) } });
 await check(dev+' hidden 3D view downloads nothing; no errors',async()=>{ assert.equal(hid,0,hidU.slice(0,3).join(' ')); assert.deepEqual(errs,[]) }); await c.close();
 for(const [what,block] of [['3D data missing',['meta.json','/xv','/3d/']],['product photos missing',['/img/tk/','/img/w/']]]){
  const c=await b.newContext(D), p=await c.newPage(), errs=[]; p.on('pageerror',e=>errs.push(e.message)); S.block=new Set(block);
  await check(dev+' '+what+': page works, name, price and order button stay',async()=>{ await p.goto(S.url+'/es/'); await p.waitForTimeout(1200); await toDevice(p); await p.waitForTimeout(1200); await scrolled(p);
   for(const i of [3,0,1,2]){ await tab(p,i); await p.waitForTimeout(150); same(await shown(p),i,!block.includes('/img/tk/')) }
   if(block.includes('/img/tk/')) assert.ok(await p.evaluate(()=>[...document.querySelectorAll('#dtabs .ptile')].every(t=>t.innerText.trim().length>2)),'tile without a name');
   assert.ok(await p.evaluate(()=>{ const r=document.getElementById('pBuy').getBoundingClientRect(); return r.width>0&&!document.getElementById('pBuy').disabled })); assert.deepEqual(errs,[]) });
  S.block=new Set(); await c.close(); }
}
// counters: real elapsed time, no drift, no catch-up redraws, any time zone
{ const T0=Date.parse('2026-12-22T15:59:00Z');
 for(const tz of ['Asia/Shanghai','America/New_York']){ const c=await b.newContext({timezoneId:tz,viewport:{width:1440,height:900}}); const p=await c.newPage(); await p.clock.install({time:T0});
  await p.addInitScript(t=>localStorage.setItem('tk_start',String(t)),T0-1000e3);
  await p.goto(S.url+'/'); await p.clock.runFor(1500); await p.evaluate(()=>{ dispatchEvent(new Event('pointerdown')); window._navJump=true; const g=document.querySelector('.intro'); const y=g.offsetTop+(g.offsetHeight-innerHeight)*0.62; if(window._lenis) window._lenis.scrollTo(y,{immediate:true,force:true}); scrollTo(0,y); setTimeout(()=>window._navJump=false,150) }); await p.clock.runFor(4000); await p.evaluate(()=>dispatchEvent(new Event('pointerdown')));
  const get=()=>p.evaluate(()=>({up:+document.getElementById('sinceStart').textContent.replace(/\D/g,''),down:+document.getElementById('cd').textContent.replace(/\D/g,''),now:Date.now()}));
  await check(tz+' 125 s asleep (past midnight there or here): +125 / −125, no catch-up',async()=>{ await p.evaluate(()=>{ window._n=0; const o=requestAnimationFrame; window.requestAnimationFrame=f=>{ window._n++; return o(f) } });
   const a=await get(); assert.ok(Math.abs(a.up-(a.now-T0+1000e3)/1000)<=1,'elapsed '+a.up); await p.evaluate(()=>window._n=0); await p.clock.fastForward(125000); await p.clock.runFor(150); const z=await get(); const d=(z.now-a.now)/1000;
   assert.ok(Math.abs(z.up-a.up-d)<=1,`up ${z.up-a.up} vs ${d}`); assert.ok(Math.abs(a.down-z.down-d)<=1,`down ${a.down-z.down}`); const n=await p.evaluate(()=>window._n); assert.ok(n<80,'frames after wake '+n) });
  await check(tz+' reopening the page keeps the same start',async()=>{ const a=await get(); await p.reload(); await p.clock.runFor(6000); assert.equal(await p.evaluate(()=>+localStorage.getItem('tk_start')),T0-1000e3) });
  await check(tz+' birth date: change, 31 → shorter month, future date',async()=>{ const set=(d,m,y)=>p.evaluate(([d,m,y])=>{ const s=[...document.querySelectorAll('#iBdate select')]; s[0].value=d;s[1].value=m;s[2].value=y; s[1].dispatchEvent(new Event('change')); return s.map(x=>x.value).join('-') },[d,m,y]);
   assert.equal(await set('31','1','2000'),'29-1-2000'); assert.equal(await set('31','3','1990'),'30-3-1990'); await set('31','11','2026'); await p.clock.runFor(500); });
  await c.close(); } }
await b.close(); S.close(); console.log(fails?'FAIL product: '+fails:'PASS product'); process.exit(fails?1:0);
