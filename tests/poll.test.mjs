// The votes server: counting, one vote per browser, refusals, privacy of rows. Local SQLite only.
import {onRequest,POLLS} from '../functions/api/poll.js'; import {DatabaseSync} from 'node:sqlite'; import {readFileSync} from 'node:fs'; import assert from 'node:assert/strict';
const db=new DatabaseSync(':memory:'); db.exec(readFileSync(new URL('../db/poll.sql',import.meta.url),'utf8'));
const prep=sql=>({bind:(...p)=>({run:()=>({success:true,meta:db.prepare(sql).run(...p)}),first:()=>db.prepare(sql).get(...p)??null,all:()=>({results:db.prepare(sql).all(...p)})})}), env={VOTES:{prepare:prep},POLL_ORIGINS:'https://site.test, https://two.test'};
const call=async(b,{e=env,origin='https://site.test',method='POST',type='application/json'}={})=>{ const r=await onRequest({env:e,request:new Request('https://votes.test/api/poll',{method,headers:{origin,'content-type':type},body:method==='POST'?(typeof b==='string'?b:JSON.stringify(b)):undefined})}); return {s:r.status,h:r.headers,b:r.status===204?null:await r.json()} };
const A=crypto.randomUUID(),B=crypto.randomUUID(),O=(...n)=>n.map(x=>'option_0'+x), vote=(voter,...n)=>call({poll:'likes_1',voter,options:O(...n)}), rows=()=>db.prepare('select count(*) n from poll_votes').get().n;
const pct=r=>Object.values(r.b.counts).map(x=>x/r.b.people*100);
assert.deepEqual((await call({poll:'likes_1',voter:A})).b,{voted:false},'before the vote no numbers are given');
await vote(A,1,2); let r=await vote(B,3,2); assert.equal(r.b.people,2); assert.deepEqual(pct(r),[50,100,50,0,0,0,0]); assert.deepEqual(r.b.mine,O(2,3));
r=await vote(A,3); assert.equal(r.b.people,2); assert.deepEqual(pct(r),[0,50,100,0,0,0,0]);
const was=db.prepare('select * from poll_votes order by voter').all(); r=await vote(A,3); assert.deepEqual(pct(r),[0,50,100,0,0,0,0]); assert.deepEqual(db.prepare('select * from poll_votes order by voter').all(),was,'the same vote again changes nothing');
r=await call({poll:'likes_1',voter:B}); assert.deepEqual(r.b.mine,O(2,3)); assert.deepEqual(Object.keys(r.b).sort(),['counts','mine','people','voted']);
assert.ok(!JSON.stringify(db.prepare('select * from poll_votes').all()).includes(A),'the browser number itself is not stored');
for(const o of [[],['option_08'],['option_00'],['x'],[1],[null],'option_01',{},null,O(1,1),['__proto__'],Array(8).fill('option_01')]) assert.equal((await call({poll:'likes_1',voter:A,options:o})).s,422,JSON.stringify(o));
for(const b of [{},null,[],{poll:'zzz',voter:A},{poll:'toString',voter:A},{poll:'likes_1',voter:'1'},{poll:'likes_1',voter:A.toUpperCase()+'x',options:O(1)}]) assert.equal((await call(b)).s,422);
assert.equal((await call('{')).s,400); assert.equal((await call('x'.repeat(3000))).s,413); assert.equal((await call({},{type:'text/plain'})).s,415); assert.equal((await call({},{method:'GET'})).s,405);
r=await call({poll:'likes_1',voter:A,options:O(1)},{origin:'https://evil.test'}); assert.equal(r.s,403); assert.equal(r.h.get('access-control-allow-origin'),null);
r=await call(null,{method:'OPTIONS',origin:'https://two.test'}); assert.equal(r.s,204); assert.equal(r.h.get('access-control-allow-origin'),'https://two.test');
assert.equal((await call({poll:'likes_1',voter:A,options:O(1)},{e:{...env,LIMITER:{limit:async()=>({success:false})}}})).s,429);
assert.equal((await call({poll:'likes_1',voter:A,options:O(1)},{e:{POLL_ORIGINS:'https://site.test'}})).s,503);
// the write is lost inside the database: there must be no confirmation
assert.equal((await call({poll:'likes_1',voter:crypto.randomUUID(),options:O(1)},{e:{...env,VOTES:{prepare:s=>s.startsWith('INSERT')?{bind:()=>({run:()=>({success:true})})}:prep(s)}}})).s,503);
assert.equal(rows(),2);
// six answers: the seventh does not exist
POLLS.likes_1=6; r=await vote(A,3); assert.equal(Object.keys(r.b.counts).length,6); assert.equal((await vote(A,7)).s,422); POLLS.likes_1=7;
// the totals stay equal to the votes after many random votes, changes and deletions
const V=Array.from({length:60},()=>crypto.randomUUID()); for(let i=0;i<600;i++){ const n=O(1,2,3,4,5,6,7).filter(()=>Math.random()<.4); if(n.length) assert.equal((await call({poll:'likes_1',voter:V[i*7%60],options:n})).s,200) }
db.exec("DELETE FROM poll_votes WHERE voter<'2'");
r=await call({poll:'likes_1',voter:V.find(()=>true)}); if(!r.b.voted) r=await vote(A,3); { const real2={}; let n=0; for(const x of db.prepare('select options from poll_votes').all()){ n++; for(const k of x.options.split(' ')) real2[k]=(real2[k]||0)+1 } assert.equal(r.b.people,n); for(const k in r.b.counts) assert.equal(r.b.counts[k],real2[k]||0,k) }
// the page and the server know the same poll
const js=readFileSync(new URL('../js/poll.js',import.meta.url),'utf8'), pid=js.match(/poll:'(\w+)'/)[1]; assert.equal(POLLS[pid],[...js.matchAll(/\{id:'option_0\d'/g)].length);
console.log('PASS poll');
