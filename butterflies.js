(() => {
  const canvas = document.querySelector('#heroButterflies');
  const hero = document.querySelector('.hero');
  const form = document.querySelector('#searchForm');
  if (!canvas || !hero || !form || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const palettes = [[331, 287, 44], [286, 323, 198], [345, 270, 42], [259, 320, 179]];
  const random = (min, max) => min + Math.random() * (max - min);
  let width = 0, height = 0, dpr = 1, raf = 0, previous = 0;
  const butterflies = [];
  const sparks = [];

  function makeWing(kind, colors) {
    const wing = document.createElement('canvas');
    wing.width = 96; wing.height = 106;
    const g = wing.getContext('2d');
    if (!g) return wing;
    g.translate(22, 52); g.scale(1.35, 1.35);
    const path = () => {
      g.beginPath();
      if (!kind) {
        g.moveTo(0, 0); g.bezierCurveTo(3, -12, 16, -27, 29, -25);
        g.bezierCurveTo(35, -20, 33, -7, 25, -2); g.bezierCurveTo(16, 2, 7, 2, 0, 0);
      } else {
        g.moveTo(0, 1); g.bezierCurveTo(12, -1, 24, 3, 26, 12);
        g.bezierCurveTo(28, 19, 22, 24, 18, 27); g.bezierCurveTo(16, 32, 14, 35, 11, 39);
        g.bezierCurveTo(8, 33, 5, 22, 0, 12);
      }
      g.closePath();
    };
    g.save(); path(); g.clip();
    const fill = g.createLinearGradient(0, 4, 31, -25);
    fill.addColorStop(0, `hsla(${colors[0]},85%,42%,.88)`);
    fill.addColorStop(.52, `hsla(${colors[1]},92%,68%,.86)`);
    fill.addColorStop(1, `hsla(${colors[2]},88%,72%,.82)`);
    g.fillStyle = fill; g.fillRect(-8, -45, 58, 92);
    const glow = g.createRadialGradient(17, kind ? 17 : -12, 1, 17, kind ? 17 : -12, 24);
    glow.addColorStop(0, 'rgba(255,255,255,.48)'); glow.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = glow; g.fillRect(-8, -45, 58, 92);
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .65;
    const veins = kind ? [[26, 12], [25, 20], [20, 27], [13, 36]] : [[29, -24], [33, -16], [31, -8], [25, -2], [16, 1]];
    veins.forEach(([x, y]) => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(x * .5, y * .5, x, y); g.stroke(); });
    g.restore();
    g.shadowColor = `hsla(${colors[1]},90%,68%,.8)`; g.shadowBlur = 10;
    path(); g.strokeStyle = 'rgba(120,74,103,.56)'; g.lineWidth = 1.6; g.stroke();
    return wing;
  }

  const sprites = palettes.map(colors => ({ colors, fore: makeWing(false, colors), hind: makeWing(true, colors) }));
  function resize() {
    const box = hero.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = box.width; height = box.height;
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!butterflies.length) seed();
  }
  function seed() {
    for (let i = 0; i < 8; i++) {
      const sprite = sprites[i % sprites.length];
      butterflies.push({ x: random(18, width - 18), y: random(18, height - 18), vx: random(-.38, .38), vy: random(-.3, .3), size: random(.28, .43), phase: random(0, 6.28), angle: 0, sprite, life: Infinity, burst: false });
    }
  }
  function release(x, y) {
    const source = hero.getBoundingClientRect();
    const cx = x == null ? width * .53 : Math.max(0, Math.min(width, x - source.left));
    const cy = y == null ? height * .72 : Math.max(0, Math.min(height, y - source.top));
    for (let i = 0; i < 11; i++) {
      const angle = random(-Math.PI, Math.PI), speed = random(1.2, 2.9), sprite = sprites[Math.floor(Math.random() * sprites.length)];
      butterflies.push({ x: cx + random(-14, 14), y: cy + random(-8, 8), vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, size: random(.34, .58), phase: random(0, 6.28), angle, sprite, life: random(170, 245), burst: true });
    }
    for (let i = 0; i < 22; i++) sparks.push({ x: cx, y: cy, vx: random(-2.5, 2.5), vy: random(-2.8, 2.1), life: random(26, 42), hue: random(285, 350) });
  }
  function draw(now) {
    if (document.hidden) { raf = 0; return; }
    const dt = Math.min((now - (previous || now)) / 16.67, 2); previous = now;
    ctx.clearRect(0, 0, width, height);
    for (let i = butterflies.length - 1; i >= 0; i--) {
      const b = butterflies[i];
      if (b.burst) {
        b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt;
        b.vx += random(-.025, .025) * dt; b.vy -= .008 * dt;
        if (b.life <= 0) { butterflies.splice(i, 1); continue; }
      } else {
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < 12 || b.x > width - 12) b.vx *= -1;
        if (b.y < 12 || b.y > height - 12) b.vy *= -1;
        b.vx += random(-.012, .012) * dt; b.vy += random(-.012, .012) * dt;
        b.vx = Math.max(-.48, Math.min(.48, b.vx)); b.vy = Math.max(-.38, Math.min(.38, b.vy));
      }
      b.phase += .1 * dt;
      b.angle += (Math.atan2(b.vy, b.vx) + Math.PI / 2 - b.angle) * .035 * dt;
      const flap = .2 + .8 * Math.abs(Math.cos(b.phase));
      const fade = b.burst ? Math.min(1, b.life / 45) : .58;
      const s = b.size;
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.angle); ctx.globalAlpha = fade;
      for (const side of [1, -1]) {
        ctx.save(); ctx.scale(side * flap, 1); ctx.drawImage(b.sprite.hind, -17 * s, -20 * s, 42 * s, 48 * s); ctx.restore();
        ctx.save(); ctx.scale(side * flap, 1); ctx.drawImage(b.sprite.fore, -17 * s, -20 * s, 42 * s, 48 * s); ctx.restore();
      }
      ctx.fillStyle = `hsla(${b.sprite.colors[0]},52%,54%,.8)`;
      ctx.beginPath(); ctx.ellipse(0, 1, 1.1 * s, 5.2 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const spark = sparks[i]; spark.x += spark.vx * dt; spark.y += spark.vy * dt; spark.life -= dt;
      if (spark.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.fillStyle = `hsla(${spark.hue},85%,70%,${Math.min(1, spark.life / 14)})`;
      ctx.beginPath(); ctx.arc(spark.x, spark.y, 1.4, 0, Math.PI * 2); ctx.fill();
    }
    raf = requestAnimationFrame(draw);
  }

  resize();
  new ResizeObserver(resize).observe(hero);
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf) raf = requestAnimationFrame(draw); });
  form.addEventListener('submit', event => {
    const box = event.submitter?.getBoundingClientRect();
    release(box ? box.left + box.width / 2 : null, box ? box.top + box.height / 2 : null);
  });
  document.querySelector('#searchAgain')?.addEventListener('click', () => release());
  raf = requestAnimationFrame(draw);
})();
