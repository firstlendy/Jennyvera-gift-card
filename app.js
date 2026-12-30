{
const C = window.GIFT, $ = i => document.getElementById(i), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, wait = ms => new Promise(r => setTimeout(r, ms));
const FILE = `${C.name}-Birthday-Wish.png`;
$$('[data-n]').forEach(e => e.textContent = C.name); $('ini').textContent = C.name[0];

/* ---------- memory: survives refresh, with a fallback when storage is blocked ---------- */
const mem = {}, box = {
  get(k) { try { const v = localStorage.getItem(k); if (v) return JSON.parse(v); } catch {} return mem[k] || null; },
  set(k, v) { mem[k] = v; try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch {} if (!v) delete mem[k]; }
};
const giftOf = r => r && C.gifts.find(g => g.id === r.id);
const sel = () => giftOf(box.get('bday-pick')) ? box.get('bday-pick') : null, lock = () => giftOf(box.get('bday-wish')) ? box.get('bday-wish') : null;

let now = null, busy = false, epoch = 0;

/* ---------- sky ---------- */
const sky = $('sky'), sc = sky.querySelector('canvas');
function stars() {
  const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2), x = sc.getContext('2d'); sc.width = w * d; sc.height = h * d; x.scale(d, d);
  for (let i = 0; i < w * h / 3200; i++) { x.globalAlpha = .12 + Math.random() * .6; x.fillStyle = i % 3 ? '#fff' : '#f3d59c'; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, .3 + Math.random() ** 4 * 1.3, 0, 7); x.fill(); }
}
stars(); let sw = innerWidth; addEventListener('resize', () => { if (innerWidth !== sw) { sw = innerWidth; stars(); } });
for (let i = 0; i < 34; i++) { const e = document.createElement('i'), s = 4 + Math.random() * 9; e.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${s}px;height:${s}px;--d:${-Math.random() * 5}s;--c:${i % 3 ? '#ffdf9e' : '#fff'}`; sky.append(e); }

/* ---------- lanterns (sunset theme only) ---------- */
function lantern(once) {
  const e = document.createElement('span'), i = new Image(), small = innerWidth < 700, t = Math.random(), t2 = once ? 11 + Math.random() * 9 : 34 + Math.random() * 30;
  const s = small ? 15 + t * 24 : 20 + t * 48, side = Math.random() < .5, mid = once && Math.random() < .25, x = mid ? 20 + Math.random() * 58 : side ? Math.random() * (small ? 16 : 24) : (small ? 78 : 74) + Math.random() * (small ? 16 : 22);
  e.className = once ? 'ln once' : 'ln'; e.style.cssText = `left:${x}%;--s:${s}px;--t:${t2}s;--d:${once ? Math.random() * 4 : -Math.random() * t2}s;--o:${mid ? .38 : .6 + t * .4};--y:${8 + Math.random() * 74}%`;
  i.src = 'assets/img/sunset/lantern.webp'; i.alt = ''; i.style.animationDelay = -Math.random() * 7 + 's'; e.append(i); sky.append(e);
  if (once) setTimeout(() => e.remove(), (t2 + 5) * 1000);
}
function petal(once) {
  const e = document.createElement('span'), i = new Image(), small = innerWidth < 700, t = Math.random(), secs = once ? 6 + Math.random() * 7 : 13 + Math.random() * 13;
  e.className = once ? 'pt once' : 'pt'; e.style.cssText = `left:${Math.random() * 100}%;--s:${(small ? 9 : 12) + t * (small ? 11 : 17)}px;--t:${secs}s;--d:${once ? Math.random() * 3.5 : -Math.random() * secs}s;--o:${.45 + t * .35};--x:${-12 + Math.random() * 24}vw;--f:${2.4 + Math.random() * 2.4}s;--y:${Math.random() * 95}%`;
  i.src = `assets/img/blossom/petal${1 + Math.floor(Math.random() * 3)}.webp`; i.alt = ''; e.append(i); sky.append(e);
  if (once) setTimeout(() => e.remove(), (secs + 4) * 1000);
}
const release = n => { if (!calm) for (let i = 0; i < n; i++) look === 'sunset' ? lantern(true) : look === 'blossom' && petal(true); };

/* ---------- themes ----------
   To add one: an entry in config.js, a folder of pictures in assets/img/<id>/, colours in style.css, a row here and in voucher.js. */
const LOOKS = {
  sunset:  { bar: '#241030', drift: lantern, few: 9, many: 14, sparks: ['#ffe2a4', '#f3c67c', '#fff3d3'], extra: () => [sized('sunset'), 'assets/img/sunset/lantern.webp'] },
  night:   { bar: '#070d28', sparks: ['#ffe2a4', '#f3c67c', '#fff3d3'], extra: () => [] },
  blossom: { bar: '#f5b6c4', drift: petal, few: 16, many: 30, sparks: ['#d8963c', '#e07c9c', '#c24f79'], extra: () => [sized('blossom'), 'assets/img/blossom/branch.webp', ...[1, 2, 3].map(i => `assets/img/blossom/petal${i}.webp`)] }
};
const sized = id => `assets/img/${id}/sky-${innerWidth / innerHeight <= .8 ? 'tall' : 'wide'}.webp`;
let look = document.documentElement.dataset.look;
const art = (n, t) => `assets/img/${t === 'night' ? '' : t + '/'}${n}.webp`, themed = $$('img[data-t]');
const fetched = t => Promise.all([...new Set(themed.map(i => art(i.dataset.t, t))), ...LOOKS[t].extra()].map(s => { const i = new Image(); i.src = s; return i.decode().catch(() => {}); }));
function dress(t) {
  look = t; document.documentElement.dataset.look = t; themed.forEach(i => i.src = art(i.dataset.t, t));
  document.querySelector('meta[name=theme-color]').content = LOOKS[t].bar;
  $$('#looks button').forEach(b => b.setAttribute('aria-checked', b.dataset.look === t)); $('lookb').firstElementChild.style.background = C.themes.find(x => x.id === t).dot; $('lookb').setAttribute('aria-label', 'Theme: ' + C.themes.find(x => x.id === t).name);
  if (t === 'blossom') $$('.br').forEach(i => i.src = 'assets/img/blossom/branch.webp');
  $$('.ln,.pt').forEach(e => e.remove()); const k = LOOKS[t]; if (k.drift) for (let i = 0; i < (innerWidth < 700 ? k.few : k.many); i++) k.drift();
}
let asked = look;
async function choose_look(t) {
  if (t === asked) return; asked = t; try { localStorage.setItem('bday-look', t); } catch {}
  await Promise.race([fetched(t), wait(2500)]); if (asked !== t || look === t) return;
  const rolling = now === 'film' && !$('vid').paused;            // never freeze the video for a fade
  if (document.startViewTransition && !calm && !rolling) await document.startViewTransition(() => dress(t)).updateCallbackDone; else dress(t);
  if (now === 'always') release(innerWidth < 700 ? 16 : 26);
  if (now === 'wish' && lock()) voucher();
}
const menu = $('looks'), lb = $('lookb'), openMenu = v => { menu.hidden = !v; lb.setAttribute('aria-expanded', v); if (v) menu.querySelector('[aria-checked=true]')?.focus({ preventScroll: true }); };
C.themes.forEach(x => { const b = document.createElement('button'), d = document.createElement('span'); b.setAttribute('role', 'menuitemradio'); b.dataset.look = x.id; d.className = 'dot'; d.style.background = x.dot; b.append(d, x.name); b.addEventListener('click', () => { openMenu(false); lb.focus({ preventScroll: true }); choose_look(x.id); }); menu.append(b); });
lb.addEventListener('click', () => openMenu(menu.hidden));
document.addEventListener('pointerdown', e => { if (!menu.hidden && !e.target.closest('#look')) openMenu(false); });
$('look').addEventListener('keydown', e => { if (menu.hidden) return; const l = [...menu.children], i = l.indexOf(document.activeElement); if (e.key === 'Escape') { openMenu(false); lb.focus(); } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); l[(i + (e.key === 'ArrowDown' ? 1 : l.length - 1)) % l.length].focus(); } });

/* ---------- particles ---------- */
const fx = $('fx'), fc = fx.getContext('2d'); let P = [], raf = 0, last = 0;
function tick(t) {
  const dt = Math.min(.04, (t - last) / 1000); last = t; fc.clearRect(0, 0, fx.width, fx.height); P = P.filter(p => (p.age += dt) < p.life && p.y < innerHeight + 30);
  const d = fx.width / innerWidth;
  for (const p of P) {
    if (p.age < 0) continue;
    p.vy += p.g * dt; p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt; p.x += (p.vx + Math.sin(p.age * p.wob + p.ph) * p.sway) * dt; p.y += p.vy * dt; p.r += p.vr * dt;
    fc.setTransform(d, 0, 0, d, p.x * d, p.y * d); fc.rotate(p.r); fc.globalAlpha = Math.min(1, p.age * 5) * Math.min(1, (p.life - p.age) * 1.5) * p.a; fc.fillStyle = p.c;
    if (p.k === 'c') fc.fillRect(-p.s / 2, -p.s * .3 * Math.abs(Math.cos(p.age * p.wob)), p.s, p.s * .6 * Math.abs(Math.cos(p.age * p.wob)) + .6);
    else if (p.k === 'h') { const s = p.s; fc.beginPath(); fc.moveTo(0, s * .85); fc.bezierCurveTo(-s * 1.5, -s * .2, -s * .7, -s * 1.15, 0, -s * .35); fc.bezierCurveTo(s * .7, -s * 1.15, s * 1.5, -s * .2, 0, s * .85); fc.fill(); }
    else { fc.beginPath(); fc.arc(0, 0, p.s, 0, 7); fc.fill(); fc.globalAlpha *= .25; fc.beginPath(); fc.arc(0, 0, p.s * 3, 0, 7); fc.fill(); }
  }
  fc.setTransform(1, 0, 0, 1, 0, 0); raf = P.length ? requestAnimationFrame(tick) : 0;
}
function spray(n, f) {
  if (calm) return;
  const d = Math.min(devicePixelRatio || 1, 2); fx.width = innerWidth * d; fx.height = innerHeight * d;
  for (let i = 0; i < n; i++) P.push({ k: 's', x: 0, y: 0, vx: 0, vy: 0, g: 0, drag: .4, wob: 3 + Math.random() * 5, ph: Math.random() * 7, sway: 14, r: Math.random() * 7, vr: 0, s: 2, a: 1, c: LOOKS[look].sparks[i % 3], life: 3, age: 0, ...f(i) });
  if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
}
const R = (a, b) => a + Math.random() * (b - a);
const confetti = () => spray(170, i => ({ k: 'c', x: R(0, innerWidth), y: R(-120, -10), vy: R(90, 230), g: 70, drag: .25, sway: 50, vr: R(-3, 3), s: R(7, 13), c: (look === 'blossom' ? ['#d99a45', '#d9557f', '#fff', '#c98a3a', '#f08aa6'] : ['#f0cb87', '#ffe7b5', '#f3aab4', '#d9a457', '#ffd3d6'])[i % 5], life: R(3, 4.5), age: -R(0, .8) }));
const burst = (el, n = 60, pw = 230) => { const b = el.getBoundingClientRect(); spray(n, () => { const a = R(0, 6.28), v = R(.2, 1) * pw; return { x: b.left + b.width / 2, y: b.top + b.height / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 1.3, g: 22, s: R(.8, 2.6), life: R(1.2, 2.8) }; }); };
const rise = (n, hearts) => spray(n, i => ({ k: hearts && i % 3 === 0 ? 'h' : 's', x: R(0, innerWidth), y: R(innerHeight * .5, innerHeight + 10), vy: -R(40, 130), sway: 24, s: hearts && i % 3 === 0 ? R(5, 11) : R(.8, 2.4), r: hearts && i % 3 === 0 ? R(-.4, .4) : 0, a: .85, c: hearts && i % 3 === 0 ? (look === 'blossom' ? ['#d2476f', '#e8809f'] : ['#f49aa8', '#f7bcc3'])[i % 2] : LOOKS[look].sparks[i % 3 % 2], life: R(3, 5), age: -R(0, 1.2) }));

/* ---------- scenes ---------- */
const SCENES = ['opening', 'surprise', 'letter', 'film', 'boutique', 'gallery', 'wish', 'finale', 'china', 'always'];
const guard = id => {
  if (!SCENES.includes(id)) return 'opening';
  if (id === 'gallery' && lock()) return 'wish';
  if (id === 'wish' && !lock() && !sel()) return 'gallery';
  return id;
};
async function show(id, quick) {
  const my = ++epoch, old = now && $(now), el = $(id); busy = true;
  if (old && old !== el) { if (now === 'film') $('vid').pause(); P.forEach(p => p.life = Math.min(p.life, p.age + .6)); old.classList.remove('on'); await wait(quick ? 200 : 520); if (my !== epoch) return false; }
  $$('.scene').forEach(s => { if (s !== el) { s.hidden = true; s.classList.remove('on'); } });
  now = id; prep[id]?.(); el.hidden = false; scrollTo(0, 0); el.offsetWidth; el.classList.add('on');
  [...el.querySelectorAll('h1')].find(h => h.offsetParent)?.focus({ preventScroll: true });
  enter[id]?.(); await wait(350); if (my === epoch) busy = false; return my === epoch;
}
let expected = null;
function go(id) { id = guard(id); if (location.hash.slice(1) !== id) { expected = id; location.hash = id; } return show(id); }
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h === expected) { expected = null; return; } expected = null; const id = guard(h); if (id !== h) history.replaceState(null, '', '#' + id); if (id !== now) show(id); });
async function interlude(id, next, ms = 2900) { if (!await show(id)) return; busy = true; const my = epoch; await wait(ms); if (my === epoch) await go(next); }
const tap = (id, f) => $(id).addEventListener('click', e => { if (busy) return; f(e); });
$$('[data-go]').forEach(b => b.addEventListener('click', () => { if (!busy) go(b.dataset.go); }));

const prep = {
  letter() { $('env').classList.remove('open'); },
  boutique() { $('shop').classList.remove('open', 'in2'); $('boutique').classList.remove('going'); $('enter').disabled = false; },
  gallery() { fateReset(); paint(); },
  wish() { wishView(); },
  china() { $('flightline').hidden = lock()?.id !== 'flight'; },
  film() { $('filmnext').classList.add('ghost'); if (!noVideo) $('play').hidden = false; }
};
const enter = {
  opening() { Score.loop('mystery'); },
  surprise() { Score.shot('flourish', { delay: calm ? 0 : .55, clear: .8, then: 'joy', thenAt: 5 / 6, thenFade: .5 }); setTimeout(() => now === 'surprise' && confetti(), 1100); },
  letter() { Score.loop('tender', 3); }, film() { Score.loop('tender', 2); },
  boutique() { Score.loop('mystery', 2); },
  'i-doors'() {}, gallery() { Score.loop('tender', 2); }, 'i-wish'() { Score.loop('tender', 2); },
  wish() { Score.loop('tender', 2); }, 'i-finale'() { Score.loop('mystery', 3); }, finale() { Score.loop('mystery', 2.5); },
  china() { Score.loop('china', 2); rise(46); release(10); },
  always() { Score.shot('love', { clear: 2.2 }); setTimeout(() => now === 'always' && rise(66, true), 700); release(innerWidth < 700 ? 26 : 40); }
};

/* ---------- chapter 1 ---------- */
$('flames').innerHTML = [[42.95, 20.14], [45.59, 20.38], [50, 20.47], [54.41, 20.38], [57.05, 20.14]].map(([x, y], i) => `<b class="flame" style="left:${x}%;top:${((y - 15) / .75 + 1.5).toFixed(2)}%;animation-delay:-${i * .37}s"></b>`).join('');
tap('yes', () => go('surprise'));
tap('notyet', () => { $('notyet').textContent = 'Pretty please? 🥺'; });

/* ---------- chapter 2 ---------- */
const vid = $('vid'); let noVideo = false;
tap('openletter', async () => { busy = true; $('env').classList.add('open'); Score.shot('chime'); burst($('env'), 50); await wait(calm ? 300 : 1750); go('film'); });
vid.addEventListener('error', () => { noVideo = true; vid.hidden = true; $('play').hidden = true; $('nov').hidden = false; $('nov').textContent = C.preview ? 'Your cartoon video goes here. It is still being finished.' : 'My message is taking a moment to arrive. Your surprises are just ahead, my love.'; $('filmnext').classList.remove('ghost'); });
vid.src = C.video;
$('play').addEventListener('click', () => vid.play().catch(() => { vid.controls = true; $('play').hidden = true; }));
vid.addEventListener('play', () => { $('play').hidden = true; vid.controls = true; Score.quiet(.7); });
const back = () => { if (now === 'film') Score.loop('tender', 2); };
vid.addEventListener('pause', back);
vid.addEventListener('ended', () => { $('filmnext').classList.remove('ghost'); back(); });

/* ---------- chapter 3 ---------- */
tap('enter', async () => {
  busy = true; $('enter').disabled = true; const my = epoch, shop = $('shop'), alive = () => my === epoch;
  Score.shot('doors', { clear: 1.2, then: 'tender', thenAt: 6, thenFade: 2.5 });
  if (calm) { await wait(300); return interlude('i-doors', 'gallery', 1800); }
  $('boutique').classList.add('going'); shop.classList.add('open');
  shop.scrollIntoView({ block: 'center', behavior: 'smooth' });
  for (let i = 0; i < 5; i++) setTimeout(() => alive() && burst(shop, 34, 330), 800 + i * 380);
  await wait(1700); if (!alive()) return; shop.classList.add('in2');
  await wait(1000); if (!alive()) return; $('flash').classList.add('on');
  await wait(850); $('flash').classList.remove('on'); if (!alive()) return;
  interlude('i-doors', 'gallery', 2300);
});

/* ---------- chapter 4 ---------- */
const pic = (g, cls = 'ph') => { const i = new Image(); i.className = cls; i.alt = g.alt; i.width = 1200; i.height = 900; i.addEventListener('error', () => { i.alt = g.name; }); i.src = g.img; return i; };
const fine = g => { const t = document.createElement('p'); t.className = 'terms'; t.textContent = g.terms; return t; };
C.gifts.forEach((g, i) => {
  const a = document.createElement('article'); a.className = 'card'; a.style.setProperty('--i', i); a.dataset.id = g.id;
  const d = document.createElement('div'), h = document.createElement('h2'), p = document.createElement('p'), s = document.createElement('div'), b = document.createElement('button');
  d.className = 'bd'; s.className = 'sp'; h.textContent = g.name; p.textContent = g.text; b.textContent = 'Choose This Gift ♡'; b.setAttribute('aria-label', 'Choose ' + g.name); b.setAttribute('aria-pressed', 'false');
  b.addEventListener('click', () => choose(g)); d.append(h, p); if (g.terms) d.append(fine(g)); d.append(s, b); a.append(pic(g), d); $('cards').append(a);
  const m = pic(g); m.alt = ''; $('mini').append(m);
});
const cards = () => $$('.card');
function paint() {
  const s = sel();
  cards().forEach(c => { const y = !!s && c.dataset.id === s.id, b = c.querySelector('button'); c.classList.toggle('sel', y); b.setAttribute('aria-pressed', y); b.textContent = y ? 'Your wish ♡' : 'Choose This Gift ♡'; });
  $('contw').hidden = !s; $('said').textContent = s ? 'A beautiful choice, my love. ❤️' : '';
}
function choose(g) { if (busy || spinning || lock()) return; fateReset(); box.set('bday-pick', { id: g.id, name: g.name, img: g.img, method: 'manual' }); paint(); Score.shot('chime'); burst(cards().find(c => c.dataset.id === g.id), 26, 260); }
tap('cont', () => { if (!spinning && sel()) interlude('i-wish', 'wish'); });
let spinning = false;
function fateReset() { spinning = false; $('mini').hidden = true; $('fres').textContent = ''; $('fate').hidden = false; $('fate').disabled = false; $('accept').hidden = $('again').hidden = true; $$('.lit').forEach(e => e.classList.remove('lit')); }
function draw3() { const b = new Uint8Array(1); do crypto.getRandomValues(b); while (b[0] >= 255); return b[0] % 3; }   // 0-254 is 85 x 3, so each gift is exactly 1/3
async function spin() {
  if (busy || spinning || lock()) return;
  const my = epoch, hit = draw3(), mini = [...$('mini').children], cs = cards();
  fateReset(); spinning = true; $('fate').disabled = true; box.set('bday-pick', null); paint(); $('mini').hidden = false; $('mini').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
  const light = i => { [mini, cs].forEach(l => l.forEach((e, k) => e.classList.toggle('lit', k === i))); };
  if (!calm) {
    const steps = 22, d = Array.from({ length: steps }, (_, i) => 85 + 330 * (i / (steps - 1)) ** 2.4), total = d.reduce((a, b) => a + b, 0);
    Score.loop('shuffle', .35); setTimeout(() => my === epoch && Score.shot('fate', { clear: .8, then: 'tender', thenAt: 3.4, thenFade: 2.5 }), total - 833);
    for (let i = 0; i < steps; i++) { light((hit - steps + 1 + i + 3 * steps) % 3); if (i % 3 === 0) burst(mini[(hit - steps + 1 + i + 3 * steps) % 3], 7, 130); await wait(d[i]); if (my !== epoch) return; }
  } else Score.shot('fate');
  light(hit); const g = C.gifts[hit]; box.set('bday-pick', { id: g.id, name: g.name, img: g.img, method: 'random' });
  cs[hit].classList.add('sel'); burst(mini[hit], 70, 300);
  const a = document.createElement('p'), h = document.createElement('h2'), e = document.createElement('em'); e.textContent = 'The stars have chosen for you, my love! ✨'; a.append(e); h.textContent = g.name; h.style.marginTop = '10px'; $('fres').replaceChildren(a, h); if (g.terms) $('fres').append(fine(g));
  $('fate').hidden = true; $('accept').hidden = $('again').hidden = false; spinning = false; $('accept').focus({ preventScroll: true }); $('fres').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
}
$('fate').addEventListener('click', spin); $('again').addEventListener('click', spin);
tap('accept', () => { if (sel()) interlude('i-wish', 'wish'); });

/* ---------- chapter 5 ---------- */
let blob = null, url = null, dls = null, worn = null;
if (window.claude?.use) window.claude.use('downloads').then(d => dls = d).catch(() => {});
function keep(b, t) { blob = b; worn = t; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(b); $('vimg').src = url; }
async function wishView() {
  const l = lock(), g = giftOf(l || sel()); if (!g) return;
  $('ask').hidden = !!l; $('sealed').hidden = !l; $('submit').disabled = $('change').disabled = false; $('submit').textContent = 'Submit My Birthday Wish 💌'; $('shnote').textContent = '';
  if (!l) { $('snote').textContent = 'Your choice becomes final after submission.'; $('pimg').src = g.img; $('pimg').alt = g.alt; $('pname').textContent = g.name; $('ptext').textContent = g.text; $('pterms').textContent = g.terms || ''; $('pterms').hidden = !g.terms; return; }
  $('vimg').alt = `Birthday voucher for ${C.name}: ${g.name}, wish confirmed`;
  voucher();
}
async function voucher() {
  const g = giftOf(lock()), t = look; if (!g || (blob && worn === t)) return;
  $('share').disabled = $('dl').disabled = true;
  try { const b = await Voucher.make(g, C.name, t); if (t === look) keep(b, t); }
  catch { if (!blob) $('shnote').textContent = 'Your wish is safely sealed, but the voucher picture didn’t load. Please refresh the page to try again.'; }
  if (t === look) $('share').disabled = $('dl').disabled = !blob;
}
tap('change', () => go('gallery'));
tap('submit', async () => {
  const s = sel(), g = giftOf(s); if (!g || lock()) return go(lock() ? 'wish' : 'gallery');
  busy = true; const my = epoch, t = look; $('submit').disabled = $('change').disabled = true; $('submit').textContent = 'Sealing your wish…'; $('snote').textContent = '';
  try {
    const [b] = await Promise.all([Voucher.make(g, C.name, t), (async () => { Score.shot('seal', { clear: 1.4, then: 'tender', thenAt: 7, thenFade: 2.5 }); $('pick').classList.add('seal'); burst($('pick'), 80, 340); await wait(calm ? 200 : 1450); })()]);
    if (my !== epoch) return;                                   // left the page mid-way: nothing is locked
    keep(b, t); box.set('bday-wish', { id: g.id, name: g.name, img: g.img, method: s.method, at: new Date().toISOString() });
    $('pick').classList.remove('seal'); $('wish').classList.remove('on'); await wait(450); if (my !== epoch) return;
    wishView(); scrollTo(0, 0); $('wish').classList.add('on'); $('sealed').querySelector('h1').focus({ preventScroll: true }); await wait(300); rise(40);
  } catch { $('pick').classList.remove('seal'); $('submit').disabled = $('change').disabled = false; $('submit').textContent = 'Try Again 💌'; $('snote').textContent = 'The magic slipped for a moment. Your gift is still chosen, so please try once more.'; }
  busy = false;
});
async function save() {
  if (!blob) return;
  if (window.claude?.use) { if (!dls) { $('shnote').textContent = 'Saving isn’t available in this view. Press and hold the voucher to save it.'; return; } try { await dls.save({ filename: FILE, data: blob }); } catch { $('shnote').textContent = 'The download was cancelled. Your voucher is still here.'; } return; }
  const a = document.createElement('a'); a.href = url; a.download = FILE; document.body.append(a); a.click(); a.remove();
  $('shnote').textContent = 'If the download doesn’t start, press and hold the voucher to save it.';
}
$('dl').addEventListener('click', save);
$('share').addEventListener('click', async () => {
  if (!blob) return; const f = new File([blob], FILE, { type: 'image/png' }); let can = false; try { can = !!navigator.share && navigator.canShare?.({ files: [f] }); } catch {}
  if (can) try { await navigator.share({ files: [f] }); $('shnote').textContent = 'Welcome back, my love. You can share it again any time.'; return; }
    catch (e) { if (e.name === 'AbortError') { $('shnote').textContent = 'No rush. Your voucher is safe here whenever you’re ready.'; return; } }
  await save(); if (!$('shnote').textContent.startsWith('Sav')) $('shnote').textContent = 'This browser can’t share pictures directly. Save the voucher, then send it to me on WhatsApp. ♡';
});
tap('tofin', () => interlude('i-finale', 'finale', 3200));

/* ---------- chapter 6 ---------- */
tap('relive', () => go('finale'));

/* ---------- music ---------- */
const mb = $('music'), label = () => { mb.setAttribute('aria-pressed', Score.on); mb.setAttribute('aria-label', Score.on ? 'Music on. Turn off' : 'Music off. Turn on'); mb.lastElementChild.textContent = Score.on ? 'Music on' : 'Music off'; };
label(); mb.addEventListener('click', () => { Score.set(!Score.on); label(); });
for (const e of ['pointerup', 'keydown', 'touchend']) addEventListener(e, () => Score.start(), true);

/* ---------- preview tools, never shown in the real gift ---------- */
if (C.preview) {
  $('pv').hidden = false; const names = ['Opening', 'Birthday reveal', 'Envelope', '2 · Video', '3 · Boutique', '4 · Gifts', '5 · Wish', '6 · Finale', '6 · China', '6 · Love'];
  $('jump').append(new Option('Jump to…', ''), ...SCENES.map((s, i) => new Option(names[i], s)));
  $('jump').addEventListener('change', e => { const v = e.target.value; e.target.value = ''; if (v) go(v); });
  $('reset').addEventListener('click', () => { box.set('bday-wish', null); box.set('bday-pick', null); blob = null; now === 'opening' ? show('opening') : go('opening'); });
}
dress(look); setTimeout(async () => { for (const x of C.themes) if (x.id !== look) await fetched(x.id); }, 6000);
const first = guard(location.hash.slice(1)); if (location.hash && location.hash.slice(1) !== first) history.replaceState(null, '', '#' + first); show(first, true);
}
