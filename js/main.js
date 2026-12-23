/* MOKAMI — 마우스와 스크롤 움직임 */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const wide = matchMedia('(min-width: 901px)');
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  if (!calm) document.documentElement.classList.add('js');

  /* ── 스크롤 ── */
  const header = $('.header'), hero = $('.hero'), works = $('.works'), track = $('.track'), pin = $('.pin');
  const arts = $$('.art'), inkP = $('.ink');
  let span = 0, last = 0, letters = [];

  // 문장을 어절과 글자로 나눔 (화면 낭독기는 원래 문장을 읽음)
  if (!calm) {
    const text = inkP.textContent;
    inkP.innerHTML = `<b class="sr">${text}</b><i aria-hidden="true" style="font-style:normal">${text.split(' ').map(w => `<em style="display:inline-block;font-style:normal">${[...w].map(c => `<span>${c}</span>`).join('')}</em>`).join(' ')}</i>`;
    letters = $$('span', inkP);
  }

  function size() {
    const walk = !calm && wide.matches;
    works.classList.toggle('walk', walk);
    track.style.transform = '';
    span = walk ? Math.max(0, track.scrollWidth - innerWidth) : 0;
    works.style.height = walk ? `calc(100svh + ${span}px)` : '';
    if (walk) { track.removeAttribute('tabindex'); track.scrollLeft = 0 } else track.tabIndex = 0;
    draw();
  }

  function draw() {
    const y = scrollY, vh = innerHeight;
    header.classList.toggle('hide', y > last && y > 160);
    last = y;
    if (calm) return;
    if (y < vh) hero.style.setProperty('--y', (y / vh).toFixed(3));

    if (span) {
      const p = clamp((y - works.offsetTop) / span);
      track.style.transform = `translate3d(${-p * span}px,0,0)`;
      pin.style.setProperty('--go', p);
    }
    const r = works.getBoundingClientRect();
    if (r.top < vh && r.bottom > 0) arts.forEach(a => {
      const b = a.getBoundingClientRect();
      if (b.right > -200 && b.left < innerWidth + 200) a.style.setProperty('--p', clamp((b.left + b.width / 2 - innerWidth / 2) / innerWidth, -1, 1).toFixed(3));
    });

    const t = inkP.getBoundingClientRect();
    if (t.top < vh && t.bottom > 0) {
      const p = clamp((vh * .82 - t.top) / (t.height + vh * .3)) * (letters.length + 10);
      letters.forEach((s, i) => s.style.setProperty('--o', clamp((p - i) / 10).toFixed(2)));
    }
  }

  let wait = false;
  const ask = () => { if (!wait) { wait = true; requestAnimationFrame(() => { wait = false; draw() }) } };
  addEventListener('scroll', ask, { passive: true });
  track.addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', size);
  addEventListener('load', size);
  size();

  /* ── 돋보기 (마우스와 손가락) ── */
  const loupe = $('.loupe'), pic = $('img', loupe), lens = $('.lens', loupe);
  const look = e => {
    const b = loupe.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, half = lens.offsetWidth / 2, z = 2.1;
    if (x < 0 || y < 0 || x > b.width || y > b.height) return loupe.classList.remove('on');
    // 화면에 보이는 사진(object-fit: cover)과 같은 위치를 확대
    const k = Math.max(b.width / 1080, b.height / 1080), W = 1080 * k, H = 1080 * k, oy = (b.height - H) * .62, ox = (b.width - W) / 2;
    const cy = parseFloat(getComputedStyle(pic).objectPosition.split(' ')[1]) / 100;
    lens.style.backgroundImage = `url(${pic.currentSrc || pic.src})`;
    lens.style.backgroundSize = `${W * z}px ${H * z}px`;
    lens.style.backgroundPosition = `${half - (x - ox) * z}px ${half - (y - (Number.isFinite(cy) ? (b.height - H) * cy : oy)) * z}px`;
    lens.style.transform = `translate(${x}px,${y}px)`;
    loupe.classList.add('on');
  };
  loupe.addEventListener('pointermove', look);
  loupe.addEventListener('pointerdown', look);
  ['pointerleave', 'pointercancel', 'pointerup'].forEach(n => loupe.addEventListener(n, e => { if (n !== 'pointerup' || e.pointerType !== 'mouse') loupe.classList.remove('on') }));

  /* ── 제품 문 열기 (마우스와 키보드) ── */
  const doors = $$('.door');
  doors.forEach(d => ['pointerenter', 'focus'].forEach(n => d.addEventListener(n, () => doors.forEach(o => o.classList.toggle('open', o === d)))));

  /* ── 마우스 ── */
  if (!mouse || calm) return;
  const cur = $('.cursor'), round = $('.round');
  let tx = 0, ty = 0, cx = 0, cy = 0, hx = 0, hy = 0, run = false;
  function follow() {
    cx += (tx - cx) * .2; cy += (ty - cy) * .2;
    cur.style.transform = `translate(${cx}px,${cy}px)`;
    const gx = tx / innerWidth * 2 - 1, gy = ty / innerHeight * 2 - 1;
    hx += (gx - hx) * .07; hy += (gy - hy) * .07;
    if (scrollY < innerHeight) { hero.style.setProperty('--mx', hx.toFixed(3)); hero.style.setProperty('--my', hy.toFixed(3)) }
    run = Math.abs(tx - cx) + Math.abs(ty - cy) > .2 || Math.abs(gx - hx) + Math.abs(gy - hy) > .002;
    if (run) requestAnimationFrame(follow);
  }
  addEventListener('pointermove', e => {
    tx = e.clientX; ty = e.clientY;
    if (!cur.classList.contains('on')) { cx = tx; cy = ty; cur.classList.add('on') }
    cur.classList.toggle('big', !!e.target.closest?.('a, .art'));
    cur.classList.toggle('off', !!e.target.closest?.('.loupe'));
    if (!run) { run = true; requestAnimationFrame(follow) }
  });
  document.documentElement.addEventListener('pointerleave', () => cur.classList.remove('on'));
  // 상담 버튼이 마우스 쪽으로 살짝 끌려옴
  round.addEventListener('pointermove', e => {
    const b = round.getBoundingClientRect();
    round.style.transform = `translate(${(e.clientX - b.left - b.width / 2) * .22}px,${(e.clientY - b.top - b.height / 2) * .22}px)`;
  });
  round.addEventListener('pointerleave', () => round.style.transform = '');
})();
