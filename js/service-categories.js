(() => {
  const tablist = document.querySelector('.service-category-tabs');
  if (!tablist) return;
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  if (panels.some(panel => !panel)) return;
  function select(index, focus = false) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    if (focus) tabs[index].focus();
  }
  const media = matchMedia('(min-width:1001px), (max-width:600px)');
  const setOrientation = () => tablist.setAttribute('aria-orientation', media.matches ? 'vertical' : 'horizontal');
  setOrientation(); media.addEventListener('change', setOrientation);
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', event => {
      const vertical = tablist.getAttribute('aria-orientation') === 'vertical';
      let next;
      if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else if (event.key === (vertical ? 'ArrowDown' : 'ArrowRight')) next = (index + 1) % tabs.length;
      else if (event.key === (vertical ? 'ArrowUp' : 'ArrowLeft')) next = (index - 1 + tabs.length) % tabs.length;
      if (next !== undefined) { event.preventDefault(); select(next, true); }
    });
  });
  select(0);
  tablist.hidden = false;
  document.querySelector('.service-category-content').classList.add('is-interactive');
})();
