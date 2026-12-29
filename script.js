// Small helpers for the page. Everything still reads and downloads without this file.
{
  const $ = (q) => document.querySelector(q), all = (q) => [...document.querySelectorAll(q)];

  // Picture scroll: the two buttons move one scene at a time
  const hand = $('#hand'), scenes = all('.scene');
  const turn = (step) => {
    const x = hand.scrollLeft + parseFloat(getComputedStyle(hand).scrollPaddingLeft || 0) + hand.getBoundingClientRect().left;
    const at = scenes.map((s) => s.getBoundingClientRect().left + hand.scrollLeft);
    const next = step > 0 ? at.find((v) => v > x + 20) : at.filter((v) => v < x - 20).pop();
    if (next === undefined) hand.scrollTo({ left: step > 0 ? hand.scrollWidth : 0 });
    else hand.scrollTo({ left: next - x + hand.scrollLeft });
  };
  $('#prev').onclick = () => turn(-1);
  $('#next').onclick = () => turn(1);

  // 3D walk-through: opens in the page on a wide screen, on its own page on a phone
  $('#start').addEventListener('click', (e) => {
    if (innerWidth < 900 || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    const frame = document.createElement('iframe');
    frame.src = 'walk/';
    frame.title = '3D walk-through of the restaurant';
    frame.allow = 'fullscreen';
    $('#walk').append(frame);
    $('#walk').classList.add('live');
    $('.noren').classList.add('tucked');
    $('#walk').scrollIntoView();
    frame.focus({ preventScroll: true });
    // Stop drawing the 3D view while it is scrolled out of sight
    let seen = true;
    const hold = () => { if (frame.contentWindow) frame.contentWindow.__hold = !seen; };
    frame.onload = hold;
    new IntersectionObserver(([v]) => { seen = v.isIntersecting; hold(); }).observe(frame);
  });

  // Plan: scrolling glides the pictures past while a koi swims the route to the spot being shown.
  // Touching a number, or anywhere near it, flows there too.
  const tour = $('#tour'), pinned = $('.pinned'), stage = $('#stage'), gate = $('.frame'), stops = $('#stops');
  const slides = [...stops.children], pins = all('.pin'), koi = $('.koi'), tail = $('.koi .tail'), last = pins.length;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const dots = $('.route .dots'), legs = [...dots.children], swum = dots.cloneNode(true), done = [...swum.children];
  swum.setAttribute('class', 'swum');
  done.forEach((l) => l.setAttribute('pathLength', 1));
  dots.after(swum);
  tour.classList.add('on');

  const len = legs.map((l) => l.getTotalLength()), ends = [0];
  len.forEach((l, i) => ends.push(ends[i] + l));
  const spot = (s) => {
    let i = 0;
    while (i < last - 1 && s > ends[i + 1]) i++;
    return legs[i].getPointAtLength(s - ends[i]);
  };

  let step = 1, high = 1, rest = 0, unit = 1; // scroll per picture, picture height, resting place, plan scale
  let p = 0, angle = 90, way = 1, drawn = -1, before = 0, moved = -999, held = false, live = false;
  const size = () => {
    step = (tour.offsetHeight - pinned.offsetHeight) / last;
    high = slides[0].offsetHeight;
    rest = (gate.clientHeight - high) / 2;
    unit = stage.clientWidth / 1000;
    drawn = -1;
  };
  const ease = (dt, over) => (calm.matches ? 1 : 1 - Math.exp(-dt / over));

  const paint = (next, dt) => {
    if (Math.abs(next - p) > 1e-4) way = next > p ? 1 : -1;
    p = next;
    const leg = Math.min(last - 1, Math.floor(p)), s = ends[leg] + (p - leg) * len[leg];
    const a = spot(Math.max(0, s - 3)), b = spot(Math.min(ends[last], s + 3)), c = spot(s);
    const want = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + (way < 0 ? 180 : 0);
    const turn = (((want - angle + 180) % 360) + 360) % 360 - 180;
    if (p === drawn && Math.abs(turn) < .4) return;
    drawn = p;
    angle += turn * ease(dt, 120);
    stops.style.transform = `translate3d(0, ${rest - p * high}px, 0)`;
    slides.forEach((el, i) => { el.style.opacity = Math.max(.2, 1 - .8 * Math.abs(i - p) ** 1.6); });
    done.forEach((l, i) => {
      const d = Math.min(1, Math.max(0, p - i));
      l.style.strokeDashoffset = 1 - d;
      l.style.opacity = d ? 1 : 0;
    });
    koi.style.transform = `translate(${c.x * unit}px, ${c.y * unit}px) translate(-50%, -50%) rotate(${angle + 5 * Math.sin(s * .09 + 1)}deg)`;
    tail.setAttribute('transform', `rotate(${20 * Math.sin(s * .09)} -26 0)`);
    pins.forEach((el, i) => { if (i + 1 === Math.round(p)) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current'); });
  };

  const swim = (now) => {
    if (!live) return;
    const dt = Math.min(60, now - before);
    before = now;
    const raw = Math.min(last, Math.max(0, -tour.getBoundingClientRect().top / step)), i = Math.floor(raw), t = raw - i;
    // Slow down around each picture, and settle on a whole one when the scrolling stops
    const goal = calm.matches || (now - moved > 170 && !held) ? Math.round(raw) : i + t - .75 * Math.sin(2 * Math.PI * t) / (2 * Math.PI);
    paint(Math.abs(goal - p) < .0005 ? goal : p + (goal - p) * ease(dt, 110), dt);
    requestAnimationFrame(swim);
  };
  addEventListener('scroll', () => { moved = performance.now(); }, { passive: true });
  addEventListener('touchstart', () => { held = true; }, { passive: true });
  for (const e of ['touchend', 'touchcancel']) addEventListener(e, () => { held = false; moved = performance.now(); }, { passive: true });
  new ResizeObserver(size).observe(pinned);
  size();
  new IntersectionObserver(([v]) => {
    if (v.isIntersecting && !live) { live = true; before = performance.now(); requestAnimationFrame(swim); } else live = v.isIntersecting;
  }, { rootMargin: '10% 0px' }).observe(tour);
  new IntersectionObserver(([v], me) => {
    if (!v.isIntersecting) return;
    stops.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; });
    me.disconnect();
  }, { rootMargin: '150% 0px' }).observe(tour);

  stage.addEventListener('click', (e) => {
    const pin = e.target.closest('.pin');
    let n = pin ? +pin.dataset.spot : 0;
    if (e.detail) { // a finger or a mouse goes to the nearest number
      const far = pins.map((el) => { const r = el.getBoundingClientRect(); return Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY); });
      const near = Math.min(...far);
      if (near < 60) n = far.indexOf(near) + 1;
    }
    if (n) scrollTo({ top: scrollY + tour.getBoundingClientRect().top + n * step, behavior: calm.matches ? 'auto' : 'smooth' });
  });

  // Lunch and dinner: drag the line across the room
  const compare = $('#compare'), range = $('#compare input');
  const slide = () => compare.style.setProperty('--x', range.value + '%');
  range.addEventListener('input', slide);
  slide();

  // Menu: out of the way going down, drops in going back up, never over the opening, the plan or the 3D view
  const bar = $('.noren'), links = all('.noren a'), parts = links.map((a) => $(a.getAttribute('href')));
  const fills = (el) => { const r = el.getBoundingClientRect(); return r.top < 80 && r.bottom > 80; };
  let from = scrollY;
  const menu = () => {
    const quiet = fills($('.hero')) || fills(tour) || ($('#walk').classList.contains('live') && fills($('#walk')));
    if (quiet || scrollY > from + 2) bar.classList.add('tucked');
    else if (scrollY < from - 2) bar.classList.remove('tucked');
    from = scrollY;
    let now = -1;
    parts.forEach((el, i) => { if (el.getBoundingClientRect().top < innerHeight * .45) now = i; });
    links.forEach((a, i) => { if (i === now) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  };
  addEventListener('scroll', menu, { passive: true });
  menu();
}
