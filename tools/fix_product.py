# TK-02/TK-03: the picture always belongs to the chosen product; a still photo while 3D loads or if it is missing; no idle redraw; phones do not download every product's 3D.
import sys
def rep(s,a,b,name):
    c=s.count(a); assert c==1,(name,c); return s.replace(a,b)
for f in sys.argv[1:]:
    s=open(f,encoding='utf-8').read()
    if 'function still()' in s: print('skip',f); continue
    s=rep(s,"return {show, warm, sec(){}, arm(){","// the product's own photo: shown while its 3D frames load, and instead of them when they cannot be loaded\n    function still(){ const F=P[dev], v=F.vars?F.vars[F.vi||0]:null, p=F.imgs[v?v.img:0]; frames=[]; cancelAnimationFrame(inert); if(p){ img.src=p[2]||p[0]; img.alt=F.k+(v?' '+v.n:'') } $('spinLoad').hidden=true }\n    return {show, still, warm, sec(){}, arm(){",'still')
    s=rep(s,"im.onerror=()=>{ if(cur!==i||k) return;","im.onerror=()=>{ if(cur!==i||k||!frames.includes(im)) return;",'stale')
    s=rep(s,"function getC(k){ if(CACHE[k]) return CACHE[k];","function getC(k){ if(CACHE[k]&&CACHE[k].ok!==false) return CACHE[k]; /* a failed load is tried again the next time the tab is opened */",'retry')
    s=rep(s,"im.decoding='async'; im.src=c.dir+set+String(i).padStart(2,'0')+'.jpg'+V; o.f.push(im) } }","im.decoding='async'; if(!i) im.onload=()=>{ if(C===c) apply() }; im.src=c.dir+set+String(i).padStart(2,'0')+'.jpg'+V; o.f.push(im) } }",'on1')
    s=rep(s,"const im=new Image(); im.src=c.dir+set+'s'+i+'.jpg'+V;","const im=new Image(); if(!i) im.onload=()=>{ if(C===c) apply() }; im.src=c.dir+set+'s'+i+'.jpg'+V;",'on2')
    s=rep(s,"function apply(){ box.hidden=!(C&&C.ok!==false); setOn(!!(C&&C.ok)&&vis) }","""let wantNew=true;
    const ready=c=>{ if(!c||!c.ok) return false; const o=c.S.a.n?c.S.a:c.S.e, im=o.f[0]; return !!(im&&im.complete&&im.naturalWidth) };
    function apply(){ const rd=ready(C); if(rd&&wantNew){ wantNew=false; shown=''; show(C.S.a.n?'a':'e',0) } if(C&&!rd&&wantNew&&window.TK3D) TK3D.still(); box.hidden=!C||(wantNew&&!rd); setOn(!!(C&&C.ok)&&vis&&!box.hidden) }""",'apply')
    s=rep(s,"if(c===C){ apply(); return } const prev=C; C=c;","if(c===C){ apply(); return } const prev=C; C=c; if(reset||!prev) wantNew=true;",'want')
    s=rep(s,"      raf=requestAnimationFrame(loop) }\n    function setOn(v){ if(v===on) return; on=v; cancelAnimationFrame(raf);","      // nothing moves: look again in 60 ms instead of on every screen refresh\n      if(C&&C.ok&&opened&&!rot&&!tw&&!drag&&mode!=='E'&&Math.abs(vel)<=0.01&&Math.abs(ang-da)<0.01) tmo=setTimeout(()=>{ raf=requestAnimationFrame(loop) },60); else raf=requestAnimationFrame(loop) }\n    let tmo=0;\n    function setOn(v){ if(v===on) return; on=v; cancelAnimationFrame(raf); clearTimeout(tmo);",'idle')
    s=rep(s,"if(window.TK3D) TK3D.arm(); warm() }","if(window.TK3D) TK3D.arm(); const net=navigator.connection; if(innerWidth>860&&!(net&&(net.saveData||/2g|3g/.test(net.effectiveType||'')))) warm() /* phones and slow or paid connections load only the product that is opened */ }",'warm')
    # a start date from the future (the clock was changed) or garbage: count from now
    s=rep(s,"const v=+localStorage.getItem('tk_start'); if(v>0) tkStart=v","const v=+localStorage.getItem('tk_start'); if(v>946684800000&&v<=Date.now()+2000) tkStart=v",'start')
    # smallest phones: the line under the field never widens the form past the screen
    if '#rsvMsg{letter-spacing:.04em;white-space:nowrap}' in s:
        s=rep(s,"@media (max-width:480px){#rsvMsg{letter-spacing:.04em;white-space:nowrap}}","@media (max-width:480px){#rsvMsg{letter-spacing:.04em;white-space:nowrap}}\n#rsvForm{grid-template-columns:minmax(0,1fr)}\n@media (max-width:350px){#rsvMsg{letter-spacing:0;font-size:8.5px!important}}\n@media (max-width:350px) and (max-height:620px){html body .intro #rsvForm{gap:4px!important}html body .intro #rsvForm #rsvEmail{height:36px!important}}",'msg')
    open(f,'w',encoding='utf-8').write(s); print('ok',f)
