// The menu, the statement that lights up as it is read, the people who listen, the phone that follows the steps, and prices taken from the app itself.
{
const $ = (s) => document.querySelectorAll(s), root = document.documentElement; root.classList.add('js');
const open = $('.open')[0], menu = $('.menu')[0], set = (on) => { menu.classList.toggle('on', on); open.setAttribute('aria-expanded', on); };
open.onclick = () => set(!menu.classList.contains('on')); menu.addEventListener('click', () => set(false)); addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
for (const p of $('[data-light]')) p.innerHTML = p.textContent.split(' ').map((w) => `<span>${w}</span>`).join(' ');
const words = $('.state span'), scroll = () => { root.classList.toggle('scrolled', scrollY > 20); if (!words.length) return; const r = words[0].parentNode.getBoundingClientRect(), part = (innerHeight * 0.86 - r.top) / (r.height + innerHeight * 0.28); words.forEach((w, i) => w.classList.toggle('on', i / words.length < part)); };
addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', scroll); scroll();
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, seen = (el, f, part = 0.3) => new IntersectionObserver(([e]) => f(e.isIntersecting), { threshold: part }).observe(el);
// One person speaks and everybody else turns to them. A mouse nearby is listened to as well; a tap makes that person speak.
for (const box of $('.folk')) {
  const all = [...box.querySelectorAll('.who')], say = document.createElement('div'); say.className = 'bubble'; say.setAttribute('aria-hidden', 'true'); box.append(say);
  const mid = (w) => { const r = w.getBoundingClientRect(); return { x: r.left + r.width / 2, top: r.top }; };
  const listen = (x, but) => { for (const w of all) w.style.setProperty('--turn', w === but ? 0 : Math.max(-1, Math.min(1, (x - mid(w).x) / 260)).toFixed(2)); };
  let timer, last, on = false;
  const speak = (w) => { clearTimeout(timer); say.classList.remove('on'); for (const x of all) x.classList.remove('speaks');
    const b = box.getBoundingClientRect(), m = mid(w), wide = Math.min(b.right, innerWidth) - b.left; last = w; say.textContent = w.dataset.say; const size = say.offsetWidth, flip = m.x - b.left + size > wide - 8; say.classList.toggle('flip', flip);
    say.style.left = Math.max(8 - Math.min(b.left, 8), m.x - b.left + (flip ? 14 - size : -14)) + 'px'; say.style.top = m.top - b.top - say.offsetHeight - 8 + 'px';
    void say.offsetWidth; say.classList.add('on'); w.classList.add('speaks'); listen(m.x, w); timer = setTimeout(() => { say.classList.remove('on'); timer = setTimeout(next, 900); }, 2700); };
  const next = () => { if (calm) return; if (!on || document.hidden) { timer = setTimeout(next, 1500); return; } const can = all.filter((w) => { const { x } = mid(w); return w !== last && x > 50 && x < innerWidth - 50; }); if (can.length) speak(all.length === 2 ? can[0] : can[Math.floor(Math.random() * can.length)]); };
  box.addEventListener('click', (e) => { const w = e.target.closest('.who'); if (w) speak(w); });
  if (calm) continue;
  seen(box, (v) => { on = v; }); timer = setTimeout(next, 1600);
  let wait = 0; (box.closest('.hero') ?? box).addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || say.classList.contains('on') || e.timeStamp - wait < 90) return; wait = e.timeStamp; listen(e.clientX); });
}
for (const c of $('.card')) seen(c, (v) => v && c.classList.add('hi'), 0.6);
for (const box of $('[data-steps]')) { const li = [...box.querySelectorAll('.steps li')], img = [...box.querySelectorAll('.screens img')]; let i = 0, hand = false, on = false;
  const go = (n) => { i = n; li.forEach((x, k) => x.classList.toggle('on', k === n)); img.forEach((x, k) => x.classList.toggle('on', k === n)); };
  li.forEach((x, k) => x.addEventListener('click', () => { hand = true; go(k); })); if (calm) continue; seen(box.querySelector('.stage'), (v) => { on = v; }); setInterval(() => { if (on && !hand && !document.hidden) go((i + 1) % li.length); }, 3400); }
let share = 80; const price = document.getElementById('mine'), n = (x) => Number(x).toLocaleString('en-US'), gain = () => { if (!price) return; $('[data-price]')[0].textContent = n(price.value); $('[data-gain]')[0].textContent = n(Math.round(price.value * share / 100)); };
if (price) price.oninput = gain; gain();
// The publishable key is made to be public. Without an answer the usual numbers stay.
const cols = 'min_price,max_price,free_first,free_test,app_percent,booking_fee,personal_minutes,work_minutes';
fetch('https://kvzhbnmyydmrsonqxpxi.supabase.co/rest/v1/settings?select=' + cols, { headers: { apikey: 'sb_publishable_mMKziqXuD21TmznRy2fvow_lRJGXrJT' } }).then((r) => r.ok ? r.json() : []).then(([s]) => { if (!s) return;
  share = s.advisor_percent = 100 - s.app_percent; for (const e of $('[data-s]')) if (s[e.dataset.s] != null) e.textContent = n(s[e.dataset.s]);
  if (price) { price.min = s.min_price; price.max = s.max_price; gain(); } for (const e of $('[data-free]')) e.classList.toggle('on', s.free_test); }).catch(() => {});
}
