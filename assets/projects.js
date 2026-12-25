(() => {
  const group = document.querySelector('.filters');
  const cards = [...document.querySelectorAll('[data-topics]')];
  const choices = [...group.querySelectorAll('[data-tag]')];
  function select(tag) {
    choices.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tag === tag)));
    for (const card of cards) {
      card.hidden = tag !== 'all' && !card.dataset.topics.split(' ').includes(tag);
    }
    const count = cards.filter(c => !c.hidden).length;
    document.getElementById('result-count').textContent = count + ' projects shown';
  }
  choices.forEach(b => b.addEventListener('click', () => select(b.dataset.tag)));
  group.hidden = false;
})();
