// Draw a tubular trefoil, with the foreground strands carrying more ink.
// A transparent second canvas animates just the signals on the graph.
(() => {
  const view = document.querySelector('.knot');
  const ink = view.querySelector('canvas').getContext('2d');
  const light = view.lastElementChild.getContext('2d');
  if (!ink || !light) return;

  const { PI, sin, cos, hypot } = Math;
  const turn = 2 * PI;
  const width = 840, height = 660;
  const angle = .25, tilt = .39, roll = -.56;
  const d = 2.56;

  function point(t, q, r = 1) {
    // Unit vectors normal to the tangent of the knot define each cross section.
    const x = sin(t) + d*sin(2*t), y = cos(t) - d*cos(2*t), z = -1.22*sin(3*t);
    const u = cos(t) + 2*d*cos(2*t), v = -sin(t) + 2*d*sin(2*t), w = -3.66*cos(3*t);
    const h = hypot(u, v), length = hypot(h, w);
    r *= .94 + .15*sin(3*t + .5);
    const a = r*cos(q + 3*t), b = r*sin(q + 3*t);
    const X = x - a*v/h - b*u*w/(length*h);
    const Y = y + a*u/h - b*v*w/(length*h);
    const Z = z + b*h/length;
    const px = X*cos(angle) - Y*sin(angle), py = X*sin(angle) + Y*cos(angle);
    const ry = py*cos(tilt) + Z*sin(tilt);
    const depth = Z*cos(tilt) - py*sin(tilt);
    return {
      x: 393 + (px*cos(roll) - ry*sin(roll))*82,
      y: 366 + (px*sin(roll) + ry*cos(roll))*64,
      z: (depth + 3.4) / 6.8
    };
  }

  function dot(ctx, p, radius, color, opacity) {
    ctx.fillStyle = color;
    ctx.globalAlpha = opacity;
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius, 0, turn);
    ctx.fill();
  }

  function wire(p, next, color, opacity, weight) {
    ink.strokeStyle = color;
    ink.globalAlpha = opacity;
    ink.lineWidth = weight;
    ink.beginPath();
    ink.moveTo(p.x, p.y);
    ink.lineTo(next.x, next.y);
    ink.stroke();
  }

  function draw() {
    let seed = 39;
    function random() {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    }

    const blue = '#114eff', indigo = '#1024c7', cyan = '#00a3ff';
    const scatter = [];
    for (let i = 0; i < 2300; i++) {
      const p = point(random()*turn, random()*turn, 1 + random()**1.6 * 1.8);
      dot(ink, p, .4 + random()**3*1.3, blue, .1+random()*.55);
      if (i % 12 === 0) scatter.push(p);
    }
    for (const p of scatter) {
      for (const other of scatter) {
        const dist = hypot(p.x-other.x, p.y-other.y);
        if (p.x < other.x && dist < 135) wire(p, other, blue, .5*(1-dist/145), .75);
      }
      dot(ink, p, 1.5 + random()**3 * 4, blue, .12 + .85*p.z);
    }

    const rows = 366, cols = 56;
    const mesh = Array.from({length: rows}, (_, i) =>
      Array.from({length: cols}, (_, j) => point(turn*i/rows, turn*j/cols)));
    mesh.forEach((row,i) => row.forEach((p,j) => {
      const next = mesh[(i+1)%rows];
      const color = j % 6 === 1 || p.z < .40 ? cyan : p.z > .72 ? indigo : blue;
      wire(p, next[j], color, .02 + .91*p.z, j % 6 === 0 ? 1.3 : .62);
      if (i % 2 === 0) wire(p, row[(j+1)%cols], color, .04 + .26*p.z, .65);
      if ((i+j) % 3 === 0) wire(p, next[(j+1)%cols], color, .04 + .16*p.z, .56);
      dot(ink, p, (.57 + 1.25*p.z) * (.72 + .42*random()), color, .1+.9*p.z);
      if (random() < .006) dot(ink, p, 1.8 + 3.5*random(), color, .6 + .4*p.z);
    }));
    ink.globalAlpha = 1;
  }

  // The geometry is fixed. Render it only once, at up to twice the design resolution.
  const scale = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  for (const ctx of [ink, light]) {
    ctx.canvas.width = width * scale;
    ctx.canvas.height = height * scale;
    ctx.scale(scale, scale);
  }
  draw();

  const control = document.querySelector('.motion');
  const label = control.querySelector('span');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduce.matches;
  let visible = true;
  let frame, last, phase = 0;

  function animate(now) {
    frame = requestAnimationFrame(animate);
    if (now - last < 1000 / 30) return;
    phase += Math.min(now - last, 80) / 12000;
    last = now;
    light.clearRect(0, 0, width, height);
    for (let i = 0; i < 16; i++) {
      const q = i*turn/16;
      const head = i*2.4 + phase*(1 + i % 4 * .2);
      const p = point(head, q);
      for (let j = 1; j <= 16; j++) {
        const trail = point(head - j*.005, q);
        dot(light, trail, 2.2, '#157aff', p.z * (1 - j/16));
      }
      dot(light, p, 11, '#267fff', .23*p.z);
      dot(light, p, 5.5, '#194ffb', .38 + .6*p.z);
      dot(light, p, 3.3, '#fff', .45 + .55*p.z);
    }
  }

  function update() {
    cancelAnimationFrame(frame);
    control.classList.toggle('paused', paused);
    label.dataset.ko = paused ? '애니메이션 재생' : '애니메이션 일시 정지';
    label.dataset.en = paused ? 'Play animation' : 'Pause animation';
    label.textContent = label.dataset[document.documentElement.lang];
    if (!paused && visible && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(animate);
    }
  }

  control.hidden = false;
  control.addEventListener('click', () => { paused = !paused; update(); });
  reduce.addEventListener('change', () => { paused = reduce.matches; update(); });
  document.addEventListener('visibilitychange', update);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(view);
  }
  update();
})();
