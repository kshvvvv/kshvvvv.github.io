(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const precisePointer = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 641px)');
  const opening = document.querySelector('.opening');
  const art = document.querySelector('.type-art');
  const surface = document.querySelector('.type-surface');
  const ink = document.querySelector('.type-ink');
  const field = document.querySelector('#field-position');
  const strength = document.querySelector('#ink-strength');
  const orbit = document.querySelector('.orbit-lines ellipse');
  const bloom = document.querySelector('.bloom-head');
  const petals = document.querySelector('.bloom-petals');
  const innerPetals = document.querySelector('.bloom-inner');
  const bloomStem = document.querySelector('.bloom-stem');
  const baseline = document.querySelector('#name-baseline');
  const petalPoints = Array.from({ length: 141 }, (_, index) => index / 140 * Math.PI * 2);
  const details = [...document.querySelectorAll('.type-detail')].map((node, index) => ({ node, x: Number(node.dataset.x), y: Number(node.dataset.y), depth: Number(node.dataset.depth), phase: index * 2.4, offsetX: 0, offsetY: 0, vx: 0, vy: 0 }));
  const study = document.querySelector('.kinetic-study');
  const header = document.querySelector('.site-header');
  const navLinks = [...document.querySelectorAll('nav a')];
  const navSections = navLinks.map(link => document.querySelector(link.hash));
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const unit = value => clamp(value, 0, 1);
  let layout;
  let frame = 0;
  let measureFrame = 0;
  let artVisible = true;
  let studyVisible = false;
  let automaticTime = 0;
  let previousAutomaticFrame = 0;
  let previousDraw = 0;
  let motionPaused = false;
  const tiltToggle = document.querySelector('.tilt-toggle');
  const tiltStatus = document.querySelector('#tilt-status');
  const orientationAPI = window.DeviceOrientationEvent;
  const tilt = { enabled: false, listening: false, ready: false, base: null, samples: [], x: 700, y: 215, last: 0, timer: 0, attempt: 0 };
  const cursor = { x: 700, y: 215, force: 0, targetX: 700, targetY: 215, targetForce: 0 };
  const angleDifference = (value, base) => ((value - base + 540) % 360) - 180;
  function tiltSupported() { return window.isSecureContext && !!orientationAPI && !precisePointer.matches && !reduced.matches; }
  function tiltMessage(message) { tiltStatus.textContent = message; tiltStatus.hidden = !message; }
  function resetTilt() { tilt.ready = false; tilt.base = null; tilt.samples = []; opening.classList.remove('is-tilting'); }
  function calibrateTilt() {
    clearTimeout(tilt.timer); resetTilt(); tiltMessage('Hold comfortably to re-center.');
    tilt.timer = setTimeout(() => { if (!tilt.ready) disableTilt('No tilt readings. The animation is still playing.', true); }, 4000);
  }
  function readTilt(event) {
    if (!tilt.enabled || !canAnimateArtwork() || precisePointer.matches || !Number.isFinite(event.beta) || !Number.isFinite(event.gamma)) return;
    tilt.last = performance.now();
    if (!tilt.base) {
      tilt.samples.push({ beta: event.beta, gamma: event.gamma });
      if (tilt.samples.length < 6) return;
      const first = tilt.samples[0];
      tilt.base = { beta: first.beta + tilt.samples.reduce((sum, sample) => sum + angleDifference(sample.beta, first.beta), 0) / 6, gamma: tilt.samples.reduce((sum, sample) => sum + sample.gamma, 0) / 6 };
      tilt.ready = true; clearTimeout(tilt.timer); opening.classList.add('is-tilting');
      tiltToggle.textContent = 'Disable tilt'; tiltMessage('Tilt gently to play.');
    }
    const beta = angleDifference(event.beta, tilt.base.beta);
    const gamma = angleDifference(event.gamma, tilt.base.gamma);
    // Re-center Euler-axis flips rather than turning them into a sudden shove.
    if (Math.abs(beta) > 100 || Math.abs(gamma) > 100) { calibrateTilt(); return; }
    const angle = (screen.orientation?.angle ?? window.orientation ?? 0) * Math.PI / 180;
    const horizontal = gamma * Math.cos(angle) + beta * Math.sin(angle);
    const vertical = beta * Math.cos(angle) - gamma * Math.sin(angle);
    tilt.x = 700 + clamp(horizontal / 22, -1, 1) * 560;
    tilt.y = 215 + clamp(vertical / 22, -1, 1) * 155;
  }
  function syncTilt() {
    const shouldListen = tilt.enabled && tiltSupported() && canAnimateArtwork();
    tiltToggle.hidden = !tiltSupported() || motionPaused;
    if (shouldListen === tilt.listening) return;
    tilt.listening = shouldListen; clearTimeout(tilt.timer); resetTilt();
    if (shouldListen) {
      addEventListener('deviceorientation', readTilt, { passive: true });
      calibrateTilt();
    } else removeEventListener('deviceorientation', readTilt);
  }
  function disableTilt(message = '', retry = false) {
    tilt.enabled = false; tilt.attempt++; tiltToggle.disabled = false; syncTilt(); resetTilt();
    tiltToggle.textContent = retry ? 'Try tilt again' : 'Enable tilt'; tiltMessage(message);
  }
  tiltToggle.addEventListener('click', async () => {
    if (tilt.enabled) { disableTilt(); return; }
    if (!tiltSupported()) return;
    const attempt = ++tilt.attempt;
    tiltToggle.disabled = true;
    try {
      const permission = typeof orientationAPI.requestPermission === 'function' ? await orientationAPI.requestPermission() : 'granted';
      if (attempt !== tilt.attempt) return;
      if (permission !== 'granted') { disableTilt('Tilt is off. The animation is still playing.', true); return; }
      tilt.enabled = true; tiltToggle.disabled = false; tiltToggle.textContent = 'Disable tilt';
      tiltMessage('Hold your phone comfortably for a moment.'); syncTilt();
    } catch { if (attempt === tilt.attempt) disableTilt('Tilt is unavailable. The animation is still playing.', true); }
  });
  function reorientTilt() { if (tilt.listening) calibrateTilt(); }
  if (screen.orientation?.addEventListener) screen.orientation.addEventListener('change', reorientTilt);
  else addEventListener('orientationchange', reorientTilt);

  // A single botanical form grows toward the field without rotating the scene.
  function drawBloom(x, y) {
    const dx = x - 1000;
    const dy = y - 82;
    const near = Math.max(0, 1 - Math.hypot(dx, dy) / 680);
    const direction = Math.atan2(dy, dx);
    const leanX = dx / 1400 * 16;
    const leanY = dy / 430 * 9;
    const shape = (radius, depth, turn) => petalPoints.map((angle, index) => {
      const growth = 1 + near * .32 + Math.cos(angle - direction) * near * .15;
      const r = (radius + Math.cos(angle * 7 + turn) * depth) * growth;
      return (index ? 'L' : 'M') + (Math.cos(angle) * r).toFixed(2) + ' ' + (Math.sin(angle) * r).toFixed(2);
    }).join('') + 'Z';
    petals.setAttribute('d', shape(38, 15, x / 1400 * 1.6));
    innerPetals.setAttribute('d', shape(21, 8, -y / 430 * 2));
    bloom.setAttribute('transform', 'translate(' + (1000 + leanX).toFixed(2) + ' ' + (82 + leanY).toFixed(2) + ')');
    bloomStem.setAttribute('d', 'M' + (1000 + leanX).toFixed(2) + ' ' + (82 + leanY).toFixed(2) + 'C1080 96 1128 360 1287 348');
  }
  drawBloom(700, 215);
  function drawName(x, y, time, force) {
    const pull = (y - 215) / 215 * 34 * Math.min(1, force / 100);
    const points = Array.from({ length: 17 }, (_, index) => {
      const px = 28 + index * 80;
      const local = Math.exp(-Math.pow((px - x) / 250, 2));
      return { x: px, y: 354 + Math.sin(index * .55 + time * .7) * 3.5 + local * pull };
    });
    let path = 'M' + points[0].x + ' ' + points[0].y.toFixed(2);
    for (let index = 0; index < points.length - 1; index++) {
      const before = points[Math.max(0, index - 1)];
      const start = points[index];
      const end = points[index + 1];
      const after = points[Math.min(points.length - 1, index + 2)];
      path += 'C' + (start.x + (end.x - before.x) / 6).toFixed(2) + ' ' + (start.y + (end.y - before.y) / 6).toFixed(2) + ' ' + (end.x - (after.x - start.x) / 6).toFixed(2) + ' ' + (end.y - (after.y - start.y) / 6).toFixed(2) + ' ' + end.x + ' ' + end.y.toFixed(2);
    }
    baseline.setAttribute('d', path);
  }

  // Layout reads happen on size/font changes, separate from animation writes.
  // The art is one continuous field. There are no cursor zones or preset poses.
  function measure() {
    measureFrame = 0;
    const artRect = surface.getBoundingClientRect();
    const openingRect = opening.getBoundingClientRect();
    const studyRect = study.getBoundingClientRect();
    layout = {
      artLeft: artRect.left, artTop: artRect.top + scrollY, artWidth: artRect.width, artHeight: artRect.height,
      openingTop: openingRect.top + scrollY, openingHeight: openingRect.height,
      studyTop: studyRect.top + scrollY, studyHeight: studyRect.height,
      headerHeight: header.offsetHeight, pageHeight: document.documentElement.scrollHeight,
      sections: navSections.map(section => section.getBoundingClientRect().top + scrollY),
    };
    schedule();
  }
  function scheduleMeasure() { if (!measureFrame) measureFrame = requestAnimationFrame(measure); }
  function canAnimateAutomatically() { return !precisePointer.matches && canAnimateArtwork(); }
  function canAnimateArtwork() { return !motionPaused && !reduced.matches && !document.hidden && artVisible; }
  function paint(time) {
    frame = 0;
    if (!layout || document.hidden) return;
    const automatic = canAnimateAutomatically();
    if (canAnimateArtwork() && time - previousDraw < 32) { schedule(); return; }
    previousDraw = time;
    let currentSection = -1;
    layout.sections.forEach((top, index) => { if (top <= scrollY + layout.headerHeight + 90) currentSection = index; });
    if (scrollY + innerHeight >= layout.pageHeight - 2) currentSection = navLinks.length - 1;
    navLinks.forEach((link, index) => {
      if (index === currentSection) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    if (artVisible) {
      const progress = reduced.matches || motionPaused ? 0 : unit((scrollY - layout.openingTop) / layout.openingHeight);
      art.style.setProperty('--type-y', -4 * progress + 'px');
      art.style.setProperty('--type-stretch', 1 + .015 * progress);
    }
    if (studyVisible) {
      const progress = unit((scrollY + innerHeight - layout.studyTop) / (innerHeight + layout.studyHeight));
      study.style.setProperty('--study-shift', reduced.matches ? 0 : (1 - 2 * progress) * .65);
    }
    if (reduced.matches || motionPaused || !artVisible) return;
    if (previousAutomaticFrame) automaticTime += Math.min(50, time - previousAutomaticFrame);
    previousAutomaticFrame = time;
    const t = automaticTime / 1000;
    if (automatic) {
      if (tilt.ready && time - tilt.last > 2500) disableTilt('Tilt readings stopped. The animation is still playing.', true);
      cursor.targetX = tilt.ready ? tilt.x : 700 + Math.sin(t * .24) * 370 + Math.cos(t * .49) * 110;
      cursor.targetY = tilt.ready ? tilt.y : 215 + Math.sin(t * .31) * 105 + Math.cos(t * .57) * 30;
      cursor.targetForce = tilt.ready ? 125 : 125 + Math.sin(t * .27) * 35;
      ink.setAttribute('filter', 'url(#ink-displace)');
    }
    cursor.x += (cursor.targetX - cursor.x) * .16;
    cursor.y += (cursor.targetY - cursor.y) * .16;
    cursor.force += (cursor.targetForce - cursor.force) * .13;
    const x = unit(cursor.x / 1400);
    const y = unit(cursor.y / 430);
    const style = art.style;
    style.setProperty('--echo-x', ((x - .5) * 40).toFixed(2) + 'px');
    style.setProperty('--echo-y', ((y - .5) * 28).toFixed(2) + 'px');
    style.setProperty('--echo-r', ((x - .5) * 1.8).toFixed(3) + 'deg');
    style.setProperty('--echo-a', (.18 + x * .58).toFixed(3));
    style.setProperty('--ink-x', ((x - .5) * -10).toFixed(2) + 'px');
    style.setProperty('--ink-y', ((y - .5) * -8).toFixed(2) + 'px');
    style.setProperty('--ink-r', ((y - .5) * .7).toFixed(3) + 'deg');
    style.setProperty('--ink-opacity', (1 - x * .26).toFixed(3));
    style.setProperty('--orbit-turn', ((x - .5) * 4).toFixed(2) + 'deg');
    field.setAttribute('cx', cursor.x.toFixed(2)); field.setAttribute('cy', cursor.y.toFixed(2));
    field.setAttribute('rx', (150 + y * 110).toFixed(2)); field.setAttribute('ry', (145 + x * 100).toFixed(2));
    strength.setAttribute('scale', cursor.force.toFixed(2));
    orbit.setAttribute('cx', (1040 + (x - .5) * 16).toFixed(2));
    orbit.setAttribute('cy', (224 + (y - .5) * 8).toFixed(2));
    orbit.setAttribute('rx', (300 + (y - .5) * 12).toFixed(2));
    orbit.setAttribute('ry', (125 + (x - .5) * 10).toFixed(2));
    drawBloom(cursor.x, cursor.y);
    drawName(cursor.x, cursor.y, t, cursor.force);
    details.forEach(detail => {
      const dx = detail.x - cursor.x;
      const dy = detail.y - cursor.y;
      const distance = Math.max(1, Math.hypot(dx, dy));
      const near = Math.max(0, 1 - distance / 290) * Math.min(1, cursor.force / 100);
      const targetX = Math.sin(t * (.5 + detail.depth * .2) + detail.phase) * (10 + detail.depth * 12) + dx / distance * near * 60;
      const targetY = Math.cos(t * (.4 + detail.depth * .2) + detail.phase) * 14 + dy / distance * near * 46;
      detail.vx = (detail.vx + (targetX - detail.offsetX) * .06) * .72;
      detail.vy = (detail.vy + (targetY - detail.offsetY) * .06) * .72;
      detail.offsetX += detail.vx; detail.offsetY += detail.vy;
      const turn = Math.sin(t * .6 + detail.phase) * 12 + detail.offsetX * .25;
      detail.node.setAttribute('transform', 'translate(' + (detail.x + detail.offsetX).toFixed(2) + ' ' + (detail.y + detail.offsetY).toFixed(2) + ') rotate(' + turn.toFixed(2) + ') scale(' + (1 + near * .7).toFixed(3) + ')');
      detail.node.style.opacity = (.65 + near * .35).toFixed(3);
    });
    const moving = Math.abs(cursor.targetX - cursor.x) > .2 || Math.abs(cursor.targetY - cursor.y) > .2 || Math.abs(cursor.targetForce - cursor.force) > .1;
    if (!moving && cursor.targetForce === 0) ink.removeAttribute('filter');
    if (canAnimateArtwork()) schedule();
  }
  function schedule() { if (!frame && !document.hidden) frame = requestAnimationFrame(paint); }
  function stopField() {
    cursor.targetForce = 0; cursor.force = 0; previousAutomaticFrame = 0;
    strength.setAttribute('scale', '0'); ink.removeAttribute('filter');
  }
  function updateAutomatic() {
    previousAutomaticFrame = 0;
    syncTilt();
    if (canAnimateAutomatically()) schedule();
  }
  function followPointer(event) {
    if (!precisePointer.matches || event.pointerType !== 'mouse' || motionPaused || reduced.matches || !layout?.artWidth || !layout?.artHeight) return;
    cursor.targetX = clamp((event.clientX - layout.artLeft) / layout.artWidth * 1400, 0, 1400);
    cursor.targetY = clamp((event.clientY + scrollY - layout.artTop) / layout.artHeight * 430, 0, 430);
    cursor.targetForce = 100 + (1 - cursor.targetY / 430) * 105;
    ink.setAttribute('filter', 'url(#ink-displace)'); schedule();
  }
  opening.addEventListener('pointerenter', followPointer);
  opening.addEventListener('pointermove', followPointer);
  opening.addEventListener('pointerleave', () => { cursor.targetForce = 0; schedule(); });
  opening.addEventListener('pointercancel', () => { cursor.targetForce = 0; schedule(); });
  function configureInteraction() {
    stopField(); opening.classList.toggle('is-automatic', !precisePointer.matches);
    opening.classList.toggle('is-reduced-motion', reduced.matches);
    updateAutomatic(); schedule();
  }
  precisePointer.addEventListener('change', configureInteraction);
  surface.hidden = false;
  document.querySelector('.static-name').hidden = true;
  document.querySelector('.type-tools').hidden = false;
  ink.removeAttribute('filter');
  const motionToggle = document.querySelector('.motion-toggle');
  motionToggle.hidden = reduced.matches;
  motionToggle.addEventListener('click', () => {
    motionPaused = !motionPaused;
    motionToggle.textContent = motionPaused ? 'Resume motion' : 'Pause motion';
    art.classList.remove('is-entering');
    stopField(); updateAutomatic(); schedule();
  });

  const takeButton = document.querySelector('.take-button');
  let take = 0;
  let takeTimer;
  takeButton.hidden = false;
  takeButton.addEventListener('click', () => {
    clearTimeout(takeTimer); study.classList.add('is-recomposing');
    take = (take + 1) % 3; study.dataset.take = String(take);
    document.querySelector('#take-number').textContent = 'Take 0' + (take + 1) + ' / 03';
    takeTimer = setTimeout(() => study.classList.remove('is-recomposing'), 700);
  });

  // All content is visible without scripting. Focus and hash navigation remove
  // an entrance immediately, and one-time observers disconnect after revealing.
  const pendingReveals = new Set();
  let revealObserver;
  function reveal(node, immediate = false) {
    if (immediate) node.classList.remove('reveal-ready');
    node.classList.remove('reveal-pending'); pendingReveals.delete(node);
    revealObserver?.unobserve(node);
    if (!pendingReveals.size) revealObserver?.disconnect();
  }
  if (!reduced.matches && 'IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(entries => { entries.forEach(entry => { if (entry.isIntersecting) reveal(entry.target); }); }, { rootMargin: '0px 0px -24px 0px' });
    document.querySelectorAll('.section-intro,.project-gallery,.creative-heading,.about-layout,.contact-heading').forEach(node => {
      if (node.getBoundingClientRect().top < innerHeight) return;
      node.classList.add('reveal-ready','reveal-pending'); pendingReveals.add(node); revealObserver.observe(node);
    });
  }
  function revealReached(target) {
    if (target) [...pendingReveals].forEach(node => { if (node.contains(target) || target.contains(node)) reveal(node, true); });
  }
  document.addEventListener('focusin', event => revealReached(event.target));
  function hashReached() { revealReached(document.getElementById(location.hash.slice(1))); schedule(); }
  addEventListener('hashchange', hashReached);
  if ('IntersectionObserver' in window) {
    const visibility = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.target === art) {
          artVisible = entry.isIntersecting;
          if (!artVisible) stopField();
          updateAutomatic();
        }
        if (entry.target === study) studyVisible = entry.isIntersecting;
      }); schedule();
    }, { threshold: 0 });
    visibility.observe(art); visibility.observe(study);
  } else { studyVisible = true; }
  reduced.addEventListener('change', () => {
    art.classList.remove('is-entering');
    opening.classList.toggle('is-reduced-motion', reduced.matches);
    cursor.targetForce = 0; cursor.force = 0; strength.setAttribute('scale','0'); ink.removeAttribute('filter');
    motionToggle.hidden = reduced.matches;
    if (reduced.matches) disableTilt();
    if (reduced.matches) {
      baseline.setAttribute('d', 'M28 354H1308'); drawBloom(700, 215);
      ['--echo-x','--echo-y','--echo-r','--echo-a','--ink-x','--ink-y','--ink-r','--ink-opacity','--orbit-turn'].forEach(property => art.style.removeProperty(property));
      orbit.setAttribute('cx', '1040'); orbit.setAttribute('cy', '224'); orbit.setAttribute('rx', '300'); orbit.setAttribute('ry', '125');
      details.forEach(detail => { detail.offsetX = 0; detail.offsetY = 0; detail.vx = 0; detail.vy = 0; detail.node.setAttribute('transform', 'translate(' + detail.x + ' ' + detail.y + ')'); detail.node.style.removeProperty('opacity'); });
      [...pendingReveals].forEach(node => reveal(node, true));
    }
    updateAutomatic(); schedule();
  });
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', scheduleMeasure);
  addEventListener('pageshow', scheduleMeasure);
  if ('ResizeObserver' in window) new ResizeObserver(scheduleMeasure).observe(document.body);
  document.fonts.ready.then(scheduleMeasure);
  measure(); hashReached(); configureInteraction();
  if (!reduced.matches && scrollY < 40 && !location.hash) {
    art.classList.add('is-entering'); setTimeout(() => art.classList.remove('is-entering'), 1150);
  }

  // Ordinary image links remain the baseline and modifier clicks stay native.
  const screens = [...document.querySelectorAll('.screens a')];
  const preview = document.querySelector('.preview');
  const thumbnail = preview.querySelector('img');
  const source = preview.querySelector('source');
  const narrow = matchMedia(source.media);
  const dialog = document.querySelector('dialog');
  const full = dialog.querySelector('img');
  let selected = screens[0];
  const modified = event => event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
  function syncPreview() {
    preview.href = narrow.matches ? source.srcset : thumbnail.src;
    if (dialog.open) { full.src = preview.href; full.alt = thumbnail.alt; }
  }
  narrow.addEventListener('change', syncPreview);
  screens.forEach((screen, index) => {
    screen.addEventListener('click', event => {
      if (modified(event)) return;
      event.preventDefault();
      selected = screen;
      screens.forEach(link => link.removeAttribute('aria-current'));
      screen.setAttribute('aria-current', 'true');
      source.srcset = screen.dataset.phone || screen.href;
      thumbnail.src = screen.href;
      thumbnail.alt = screen.dataset.description;
      syncPreview();
      preview.setAttribute('aria-label', 'Enlarge ' + screen.textContent + ' screenshot');
      document.querySelector('#screen-number').textContent = String(index + 1).padStart(2, '0');
      document.querySelector('#gallery-status').textContent = screen.textContent + ' screenshot selected.';
    });
  });
  preview.addEventListener('click', event => {
    if (modified(event) || typeof dialog.showModal !== 'function') return;
    event.preventDefault();
    full.src = preview.href;
    full.alt = thumbnail.alt;
    document.querySelector('#dialog-title').textContent = 'Axiom / ' + selected.textContent;
    dialog.showModal();
  });
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => preview.focus({ preventScroll: true }));
  syncPreview();

  const clock = document.querySelector('#time');
  const year = document.querySelector('#year');
  const indiaTime = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false });
  const indiaYear = new Intl.DateTimeFormat('en', { timeZone: 'Asia/Kolkata', year: 'numeric' });
  let clockTimer;
  function updateClock() {
    const now = new Date();
    clock.textContent = indiaTime.format(now) + ' IST';
    year.textContent = indiaYear.format(now);
  }
  function clockVisibility() {
    clearInterval(clockTimer);
    if (!document.hidden) { updateClock(); clockTimer = setInterval(updateClock, 30000); }
    if (document.hidden) stopField();
    updateAutomatic();
    scheduleMeasure();
  }
  document.addEventListener('visibilitychange', clockVisibility);
  clockVisibility();
})();
