"""Fetch public note RSS. Run from any directory; failures preserve existing data."""
import json
import os
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlparse
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime

ROOT = Path(__file__).resolve().parents[1]
FEED = 'https://note.com/storevance/rss'

def parse_feed(raw):
    channel = ET.fromstring(raw).find('channel')
    if channel is None:
        raise ValueError('RSS channel missing')
    articles = []
    for item in channel.findall('item'):
        url = (item.findtext('link') or '').strip()
        if not url.startswith('https://note.com/storevance/n/'):
            continue
        title = (item.findtext('title') or '').strip()
        if not title:
            continue
        image = ''
        for tag in ('{http://search.yahoo.com/mrss/}thumbnail', '{http://search.yahoo.com/mrss/}content'):
            el = item.find(tag)
            if el is not None:
                candidate = el.get('url') or el.text or ''
                if urlparse(candidate).scheme == 'https':
                    image = candidate
                    break
        date = ''
        try:
            date = parsedate_to_datetime(item.findtext('pubDate')).isoformat()
        except (ValueError, TypeError, AttributeError):
            pass
        articles.append(dict(title=title, url=url, image=image, date=date))
    return dict(account='https://note.com/storevance', articles=articles[:6])

def main():
    with urlopen(Request(FEED, headers={'User-Agent': 'STOREVANCE-Website/1.0'}), timeout=25) as response:
        data = parse_feed(response.read())
    target = ROOT / 'data/note-articles.json'
    target.parent.mkdir(exist_ok=True)
    rendered = json.dumps(data, ensure_ascii=False, indent=2) + '\n'
    if not target.exists() or target.read_text() != rendered:
        tmp = target.with_suffix('.tmp')
        tmp.write_text(rendered)
        os.replace(tmp, target)
    import runpy
    runpy.run_path(str(ROOT / "scripts/render-note.py"))["render"]()
    print(f"Synced {len(data['articles'])} articles")

if __name__ == '__main__':
    main()
