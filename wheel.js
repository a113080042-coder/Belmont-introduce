(() => {
  const box = document.querySelector('.gallery');
  const dial = box.querySelector('.dial');
  const ring = box.querySelector('.ring');
  const select = box.querySelector('select');
  const items = Array.from(select.options);
  const count = items.length;
  const wrap = i => (i % count + count) % count;
  const path = item => './whips/' + item.value + '.webp';
  let position = 0;
  const slots = Array.from({length: 6}, (_, i) => {
    const slot = document.createElement('img');
    slot.alt = '';
    slot.style.setProperty('--angle', i * 60 + 'deg');
    ring.append(slot);
    return slot;
  });
  function show(step) {
    position += step;
    const index = wrap(position);
    const item = items[index];
    const [title, version] = item.text.split(' ／ ');
    select.selectedIndex = index;
    ring.style.setProperty('--spin', -position * 60 + 'deg');
    slots.forEach((slot, i) => {
      const offset = wrap(i - position + 2) % 6 - 2;
      slot.dataset.offset = offset;
      slot.classList.toggle('selected', !offset);
      slot.src = path(items[wrap(position + offset)]);
    });
    const art = box.querySelector('.focus-art');
    art.src = path(item);
    art.alt = title + '，' + version;
    box.querySelector('small').textContent = String(index + 1).padStart(2,'0') + ' / ' + count;
    box.querySelector('strong').textContent = '《' + title + '》';
    box.querySelector('.dial-controls span').textContent = version;
    box.querySelector('.credits a').href = item.dataset.source;
  }
  box.querySelectorAll('button').forEach((btn,i) => btn.onclick = () => show(i ? 1 : -1));
  select.onchange = () => {
    const diff = wrap(select.selectedIndex - position);
    show(diff > count/2 ? diff-count : diff);
  };
  dial.onkeydown = e => {
    if (['ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault();
      show(e.key === 'ArrowLeft' ? -1 : 1);
    }
  };
  let start;
  dial.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return;
    start = {x:e.clientX, y:e.clientY, step:Number(e.target.dataset.offset || 0)};
    dial.setPointerCapture(e.pointerId);
  };
  dial.onpointercancel = () => start = null;
  dial.onpointerup = e => {
    if (!start || !e.isPrimary) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 24) show(dx < 0 ? 1 : -1);
    else if (Math.abs(dy) < 12) show(start.step);
    start = null;
  };
  show(0);
})();
