# The 3D stage is hidden in the current design: its frames (17 MB) are not downloaded and its loops do not run while it is hidden.
import sys
def rep(s,a,b,name):
    c=s.count(a); assert c==1,(name,c); return s.replace(a,b)
for f in sys.argv[1:]:
    s=open(f,encoding='utf-8').read()
    if 'stageOn' in s: print('skip',f); continue
    d="const DIRS={Keychain:'img/xv/'" if "const DIRS={Keychain:'img/xv/'" in s else "const DIRS={Keychain:'../img/xv/'"
    s=rep(s,d,"const stageOn=()=>getComputedStyle($('stage3d')).display!=='none'&&$('stage3d').getClientRects().length>0; /* the 3D view is hidden in the current design: then nothing of it is downloaded */\n    "+d,'d')
    s=rep(s,"tab(k){ curK=k; fin='silver';","tab(k){ curK=k; fin='silver'; if(!stageOn()) return;",'tab')
    s=rep(s,"if(es.some(e=>e.isIntersecting)){ armed=true; ob.disconnect();","if(es.some(e=>e.isIntersecting)){ ob.disconnect(); if(!stageOn()) return; armed=true;",'arm')
    # big versions of photos: only when there is a place that shows them; phones fetch them on tap
    a="if(document.readyState==='complete') setTimeout(big,200); else addEventListener('load',()=>setTimeout(big,200)) })();"
    s=rep(s,a,"if(innerWidth>860&&$('dImg').getClientRects().length){ if(document.readyState==='complete') setTimeout(big,200); else addEventListener('load',()=>setTimeout(big,200)) } })();",'big')
    s=rep(s,"function swapImg(el,src){ if(el.dataset.want===src) return;","function swapImg(el,src){ if(el.dataset.want===src) return; if(el.parentElement&&!el.parentElement.getClientRects().length) return; /* not shown in this layout: not downloaded */",'swap')
    open(f,'w',encoding='utf-8').write(s); print('ok',f)
