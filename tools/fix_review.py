# Second pass: form limits match the server, damaged saved carts, dialog focus, one shared idle clock.
import re,sys
def rep(s,a,b,name):
    c=s.count(a); assert c==1,(name,c); return s.replace(a,b)
CLOCK='''window.tkLoop=function(f){if(window._tkBusy){requestAnimationFrame(f);return}w.add(f);if(!tm)tm=setTimeout(function(){tm=0;requestAnimationFrame(flush)},100)}'''
for f in sys.argv[1:]:
    s=open(f,encoding='utf-8').read()
    if 'function flush(n)' in s: print('skip',f); continue
    # one timer and one frame for all loops together, 10 times a second at rest (seconds still change on time)
    s=rep(s,"4 times a second at rest","10 times a second at rest (all loops share that one frame)",'c0')
    s=rep(s,"var w=new Set();window._tkBusy=true;","var w=new Set(),tm=0;function flush(n){var a=Array.from(w);w.clear();a.forEach(function(f){f(n)})}window._tkBusy=true;",'c1')
    s=rep(s,"window._tkBusy=true;w.forEach(function(x){clearTimeout(x.id);requestAnimationFrame(x.f)});w.clear()}","window._tkBusy=true;if(tm){clearTimeout(tm);tm=0;requestAnimationFrame(flush)}}",'c2')
    i=s.index("window.tkLoop=function(f){"); j=s.index("w.add(x)}",i)+len("w.add(x)}"); s=s[:i]+CLOCK+s[j:]
    # the form cannot hold more than the server accepts
    for a,n in (('coEmail',254),('coName',120),('coCountry',500),('coChat',500),('coMsg',500)):
        s,c=re.subn(r'(<(?:input|textarea)[^>]*id="%s")'%a,r'\1 maxlength="%d"'%n,s); assert c==1,(a,c)
    # a saved cart that is damaged or from an older version of the site is cleaned, never crashes the page
    s=rep(s,".filter(l=>P[l.i]&&l.q>0) }catch(e){ cart=[] }",".filter(l=>l&&Number.isInteger(l.i)&&P[l.i]&&Number.isInteger(l.q)&&l.q>0).map(l=>({i:l.i,v:P[l.i].vars&&P[l.i].vars[l.v]?l.v:0,q:Math.min(10,l.q)})) }catch(e){ cart=[] }",'cart')
    # the key was used for something else: take a new one next time
    s=rep(s,"if(!r.ok) throw Error('http '+r.status);","if(r.status===409) try{ sessionStorage.removeItem(sk) }catch(e){} if(!r.ok) throw Error('http '+r.status);",'409')
    # dialog: focus goes into the cart, stays inside while it is open, comes back to the button that opened it
    s=rep(s,"co.querySelector('.co-in').scrollTop=0 }","co.querySelector('.co-in').scrollTop=0; opener=document.activeElement; $('coX').focus({preventScroll:true}) }",'open')
    s=rep(s,"function close(){ co.classList.remove('on');","let opener=null; function close(){ if(co.hidden||!co.classList.contains('on')) return; co.classList.remove('on'); if(opener&&opener.focus&&opener!==document.body) opener.focus({preventScroll:true}); opener=null;",'close')
    s=rep(s,"addEventListener('keydown',e=>{ if(!co.hidden&&e.key==='Escape') close() });","addEventListener('keydown',e=>{ if(co.hidden) return; if(e.key==='Escape') return close(); if(e.key!=='Tab') return; const L=[...co.querySelectorAll('button,input,textarea,a[href]')].filter(x=>!x.disabled&&x.getClientRects().length); if(!L.length) return; const a=L[0], z=L[L.length-1], at=document.activeElement; if(!co.contains(at)||(!e.shiftKey&&at===z)){ e.preventDefault(); a.focus() } else if(e.shiftKey&&at===a){ e.preventDefault(); z.focus() } });",'tab')
    s=rep(s,"ok.onclick=close; d.appendChild(ok)","ok.onclick=close; d.appendChild(ok); ok.focus({preventScroll:true})",'done')
    open(f,'w',encoding='utf-8').write(s); print('ok',f)
