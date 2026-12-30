(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = document.body, invite = document.getElementById('invite'), cover = document.getElementById('cover');
  const button = document.getElementById('open'), card = document.getElementById('card');
  const letter = invite.querySelector('.letter');
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const finish = () => {
    body.classList.add('opened'); body.classList.remove('revealing');
    invite.focus({ preventScroll: true });
  };
  let busy = false;
  button.addEventListener('click', async () => {
    if (busy) return; busy = true;
    scrollTo(0, 0);
    if (reduced) return finish();

    // Prepare the letter first, so the hand-over frame has nothing heavy to do.
    const l = letter.getBoundingClientRect(), width = card.offsetWidth, scale = width / l.width;
    const face = document.createElement('div');
    face.className = 'face'; face.setAttribute('aria-hidden', 'true');
    face.style.cssText = `width:${width}px;transform:scale(${1 / scale});--w:${button.offsetWidth}px;--peek:${getComputedStyle(button).getPropertyValue('--peek')}`;
    face.append(card.querySelector('.card-in').cloneNode(true));
    letter.append(face);

    // 1. The pocket slides away and the card lifts out of it.
    cover.classList.add('opening');
    await wait(720);

    // 2. The card itself grows into the letter: the letter starts exactly where the card is, at the card's size.
    const c = card.getBoundingClientRect();
    const start = {
      transform: `translate(${c.left - l.left}px,${c.top - l.top}px) scale(${scale})`,
      clipPath: `inset(-80px -80px ${Math.max(0, l.height - c.height / scale)}px -80px)`
    };
    const end = { transform: 'translate(0px,0px) scale(1)', clipPath: 'inset(-80px -80px -80px -80px)' };
    const grow = letter.animate([start, end], { duration: 1500, easing: 'cubic-bezier(.5,0,.15,1)', fill: 'both' });
    body.classList.add('revealing'); invite.classList.add('morph');
    card.style.visibility = 'hidden';
    await Promise.race([grow.finished.catch(() => {}), wait(2200)]);
    finish(); grow.cancel(); face.remove();
  });
})();
