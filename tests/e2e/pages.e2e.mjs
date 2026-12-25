// WEB-05: every locale at every width: no sideways scroll anywhere, no page errors, no missing files, CTA reachable,
// cart opens/closes with Escape and gives focus back, internal links work, Back returns to the page.
import {chromium,devices} from 'playwright';
import {mkdirSync,existsSync} from 'node:fs';
import {start} from './serve.mjs';
const S=await start(); const b=await chromium.launch(); let fails=0; mkdirSync('qa-logs/shots',{recursive:true});
const LOC=['/','/es/','/pt/','/fr/','/de/','/it/','/zh/','/ja/','/ko/','/hi/','/ar/','/mini/'];
const W=[320,390,768,1366,1440,1920];
const links=new Set();
const ONLY=process.env.LOC; const jobs=(ONLY?[ONLY]:LOC).flatMap(l=>W.map(w=>[l,w]));
async function one(loc,w){
 const mob=w<=768, D=mob?{...devices['iPhone 13'],viewport:{width:w,height:w===768?1024:(w===320?568:844)}}:{viewport:{width:w,height:w>=1440?900:768}};
 const c=await b.newContext(D); const p=await c.newPage(); const bad=[], miss=new Set();
 p.on('pageerror',e=>bad.push('error: '+e.message.slice(0,120)));
 p.on('response',r=>{ if(r.status()>=400&&r.url().startsWith(S.url)) miss.add(r.status()+' '+r.url().slice(S.url.length)) });
 await p.goto(S.url+loc); await p.waitForTimeout(1800);
 await p.evaluate(()=>dispatchEvent(new Event('pointerdown'))); // the page holds the top for 3 s until the visitor touches it
 // CTA: the draw form is on screen at the end of the opening scene
 const cta=await p.evaluate(()=>{ const g=document.querySelector('.intro'); const y=g.offsetTop+(g.offsetHeight-innerHeight)*0.62; window._navJump=true; if(window._lenis) window._lenis.scrollTo(y,{immediate:true,force:true}); scrollTo(0,y); setTimeout(()=>window._navJump=false,150); return new Promise(ok=>setTimeout(()=>{ const f=document.querySelector('#rsvForm:not([hidden]) .rsv-row, #rsvForm a.mini-buy'); if(!f) return ok('no form'); const r=f.getBoundingClientRect(); ok(r.width>0&&r.top>=0&&r.bottom<=innerHeight&&r.left>=-1&&r.right<=innerWidth+1?'':'form off screen '+[r.top,r.bottom,r.left,r.right].map(Math.round)) },5500)) });
 if(/off screen/.test(cta)){ /* the button may still be rising softly on a busy machine: look again when it stands */ await p.waitForFunction(()=>{ const f=document.querySelector('#rsvForm'); return getComputedStyle(f).transform==='none'&&getComputedStyle(f).opacity==='1' },null,{timeout:12000}).catch(()=>{}); await p.waitForTimeout(300); const r=await p.evaluate(()=>{ const r=document.querySelector('#rsvForm .rsv-row').getBoundingClientRect(); return r.top>=0&&r.bottom<=innerHeight&&r.left>=-1&&r.right<=innerWidth+1 }); if(!r) bad.push('CTA: '+cta) } else if(cta) bad.push('CTA: '+cta);
 await p.evaluate(()=>{ window._sweep=setInterval(()=>window._navJump=true,10) }); // the sweep only measures the layout: scenes do not steer it
 const max=await p.evaluate(()=>document.documentElement.scrollHeight-innerHeight);
 for(let k=0;k<=24;k++){ const y=Math.round(max*k/24);
  const ov=await p.evaluate(y=>{ window._navJump=true; if(window._lenis) window._lenis.scrollTo(y,{immediate:true,force:true}); scrollTo(0,y); return document.documentElement.scrollWidth-innerWidth },y);
  if(k===24&&await p.evaluate(()=>scrollY)<1500) bad.push('test did not scroll');
  if(ov>1){ await p.waitForTimeout(300); const ov2=await p.evaluate(()=>{ const W=innerWidth; const e=[...document.querySelectorAll('body *')].find(e=>{ const r=e.getBoundingClientRect(); return r.width&&r.right>W+1&&getComputedStyle(e).position!=='fixed' }); return [document.documentElement.scrollWidth-innerWidth,e?(e.id||e.className||e.tagName).toString().slice(0,40):''] });
   if(ov2[0]>1){ bad.push(`sideways scroll ${ov2[0]}px at ${Math.round(k/24*100)}% (${ov2[1]})`); break } } }
 await p.evaluate(()=>{ clearInterval(window._sweep); window._navJump=false }); await p.waitForTimeout(400);
 // cart: open, Escape closes, focus returns to the cart button
 const cart=await p.evaluate(async()=>{ const bt=document.getElementById('cartB'), co=document.getElementById('co'); if(!bt||!co) return 'no cart';
  bt.focus(); bt.click(); await new Promise(r=>setTimeout(r,450)); if(co.hidden) return 'cart did not open';
  if(!co.contains(document.activeElement)) return 'focus not in cart';
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})); window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})); await new Promise(r=>setTimeout(r,450));
  if(!co.hidden) return 'Escape did not close'; if(document.activeElement!==bt) return 'focus not back on cart button'; return '' });
 if(cart) bad.push('cart: '+cart);
 if(w===390||w===1440) (await p.evaluate(()=>[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')))).forEach(h=>links.add(loc+'|'+h));
 miss.forEach(m=>bad.push('missing: '+m));
 const tag=`${loc} chromium ${w}`;
 if(bad.length){ fails++; console.log('FAIL',tag,'\n  '+[...new Set(bad)].slice(0,6).join('\n  ')); await p.screenshot({path:`qa-logs/shots/${loc.replace(/\//g,'')||'en'}-chromium-${w}.png`}) } else console.log('ok  ',tag);
 await c.close();
}
await Promise.all([0,1,2,3].map(async()=>{ let j; while((j=jobs.shift())) await one(...j) }));
// internal links resolve
const dead=new Set();
for(const x of links){ const [loc,h]=x.split('|'); if(/^(https?:|mailto:|tel:|javascript:|#)/.test(h)||!h) continue; const u=new URL(h,S.url+loc); const r=await fetch(u); if(r.status>=400) dead.add(loc+' → '+h+' '+r.status) }
if(dead.size){ fails++; console.log('FAIL links\n  '+[...dead].slice(0,20).join('\n  ')) } else console.log('ok   internal links');
// Back returns to the page and the page still works
{ const p=await b.newPage(); await p.goto(S.url+'/'); await p.waitForTimeout(1500); await p.goto(S.url+'/owners.html'); await p.waitForTimeout(800); await p.goBack(); await p.waitForTimeout(1500);
  const ok=await p.evaluate(()=>!!document.getElementById('rsvForm')&&typeof window.saveRequest==='function'); if(!ok){ fails++; console.log('FAIL back navigation') } else console.log('ok   back navigation'); await p.close() }
await b.close(); S.close(); console.log(fails?'FAIL pages: '+fails:'PASS pages'); process.exit(fails?1:0);
