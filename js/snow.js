// Christmas snow. Shows from 1 December to 6 January only.
(() => {
  const now = new Date();
  const inSeason = now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 6);
  if (!inSeason || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  // pointer-events:none lets taps pass through to the buttons underneath
  canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9999';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  let w, h, flakes = [], last = performance.now();

  const flake = (y) => ({
    x: Math.random() * w,
    y,
    r: 1 + Math.random() * 2.5,          // size
    speed: 25 + Math.random() * 45,      // pixels per second
    phase: Math.random() * Math.PI * 2,  // side-to-side sway
  });

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(120, Math.round(w / 10)); // fewer flakes on phones
    flakes = Array.from({ length: count }, () => flake(Math.random() * h));
  }

  function draw(time) {
    const dt = Math.min((time - last) / 1000, 0.05);
    last = time;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = +getComputedStyle(document.body).color.match(/[0-9]+/)[0] < 128 ? '#8aa9c9' : 'rgba(255,255,255,0.75)';
    flakes.forEach((f, i) => {
      f.y += f.speed * dt;
      f.phase += dt;
      f.x += Math.sin(f.phase) * 15 * dt;
      if (f.y > h + f.r) flakes[i] = flake(-f.r);
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(draw);
})();
