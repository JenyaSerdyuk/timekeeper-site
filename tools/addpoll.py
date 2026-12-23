# usage: addpoll.py PROTO. Puts the poll (js/poll.js and js/poll.css are its only source) into the 11 language pages of the prototype, after "Ways to use it". Repeatable
import glob,re,sys
B=sys.argv[1]+'/'
import os; J=os.path.dirname(os.path.abspath(__file__))+'/../js/'; JS=open(J+'poll.js',encoding='utf-8').read().strip(); CSS=open(J+'poll.css',encoding='utf-8').read().strip()
OUT='<section class="cw" data-draft id="poll" aria-labelledby="pollQ" hidden><style>\n'+CSS+'\n</style><h2></h2></section>\n<script data-draft id="pollJs">'+JS+'</script>\n'
for f in [B+'live/index.html',*sorted(glob.glob(B+'live/*/index.html'))]:
    s=open(f,encoding='utf-8').read()
    s=re.sub(r'<section class="cw" data-draft id="poll".*?/\*POLL-END\*/</script>\n','',s,flags=re.S)
    k=next(x for x in ('<section class="cw rv-sec" id="reviews">','<section class="cw cw-dev" id="device">') if s.count(x)==1)
    s=s.replace(k,OUT+k); open(f,'w',encoding='utf-8').write(s)
print('poll ok')
