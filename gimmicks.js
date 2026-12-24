// capsule machine messages: edit freely
const FORTUNES = ['today you get the biggest slice ♡', 'a lucky year is loading…', 'coupon: one snack of your choice', 'your level went up!', 'coupon: you pick the next game', 'a wish is on its way ✦'];

(() => {
  const section = (cls, title) => {
    const s = el('section', 'toy ' + cls);
    if (title) s.append(el('h3', '', title));
    document.body.insertBefore(s, $('#music'));
    return s;
  };

  // 1. spinning photo carousel
  const stage = section('ringbox', 'Memory carousel').appendChild(el('div', 'stage'));
  const ring = stage.appendChild(el('div', 'ring'));
  const count = Math.max(3, Math.min(PHOTO_COUNT, 8));
  let angle = 0, drag = null, moved = 0;
  for (let i = 0; i < count; i++) {
    const item = el('div', 'item', '♡'), img = el('img');
    img.draggable = false;
    img.alt = `memory ${i + 1}`;
    item.style.transform = `rotateY(${i * 360 / count}deg) translateZ(150px)`;
    load(img, `photos/${i + 1}`, () => item.replaceChildren(img), () => {});
    ring.append(item);
  }
  stage.onpointerdown = e => { drag = e.clientX; moved = 0; };
  addEventListener('pointermove', e => {
    if (drag === null) return;
    angle += (e.clientX - drag) * .5;
    moved += Math.abs(e.clientX - drag);
    drag = e.clientX;
  });
  addEventListener('pointerup', e => {
    const img = drag !== null && moved < 6 && e.target.closest('.item')?.querySelector('img');
    drag = null;
    if (img) { $('#full').src = img.src; $('#vname').textContent = img.alt; $('#viewer').showModal(); }
  });
  addEventListener('pointercancel', () => drag = null);
  (function spin() {
    if (drag === null && !calm) angle += .2;
    ring.style.transform = `translateZ(-150px) rotateX(-6deg) rotateY(${angle}deg)`;
    requestAnimationFrame(spin);
  })();

  // 2. capsule machine
  const gacha = section('gacha', 'Wish machine');
  const globe = gacha.appendChild(el('div', 'globe'));
  for (let i = 0; i < 14; i++) {
    const c = globe.appendChild(el('i'));
    c.style.cssText = `left:${12 + (i % 5) * 29 + (i % 2) * 8}px;bottom:${6 + Math.floor(i / 5) * 28}px;--c:${['#ffa9cd', '#e9ddf5', '#d96b98'][i % 3]}`;
  }
  const crank = gacha.appendChild(el('button', 'crank', 'turn ↻'));
  const slip = gacha.appendChild(el('p', 'slip'));
  slip.setAttribute('aria-live', 'polite');
  let next = 0;
  crank.onclick = () => {
    crank.disabled = true;
    slip.className = 'slip';
    globe.classList.add('shake');
    setTimeout(() => {
      globe.classList.remove('shake');
      slip.textContent = FORTUNES[next++ % FORTUNES.length];
      slip.className = 'slip show';
      const r = slip.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top, 18);
      crank.disabled = false;
    }, 900);
  };

  // 3. thick 3D heart
  const gem = section('gem').appendChild(el('button', 'heart3d'));
  gem.setAttribute('aria-label', 'Tap the heart');
  for (let i = 0; i < 12; i++) {
    const layer = el('img');
    layer.src = 'assets/deco/heart.svg'; layer.alt = '';
    layer.style.transform = `translateZ(${(i - 6) * 3}px)`;
    if (i > 0 && i < 11) layer.style.filter = 'brightness(.75)';
    gem.append(layer);
  }
  gem.onclick = () => {
    const r = gem.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 50);
  };

  // 4. depth that follows the mouse
  if (!calm) addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    [['.wing', 18], ['.topbow', 26], ['.mascot', 14], ['.sticker', 30], ['#sky', -40]].forEach(([sel, d]) =>
      document.querySelectorAll(sel).forEach(n => n.style.translate = `${x * d}px ${y * d}px`));
  });
})();
