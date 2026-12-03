"""Render note cards in initial HTML, so links are available without JavaScript."""
from pathlib import Path
from html import escape
from datetime import datetime
from zoneinfo import ZoneInfo
import json,re
ROOT=Path(__file__).resolve().parents[1]
def render():
 data=json.loads((ROOT/'data/note-articles.json').read_text())
 cards=[]
 for a in data['articles'][:6]:
  if not a['url'].startswith('https://note.com/storevance/n/'):continue
  image=f'<img src="{escape(a["image"],quote=True)}" alt="" loading="lazy">' if a.get('image','').startswith('https://') else ''
  date=''
  if a.get('date'):
   d=datetime.fromisoformat(a['date']).astimezone(ZoneInfo('Asia/Tokyo'))
   date=f'<time datetime="{escape(a["date"],quote=True)}">{d:%Y/%m/%d}</time>'
  cards.append(f'<article class="column-card"><a href="{escape(a["url"],quote=True)}">{image}{date}<h3 lang="ja">{escape(a["title"])}</h3></a></article>')
 block='<!-- NOTE_ARTICLES_START --><div class="columns-grid">'+''.join(cards)+'</div><!-- NOTE_ARTICLES_END -->'
 for name in ['index.html','columns.html']:
  path=ROOT/name;s=path.read_text()
  s=re.sub(r'<!-- NOTE_ARTICLES_START -->.*?<!-- NOTE_ARTICLES_END -->',lambda _:block,s,flags=re.S)
  s=s.replace('<div class="columns-empty">','<div class="columns-empty" hidden>') if cards else s.replace('<div class="columns-empty" hidden>','<div class="columns-empty">')
  path.write_text(s)
if __name__=='__main__':render()
