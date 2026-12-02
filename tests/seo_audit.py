"""Validate crawlable page metadata, schemas, local links and note fallback."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import json, xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]
class Page(HTMLParser):
 def __init__(self,text):
  super().__init__();self.tags=[];self.script=False;self.content='';self.schemas=[];self.feed(text)
 def handle_starttag(self,tag,attrs):
  attrs=dict(attrs);self.tags.append((tag,attrs))
  if tag=='script' and attrs.get('type')=='application/ld+json':self.script=True
 def handle_data(self,data):
  if self.script:self.content+=data
 def handle_endtag(self,tag):
  if tag=='script' and self.script:self.schemas.append(json.loads(self.content));self.content='';self.script=False
urls=[x.text for x in ET.parse(ROOT/'sitemap.xml').findall('.//{*}loc')]
assert len(urls)==len(set(urls))
for url in urls:
 path=urlsplit(url).path
 file=ROOT/('index.html' if path=='/' else path.lstrip('/')+'.html')
 page=Page(file.read_text())
 assert sum(t=='h1' for t,d in page.tags)==1,file
 assert [d['href'] for t,d in page.tags if t=='link' and d.get('rel')=='canonical']==[url],file
 assert any(d.get('name')=='description' and d.get('content') for t,d in page.tags),file
 assert page.schemas,file
 for t,d in page.tags:
  value=d.get('src') or (d.get('href') if t in ('a','link') else None)
  if not value or not value.startswith('/') or value.startswith('//'):continue
  p=unquote(urlsplit(value).path)
  target=ROOT/('index.html' if p=='/' else p.lstrip('/'))
  if not target.suffix:target=target.with_suffix('.html')
  assert target.exists(),(file,value)
for name in ('index.html','columns.html'):
 text=(ROOT/name).read_text();assert 'NOTE_ARTICLES_START' in text
 assert text.count('class="column-card"')>=1
for name in ('404.html','pages/thanks.html'):
 assert 'noindex' in (ROOT/name).read_text()
assert '<html' not in (ROOT/'robots.txt').read_text()
print(f'PASS: {len(urls)} canonical pages, metadata, JSON-LD, local assets/links, static note cards, noindex')
