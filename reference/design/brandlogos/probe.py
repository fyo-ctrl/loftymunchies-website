import re,sys,subprocess,urllib.parse
doms=sys.argv[1:]
for d in doms:
    url="https://"+d
    try:
        html=subprocess.run(["curl","-sL","-m","15","-A","Mozilla/5.0 (X11; Linux x86_64) Chrome/120","-w","\n%{url_effective} %{http_code}",url],capture_output=True,text=True).stdout
    except Exception as e:
        print(d,"ERR",e);continue
    tail=html.strip().splitlines()[-1] if html.strip() else ""
    cands=[]
    for m in re.finditer(r'<img[^>]+>',html,re.I):
        tag=m.group(0)
        if re.search(r'logo',tag,re.I):
            src=re.search(r'(?:data-src|src)=["\']([^"\']+)',tag)
            if src: cands.append(src.group(1))
    for m in re.finditer(r'(https?:)?//[^"\'\s>]*logo[^"\'\s>]*\.(svg|png|webp)',html,re.I):
        cands.append(m.group(0))
    seen=[];[seen.append(c) for c in cands if c not in seen]
    print("==",d,tail, len(html))
    for c in seen[:6]: print("   ",urllib.parse.urljoin(tail.split()[0] if tail else url,c))
