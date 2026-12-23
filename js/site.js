/* MOKAMI: 마우스와 스크롤 움직임 */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const swap = fn => document.startViewTransition && !calm ? document.startViewTransition(fn) : fn();
  if (!calm && 'IntersectionObserver' in window) root.classList.add('js');

  /* ── 마우스: 안개와 작품이 부드럽게 따라옴 ── */
  const glide = (el, set, ease = .08) => {
    let tx = 0, ty = 0, x = 0, y = 0, run = false;
    const step = () => { x += (tx - x) * ease; y += (ty - y) * ease; set(x, y); (run = Math.abs(tx - x) + Math.abs(ty - y) > .002) && requestAnimationFrame(step) };
    const go = (a, b) => { tx = a; ty = b; if (!run) { run = true; requestAnimationFrame(step) } };
    el.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const b = el.getBoundingClientRect(); go((e.clientX - b.left) / b.width * 2 - 1, (e.clientY - b.top) / b.height * 2 - 1) });
    el.addEventListener('pointerleave', () => go(0, 0));
  };
  if (!calm) {
    $$('[data-move]').forEach(el => glide(el, (x, y) => { el.style.setProperty('--mx', x.toFixed(3)); el.style.setProperty('--my', y.toFixed(3)) }));
    $$('[data-aura]').forEach(el => glide(el, (x, y) => { el.style.setProperty('--ax', 50 + x * 26 + '%'); el.style.setProperty('--ay', 48 + y * 24 + '%') }, .05));
    $$('[data-tilt]').forEach(el => glide(el, (x, y) => { el.style.setProperty('--tx', x.toFixed(3)); el.style.setProperty('--ty', y.toFixed(3)); el.style.setProperty('--ax', 50 + x * 22 + '%'); el.style.setProperty('--ay', 48 + y * 22 + '%') }, .12));
  }

  /* ── 스크롤 ── */
  const em = $('.say em');
  if (em && !calm) {
    const draw = () => { const b = em.getBoundingClientRect(); em.style.setProperty('--u', clamp((innerHeight * .86 - b.top) / (innerHeight * .42)) * 100) };
    addEventListener('scroll', () => requestAnimationFrame(draw), { passive: true }); draw();
  }
  if (root.classList.contains('js')) {
    const list = [...$$('.rise'), ...$$('.item')];
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target) } }), { threshold: .12 });
    list.forEach(el => { el.classList.add('rise'); el.style.setProperty('--d', [...el.parentElement.children].indexOf(el) % 4 * .08 + 's'); io.observe(el) });
  }

  /* ── 첫 화면 작품 넘기기 ── */
  const cast = $('.cast');
  if (cast) {
    const imgs = $$('img', cast), tag = $('.tag p'), KIND = ['양모펠트 키링', '양모펠트 인형', '양모펠트 키링', '충전단자 마개'];
    let now = 0, sx = null;
    const step = d => {
      now = (now + d + imgs.length) % imgs.length;
      imgs.forEach((im, i) => im.classList.toggle('on', i === now));
      tag.innerHTML = `<b>${imgs[now].dataset.name}</b>${KIND[now]}`;
    };
    $$('[data-step]').forEach(b => b.addEventListener('click', () => step(+b.dataset.step)));
    cast.addEventListener('pointerdown', e => sx = e.clientX);
    addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 40) step(e.clientX < sx ? 1 : -1); sx = null });
    addEventListener('pointercancel', () => sx = null);
  }

  /* ── 프리미엄: 작품 고르기, 돋보기 ── */
  const picks = $$('.picks button');
  picks.forEach(b => b.addEventListener('click', () => {
    picks.forEach(o => o.setAttribute('aria-pressed', o === b));
    const s = $('img', b), m = $('.main img'), a = $('.buy .btn');
    swap(() => { m.src = s.src; m.width = s.getAttribute('width'); m.height = s.getAttribute('height'); m.alt = b.dataset.alt });
    $('.price span').textContent = b.dataset.name; $('.price b').textContent = b.dataset.price;
    a.href = b.dataset.link; a.firstChild.textContent = b.dataset.link.includes('smartstore') ? '스마트스토어에서 보기' : '상담하기';
  }));
  const loupe = $('.loupe');
  if (loupe) {
    const pic = $('img', loupe), lens = $('.lens');
    const look = e => {
      const b = loupe.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, z = 2.2, half = lens.offsetWidth / 2;
      const k = Math.max(b.width / 2000, b.height / 1708), W = 2000 * k, H = 1708 * k, ox = (b.width - W) / 2, oy = (b.height - H) * .56;
      lens.style.backgroundImage = `url(${pic.currentSrc || pic.src})`; lens.style.backgroundSize = `${W * z}px ${H * z}px`;
      lens.style.backgroundPosition = `${half - (x - ox) * z}px ${half - (y - oy) * z}px`; lens.style.transform = `translate(${x}px,${y}px)`;
      loupe.classList.toggle('on', x > 0 && y > 0 && x < b.width && y < b.height);
    };
    loupe.addEventListener('pointermove', look); loupe.addEventListener('pointerdown', look);
    ['pointerleave', 'pointercancel'].forEach(n => loupe.addEventListener(n, () => loupe.classList.remove('on')));
  }

  /* ── 시즌 ── */
  const keys = $$('[data-go]');
  if (!keys.length) return;
  const cv = $('canvas'), c = cv.getContext('2d'), box = cv.parentElement, STAR = new Path2D('M0-12C.8-4 4-.8 12 0 4 .8 .8 4 0 12-.8 4-4 .8-12 0-4-.8-.8-4 0-12Z');
  let snowing = false;
  const show = name => { root.dataset.theme = name; keys.forEach(k => k.setAttribute('aria-pressed', k.dataset.go === name)); if (name === 'christmas') snow() };
  keys.forEach(k => k.addEventListener('click', () => { history.replaceState(null, '', '#' + k.dataset.go); swap(() => show(k.dataset.go)) }));
  $$('.pal').forEach(p => p.addEventListener('click', () => { p.classList.remove('hop'); void p.offsetWidth; p.classList.add('hop') }));

  const now = new Date(), left = Math.ceil((new Date(now.getFullYear(), 11, 25) - now) / 864e5);
  if (now.getMonth() === 11 && left > 0) $('.dday').innerHTML = `크리스마스까지<br>${left}일 남았어요`;
  if (now.getMonth() === 11 && now.getDate() === 25) $('.dday').innerHTML = '오늘은<br>크리스마스예요';

  // 눈 대신 반짝임이 내림
  function snow() {
    if (snowing || calm) return;
    snowing = true;
    let last = 0, seen = true;
    const fit = () => { cv.width = box.clientWidth; cv.height = box.clientHeight }; fit(); addEventListener('resize', fit);
    const f = Array.from({ length: Math.min(70, innerWidth / 14) }, () => ({ x: Math.random(), y: Math.random(), r: .2 + Math.random() * .75, s: .4 + Math.random(), p: Math.random() * 6 }));
    new IntersectionObserver(e => { const was = seen; seen = e[0].isIntersecting; if (seen && !was) requestAnimationFrame(draw) }).observe(box);
    function draw(t) {
      if (root.dataset.theme !== 'christmas') { snowing = false; return }
      if (!seen) return;
      const d = Math.min(40, t - last) / 16, w = parseFloat(box.style.getPropertyValue('--mx')) || 0; last = t;
      c.clearRect(0, 0, cv.width, cv.height); c.fillStyle = '#fff';
      for (const o of f) {
        o.y += o.s * d / 900; o.x += (w * o.s * 1.2 + Math.sin(t / 1100 + o.p) * .3) * d / 1500;
        if (o.y > 1.03) { o.y = -.03; o.x = Math.random() } if (o.x > 1.02) o.x = -.02; if (o.x < -.02) o.x = 1.02;
        const k = o.r * (.65 + .35 * Math.sin(t / 420 + o.p)); c.setTransform(k, 0, 0, k, o.x * cv.width, o.y * cv.height); c.fill(STAR);
      }
      c.setTransform(1, 0, 0, 1, 0, 0); requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }
  show(root.dataset.theme);
})();
