import {chromium} from 'playwright'
import {start} from './serve.mjs'
const S=await start(), b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--disable-gpu']});
S.all=true // see serve.mjs: versions are tested on the watch, which is not on sale
let bad=0
try{
for(const width of [390,1440]){
 const p=await b.newPage({viewport:{width,height:844},hasTouch:width===390,isMobile:width===390})
 await p.route('**/*',r=>[S.url+'/',S.api].some(x=>r.request().url().startsWith(x))?r.continue():r.abort())
 await p.goto(S.url+'/')
 const seed=async cart=>{
  await p.evaluate(x=>localStorage.setItem('tk_cart',JSON.stringify(x)),cart)
  await p.reload()
  await p.evaluate(()=>{document.getElementById('cartB').click();document.getElementById('coEmail').value='test@example.org';document.getElementById('coName').value='QA'})
 }
 const check=(ok,name,info)=>{console.log(ok?'PASS':'FAIL',width,name,info);if(!ok)bad++}
 const start=()=>p.evaluate(()=>document.getElementById('coForm').requestSubmit())
 const wait=()=>p.waitForFunction(()=>!document.getElementById('coSend').disabled,null,{timeout:6000})
 const cart=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('tk_cart')||'[]'))
 await seed([{i:2,v:0,q:8},{i:2,v:1,q:5}])
 await p.evaluate(()=>{const s=document.querySelector('.co-lines select');s.value='1';s.dispatchEvent(new Event('change',{bubbles:true}))})
 const merged=await cart()
 check(merged.reduce((n,x)=>n+x.q,0)===13,'merge must not silently discard 3 watches',merged)
 await seed([{i:0,v:0,q:1}])
 let release;const gate=new Promise(ok=>{release=ok})
 await p.route('**/api/requests',async r=>{await gate;await r.continue()},{times:1})
 const req=p.waitForRequest('**/api/requests');await start();await req
 const change=await p.evaluate(()=>{document.querySelectorAll('.co-qty button')[1].click();return [localStorage.getItem('tk_cart'),document.getElementById('coSend').disabled]})
 const response=p.waitForResponse('**/api/requests');release();await response;await p.waitForTimeout(150)
 const after=await cart()
 check((JSON.parse(change[0])[0]?.q===1&&change[1])||after.length>0,'cart mutation while sending',[change,after])
 await seed([{i:0,v:0,q:1}])
 await p.evaluate(()=>{const orig=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k.startsWith('tk_req:'))throw Error('storage unavailable');return orig.call(this,k,v)}})
 const old=S.rows();S.mode='drop';await start();await wait();S.mode='ok';await start();await wait()
 check(S.rows()-old===1,'lost response with storage unavailable, rows',S.rows()-old)
 await p.close()
}
}finally{await b.close();S.close()}
process.exitCode=bad?1:0
