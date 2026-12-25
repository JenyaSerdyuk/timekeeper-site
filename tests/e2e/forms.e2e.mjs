// TK-01 / WEB-02 / WEB-03 on the real pages: one verified JSON request per attempt, no false success, fields kept on failure.
import {chromium,devices} from 'playwright';
import assert from 'node:assert/strict';
import {start} from './serve.mjs';
const S=await start(); const b=await chromium.launch(); let fails=0;
S.all=true // see serve.mjs: versions are tested on the watch, which is not on sale
const check=async(name,fn)=>{ try{ await fn(); console.log('ok  ',name) }catch(e){ fails++; console.log('FAIL',name,'—',e.message.split('\n')[0]) } };
for(const [loc,dev] of [['/','iPhone 13'],['/','Desktop Chrome'],['/de/','iPhone 13'],['/ar/','Desktop Chrome'],['/mini/','iPhone 13']]){
 const c=await b.newContext({...devices[dev]}); const p=await c.newPage(); const errs=[]; const ext=[];
 p.on('pageerror',e=>errs.push(e.message)); p.on('request',r=>{ if(r.method()==='POST'&&r.url()!==S.api) ext.push(r.url()) });
 await p.goto(S.url+loc); await p.waitForTimeout(1500);
 const tag=loc+' '+dev, [FF,FE,FB]=loc==='/mini/'?['rsvForm','rsvEmail','rsvBtn']:['tlForm','tlEmail','tlBtn']; /* the first screen has the Order button now, so the email form tested here is the Timeless one */
 const fill=(id,v)=>p.evaluate(([id,v])=>{ const i=document.getElementById(id); i.focus(); i.value=v; i.dispatchEvent(new Event('input',{bubbles:true})) },[id,v]);
 const dbl=id=>p.evaluate(id=>{ const f=document.getElementById(id); f.requestSubmit(); f.requestSubmit() },id);
 // 1) draw form: double submit -> exactly one POST, JSON + Idempotency-Key, success only after the receipt
 S.mode='ok'; S.posts.length=0; const r0=S.rows();
 await check(tag+' draw: one POST on double submit',async()=>{
  await fill(FE,'test@example.org'); await dbl(FF); await p.waitForTimeout(1200);
  assert.equal(S.posts.length,1,'posts '+S.posts.length);
  assert.match(S.posts[0].type,/^application\/x-www-form-urlencoded/); assert.equal(S.posts[0].site,'tk'); assert.match(S.posts[0].key||'',/^[0-9a-f-]{36}$/);
  assert.equal(S.rows(),r0+1);
  assert.equal(await p.evaluate(e=>document.getElementById(e).classList.contains('sent'),FE),true,'no success state after receipt');
 });
 // 2) wrong answers never show success; the email stays in the field; the retry reuses the key and stores one row
 for(const mode of ['html','wrongid','offline','drop']){
  await check(tag+' draw: no false success on '+mode,async()=>{
   await p.reload(); await p.waitForTimeout(1200); S.posts.length=0; const r1=S.rows();
   const email='retry-'+mode+'@example.org'; await fill(FE,email); S.mode=mode;
   await p.evaluate(f=>document.getElementById(f).requestSubmit(),FF); await p.waitForTimeout(mode==='offline'||mode==='drop'?2500:1200);
   const st=await p.evaluate(([e,b])=>({sent:document.getElementById(e).classList.contains('sent'),v:document.getElementById(e).value,btn:document.getElementById(b).disabled}),[FE,FB]);
   assert.equal(st.sent,false,'shows success'); assert.equal(st.v,email,'email lost'); assert.equal(st.btn,false,'button stuck');
   S.mode='ok'; await p.evaluate(f=>document.getElementById(f).requestSubmit(),FF); await p.waitForTimeout(1200);
   assert.equal(await p.evaluate(e=>document.getElementById(e).classList.contains('sent'),FE),true,'retry did not succeed');
   assert.equal(new Set(S.posts.map(x=>x.key)).size,1,'retry used a new key');
   assert.equal(S.rows(),r1+1,'rows '+(S.rows()-r1));
  });
 }
 // 3) cart: what was chosen is what is sent; totals come back from the server; cart survives a failed send
 await check(tag+' cart: chosen items sent, cart kept on failure',async()=>{
  await p.evaluate(()=>localStorage.setItem('tk_cart',JSON.stringify([{i:2,v:1,q:2},{i:0,v:0,q:1}]))); await p.reload(); await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById('cartB').click()); await p.waitForTimeout(500);
  await fill('coEmail','buyer@example.org'); await fill('coName','Test Buyer');
  S.mode='offline'; S.posts.length=0;
  await p.evaluate(()=>document.getElementById('coForm').requestSubmit()); await p.waitForTimeout(2500);
  const kept=await p.evaluate(()=>({cart:JSON.parse(localStorage.getItem('tk_cart')||'[]').length,form:!document.getElementById('coForm').hidden,err:document.getElementById('coErr').textContent,btn:document.getElementById('coSend').disabled}));
  assert.equal(kept.cart,2,'cart emptied'); assert.equal(kept.form,true,'form hidden'); assert.ok(kept.err.length>0,'no error text'); assert.equal(kept.btn,false,'button stuck');
  S.mode='ok'; await p.evaluate(()=>{ const f=document.getElementById('coForm'); f.requestSubmit(); f.requestSubmit() }); await p.waitForTimeout(1500);
  const sent=S.posts.filter(x=>x.body.includes('"order"'));
  assert.equal(new Set(sent.map(x=>x.key)).size,1);
  const body=JSON.parse(sent.at(-1).body);
  assert.deepEqual(body.order.items.map(l=>[l.product,l.version,l.qty]),[['Watch','watch2',2],['Keychain','',1]]);
  const row=JSON.parse(S.db.prepare('select payload from requests order by rowid desc limit 1').get().payload);
  assert.equal(row.order.total,2*345+96);
  assert.equal(await p.evaluate(()=>document.getElementById('coForm').hidden),true,'no success after receipt');
 });
 await check(tag+' no other POST targets, no page errors',async()=>{ assert.deepEqual(ext,[]); assert.deepEqual(errs,[]) });
 await c.close();
}
await b.close(); S.close();
console.log(fails?'FAIL forms: '+fails:'PASS forms'); process.exit(fails?1:0);
