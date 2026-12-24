// ============ SAM, EDIT THIS PART ============
const CREDITS = `made for Ashi
with love, from Sam ♡

every page here is just for you.
tap to turn it.`;

// Paste your whole paragraph between the backticks. It splits into pages by itself.
const PARAGRAPH = `Dear Ashi, this is where my paragraph will go. Replace these words with yours. Each tap reveals a little more. Take as many sentences as you like.`;

const PHOTO_COUNT = 12;      // photos/1.png, photos/2.jpg, ...
const STICKER_COUNT = 4;     // optional: stickers/1.png ... stickers/4.png
const CHARS_PER_PAGE = 180;  // bigger = more text on each page
// backs of the three guest cards, then the note inside the gift
const FRIENDS = ['happy birthday!', 'make a big wish ♡', 'save me some cake!'];
const GIFT = 'a big hug from Sam ♡';
// =============================================

const $ = s => document.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const book = $('#book'), page = $('#page'), paper = $('#paper');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// a line with only --- forces a new page
const chunks = [];
for (const part of PARAGRAPH.split(/^\s*---\s*$/m)) {
  let text = '';
  for (const s of part.trim().match(/[\s\S]+?(?:[.!?…]+\s*|$)/g) || []) {
    if (text && (text + s).length > CHARS_PER_PAGE) { chunks.push(text); text = ''; }
    text += s;
  }
  if (text) chunks.push(text);
}
const END = chunks.length + 1;
let at = -1, busy = false;

// try several file types; call fail() if none exist
function load(img, base, ok, fail) {
  const types = ['png', 'jpg', 'jpeg', 'webp', 'PNG', 'JPG'];
  let i = 0;
  img.onload = ok;
  img.onerror = () => ++i < types.length ? img.src = `${base}.${types[i]}` : fail();
  img.src = `${base}.${types[0]}`;
}

function build(i) {
  const sheet = el('div', 'sheet' + (i < END ? ' center' : ''));
  if (i === 0) sheet.append(el('div', 'letter', CREDITS));
  else if (i < END) sheet.append(el('div', 'letter', chunks[i - 1].trim()));
  else {
    const wall = el('div', 'wall');
    for (let n = 1; n <= PHOTO_COUNT; n++) {
      const card = el('button', 'polaroid');
      const tilt = (n * 47) % 17 - 8;
      card.style.cssText = `--r:${tilt}deg;--t:${-tilt}deg;--x:${(n * 29) % 13 - 6}px;--y:${(n * 53) % 25 - 12}px`;
      const frame = el('span', 'frame', '♡'), img = el('img');
      img.alt = `memory ${n}`;
      load(img, `photos/${n}`, () => frame.replaceChildren(img), () => {});
      card.append(frame, el('span', '', `memory ${n} ♡`));
      card.onclick = () => {
        if (!frame.contains(img)) return;
        $('#full').src = img.src;
        $('#vname').textContent = `memory_${n}`;
        $('#viewer').showModal();
      };
      wall.append(card);
    }
    const cake = el('button', 'cake');
    const label = el('small', '', 'make a wish, then tap the cake');
    cake.append(el('i'), label);
    cake.onclick = () => { label.textContent = 'happy birthday, Ashi! ♡'; burst(innerWidth / 2, innerHeight / 2, 60); };
    sheet.append(el('h2', '', 'our memories'), el('p', 'center', 'scroll down ↓ tap a photo'), wall, cake);
  }
  return sheet;
}

function ui() {
  $('#nav').hidden = at < 0;
  book.classList.toggle('closed', at < 0);
  book.classList.toggle('wide', at === END);
  $('#count').textContent = `${at + 1} / ${END + 1}`;
  $('#next').disabled = at === END;
}

function go(to) {
  if (busy || to < -1 || to > END) return;
  const forward = to > at, from = at;
  at = to;
  if (to < 0) { ui(); return; }
  if (from < 0) { page.replaceChildren(build(to)); ui(); burst(innerWidth / 2, innerHeight / 2, 30); return; }
  if (calm) { page.replaceChildren(build(to)); ui(); return; }
  busy = true;
  const leaf = el('div', 'leaf');
  leaf.append(forward ? page.firstChild.cloneNode(true) : build(to));
  book.append(leaf);
  if (forward) page.replaceChildren(build(to));
  const frames = [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-110deg)', opacity: .2 }];
  leaf.animate(forward ? frames : frames.reverse(), { duration: 650, easing: 'ease-in-out', fill: 'forwards' }).onfinish = () => {
    if (!forward) page.replaceChildren(build(to));
    leaf.remove(); busy = false;
  };
  ui();
}

