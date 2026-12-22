# phone: the small second watch no longer covers the word WATCH on its tile
import sys
for f in sys.argv[1:]:
    s=open(f,encoding='utf-8').read(); a=".ptile .tc-mini:hover{"
    if 'covers the name of the tile' in s: continue
    assert s.count(a)==1,f
    s=s.replace(a,"/* the small watch never covers the name of the tile */\n@media (max-width:860px){.ptile .tc-mini{bottom:26%}}\n"+a); open(f,'w',encoding='utf-8').write(s); print('ok',f)
