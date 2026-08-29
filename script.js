/* chayu163.github.io — minimal, progressive-enhanced.
 *
 * Layers, in order:
 *   1. Cursor: dot + ring + state machine (default / link / project card)
 *   2. Background parallax: two radial gradients track the cursor with lerp
 *   3. Reveal: IntersectionObserver stagger on [data-reveal] elements
 *   4. Typing: humanized rhythm (random per-char delay, occasional typo + backtrack, varied pauses)
 *   5. Status: hour-based online/away indicator
 *
 * Hard rules:
 *   - All motion is gated by (a) hover-capable device and (b) prefers-reduced-motion: no-preference
 *   - All easings use --ease (cubic-bezier(.2,.7,.2,1)); durations stay 200-600ms
 *   - No tracking, no network calls
 */

(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none)').matches;
  const motionOK = !reduced && !isTouch;
  const rand = (a, b) => a + Math.random() * (b - a);

  // ============================================================
  // 1) Cursor: dot + ring + state machine
  // ============================================================
  const dot   = document.querySelector('.cursor-dot');
  const ring  = document.querySelector('.cursor-ring');
  const trail = document.querySelector('.cursor-trail');

  if (dot && ring && trail && motionOK) {
    let tx = innerWidth / 2, ty = innerHeight / 2;   // target (cursor)
    let rx = tx, ry = ty;                            // ring  actual (lerp)
    let ax = tx, ay = ty;                            // trail actual (slower lerp)
    let dx = tx, dy = ty;                            // dot   actual (snaps)
    let visible = false;

    // state
    const STATE_DEFAULT = 0;
    const STATE_LINK    = 1;   // a, button — small
    const STATE_CARD    = 2;   // project__link — big + trail
    const STATE_TEXT    = 3;   // p, h1-h3, span — hide
    let state = STATE_DEFAULT;
    let stateT = 0;   // 0..1 transition (smooth lerp ring size)
    let ringSize = 32;

    const onMove = (e) => {
      tx = e.clientX; ty = e.clientY;
      if (!visible) { visible = true; dot.style.opacity = '1'; ring.style.opacity = '1'; trail.style.opacity = '.5'; }
    };
    const onLeave = () => {
      visible = false;
      dot.style.opacity = '0'; ring.style.opacity = '0'; trail.style.opacity = '0';
    };

    const pickState = (el) => {
      if (el.closest('.project__link')) return el.closest('.project--soon') ? STATE_DEFAULT : STATE_CARD;
      if (el.closest('a, button')) return STATE_LINK;
      if (el.closest('p, h1, h2, h3, h4, h5, h6, li, span, em, strong, code')) return STATE_TEXT;
      return STATE_DEFAULT;
    };
    const targetRingSize = () => state === STATE_LINK ? 24 : state === STATE_CARD ? 64 : 32;

    const onOver = (e) => { state = pickState(e.target); };
    const onOut  = (e) => { if (pickState(e.target) === state) state = STATE_DEFAULT; };

    const tick = () => {
      // dot snaps to cursor
      dx = tx; dy = ty;
      dot.style.transform   = `translate3d(${dx - 3}px, ${dy - 3}px, 0)`;
      // ring eases (fast)
      rx += (tx - rx) * 0.22; ry += (ty - ry) * 0.22;
      // trail eases slower → "tail" feel behind the ring
      ax += (tx - ax) * 0.10; ay += (ty - ay) * 0.10;
      // ring size lerps to target
      ringSize += (targetRingSize() - ringSize) * 0.18;
      const off = ringSize / -2;
      ring.style.transform  = `translate3d(${rx}px, ${ry}px, 0) translate(${off}px, ${off}px)`;
      ring.style.width      = ringSize + 'px';
      ring.style.height     = ringSize + 'px';
      // trail: only visible in CARD state, follows the path
      trail.style.opacity   = state === STATE_CARD ? '.55' : '0';
      trail.style.transform = `translate3d(${ax}px, ${ay}px, 0) translate(-2px, -2px)`;
      ring.style.borderColor = state === STATE_LINK ? 'var(--accent-2)' : state === STATE_CARD ? 'var(--accent)' : '';
      requestAnimationFrame(tick);
    };

    addEventListener('mousemove',  onMove, { passive: true });
    addEventListener('mouseover',  onOver, { passive: true });
    addEventListener('mouseout',   onOut,  { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    document.documentElement.addEventListener('mouseenter', () => { visible = true; dot.style.opacity = '1'; ring.style.opacity = '1'; });
    requestAnimationFrame(tick);
  }

  // ============================================================
  // 2) Background parallax: cursor drives two CSS vars
  // ============================================================
  if (motionOK) {
    const root = document.documentElement.style;
    let bx = 0, by = 0;     // background actual
    let btx = 0, bty = 0;   // background target
    addEventListener('mousemove', (e) => {
      // -1..1 centered
      btx = (e.clientX / innerWidth  - 0.5) * 2;
      bty = (e.clientY / innerHeight - 0.5) * 2;
    }, { passive: true });
    (function bgTick() {
      bx += (btx - bx) * 0.04;
      by += (bty - by) * 0.04;
      // 22px / 28px max travel — subtle, not nauseating
      root.setProperty('--bg-x', `${(bx * 22).toFixed(1)}px`);
      root.setProperty('--bg-y', `${(by * 22).toFixed(1)}px`);
      root.setProperty('--bg2-x', `${(bx * -28).toFixed(1)}px`);
      root.setProperty('--bg2-y', `${(by * -28).toFixed(1)}px`);
      requestAnimationFrame(bgTick);
    })();
  }

  // ============================================================
  // 3) Reveal: IntersectionObserver stagger on [data-reveal]
  // ============================================================
  const reveals = document.querySelectorAll('[data-reveal]');
  if (reveals.length) {
    if (!motionOK || !('IntersectionObserver' in window)) {
      // Fall back to "always visible" — no animation
      reveals.forEach((el) => el.classList.add('is-in'));
    } else {
      // Per-element delay derived from siblings under the same parent
      const groups = new Map();
      reveals.forEach((el) => {
        const p = el.parentElement || document.body;
        if (!groups.has(p)) groups.set(p, []);
        groups.get(p).push(el);
      });
      groups.forEach((siblings) => {
        siblings.forEach((el, i) => {
          el.style.setProperty('--reveal-delay', `${i * 80}ms`);
        });
      });
      const io = new IntersectionObserver((entries) => {
        for (const en of entries) {
          if (en.isIntersecting) {
            en.target.classList.add('is-in');
            io.unobserve(en.target);
          }
        }
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
      reveals.forEach((el) => io.observe(el));
    }
  }

  // ============================================================
  // 4) Typing: humanized rhythm
  // ============================================================
  const target = document.querySelector('[data-typing]');
  if (target && motionOK) {
    const phrases = [
      'building things from home',
      'TS · Go · Java · Spring',
      'cs2-cfg maintainer',
    ];
    // Pool of "wrong" neighbor keys (visually plausible typos)
    const near = { a:'sq', b:'vn', c:'xv', d:'sf', e:'wr', f:'dg', g:'fh', h:'gj', i:'uo', j:'hk',
                   k:'jl', l:'k;', m:'n,', n:'bm', o:'ip', p:'o[', q:'wa', r:'et', s:'ad', t:'ry',
                   u:'yi', v:'cb', w:'qe', x:'zc', y:'tu', z:'xa' };
    const typo = (ch) => {
      const lc = ch.toLowerCase();
      const opts = near[lc];
      if (!opts) return ch;
      return ch === lc ? opts[Math.floor(Math.random() * opts.length)] : opts[Math.floor(Math.random() * opts.length)].toUpperCase();
    };

    let pi = 0, ci = 0, deleting = false;
    const tick = () => {
      const p = phrases[pi];
      if (!deleting) {
        if (ci < p.length) {
          // 8% chance of typo-then-backtrack
          if (Math.random() < 0.08) {
            target.textContent = p.slice(0, ci) + typo(p[ci] || ' ');
            setTimeout(() => {
              target.textContent = p.slice(0, ci);
              setTimeout(tick, rand(40, 90));
            }, rand(80, 160));
            ci++;
            return;
          }
          target.textContent = p.slice(0, ci + 1);
          ci++;
          // ~6% pause (mid-sentence thinking)
          const pause = Math.random() < 0.06 ? rand(280, 520) : 0;
          setTimeout(tick, pause + rand(50, 120));
        } else {
          deleting = true;
          setTimeout(tick, rand(900, 2400));  // hold, longer
        }
      } else {
        if (ci > 0) {
          target.textContent = p.slice(0, ci - 1);
          ci--;
          setTimeout(tick, rand(18, 38));
        } else {
          deleting = false;
          pi = (pi + 1) % phrases.length;
          setTimeout(tick, rand(220, 480));
        }
      }
    };
    setTimeout(tick, 700);
  } else if (target) {
    // Reduced motion: just show the first phrase statically
    target.textContent = 'building things from home';
  }

  // ============================================================
  // 5) Status: online / away based on local hour
  // ============================================================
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
