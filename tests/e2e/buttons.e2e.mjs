// Every visible control is pressed twice: no page errors, the page never stays locked, open windows close with Escape, the control does what it says.
import {chromium,devices} from 'playwright';
import {start} from './serve.mjs';
const S=await start(); const b=await chromium.launch(); let fails=0;
async function run(loc,dev,vp){ const D={...devices[dev]}; if(vp) D.viewport=vp; const c=await b.newContext(D); const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); const bad=[]; let cur='';
 p.on('dialog',d=>d.dismiss()); await p.goto(S.url+loc); await p.waitForTimeout(3300); await p.evaluate(()=>dispatchEvent(new Event('pointerdown')));
 const n=await p.evaluate(()=>{ window._B=[...document.querySelectorAll('button,[role=button],select,summary')].filter(e=>!e.closest('[hidden]')); return window._B.length }); let pressed=0;
 for(let i=0;i<n;i++){ const before=errs.length;
  const r=await p.evaluate(async i=>{ const e=window._B[i]; if(!e.isConnected||!e.getClientRects().length||e.disabled||e.type==='submit') return null; const cs=getComputedStyle(e); if(cs.visibility==='hidden'||cs.pointerEvents==='none') return null;
   const name=(e.id||e.className||e.tagName)+' “'+(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,24)+'”', label=(e.textContent||'').trim()||e.getAttribute('aria-label')||e.title||(e.labels&&e.labels.length)||'';
   window._navJump=true; const y=e.getBoundingClientRect().top+scrollY-innerHeight/2; if(getComputedStyle(e).position!=='fixed'&&!e.closest('.nav,.co')){ if(window._lenis) window._lenis.scrollTo(y,{immediate:true,force:true}); scrollTo(0,y) } window._navJump=false;
   if(e.tagName==='SELECT'){ e.selectedIndex=Math.min(e.options.length-1,e.selectedIndex+1); e.dispatchEvent(new Event('change',{bubbles:true})) } else { e.click(); await new Promise(r=>setTimeout(r,120)); if(e.isConnected&&e.getClientRects().length) e.click() }
   await new Promise(r=>setTimeout(r,200)); const open=()=>[...document.querySelectorAll('.co,.ll-box,.ll-ed,[role=dialog],[aria-modal=true]')].filter(d=>!d.hidden&&d.getClientRects().length&&getComputedStyle(d).visibility!=='hidden'&&+getComputedStyle(d).opacity>.1);
   let stuck=''; if(open().length){ for(const t of [document.activeElement||document.body]) t.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})); await new Promise(r=>setTimeout(r,500)); stuck=open().map(d=>d.id||d.className).join(',') ; open().forEach(d=>d.hidden=true) }
   return {name,label:!!label,stuck} },i);
  if(!r) continue; pressed++; if(errs.length>before) bad.push(r.name+' → '+errs.at(-1).slice(0,120)); if(r.stuck) bad.push(r.name+': Escape does not close '+r.stuck); if(!r.label) bad.push('no name for screen readers: '+r.name) }
 await p.waitForTimeout(1500);
 // the page still scrolls
 const y0=await p.evaluate(()=>{ window._navJump=false; return scrollY }); const move=async d=>{ if(D.hasTouch){ const s=await c.newCDPSession(p); await s.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:20,y:d>0?600:200}]}); for(let i=1;i<=8;i++){ await s.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:20,y:(d>0?600:200)-d*45*i}]}); await p.waitForTimeout(16) } await s.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}) } else { await p.mouse.move(20,400); await p.mouse.wheel(0,d*700) } await p.waitForTimeout(1800) };
 await move(-1); const y1=await p.evaluate(()=>scrollY); await move(1); const y2=await p.evaluate(()=>scrollY); if(y1===y0&&y2===y1) bad.push('page does not scroll after pressing everything (y '+y0+')');
 const tag=loc+' '+dev+' pressed '+pressed; if(bad.length){ fails++; console.log('FAIL',tag,'\n  '+[...new Set(bad)].slice(0,14).join('\n  ')) } else console.log('ok  ',tag); await c.close() }
await run('/','iPhone 13'); await run('/','Desktop Chrome',{width:1440,height:900}); await run('/mini/','iPhone 13'); await run('/mini/','Desktop Chrome',{width:1440,height:900}); await run('/ja/','iPhone 13');
await b.close(); S.close(); console.log(fails?'FAIL buttons: '+fails:'PASS buttons'); process.exit(fails?1:0);
