import re,html,json,os,subprocess,time,random,sys,statistics as st
UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
OWN={'hepsiburada','trendyol','amazon türkiye','idefix','mediamarkt','teknosa','vatan bilgisayar','vatanbilgisayar.com','itopya','itopya.com','incehesap.com','incehesap','sinerji bilgisayar','sinerji.gen.tr','gaming.gen.tr','gamegaraj','gamegaraj.com','qp.com.tr','inventus.com.tr','tebilon.com','n11','pazarama','pttavm','çiçeksepeti','koçtaş','beymen'}
MARKET={'hepsiburada','trendyol','amazon türkiye','idefix','n11','pazarama','pttavm','çiçeksepeti','mediamarkt pazaryeri'}
GOODSUB=re.compile(r'incehesap|itopya|vatan|sinerji|gaming\.?gen|gamegaraj|teknosa|mediamarkt|media markt|tebilon|qp\b|inventus|amazon|hepsiburada|trendyol|idefix|pckolik|gamemar|teknobiyotik|kuralay',re.I)
def parse(h):
    m=re.search(r'<ul[^>]*id="PL"[^>]*>(.*?)</ul>',h,re.S); out=[]
    if m:
        for li in re.findall(r'<li.*?</li>',m.group(1),re.S):
            p=re.search(r'class="pt_v8[^"]*">\s*([\d\.]+)<i>,(\d\d)',li)
            if not p: continue
            v=re.search(r'class="v_v8">(.*?)</span>\s*(?:<span class="rcm|</span>)',li,re.S); raw=v.group(1) if v else ''
            store=re.search(r'<img[^>]*alt="([^"]+)"',raw); b=re.search(r'<b>([^<]+)</b>',raw); sub=re.search(r'/>\s*/\s*([^<]+)',raw)
            s=(store.group(1) if store else (b.group(1) if b else '?')).strip(); su=html.unescape(sub.group(1)).strip() if sub else ''
            sl=s.lower()
            tr = (sl in MARKET and (not su or GOODSUB.search(su))) or (sl not in MARKET and sl in OWN) or (sl not in MARKET and GOODSUB.search(s) is not None)
            out.append([float(p.group(1).replace('.','')+'.'+p.group(2)),s,su,1 if tr else 0])
    n=re.search(r'"offerCount"\s*:\s*"?(\d+)',h)
    return {'o':sorted(out),'n':int(n.group(1)) if n else len(out)}
CACHE=None  # klasör verilirse aynı çalıştırmada tekrar indirmez
def fetch(cat,q):
    f=os.path.join(CACHE,f'{q}.json') if CACHE else None
    if f and os.path.exists(f): return json.load(open(f))
    h=subprocess.run(["curl","-sL","-A",UA,"-H","Accept-Language: tr","-m","30",f"https://www.akakce.com/{cat}/en-ucuz-x-fiyati,{q}.html"],capture_output=True).stdout.decode('utf8','ignore'); time.sleep(0.25+random.random()*0.35)
    if len(h)<30000: return None
    d=parse(h)
    if f: json.dump(d,open(f,'w'),ensure_ascii=False)
    return d
def price(d):
    o=d['o']
    if not o: return None
    t=[x[0] for x in o if x[3]]
    if t: return st.median(t[:3]),1,len(o)
    if d['n']>len(o): return o[-1][0],0,len(o)          # güvenilir satıcı ilk sayfada yok: listenin en pahalısı
    return st.median([x[0] for x in o]),0,len(o)
