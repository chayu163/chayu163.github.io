/* chayu163.github.io — minimal, progressive-enhanced.
 * - Honors prefers-reduced-motion
 * - No tracking, no network calls
 */

(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none)').matches;

  // ---- 1) Custom cursor (only on hover-capable, motion-ok devices) ----
  const dot  = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');

  if (dot && ring && !isTouch && !reduced) {
    let rx = 0, ry = 0;     // ring target
    let cx = 0, cy = 0;     // dot target
    let arx = 0, ary = 0;   // ring actual (lerped)
    let raf = null;

    const onMove = (e) => {
      cx = e.clientX; cy = e.clientY;
      rx = e.clientX; ry = e.clientY;
      if (dot.style.opacity === '') dot.style.opacity = '1';
    };
    const onEnter = (e) => {
      if (e.target.closest('a, button, .project__link')) {
        ring.style.width  = '56px';
        ring.style.height = '56px';
        ring.style.margin = '-25px 0 0 -25px';
        ring.style.borderColor = 'var(--accent-2)';
      }
    };
    const onLeave = (e) => {
      if (e.target.closest('a, button, .project__link')) {
        ring.style.width  = '32px';
        ring.style.height = '32px';
        ring.style.margin = '-13px 0 0 -13px';
        ring.style.borderColor = '';
      }
    };
    const tick = () => {
      // dot tracks directly
      dot.style.transform  = `translate3d(${cx - 3}px, ${cy - 3}px, 0)`;
      // ring eases
      arx += (rx - arx) * 0.18;
      ary += (ry - ary) * 0.18;
      ring.style.transform = `translate3d(${arx}px, ${ary}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseover', onEnter, { passive: true });
    window.addEventListener('mouseout',  onLeave, { passive: true });
    document.addEventListener('mouseleave', () => { dot.style.opacity = '0'; });
    document.addEventListener('mouseenter', () => { dot.style.opacity = '1'; });
    raf = requestAnimationFrame(tick);
  }

  // ---- 2) Typing effect on the sub-headline ----
  const target = document.querySelector('[data-typing]');
  if (target && !reduced) {
    const phrases = [
      'building things from home',
      '独立开发 · 在家造小玩意',
      'TS · Go · Python',
      'cs2-cfg maintainer',
    ];
    const speed = 60, hold = 1600, back = 28;
    let pi = 0, ci = 0, deleting = false;

    const tick = () => {
      const p = phrases[pi];
      target.textContent = p.slice(0, ci);
      let wait = speed;
      if (!deleting) {
        if (ci < p.length) { ci++; }
        else { deleting = true; wait = hold; }
      } else {
        wait = back;
        if (ci > 0) { ci--; }
        else { deleting = false; pi = (pi + 1) % phrases.length; }
      }
      setTimeout(tick, wait);
    };
    setTimeout(tick, 600);
  }

  // ---- 3) Status indicator (fake but cute) ----
  //    Toggles between "online" and "away" based on local hour.
  const status = document.getElementById('status');
  if (status) {
    const h = new Date().getHours();
    const away = h < 8 || h >= 23;
    if (away) {
      status.textContent = 'away';
      status.parentElement.querySelector('.foot__dot')?.style.setProperty('background', 'var(--fg-dim)');
      status.parentElement.querySelector('.foot__dot')?.style.setProperty('box-shadow', 'none');
    }
  }
})();
