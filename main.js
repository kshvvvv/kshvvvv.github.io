(() => {
  const clock = document.querySelector('#time');
  const year = document.querySelector('#year');
  const format = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false,
  });
  function tick() {
    clock.textContent = format.format(new Date()) + ' IST';
    year.textContent = new Date().getFullYear();
  }
  tick();
  setInterval(tick, 30000);

  const links = [...document.querySelectorAll('nav a')];
  const sections = links.map(link => document.querySelector(link.hash));
  let pending = false;
  function highlight() {
    pending = false;
    let current = -1;
    const threshold = document.querySelector('.site-header').offsetHeight + 80;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= threshold) current = index;
    });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
      current = links.length - 1;
    }
    links.forEach((link, index) => {
      if (index === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(highlight);
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  addEventListener('hashchange', schedule);
  highlight();

  // Event-driven depth, kept out of touch and reduced-motion experiences.
  const hero = document.querySelector('.hero');
  const sculpture = document.querySelector('.sculpture');
  const motion = matchMedia('(prefers-reduced-motion: no-preference) and (pointer: fine)');
  let artFrame = 0;
  let pointerX = 0;
  let pointerY = 0;
  function paintArt() {
    artFrame = 0;
    if (!motion.matches) return;
    const bounds = hero.getBoundingClientRect();
    sculpture.style.setProperty('--rx', pointerY * -4 + 'deg');
    sculpture.style.setProperty('--ry', pointerX * 4 + 'deg');
    sculpture.style.setProperty('--dx', pointerX * 12 + 'px');
    sculpture.style.setProperty('--drift', Math.min(32, Math.max(0, -bounds.top * .045)) + 'px');
  }
  function scheduleArt() {
    if (motion.matches && !artFrame) artFrame = requestAnimationFrame(paintArt);
  }
  hero.addEventListener('pointermove', event => {
    if (!motion.matches || event.pointerType === 'touch') return;
    const bounds = hero.getBoundingClientRect();
    pointerX = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
    pointerY = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
    scheduleArt();
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { pointerX = 0; pointerY = 0; scheduleArt(); });
  addEventListener('scroll', () => {
    const bounds = hero.getBoundingClientRect();
    if (bounds.bottom > 0 && bounds.top < innerHeight) scheduleArt();
  }, { passive: true });
  motion.addEventListener('change', () => {
    if (artFrame) cancelAnimationFrame(artFrame);
    artFrame = 0;
    sculpture.style.removeProperty('--rx');
    sculpture.style.removeProperty('--ry');
    sculpture.style.removeProperty('--dx');
    sculpture.style.removeProperty('--drift');
    pointerX = 0; pointerY = 0;
  });

  // A small, deliberate interaction that also works on touch and keyboards.
  const poster = document.querySelector('.visual-poster');
  const lightButtons = [...poster.querySelectorAll('button[data-light]')];
  lightButtons.forEach(button => {
    button.addEventListener('click', () => {
      poster.dataset.light = button.dataset.light;
      lightButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    });
  });
  poster.querySelector('.light-controls').hidden = false;

  // Only unseen content is prepared for a single entrance. No scroll timeline.
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const revealNodes = [...document.querySelectorAll('.section-intro, .project-gallery, .creative-heading, .visual-poster, .about-layout, .contact-heading')];
  const pendingReveals = new Set();
  let revealObserver;
  function reveal(node) {
    node.classList.remove('reveal-pending');
    pendingReveals.delete(node);
    revealObserver?.unobserve(node);
    if (!pendingReveals.size) revealObserver?.disconnect();
  }
  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) reveal(entry.target); });
    }, { threshold: 0, rootMargin: '0px 0px -24px 0px' });
    revealNodes.forEach(node => {
      if (node.getBoundingClientRect().top < innerHeight) return;
      node.classList.add('reveal-ready', 'reveal-pending');
      pendingReveals.add(node);
      revealObserver.observe(node);
    });
  }
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) [...pendingReveals].forEach(reveal);
  });
  function revealReached(target) {
    if (!target) return;
    [...pendingReveals].forEach(node => {
      if (node.contains(target) || target.contains(node)) {
        node.classList.remove('reveal-ready');
        reveal(node);
      }
    });
  }
  document.addEventListener('focusin', event => revealReached(event.target));
  function revealHash() {
    revealReached(document.getElementById(location.hash.slice(1)));
  }
  addEventListener('hashchange', revealHash);
  revealHash();

  // Keep gallery links usable for opening or saving full-size files without JS.
  const screens = [...document.querySelectorAll('.screens a')];
  const preview = document.querySelector('.preview');
  const thumbnail = preview.querySelector('img');
  const source = preview.querySelector('source');
  const narrow = matchMedia(source.media);
  const dialog = document.querySelector('dialog');
  const full = dialog.querySelector('img');
  function syncPreview() {
    preview.href = narrow.matches ? source.srcset : thumbnail.src;
    if (dialog.open) full.src = preview.href;
  }
  narrow.addEventListener('change', syncPreview);
  syncPreview();
  const modified = event => event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
  screens.forEach((screen, index) => {
    screen.addEventListener('click', event => {
      if (modified(event)) return;
      event.preventDefault();
      screens.forEach(link => link.removeAttribute('aria-current'));
      screen.setAttribute('aria-current', 'true');
      source.srcset = screen.dataset.phone || screen.href;
      thumbnail.src = screen.href;
      thumbnail.alt = screen.dataset.description;
      syncPreview();
      preview.setAttribute('aria-label', 'Enlarge ' + screen.textContent + ' screenshot');
      document.querySelector('#screen-number').textContent = String(index + 1).padStart(2, '0');
    });
  });
  preview.addEventListener('click', event => {
    if (modified(event) || !dialog.showModal) return;
    event.preventDefault();
    full.src = preview.href;
    full.alt = thumbnail.alt;
    document.querySelector('#dialog-title').textContent = 'Axiom / ' + document.querySelector('.screens [aria-current]').textContent;
    dialog.showModal();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
})();
