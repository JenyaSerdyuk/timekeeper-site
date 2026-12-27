# the opening line, like in films: the curtains open on pure black, the white line comes in the middle, its letters fade away, then the painting comes
import sys
F=sys.argv[1]; T=sys.argv[2]
s=open(F,encoding='utf-8').read()
def one(a,b):
    global s
    if s.count(a)!=1: sys.exit(f'{F}: {s.count(a)} x {a[:80]}')
    s=s.replace(a,b)
import re
m=re.findall(r'<div class="tyt" id="tyt"><p>.*?</p></div>',s); assert len(m)==1
one(m[0],'<div class="tyt" id="tyt"><p><span class="tyt-t">'+T+'</span></p></div>')
one('/* tyt seconds */','''/* the opening line, as in films: alone on black, in the middle of the screen */
.tyt p{top:50%!important;left:0!important;right:0!important;font-size:clamp(21px,2.35vw,38px);letter-spacing:0;line-height:1.4}
.tyt-t{display:block;margin:0 auto;text-align:justify;text-align-last:justify;transform:scale(.985)}
.tyt-t .w{white-space:nowrap}.tyt-t .c{opacity:0;transition:opacity .9s ease;transition-delay:calc(var(--i)*1s)}
.tyt.in .tyt-t{transform:none;transition:transform 6.5s linear}.tyt.in .c{opacity:1}.tyt.in.out .c{opacity:0;transition-duration:.7s;transition-delay:calc(var(--o)*1s)}
@media (prefers-reduced-motion:reduce){.tyt-t{transform:none}.tyt-t .c{opacity:1!important;transition:none!important}}
/* tyt seconds */''')
# size and lines
one("if(fs) tp.style.lineHeight=Math.round(fs)+'px';","if(fs) tp.style.lineHeight=Math.round(fs*1.4)+'px'; tytLines();")
one("  function tytSnap(){","""  /* the opening line: words and letters for the soft appearing; all its lines share one left and one right edge */
  function tytLines(){ const t=$('tyt').querySelector('.tyt-t'); if(!t) return;
    if(!t.dataset.s){ t.dataset.s=1; const txt=t.textContent.trim(), join=/^(ar|hi)/.test(document.documentElement.lang), W=txt.split(/\\s+/), N=join?W.length:W.join('').length; let i=0; const p=t.parentNode; p.setAttribute('role','note'); p.setAttribute('aria-label',txt); t.setAttribute('aria-hidden','true'); t.textContent='';
      const c=x=>{ const e=document.createElement('span'); e.className='c'; e.textContent=x; e.style.setProperty('--i',(i/N*1.3).toFixed(2)); e.style.setProperty('--o',(((i*7919)%97)/97*.6).toFixed(2)); i++; return e };
      W.forEach((w,k)=>{ if(k) t.append(' '); const e=document.createElement('span'); e.className='w'; (join?[w]:[...w]).forEach(x=>e.append(c(x))); t.append(e) }) }
    const ws=[...t.querySelectorAll('.w')], av=Math.min(innerWidth-2*Math.max(28,innerWidth*.09),760); t.style.width=av+'px'; t.style.textAlignLast='left'; t.style.textAlign='left';
    const lines=()=>new Set(ws.map(w=>Math.round(w.getBoundingClientRect().top))).size, n=Math.max(2,lines()); let a=Math.max(...ws.map(w=>w.offsetWidth)), b=av; while(b-a>1){ const m=(a+b)/2; t.style.width=m+'px'; if(lines()<=n) b=m; else a=m }
    t.style.width=Math.ceil(b)+'px'; t.style.textAlignLast=''; t.style.textAlign='' }
  function tytSnap(){""")
# time: black → the line comes (1.3 + .9 s) → stands → the letters go → the painting. One more scroll skips it
one("  let iDone=false;\n","""  let iDone=false;
  const FILM={wait:350,out:4700,go:6050};
  function film(p,now){ const c=$('tyt').classList; if(p<0.3){ if(c.contains('in')) c.remove('in','out'); return } if(!IS.blk) return; const t=now-IS.arr; if(t>=FILM.wait) c.add('in'); if(t>=FILM.out) c.add('out') }
""")
one("else if(now-Math.max(IS.arr,lastIn)>=150){ IS.blk=false; iGo(1) } /* the painting starts to show 1 s after the black screen settles */","else if(now-IS.arr>=FILM.go){ IS.blk=false; iGo(1) } /* the opening line has been read and its letters are gone */")
one("function iGo(dir){ if(reduce||IS.a) return;","function iGo(dir){ if(reduce||IS.a) return; if(dir>0&&IS.blk&&performance.now()-IS.arr<900) return; /* the rest of the first swipe never skips the opening line */")
one("$('tyt').firstElementChild.style.transform='translateY(-100%) scale('+(1+0.06*ty)+')';","film(p,now); { const so=ty>=1?'':String(ty); if(so!==frame.so){ frame.so=so; $('sceneWin').style.opacity=so } } $('tyt').firstElementChild.style.transform='translateY(-50%)';")
one("IS.lastW=n; IS.lastAbs=a; if(sg) IS.sg=sg;","if(n-IS.lastW>180) IS.g0=n; /* a new swipe */ IS.lastW=n; IS.lastAbs=a; if(sg) IS.sg=sg;")
one("if(fresh&&a>0&&!IS.a) iGo(e.deltaY>0?1:-1) },{passive:true});","if(fresh&&a>0&&!IS.a&&!(e.deltaY>0&&IS.blk&&IS.g0<IS.arr)) iGo(e.deltaY>0?1:-1) },{passive:true});")
one("window._tkBusy=frame.still<45||","window._tkBusy=frame.still<45||IS.blk||")
open(F,'w',encoding='utf-8').write(s); print('ok',F)
