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
    $('#walk').scrollIntoView();
    frame.focus({ preventScroll: true });
    // Stop drawing the 3D view while it is scrolled out of sight
    let seen = true;
    const hold = () => { if (frame.contentWindow) frame.contentWindow.__hold = !seen; };
    frame.onload = hold;
    new IntersectionObserver(([v]) => { seen = v.isIntersecting; hold(); }).observe(frame);
  });

  // Plan: the same nine pins on the floor plan and on the view from above
  const stage = $('#stage'), list = all('.spots button');
  for (const b of all('.views button')) b.onclick = () => {
    stage.dataset.view = b.dataset.view;
    all('.views button').forEach((o) => o.setAttribute('aria-pressed', o === b));
  };
  const alt = ['A bonsai in front of the round window', 'The round moon seat with two cushions', 'The wishing well and the wish plaques', 'The stone edge of the koi pond', 'The blossom table by the garden', 'The sushi house with its lanterns', 'The heart window in the side of the sushi house', 'Paper umbrellas and the wall of fish names', 'The round mirror over the wash basin'];
  const show = (n) => {
    const b = list[n - 1];
    $('#spot-img').src = `img/${b.dataset.img}-1600.webp`;
    $('#spot-img').alt = alt[n - 1];
    $('#spot-name').textContent = b.textContent.replace(/^\d /, '');
    $('#spot-text').textContent = b.dataset.text;
    all('[data-spot]').forEach((o) => o.setAttribute('aria-pressed', +o.dataset.spot === n));
  };
  all('[data-spot]').forEach((b) => { b.onclick = () => show(+b.dataset.spot); });
  all('.pin').forEach((b, i) => b.setAttribute('aria-label', list[i].textContent));

  // Lunch and dinner: drag the line across the room
  const compare = $('#compare'), range = $('#compare input');
  const slide = () => compare.style.setProperty('--x', range.value + '%');
  range.addEventListener('input', slide);
  slide();

  // Menu: the curtain of the part on screen hangs a little lower
  const links = all('.noren a'), parts = links.map((a) => $(a.getAttribute('href')));
  const mark = () => {
    let now = -1;
    parts.forEach((p, i) => { if (p.getBoundingClientRect().top < innerHeight * .45) now = i; });
    links.forEach((a, i) => { if (i === now) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  };
  addEventListener('scroll', mark, { passive: true });
  mark();
}
