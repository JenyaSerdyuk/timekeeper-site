// WEB-04: the same scroll position always gives the same picture (5 passes, ±2 CSS px), also after a resize; no busy loop at rest.
import {chromium,devices} from 'playwright';
import {start} from './serve.mjs';
const S=await start(); const b=await chromium.launch(); let fails=0;
const SEL=['.intro .half','.intro .under','#sceneImg','#tyt','#rsvForm','.outro .half','#oImg','#oOrder','#nav','#mini .shop'];
const probe=p=>p.evaluate(sel=>({y:Math.round(scrollY),els:sel.map(s=>{ const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(), cs=getComputedStyle(e); return [Math.round(r.top*10)/10,Math.round(r.left*10)/10,Math.round(r.width),+(+cs.opacity).toFixed(2)] })}),SEL);
const go=(p,f)=>p.evaluate(f=>{ const max=document.documentElement.scrollHeight-innerHeight, y=Math.round(max*f); window._navJump=true; if(window._lenis) window._lenis.scrollTo(y,{immediate:true,force:true}); window.scrollTo(0,y); setTimeout(()=>window._navJump=false,50) },f);
const settle=p=>p.evaluate(()=>new Promise(ok=>{ let last=-1, same=0; const t=()=>{ const k=scrollY+'|'+document.querySelector('.intro .half')?.style.transform+'|'+document.querySelector('.outro .half')?.style.transform; if(k===last){ if(++same>=20) return ok() } else { same=0; last=k } requestAnimationFrame(t) }; t() }));
async function passes(p,tag){
 // one warm-up pass first: reveal-once texts (they fade in the first time they are seen) are not jitter
 const F=[0,.25,.5,.75,1,.75,.5,.25,0]; const ref={}; let bad=[];
 for(const f of F){ await go(p,f); await p.waitForTimeout(400); await settle(p) }
 for(let cyc=0;cyc<5;cyc++) for(const f of F){ await go(p,f); await p.waitForTimeout(400); await settle(p); const s=await probe(p);
  if(!(f in ref)){ ref[f]=s; continue } const r=ref[f];
  if(Math.abs(r.y-s.y)>2) bad.push(`${f*100}%: scrollY ${r.y} vs ${s.y}`);
  s.els.forEach((e,i)=>{ const q=r.els[i]; if(!e||!q) return; if(Math.abs(e[0]-q[0])>2||Math.abs(e[1]-q[1])>2||Math.abs(e[2]-q[2])>2||Math.abs(e[3]-q[3])>0.05) bad.push(`${f*100}% ${SEL[i]}: ${q} vs ${e}`) }) }
 return bad;
}
for(const [loc,dev,vp] of [['/','Desktop Chrome',{width:1440,height:900}],['/','iPhone 13'],['/mini/','iPhone 13'],['/mini/','Desktop Chrome',{width:1366,height:768}]]){
 const D={...devices[dev]}; if(vp) D.viewport=vp; const c=await b.newContext(D); const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto(S.url+loc); await p.waitForTimeout(2500); const tag=loc+' '+dev+' '+D.viewport.width;
 let bad=await passes(p,tag);
 const W=D.viewport.width, H=D.viewport.height;
 // (the browser bar showing/hiding cannot be emulated faithfully here: Chromium changes vh, a real iPhone does not. Checked by hand only.)
 // then a real resize: phone turned sideways, computer window made narrower
 await p.setViewportSize(D.hasTouch?{width:H,height:W}:{width:Math.round(W*0.8),height:H}); await p.waitForTimeout(800);
 bad=bad.concat((await passes(p,tag)).map(x=>'after resize '+x));
 // at rest: no every-frame loop (each loop may tick 4 times a second for the second counters: 6 loops x 4 x 2 s = 48)
 await go(p,.5); await p.waitForTimeout(1500); await settle(p); await p.waitForTimeout(3000);
 const rafs=await p.evaluate(()=>new Promise(ok=>{ let n=0; const o=window.requestAnimationFrame; window.requestAnimationFrame=f=>{ n++; return o(f) }; setTimeout(()=>{ window.requestAnimationFrame=o; ok(n) },2000) }));
 if(rafs>60) bad.push('busy at rest: '+rafs+' frames requested in 2 s');
 if(errs.length) bad.push('page errors: '+errs.slice(0,2).join(' | '));
 if(bad.length){ fails++; console.log('FAIL',tag,bad.length,'\n  '+[...new Set(bad)].slice(0,8).join('\n  ')) } else console.log('ok  ',tag);
 await c.close();
}
await b.close(); S.close(); console.log(fails?'FAIL scroll: '+fails:'PASS scroll'); process.exit(fails?1:0);
