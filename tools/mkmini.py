import re,sys,subprocess
S,R=sys.argv[1:3]
subprocess.run(['python3','buildlang.py',S+'/mini2/index.html',R+'/mini/index.html',R+'/mini/index.html'],check=True,cwd=__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
f=R+'/mini/index.html';s=open(f,encoding='utf-8').read()
if 'noindex' not in s: s=re.sub(r'(<link rel="canonical"[^>]*>)',r'\1<meta name="robots" content="noindex">',s,1)
s=re.sub(r'<title>[^<]*</title>','<title>Time Keeper Mini · test</title>',s,1)
s=re.sub(r'(["\'(])img/',r'\1/img/',s)
s=s.replace("'image/*':'../video/*'","'image/*':'video/*'").replace("'image/*':'/video/*'","'image/*':'video/*'")
s=s.replace('href="tk-icon','href="/tk-icon')  # the icons lie in the root of the site
s=re.sub(r'''(['"])(privacy|owners)\.html''',r'\1/\2.html',s)
open(f,'w',encoding='utf-8').write(s)
print('TK-EMU' in s, 'noindex' in s, '$96' in s)
