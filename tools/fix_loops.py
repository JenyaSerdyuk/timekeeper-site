# WEB-04: no endless animation loops at rest. All page loops share one clock: every frame while something moves,
# four times a second at rest (enough for the second counters), back to every frame at once on any input.
import re,sys
HEAD='''<script>/* one clock for the page's loops: every frame while something moves, 4 times a second at rest, every frame again at once on any touch, wheel, key or scroll */(function(){var w=new Set();window._tkBusy=true;window._tkWake=performance.now();function wake(){window._tkWake=performance.now();window._tkBusy=true;w.forEach(function(x){clearTimeout(x.id);requestAnimationFrame(x.f)});w.clear()}window.tkLoop=function(f){if(window._tkBusy){requestAnimationFrame(f);return}var x={f:f};x.id=setTimeout(function(){w.delete(x);requestAnimationFrame(f)},250);w.add(x)};['wheel','touchstart','touchmove','keydown','pointerdown','scroll','resize','visibilitychange'].forEach(function(e){addEventListener(e,wake,{passive:true,capture:true})})})()</script>'''
NEXT='''{ const key=Math.round(scrollY)+'|'+(+p).toFixed(4)+'|'+(+q).toFixed(4); if(key!==frame.lk){ frame.lk=key; frame.still=0 } else frame.still=(frame.still||0)+1;
      window._tkBusy=frame.still<45||now-window._tkWake<1200||!!(lenis&&lenis.isScrolling)||!!IS.a||!!OS.a||(typeof PG!=='undefined'&&!!PG.a)||(typeof autoGo!=='undefined'&&!!autoGo)||!!(launched&&now-launched.t<3000) }
    tkLoop(frame);'''
def rep(s,a,b,n=1,name=''):
    c=s.count(a); assert c==n,(name,c); return s.replace(a,b)
for f in sys.argv[1:]:
    s=open(f,encoding='utf-8').read()
    if 'window.tkLoop=' in s: print('skip',f); continue
    i=s.index('</title>')+8; s=s[:i]+HEAD+s[i:]
    s=rep(s,"    requestAnimationFrame(frame);\n  }\n  requestAnimationFrame(frame);","    "+NEXT+"\n  }\n  requestAnimationFrame(frame);",name='frame')
    s=rep(s,"function loop(){ pin(); tail(); requestAnimationFrame(loop) }","function loop(){ pin(); tail(); tkLoop(loop) }",name='pin')
    s=rep(s,"items.forEach(function(it){draw(it,Math.max(0,(now-it.r.t)/1000))})} requestAnimationFrame(tick)}","items.forEach(function(it){draw(it,Math.max(0,(now-it.r.t)/1000))})} tkLoop(tick)}",name='owners')
    if 'function fit(){ requestAnimationFrame(fit);' in s:
        s=rep(s,'function fit(){ requestAnimationFrame(fit);','function fit(){ tkLoop(fit);',name='fit')
        s=rep(s,"(function tick(){ T.forEach(t=>{ if(t.t0!=null) draw(t,(Date.now()-t.t0)/1000) }); requestAnimationFrame(tick) })()","(function tick(){ T.forEach(t=>{ if(t.t0!=null) draw(t,(Date.now()-t.t0)/1000) }); tkLoop(tick) })()",name='shop')
        s=rep(s,"o.classList.toggle('on-paper',closed) } requestAnimationFrame(tick) })()","o.classList.toggle('on-paper',closed) } tkLoop(tick) })()",name='ophr')
    open(f,'w',encoding='utf-8').write(s); print('ok',f)
