/* MOKAMI: 메뉴, 첫 화면 움직임, 스크롤 효과 */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* 첫 화면: 마우스를 따라 작품이 살짝 움직여요 */
  const hero = $('.hero');
  if (hero && mouse && !calm) {
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3));
      hero.style.setProperty('--my', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
    });
    hero.addEventListener('pointerleave', () => { hero.style.setProperty('--mx', 0); hero.style.setProperty('--my', 0); });
  }

  /* 머리: 스크롤하면 밑줄, 휴대폰 메뉴 열고 닫기 */
  const header = $('.header'), btn = $('.menu-btn'), menu = $('#menu');
  addEventListener('scroll', () => header.classList.toggle('stuck', scrollY > 10), { passive: true });
  const close = () => { btn.setAttribute('aria-expanded', 'false'); menu.classList.remove('open'); };
  btn.addEventListener('click', () => { const open = btn.getAttribute('aria-expanded') !== 'true'; btn.setAttribute('aria-expanded', open); menu.classList.toggle('open', open); });
  $$('a', menu).forEach(a => a.addEventListener('click', close));
  addEventListener('keydown', e => e.key === 'Escape' && close());

  /* 스크롤하면 살짝 떠오르기 */
  if (!calm && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    $$('[data-reveal]').forEach(el => io.observe(el));
  }
})();
