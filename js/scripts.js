/* Shared interactive scripts: mobile menu, reveal-on-scroll, tilt+glare */

// Mobile menu toggle (safe if element absent)
(function(){
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');
  if (!hamburger || !mobileNav) return;

  const setOpen = (open) => {
    mobileNav.classList.toggle('hidden', !open);
    mobileNav.classList.toggle('flex', open);
    hamburger.setAttribute('aria-expanded', String(open));
  };

  hamburger.addEventListener('click', () => {
    setOpen(mobileNav.classList.contains('hidden'));
  });
  mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setOpen(false));
  });
})();

// Reveal tiles when scrolling (staggered)
(function(){
  document.addEventListener('DOMContentLoaded', () => {
    const tiles = Array.from(document.querySelectorAll('main .glass'));
    tiles.forEach((el, i) => {
      el.classList.add('reveal');
      el.style.transitionDelay = `${i * 80}ms`;
    });

    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    tiles.forEach(el => io.observe(el));
  });
})();

// Interactive tilt + glare on .glass tiles (smaller angle on large tiles)
(function(){
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia && !window.matchMedia('(hover: hover)').matches) return; // skip on touch devices

  const maxTilt = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tilt-max')) || 10;
  const LARGE_TILE = 600; // px; wide tiles tilt only slightly
  const tiles = Array.from(document.querySelectorAll('main .glass'));

  tiles.forEach(tile => {
    tile.classList.add('interactive');
    let tilt = maxTilt;

    const onMove = (e) => {
      const rect = tile.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      tile.style.setProperty('--px', (x * 100).toFixed(2) + '%');
      tile.style.setProperty('--py', (y * 100).toFixed(2) + '%');
      const rotY = (x - 0.5) * tilt;
      const rotX = (0.5 - y) * tilt;
      tile.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(10px) scale(1.02)`;
    };

    const onEnter = () => {
      tilt = tile.offsetWidth > LARGE_TILE ? maxTilt * 0.25 : maxTilt;
      tile.style.transition = 'transform 120ms linear';
      tile.addEventListener('pointermove', onMove);
    };

    const onLeave = () => {
      tile.removeEventListener('pointermove', onMove);
      tile.style.transform = '';
      tile.style.removeProperty('--px');
      tile.style.removeProperty('--py');
      tile.style.transition = '';
    };

    tile.addEventListener('pointerenter', onEnter);
    tile.addEventListener('pointerleave', onLeave);
    tile.addEventListener('pointercancel', onLeave);
  });
})();
