(() => {
  const selector = document.querySelector('.ao-select');
  const table = document.getElementById('ao-table');
  const buttons = [...selector.querySelectorAll('button')];
  function showPlan(index) {
    table.dataset.plan = index + 2;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => showPlan(i)));
  showPlan(0);
  selector.hidden = false;
})();
