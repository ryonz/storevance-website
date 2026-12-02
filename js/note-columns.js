(async () => {
  const section = document.querySelector('#columns');
  if (!section) return;
  try {
    // Article sync commits can update independently of a Pages deployment.
    // Fall back to the bundled snapshot if the public feed is unavailable.
    let data;
    for (const source of [
      'https://raw.githubusercontent.com/ryonz/storevance-website/main/data/note-articles.json',
      '/data/note-articles.json'
    ]) {
      try {
        const response = await fetch(source, {cache: 'no-store', signal: AbortSignal.timeout(8000)});
        if (!response.ok) throw new Error('Feed request failed');
        const candidate = await response.json();
        if (!Array.isArray(candidate.articles)) throw new Error('Invalid feed');
        data = candidate;
        break;
      } catch { /* Try the local snapshot. */ }
    }
    if (!data) return;
    const grid = section.querySelector('.columns-grid');
    const fragment = document.createDocumentFragment();
    for (const article of (data.articles || []).slice(0, 3)) {
      if (typeof article.title !== 'string' || !/^https:\/\/note\.com\/storevance\/n\/[^/?#]+$/.test(article.url)) continue;
      const card = document.createElement('article');
      card.className = 'column-card';
      const link = document.createElement('a');
      link.href = article.url;
      if (typeof article.image === 'string' && article.image.startsWith('https://')) {
        const img = document.createElement('img');
        img.src = article.image;
        img.alt = '';
        img.loading = 'lazy';
        img.addEventListener('error', () => img.remove());
        link.append(img);
      }
      if (article.date && !Number.isNaN(Date.parse(article.date))) {
        const date = document.createElement('time');
        date.dateTime = article.date;
        date.textContent = new Intl.DateTimeFormat('ja-JP', {year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Asia/Tokyo'}).format(new Date(article.date));
        link.append(date);
      }
      const title = document.createElement('h3');
      title.lang = 'ja';
      title.textContent = article.title;
      link.append(title);
      card.append(link);
      fragment.append(card);
    }
    if (fragment.children.length) grid.replaceChildren(fragment);
    const empty = section.querySelector('.columns-empty');
    if (empty && grid.children.length) empty.hidden = true;
  } catch {
    // Keep the honest empty state and direct note link when data is unavailable.
  }
})();
