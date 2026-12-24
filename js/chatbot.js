const topics = document.querySelectorAll('.cb-picks button');
topics.forEach(button => button.addEventListener('click', () => {
  topics.forEach(topic => {
    const selected = topic === button;
    topic.setAttribute('aria-pressed', String(selected));
    document.getElementById(topic.getAttribute('aria-controls')).hidden = !selected;
  });
}));
