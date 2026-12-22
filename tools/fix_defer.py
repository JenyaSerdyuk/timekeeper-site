import sys
for f in sys.argv[1:]:
    s=open(f,encoding='utf-8').read(); a="fin='silver'; if(!stageOn()) return;"
    if 'layout is known only after the whole' in s: continue
    assert s.count(a)==1,f
    s=s.replace(a,"fin='silver'; if(document.readyState==='loading'){ /* the layout is known only after the whole page is read */ addEventListener('DOMContentLoaded',()=>window.XV.tab(curK),{once:true}); return } if(!stageOn()) return;")
    open(f,'w',encoding='utf-8').write(s)
