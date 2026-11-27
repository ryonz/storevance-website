(async () => {
  const section = document.querySelector('#columns');
  if (!section) return;
  try {
    const response = await fetch('data/note-articles.json');
    if (!response.ok) return;
    const data = await response.json();
    const grid = section.querySelector('.columns-grid');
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
      grid.append(card);
    }
    if (grid.children.length) section.querySelector('.columns-empty').hidden = true;
  } catch {
    // Keep the honest empty state and direct note link when data is unavailable.
  }
})();
