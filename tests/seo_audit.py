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

# Check the links in the body independently of the shared navigation.
from urllib.parse import parse_qs
topics = {
 '/ai-driven-development': 'System development',
 '/ai-office': 'AI Office',
 '/chatbot': 'Chatbot',
}
for filename in ('index.html','services.html','pricing.html'):
 source=(ROOT/filename).read_text().split('<main',1)[1].split('</main>',1)[0]
 links={d.get('href') for tag,d in Page(source).tags if tag=='a'}
 assert topics.keys() <= links, (filename,topics.keys()-links)
options={d.get('value') for tag,d in Page((ROOT/'contact.html').read_text()).tags if tag=='option'}
for path,topic in topics.items():
 url='https://storevance.com'+path
 assert url in urls and topic in options, path
 page=Page((ROOT/(path[1:]+'.html')).read_text())
 graph={node['@type']:node for node in page.schemas[0]['@graph']}
 service=graph['Service']
 assert graph['WebPage']['mainEntity']['@id']==service['@id'], path
 assert service['url']==url==graph['WebPage']['url'], path
 crumb=graph['BreadcrumbList']['itemListElement'][-1]
 assert crumb['item']==url and crumb['name']==service['name'], path
 contacts=[urlsplit(d['href']) for tag,d in page.tags if tag=='a' and d.get('href','').startswith('/contact')]
 assert contacts and all(parse_qs(u.query).get('topic')==[topic] for u in contacts), path
print('PASS: service entry points, schema references, breadcrumb names and consultation topics')
assert 'System development' in options and 'Products' not in options
service_ids={d.get('id') for _,d in Page((ROOT/'services.html').read_text()).tags}
assert {'development','excel','venture'} <= service_ids
home=(ROOT/'index.html').read_text()
examples=home.split('class="home-section sv-examples">')[1].split('</section>')[0]
assert examples.count('href="/contact?topic=System%20development"')==3
assert '詳しく見る' not in examples and 'products-section' not in home
assert 'data-mobile-cta-bar hidden' not in home and 'aria-labelledby="rates-heading"' in home
retired={'/fdpdm':'development','/system-development':'development','/columns/fdpdm':'development',
         '/solutions/excel':'excel','/new-business':'venture',
         '/products':'','/cases':'','/aio-llmo':''}
for path,fragment in retired.items():
 target='/ai-driven-development' if fragment=='development' else '/services'+('#'+fragment if fragment else '')
 assert f'{path} {target} 301' in (ROOT/'_redirects').read_text().splitlines()
 assert 'https://storevance.com'+path not in urls
for url in urls:
 name=urlsplit(url).path.strip('/') or 'index'
 page=Page((ROOT/(name+'.html')).read_text())
 links={urlsplit(d['href']).path for tag,d in page.tags if tag=='a' and 'href' in d}
 assert '/chatbot' in links and not links.intersection(retired),name
print('PASS: consolidated navigation and legacy redirects')
