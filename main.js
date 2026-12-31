(() => {
  const clock = document.querySelector('#time');
  const format = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false,
  });
  function tick() {
    clock.textContent = `${format.format(new Date())} IST`;
    document.querySelector('#year').textContent = new Date().getFullYear();
  }
  tick();
  setInterval(tick, 30000);

  const links = [...document.querySelectorAll('nav a')];
  const sections = links.map(link => document.querySelector(link.hash));
  let pending = false;
  function highlight() {
    pending = false;
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    let current = atEnd ? links.length - 1 : sections.reduce((index, section, i) =>
      section.getBoundingClientRect().top <= Math.max(100, innerHeight * .34) ? i : index, 0);
    // On tall screens About and Connect may share the same scroll position.
    if (atEnd) {
      const target = links.findIndex(link => link.hash === location.hash);
      if (target > 0 && sections[target].getBoundingClientRect().top >= document.querySelector('header').offsetHeight - 2) {
        current = target;
      }
    }
    links.forEach((link, i) => {
      if (i === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function schedule() {
    if (!pending) requestAnimationFrame(highlight);
    pending = true;
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  addEventListener('hashchange', schedule);
  highlight();

  // Keep the original links usable for opening or saving a full-size preview.
  const screens = document.querySelectorAll('.screens a');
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
  for (const screen of screens) {
    screen.addEventListener('click', event => {
      if (modified(event)) return;
      event.preventDefault();
      screens.forEach(link => link.removeAttribute('aria-current'));
      screen.setAttribute('aria-current', 'true');
      source.srcset = screen.dataset.phone || screen.href;
      thumbnail.src = screen.href;
      syncPreview();
      thumbnail.alt = screen.dataset.description;
      preview.setAttribute('aria-label', `Enlarge ${screen.textContent} screenshot`);
    });
  }
  preview.addEventListener('click', event => {
    if (modified(event) || !dialog.showModal) return;
    event.preventDefault();
    full.src = preview.href;
    full.alt = thumbnail.alt;
    dialog.querySelector('span').textContent = `Axiom / ${document.querySelector('.screens [aria-current]').textContent}`;
    dialog.showModal();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
})();
