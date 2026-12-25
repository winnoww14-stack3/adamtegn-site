// Small things only: the menu, the statement that lights up as it is read, and prices taken from the app itself.
{
const $ = (s) => document.querySelectorAll(s), root = document.documentElement; root.classList.add('js');
const open = $('.open')[0], menu = $('.menu')[0], set = (on) => { menu.classList.toggle('on', on); open.setAttribute('aria-expanded', on); };
open.onclick = () => set(!menu.classList.contains('on')); menu.addEventListener('click', () => set(false)); addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
for (const p of $('[data-light]')) p.innerHTML = p.textContent.split(' ').map((w) => `<span>${w}</span>`).join(' ');
const words = $('.state span'), scroll = () => { root.classList.toggle('scrolled', scrollY > 20); if (!words.length) return; const r = words[0].parentNode.getBoundingClientRect(), part = (innerHeight * 0.86 - r.top) / (r.height + innerHeight * 0.28); words.forEach((w, i) => w.classList.toggle('on', i / words.length < part)); };
addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', scroll); scroll();
let share = 80; const price = document.getElementById('mine'), n = (x) => Number(x).toLocaleString('en-US'), gain = () => { if (!price) return; $('[data-price]')[0].textContent = n(price.value); $('[data-gain]')[0].textContent = n(Math.round(price.value * share / 100)); };
if (price) price.oninput = gain; gain();
// The publishable key is made to be public. Without an answer the usual numbers stay.
const cols = 'min_price,max_price,free_first,free_test,app_percent,booking_fee,personal_minutes,work_minutes';
fetch('https://kvzhbnmyydmrsonqxpxi.supabase.co/rest/v1/settings?select=' + cols, { headers: { apikey: 'sb_publishable_mMKziqXuD21TmznRy2fvow_lRJGXrJT' } }).then((r) => r.ok ? r.json() : []).then(([s]) => { if (!s) return;
  share = s.advisor_percent = 100 - s.app_percent; for (const e of $('[data-s]')) if (s[e.dataset.s] != null) e.textContent = n(s[e.dataset.s]);
  if (price) { price.min = s.min_price; price.max = s.max_price; gain(); } for (const e of $('[data-free]')) e.classList.toggle('on', s.free_test); }).catch(() => {});
}
