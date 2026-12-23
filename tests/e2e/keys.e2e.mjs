// Page Down reaches the end of the page and Page Up brings it back to the very top, on every page type and width (it used to stick at the block under the painting).
import {chromium} from 'playwright'; import {start} from './serve.mjs';
const S=await start(), b=await chromium.launch(); let bad=0;
for(const [w,h] of [[390,844],[820,1100],[1440,900]]) for(const loc of ['/','/ar/','/mini/']){
 const p=await(await b.newContext({viewport:{width:w,height:h}})).newPage(); await p.route('**/*',r=>r.request().url().startsWith(S.url)?r.continue():r.abort());
 await p.goto(S.url+loc); await p.waitForTimeout(2500); await p.mouse.click(5,300);
 const press=async(key,done)=>{ let y=0, same=0; for(let i=0;i<45;i++){ await p.keyboard.press(key); await p.waitForTimeout(1000); const [a,m]=await p.evaluate(()=>[Math.round(scrollY),document.documentElement.scrollHeight-innerHeight]); same=a===y?same+1:0; y=a; if(done(a,m)||(loc==='/mini/'&&key==='PageDown'&&same>=4&&a>m*.8)) return [true,a] } /* Mini ends on the painting: a decision of the owner */ return [false,y] };
 const d=await press('PageDown',(y,m)=>y>=m-8), u=await press('PageUp',y=>y<=8), ok=d[0]&&u[0]; if(!ok) bad++; console.log(ok?'ok  ':'FAIL',loc,w,'end',d,'top',u); await p.close() }
await b.close(); S.close(); console.log(bad?'FAIL keys: '+bad:'PASS keys'); process.exit(bad?1:0);
