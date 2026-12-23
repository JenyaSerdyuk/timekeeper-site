import sys; sys.path.insert(0,'.')
from build import build
p,l,o=sys.argv[1:4]
s=build(open(p,encoding='utf-8').read(),open(l,encoding='utf-8').read())
s=s.replace('href="fonts/fonts.css"','href="/fonts/fonts.css"').replace('src="js/lenis.min.js"','src="/js/lenis.min.js"').replace('../img/','/img/').replace('../video/','/video/')
import re
s=re.sub(r'(href=")(?:\.\./)?((?:terms|shipping|returns|what-you-get|cookies)\.html)',r'\1/\2',s)
open(o,'w',encoding='utf-8').write(s)
