# the watch shown on the tile is the watch that goes into the cart; one loop for the tile counter
import sys
def rep(s,a,b,name):
    c=s.count(a); assert c==1,(name,c); return s.replace(a,b)
for f in sys.argv[1:]:
    s=open(f,encoding='utf-8').read()
    if '_tkVer' in s: print('skip',f); continue
    s=rep(s,"#dtabs /* the small watch never covers the name of the tile */\n@media (max-width:860px){.ptile .tc-mini{bottom:26%}}\n.ptile .tc-mini:hover{","/* phone: the small watch never covers the name of the tile */\n@media (max-width:860px){#dtabs .ptile .tc-mini{bottom:26%}}\n#dtabs .ptile .tc-mini:hover{",'css')
    s=rep(s,"  // ---------- editions, gift, notes ----------\n  const EDS","  // the version chosen on a tile (the small watch) is the one in the cart and in the request\n  window._tkVer=key=>{ P.forEach((f,i)=>{ const j=f.vars?f.vars.findIndex(v=>v.key===key):-1; if(j>=0){ f.vi=j; if(dev===i) setDev(i) } }) };\n  // ---------- editions, gift, notes ----------\n  const EDS",'ver')
    s=rep(s,"Promise.all(ims).then(()=>{ setKey(t,nk);","Promise.all(ims).then(()=>{ setKey(t,nk); if(window._tkVer) window._tkVer(nk); if(t.getAttribute('aria-selected')!=='true') t.click();",'swap')
    s=rep(s,"let act=null, t0=0, raf=0;","let act=null, t0=0, run=false;",'r0')
    s=rep(s,"function tick(){ if(!act) return; const s=Math.floor((performance.now()-t0)/1000)%60; draw(act,+act._tc.d.v+s); raf=requestAnimationFrame(tick) }","function tick(){ if(!act){ run=false; return } const s=Math.floor((performance.now()-t0)/1000)%60; draw(act,+act._tc.d.v+s); tkLoop(tick) }",'r1')
    s=rep(s,"requestAnimationFrame(()=>t._tc.wrap.classList.add('on')); cancelAnimationFrame(raf); tick() }","requestAnimationFrame(()=>t._tc.wrap.classList.add('on')); if(!run){ run=true; tick() } }",'r2')
    open(f,'w',encoding='utf-8').write(s); print('ok',f)
