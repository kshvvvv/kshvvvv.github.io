// Parametric curves, projected onto a 560 × 480 drawing plane. No WebGL required.
(() => {
  const canvas = document.querySelector('.plot canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    const poster = new Image();
    poster.className = 'poster';
    poster.alt = 'A trefoil knot drawn in fine strands of blue light';
    poster.src = 'assets/trefoil.webp';
    canvas.replaceWith(poster);
    return;
  }

  const { sin, cos, PI } = Math;
  const tau = 2 * PI;
  const curves = [
    { name: 'Trefoil knot', radius: .57, scale: 65, path: t => [
      sin(t) + 2 * sin(2 * t), cos(t) - 2 * cos(2 * t), -sin(3 * t),
    ] },
    { name: 'Figure eight', radius: .4, scale: 66, path: t => [
      (2 + cos(2 * t)) * cos(3 * t), (2 + cos(2 * t)) * sin(3 * t), sin(4 * t),
    ] },
    { name: 'Cinquefoil', radius: .37, scale: 68, path: t => [
      (2 + cos(5 * t)) * cos(2 * t), (2 + cos(5 * t)) * sin(2 * t), sin(5 * t),
    ] },
  ];
  const unit = v => {
    const length = Math.hypot(...v);
    return v.map(n => n / length);
  };
  const cross = ([a,b,c], [x,y,z]) => [b*z - c*y, c*x - a*z, a*y - b*x];
  const count = 360;
  let strands, dust;

  // The tangent and two perpendicular vectors define the local tube at t.
  // Cache the 3D geometry; only the camera changes during animation.
  function build({path, radius, scale}) {
    const frames = Array.from({length: count}, (_, i) => {
      const t = tau * i / count;
      const center = path(t);
      const tangent = unit(path(t + .0001).map((x,j) => x - center[j]));
      const u = unit(cross(tangent, [0,0,1]));
      const v = cross(tangent, u);
      return (angle, spread) => {
        const r = radius * spread * (1 + .12 * sin(t*6));
        const a = angle + 3*t + .45*sin(t*3);
        return center.map((x,j) => scale * (x + r * (u[j]*cos(a) + v[j]*sin(a))));
      };
    });
    strands = Array.from({length: 68}, (_, i) => frames.map(point =>
      point(i * tau / 68, 1 + .085 * sin(i * tau / 17))));
    let seed = 73;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    dust = Array.from({length: 3800}, () => {
      const point = frames[Math.floor(random() * count)];
      return point(random() * tau, .7 + random() ** 3 * 1.45);
    });
  }

  let pitch, yaw, roll;
  function resetCamera() {
    pitch = -.32;
    yaw = .14;
    roll = -.48;
  }
  function draw() {
    ctx.setTransform(canvas.width / 560, 0, 0, canvas.height / 480, canvas.width/2, canvas.height/2);
    ctx.clearRect(-280,-240,560,480);
    const cp = cos(pitch), sp = sin(pitch), cy = cos(yaw), sy = sin(yaw);
    const cr = cos(roll), sr = sin(roll);
    let x, y, z;
    function project([a,b,c]) {
      const h = a*cy + c*sy;
      const k = c*cy - a*sy;
      const v = b*cp - k*sp;
      z = b*sp + k*cp;
      x = h*cr - v*sr;
      y = h*sr + v*cr;
    }

    ctx.strokeStyle = '#899be13d';
    ctx.lineWidth = .7;
    ctx.setLineDash([2,6]);
    ctx.beginPath();
    ctx.arc(0,0,212,0,tau);
    ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(PI/2);
      ctx.fillStyle = '#c0cdff91';
      ctx.fillRect(-4,212,9,1);
      ctx.fillRect(0,208,1,9);
    }
    const ink = ctx.createLinearGradient(-180,-130,160,150);
    ink.addColorStop(0,'#6bd6ff');
    ink.addColorStop(.42,'#668aff');
    ink.addColorStop(.76,'#8776ff');
    ink.addColorStop(1,'#d6b1ff');
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = ink;
    for (let i = 0; i < strands.length; i++) {
      ctx.lineWidth = i % 9 === 0 ? 1.05 : .65;
      ctx.beginPath();
      for (let j = 0; j <= count; j++) {
        project(strands[i][j % count]);
        ctx.lineTo(x,y);
        if (j && j % 20 === 0) {
          ctx.globalAlpha = Math.max(.06, .31 + z * .00165) * (.8 + .2 * cos(i*.4));
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x,y);
        }
      }
    }
    ctx.fillStyle = '#a3baff';
    dust.forEach((point, i) => {
      project(point);
      ctx.globalAlpha = Math.max(.05, .42 + z * .0015);
      const size = i % 12 ? .83 : 1.5;
      ctx.fillRect(x,y,size,size);
    });
    ctx.globalAlpha = 1;
    for (let i = 0; i < 6; i++) {
      project(strands[11*i][(60*i+19) % count]);
      const glow = ctx.createRadialGradient(x,y,0,x,y,19);
      glow.addColorStop(0,'#feffff');
      glow.addColorStop(.09,'#e1eaff');
      glow.addColorStop(.24,'#638affad');
      glow.addColorStop(1,'#426bff00');
      ctx.fillStyle = glow;
      ctx.fillRect(x-19,y-19,38,38);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const play = document.querySelector('#play');
  const label = document.querySelector('#figure-name');
  let current = 0, playing = !reduced.matches, inView = true;
  let drag = null, frame = 0, last = 0;
  function animate(now) {
    frame = 0;
    if (!playing || drag || !inView || document.hidden) return;
    if (now - last >= 32) {
      const dt = Math.min(50, now - last) / 1000;
      yaw += dt * .12;
      roll += dt * .05;
      draw();
      last = now;
    }
    start();
  }
  function start() {
    if (!frame && playing && !drag && inView && !document.hidden) frame = requestAnimationFrame(animate);
  }
  function setPlaying(value) {
    playing = value;
    play.classList.toggle('paused', !playing);
    play.setAttribute('aria-label', playing ? 'Pause rotation' : 'Play rotation');
    start();
  }
  function change(step) {
    current = (current + step + curves.length) % curves.length;
    const curve = curves[current];
    resetCamera();
    build(curve);
    draw();
    label.querySelector('b').textContent = `Fig. 0${current+1}`;
    label.lastChild.textContent = ` ${curve.name}`;
    canvas.setAttribute('aria-label', curve.name);
  }
  document.querySelector('#prev').onclick = () => change(-1);
  document.querySelector('#forward').onclick = () => change(1);
  play.onclick = () => setPlaying(!playing);
  canvas.addEventListener('keydown', event => {
    if (event.key === ' ') {
      event.preventDefault();
      if (!event.repeat) setPlaying(!playing);
      return;
    }
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    setPlaying(false);
    if (event.key === 'ArrowUp') pitch -= .12;
    if (event.key === 'ArrowDown') pitch += .12;
    if (event.key === 'ArrowLeft') yaw -= .12;
    if (event.key === 'ArrowRight') yaw += .12;
    draw();
  });
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = {id: event.pointerId, x: event.clientX, y: event.clientY, yaw, pitch};
    canvas.setPointerCapture(drag.id);
  });
  canvas.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    yaw = drag.yaw + (event.clientX - drag.x) * .01;
    pitch = drag.pitch - (event.clientY - drag.y) * .01;
    draw();
  });
  canvas.addEventListener('lostpointercapture', event => {
    if (drag?.id !== event.pointerId) return;
    drag = null;
    start();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      start();
    }).observe(canvas);
  }
  document.addEventListener('visibilitychange', start);
  reduced.addEventListener('change', () => setPlaying(!reduced.matches));
  change(0);
  document.querySelector('.controls').hidden = false;
  canvas.hidden = false;
  setPlaying(playing);
})();
