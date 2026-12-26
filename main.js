/* Keshav — keshab-x.github.io
   Small, dependency-free interactions. Everything degrades gracefully. */
(() => {
  'use strict';

  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header state + scroll progress ---------- */
  const header = document.getElementById('site-header');
  const progress = header ? header.querySelector('.scroll-progress') : null;
  if (header) {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY || window.pageYOffset || 0;
      header.classList.toggle('is-scrolled', y > 16);
      if (progress) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
        progress.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
    };
    const request = () => { if (!raf) raf = window.requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
  }

  /* ---------- Live IST clock ---------- */
  const clock = document.querySelector('[data-clock]');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const tick = () => { clock.textContent = fmt.format(new Date()); };
    tick();
    window.setInterval(tick, 15000);
  }

  /* ---------- Hero typing rotator ---------- */
  const typer = document.querySelector('[data-typer]');
  if (typer) {
    const phrases = (typer.dataset.phrases || '').split('|').map((p) => p.trim()).filter(Boolean);
    if (phrases.length > 1 && !reduced) {
      let phraseIndex = 0;
      let charIndex = phrases[0].length;
      let deleting = false;

      const step = () => {
        const phrase = phrases[phraseIndex];
        if (!deleting) {
          charIndex += 1;
          typer.textContent = phrase.slice(0, charIndex);
          if (charIndex >= phrase.length) {
            deleting = true;
            window.setTimeout(step, 2000);
            return;
          }
          window.setTimeout(step, 52 + Math.random() * 46);
          return;
        }
        charIndex -= 1;
        typer.textContent = phrase.slice(0, charIndex);
        if (charIndex <= 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          window.setTimeout(step, 340);
          return;
        }
        window.setTimeout(step, 26);
      };

      typer.textContent = phrases[0];
      window.setTimeout(step, 2200);
    }
  }

  /* ---------- Cursor spotlight (fine pointers only) ---------- */
  const hero = document.querySelector('.hero');
  if (hero && !reduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    root.classList.add('has-cursor');
    let raf = 0;
    let px = 0;
    let py = 0;
    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      px = event.clientX - rect.left;
      py = event.clientY - rect.top;
      if (!raf) {
        raf = window.requestAnimationFrame(() => {
          hero.style.setProperty('--mx', `${px}px`);
          hero.style.setProperty('--my', `${py}px`);
          raf = 0;
        });
      }
    });
  }

  /* ---------- Line-mask reveals: split each [data-lines] block into visual lines ---------- */
  const splitLines = (el) => {
    if (!el.dataset.originalText) {
      el.dataset.originalText = (el.textContent || '').trim().replace(/\s+/g, ' ');
    }
    const words = el.dataset.originalText.split(' ').filter(Boolean);
    if (!words.length) return;

    /* Measure with inline-block word probes so visual line breaks are exact. */
    el.textContent = '';
    const probes = words.map((word, index) => {
      const span = document.createElement('span');
      span.textContent = word;
      span.style.display = 'inline-block';
      el.appendChild(span);
      if (index < words.length - 1) el.appendChild(document.createTextNode(' '));
      return span;
    });

    const lines = [];
    let lastTop = null;
    probes.forEach((span) => {
      const top = span.offsetTop;
      if (lastTop === null || Math.abs(top - lastTop) > 2) {
        lines.push([]);
        lastTop = top;
      }
      lines[lines.length - 1].push(span.textContent);
    });

    el.textContent = '';
    lines.forEach((lineWords, index) => {
      const line = document.createElement('span');
      line.className = 'line';
      const inner = document.createElement('span');
      inner.className = 'line-inner';
      inner.style.setProperty('--i', index);
      inner.textContent = lineWords.join(' ');
      line.appendChild(inner);
      el.appendChild(line);
    });
  };

  const lineTargets = Array.from(document.querySelectorAll('[data-lines]'));
  if (lineTargets.length && !reduced) {
    const runSplit = () => {
      lineTargets.forEach(splitLines);
      root.classList.add('lines-ready');
    };
    runSplit();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(runSplit);
    }
    let resizeTimer = 0;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(runSplit, 150);
    });
  }

  /* ---------- Scroll reveal (replies, line masks, project card) ---------- */
  const reveals = Array.from(document.querySelectorAll('[data-reveal], [data-lines]'));
  const projectCard = document.querySelector('.project-card');
  if (projectCard) reveals.push(projectCard);

  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => {
      el.classList.add('is-visible');
      if (el === projectCard) el.classList.add('is-revealed');
    });
  }

  /* Release the card's clip-path after its wipe so hover shadows aren't clipped. */
  if (projectCard) {
    const finishCard = () => projectCard.classList.add('is-revealed');
    projectCard.addEventListener('transitionend', (event) => {
      if (event.target === projectCard && event.propertyName === 'clip-path') finishCard();
    });
    window.setTimeout(() => {
      if (projectCard.classList.contains('is-visible')) finishCard();
    }, 1600);
  }

  /* ---------- Active nav link ---------- */
  const navLinks = Array.from(document.querySelectorAll('[data-nav]'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navLinks.forEach((link) => {
          if (link.getAttribute('href') === id) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
    sections.forEach((section) => spy.observe(section));
  }

  /* ---------- Phone illustration: 12 × 4 heatmap ---------- */
  const heatmap = document.querySelector('[data-heatmap]');
  if (heatmap) {
    const pattern = [
      0, 2, 1, 3, 0, 2, 4, 2, 1, 3, 2, 4,
      1, 3, 2, 4, 1, 0, 3, 3, 2, 4, 1, 2,
      2, 1, 4, 3, 2, 1, 2, 4, 3, 1, 0, 3,
      0, 2, 3, 1, 4, 2, 3, 1, 2, 4, 2, 1,
    ];
    pattern.forEach((level, index) => {
      const cell = document.createElement('span');
      if (level > 0) cell.className = `l${level}`;
      cell.style.setProperty('--row', Math.floor(index / 12));
      cell.style.setProperty('--col', index % 12);
      heatmap.appendChild(cell);
    });
  }

  /* ---------- Footer year ---------- */
  const year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
})();
