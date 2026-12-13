#!/usr/bin/env python3
"""Trim public XMLTV guides to Nova TV channels only (title+times).
Sources have no CORS, so this runs server-side (GitHub Actions daily)
and publishes a small epg.json the app fetches from the repo.
Only channels Nova carries; no descriptions/icons/pay channels."""
import urllib.request, gzip, json, re, unicodedata, datetime
import xml.etree.ElementTree as ET
SOURCES=["DO1","ES1","ALJAZEERA1"]
# Nova display name -> source channel id
MAP={
 "CDN 37":"Canal.37.de.República.Dominicana.(CDN).do",
 "Color Visión 9":"Canal.9.de.Color.Visión.(República.Dominicana).do",
 "Telemicro 5":"Canal.5.de.República.Dominicana.(Telemicro).do",
 "Telesistema 11":"Canal.Telesistema.11.(República.Dominicana).do",
 "RTVE 24 Horas":"Canal.24.horas.es",
 "Al Jazeera English":"AlJazeera.English.net",
 "Clan":"Clan.es","3CatInfo (TV3)":"3CatInfo.es",
}
def norm(s):
 s=unicodedata.normalize('NFKD',s or '').encode('ascii','ignore').decode().lower()
 return re.sub(r'[^a-z0-9]','',s)
def parse_time(s):
 m=re.match(r'(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})\s*([+-]\d{4})?',s or '')
 if not m:return 0
 dt=datetime.datetime(*[int(m.group(i)) for i in range(1,7)],tzinfo=datetime.timezone.utc)
 if m.group(7):
  sign=1 if m.group(7)[0]=='-' else -1
  dt+=sign*datetime.timedelta(hours=int(m.group(7)[1:3]),minutes=int(m.group(7)[3:5]))
 return int(dt.timestamp()*1000)
now=int(datetime.datetime.now(datetime.timezone.utc).timestamp()*1000)
horizon=now+48*3600*1000
wanted={v:k for k,v in MAP.items()}
out={}
for src in SOURCES:
 url=f"https://epgshare01.online/epgshare01/epg_ripper_{src}.xml.gz"
 req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0 NovaTV-EPG'})
 try:
  data=gzip.decompress(urllib.request.urlopen(req,timeout=60).read())
 except Exception as e:
  print(src,"failed",e);continue
 root=ET.fromstring(data)
 for p in root.findall('programme'):
  cid=p.get('channel')
  if cid not in wanted:continue
  start,stop=parse_time(p.get('start')),parse_time(p.get('stop'))
  title=(p.findtext('title') or '').strip()
  if not title or stop<now or start>horizon:continue
  out.setdefault(norm(wanted[cid]),[]).append({"s":start,"e":stop,"t":title})
for k in out:out[k]=sorted(out[k],key=lambda x:x['s'])[:80]
if not out:raise SystemExit("no EPG data; keeping previous file")
doc={"generated":now,"source":"epgshare01 (titles/times only)","channels":out}
open('epg.json','w').write(json.dumps(doc,ensure_ascii=False,separators=(',',':')))
print("channels",list(out.keys()))
