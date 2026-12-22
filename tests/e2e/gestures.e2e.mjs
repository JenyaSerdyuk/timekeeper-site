// WEB-04 / TK-03 with real wheel and touch input: whole way down, up, five sharp reversals in every scene, random shake, and again up and down.
import {chromium,devices} from 'playwright';
import {start} from './serve.mjs';
const S=await start(); const b=await chromium.launch(); let fails=0; let rnd=11; const R=()=>{ rnd=(rnd*9301+49297)%233280; return rnd/233280 };
async function run(loc,dev,extra={}){
 const D={...devices[dev],...extra}; const c=await b.newContext(D); const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); const bad=[];
 await p.goto(S.url+loc); await p.waitForTimeout(3300); const touch=!!D.hasTouch, cdp=touch?await c.newCDPSession(p):null, H=D.viewport.height;
 const g=async(dir,k)=>{ if(touch){ const len=k==='soft'?H*.16:H*.42, n=k==='flick'?3:8, y0=dir>0?H*.68:H*.25; await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:190,y:y0}]}); for(let i=1;i<=n;i++){ await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:190,y:y0-dir*len*i/n}]}); await p.waitForTimeout(k==='flick'?8:16) } await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}) }
  else { await p.mouse.move(D.viewport.width/2,H/2); for(let i=0;i<(k==='soft'?2:k==='hard'?10:5);i++){ await p.mouse.wheel(0,dir*(k==='hard'?120:60)); await p.waitForTimeout(16) } } };
 const st=()=>p.evaluate(()=>{ const o=document.getElementById('outro'); const m=window._mx; window._mx=0; return {y:Math.round(scrollY),max:document.documentElement.scrollHeight-innerHeight,mx:Math.round(m||0),pin:+((scrollY-o.offsetTop)/(o.offsetHeight-innerHeight)).toFixed(2),nav:!!window._navJump} });
 await p.evaluate(()=>{ let py=scrollY; window._mx=0; const f=()=>{ window._mx=Math.max(window._mx,Math.abs(scrollY-py)); py=scrollY; requestAnimationFrame(f) }; f() });
 const END=loc.includes('mini')&&!extra.reducedMotion?s=>s.pin>=.58:s=>s.y>=s.max-2;   // Mini ends on the painting, by design
 const way=async(dir,name)=>{ let last=-1,same=0; for(let n=0;n<90;n++){ await g(dir,'hard'); await p.waitForTimeout(1300); const s=await st(); if(!extra.reducedMotion&&s.mx>H*1.5) bad.push(`${name}: jump ${s.mx}px in one frame at ${s.y}`); if(dir>0?END(s):s.y<=1) return; if(s.y===last){ if(++same>=4){ bad.push(`${name}: stuck at ${s.y}`); return } } else same=0; last=s.y } bad.push(name+': did not arrive') };
 await way(1,'down');
 for(let i=0;i<5;i++) for(const d of [-1,1]){ await g(d,'flick'); await p.waitForTimeout(120) } await p.waitForTimeout(2500);
 await way(-1,'up');
 for(let i=0;i<5;i++) for(const d of [1,-1]){ await g(d,'flick'); await p.waitForTimeout(120) } await p.waitForTimeout(2500);
 for(let i=0;i<6;i++){ await g(1,'hard'); await p.waitForTimeout(1200) } await st();
 for(let i=0;i<30;i++){ await g(R()<.5?1:-1,['soft','hard','flick'][Math.floor(R()*3)]); await p.waitForTimeout(R()<.4?120:600); const s=await st(); if(!extra.reducedMotion&&s.mx>H*1.5) bad.push(`shake: jump ${s.mx}px at ${s.y}`) }
 await p.waitForTimeout(3500); if((await st()).nav) bad.push('transition flag left on');
 await way(-1,'up after shake');
 // (the black “take your time” screen plays once per visit by design; the curtains must be fully closed again)
 const top=await p.evaluate(()=>[document.querySelector('#iL').style.transform,document.querySelector('#iR').style.transform].join(' ')); if(!/translateX\(-?0(\.0+)?px\).*translateX\(-?0(\.0+)?px\)/.test(top)) bad.push('opening scene not back to its start: '+top);
 await way(1,'down after shake');
 if(errs.length) bad.push('errors '+errs.slice(0,2)); const tag=loc+' '+dev+(extra.reducedMotion?' reduced motion':'')+' '+D.viewport.width;
 if(bad.length){ fails++; console.log('FAIL',tag,'\n  '+[...new Set(bad)].slice(0,8).join('\n  ')) } else console.log('ok  ',tag); await c.close();
}
const pc={viewport:{width:1440,height:900}}; const jobs=[['/','iPhone 13',{reducedMotion:'reduce'}],['/mini/','Desktop Chrome',{...pc,reducedMotion:'reduce'}],['/','iPhone 13'],['/','Desktop Chrome',pc],['/mini/','iPhone 13'],['/mini/','Desktop Chrome',pc],['/ar/','Pixel 7'],['/','iPad Mini']];
await Promise.all([0,1].map(async()=>{ let j; while((j=jobs.shift())) await run(...j) }));
await b.close(); S.close(); console.log(fails?'FAIL gestures: '+fails:'PASS gestures'); process.exit(fails?1:0);