$('#cover').onclick = () => go(0);
$('#next').onclick = () => go(at + 1);
$('#back').onclick = () => go(at - 1);
paper.onclick = e => { if (at < END && !e.target.closest('button')) go(at + 1); };
addEventListener('keydown', e => {
  if ($('#viewer').open) return;
  if (e.key === 'ArrowRight') go(at + 1);
  if (e.key === 'ArrowLeft') go(at - 1);
});
$('#close').onclick = () => $('#viewer').close();
$('#viewer').onclick = e => { if (e.target.id === 'viewer') e.target.close(); };

// sparkles, floating hearts, stickers, music
const SHAPES = ['heart', 'star', 'bow', 'berry'];
const pick = () => SHAPES[Math.random() * SHAPES.length | 0];
function deco(cls) { const i = el('img', cls); i.src = `assets/deco/${pick()}.svg`; i.alt = ''; return i; }
function spark(x, y, spread) {
  const s = deco('spark');
  s.style.cssText = `left:${x}px;top:${y}px;--dx:${(Math.random() - .5) * spread}px;--dy:${(Math.random() - .3) * spread}px`;
  ($('#viewer').open ? $('#viewer') : document.body).append(s);
  setTimeout(() => s.remove(), 900);
}
function burst(x, y, n) { for (let i = 0; i < n; i++) spark(x, y, 450); }
let last = 0;
addEventListener('pointermove', e => { if (Date.now() - last > 70) { last = Date.now(); spark(e.clientX, e.clientY, 40); } });
addEventListener('pointerdown', e => { for (let i = 0; i < 5; i++) spark(e.clientX, e.clientY, 90); });

for (let i = 0; i < 18; i++) {
  const f = deco('float');
  f.style.cssText = `left:${Math.random() * 100}%;width:${14 + Math.random() * 26}px;animation-duration:${9 + Math.random() * 12}s;animation-delay:-${Math.random() * 20}s`;
  $('#sky').append(f);
}

function sticker(node, x, y) {
  node.classList.add('sticker');
  node.style.left = x + '%'; node.style.top = y + '%';
  node.draggable = false;
  node.onpointerdown = e => {
    node.setPointerCapture(e.pointerId);
    const dx = e.clientX - node.offsetLeft, dy = e.clientY - node.offsetTop;
    node.onpointermove = m => { node.style.left = m.clientX - dx + 'px'; node.style.top = m.clientY - dy + 'px'; };
    node.onpointerup = node.onpointercancel = () => node.onpointermove = null;
  };
  $('#stickers').append(node);
}
const spots = [[3, 40], [78, 34], [12, 85], [72, 82]];
for (let n = 1; n <= STICKER_COUNT; n++) {
  const img = el('img'); img.alt = '';
  load(img, `stickers/${n}`, () => sticker(img, ...spots[(n - 1) % 4]), () => {});
}

const song = $('#song'), music = $('#music');
song.onloadedmetadata = () => music.hidden = false;
music.onclick = () => { song.paused ? song.play() : song.pause(); };
song.onplay = () => music.textContent = '♫ pause';
song.onpause = () => music.textContent = '♫ play';

// picture slots: save an image as assets/NAME.png (or .jpg)
document.querySelectorAll('[data-slot]').forEach(box => {
  const name = box.dataset.slot, img = el('img'); img.alt = '';
  box.textContent = `${name}.png`;
  load(img, `assets/${name}`, () => { box.replaceChildren(img); box.classList.add('filled'); }, () => {});
});
const bg = new Image();
load(bg, 'assets/background', () => document.body.style.backgroundImage = `linear-gradient(#ffe3edaa,#ffc6dcaa),url("${bg.src}")`, () => {});
new MutationObserver(() => document.body.classList.toggle('reading', book.classList.contains('wide')))
  .observe(book, { attributeFilter: ['class'] });

// guest cards, gift, 3D tilt
document.querySelectorAll('.flip').forEach((card, i) => {
  card.querySelector('.back').textContent = FRIENDS[i];
  card.onclick = () => card.classList.toggle('flipped');
});
$('.secret').textContent = GIFT;
$('.gift').onclick = e => {
  if (e.currentTarget.classList.toggle('open')) burst(e.clientX || innerWidth / 2, e.clientY || innerHeight / 2, 25);
};
if (!calm) document.querySelectorAll('#book, .tilt, .win, .console, .card').forEach(box => {
  const max = box.id === 'book' ? 9 : 14;
  box.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || box.classList.contains('wide')) return box.style.transform = '';
    const r = box.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    box.style.transform = `perspective(900px) rotateY(${x * max}deg) rotateX(${-y * max}deg)`;
  });
  box.addEventListener('pointerleave', () => box.style.transform = '');
});
$('#next').addEventListener('click', () => { if (book.classList.contains('wide')) book.style.transform = ''; });
