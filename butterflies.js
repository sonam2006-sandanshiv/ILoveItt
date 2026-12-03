(() => {
  const cv = document.getElementById('heroButterflies'), ctx = cv.getContext('2d');
  const hint = document.getElementById('hint');
  let W, H, DPR, UI;
  const resize = () => {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight; UI = Math.max(.6, Math.min(1.3, Math.min(W, H) / 800));
    cv.width = W * DPR; cv.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  };
  addEventListener('resize', resize); resize();
  const rnd = (a, b) => a + Math.random() * (b - a);

  // ---- Realistic wing sprites: fore + hind wing, blended colour, dark margin, veins, spots ----
  const PAL = [[200,260,300],[300,340,40],[170,200,250],[20,350,310],[45,20,330],[260,210,170],[140,180,220],[330,280,220]];
  const SW = 150, SH = 210, OX = 20, OY = 92;
  const wingPath = (g, kind) => {
    g.beginPath();
    if (!kind) {
      g.moveTo(1,-3); g.bezierCurveTo(8,-18,28,-34,50,-32);
      g.bezierCurveTo(55,-24,50,-10,40,-4); g.bezierCurveTo(30,0,14,3,1,3);
    } else {
      g.moveTo(1,2); g.bezierCurveTo(16,0,34,2,40,12);
      g.bezierCurveTo(45,22,36,31,30,33); g.bezierCurveTo(30,38,28,43,24,47);
      g.bezierCurveTo(19,41,14,30,1,17);
    }
    g.closePath();
  };
  const makeWing = (kind, [h1, h2, h3]) => {
    const c = document.createElement('canvas'); c.width = SW; c.height = SH;
    const g = c.getContext('2d'); g.translate(OX, OY); g.scale(2, 2);
    g.save(); wingPath(g, kind); g.clip();
    const gr = g.createLinearGradient(2, 6, 52, -30);   // colour mixing across the wing
    gr.addColorStop(0, `hsla(${h1},90%,28%,.95)`);
    gr.addColorStop(.25, `hsla(${h1},100%,58%,.95)`);
    gr.addColorStop(.62, `hsla(${h2},100%,62%,.92)`);
    gr.addColorStop(1, `hsla(${h3},100%,72%,.9)`);
    g.fillStyle = gr; g.fillRect(-5, -50, 80, 110);
    const sx = kind ? 18 : 22, sy = kind ? 14 : -12;
    const sh = g.createRadialGradient(sx, sy, 1, sx, sy, 26);
    sh.addColorStop(0, 'rgba(255,255,255,.45)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sh; g.fillRect(-5, -50, 80, 110);
    g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = .5;   // veins
    const ends = kind ? [[40,12],[40,22],[34,31],[27,40],[16,30]] : [[50,-30],[52,-22],[48,-12],[40,-4],[28,0],[16,-22]];
    for (const [x, y] of ends) { g.beginPath(); g.moveTo(1, kind ? 4 : -1); g.quadraticCurveTo(x * .5, y * .4 + (kind ? 2 : -4), x, y); g.stroke(); }
    wingPath(g, kind); g.strokeStyle = 'rgba(4,2,14,.92)'; g.lineWidth = 7; g.stroke();  // dark margin
    g.fillStyle = 'rgba(255,255,255,.92)';
    for (const [x, y, r] of kind ? [[38,15,1.2],[40,22,1.3],[35,29,1.2],[30,31,1]] : [[47,-27,1.4],[50,-20,1.3],[49,-13,1.3],[44,-7,1.2],[36,-3,1.1]]) {
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    if (kind) {   // hindwing eyespot
      g.fillStyle = 'rgba(4,2,14,.85)'; g.beginPath(); g.arc(26, 19, 4.6, 0, 7); g.fill();
      g.fillStyle = `hsla(${h3},100%,82%,.95)`; g.beginPath(); g.arc(26, 19, 3, 0, 7); g.fill();
      g.fillStyle = 'rgba(4,2,14,.85)'; g.beginPath(); g.arc(26, 19, 1.3, 0, 7); g.fill();
    } else {      // pale apical patch
      g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(43, -22, 3.4, 1.5, -.6, 0, 7); g.fill();
    }
    g.restore();
    g.shadowColor = `hsl(${h2},100%,60%)`; g.shadowBlur = 14;   // luminous rim
    wingPath(g, kind); g.strokeStyle = `hsla(${h2},100%,86%,.85)`; g.lineWidth = .9; g.stroke();
    return c;
  };
  const sprites = PAL.map(p => ({ p, f: makeWing(0, p), h: makeWing(1, p) }));

  // ---- State ----
  const C = { x: W / 2, y: H / 2 }, Cn = { x: W / 2, y: H / 2 };
  let g = 1, freeUntil = 0, released = false;
  const flies = [], sparks = [], rings = [];
  const N = Math.round(Math.max(40, Math.min(95, W * H / 17000)));
  for (let i = 0; i < N; i++) {
    flies.push({
      x: C.x + rnd(-60, 60), y: C.y + rnd(-60, 60), vx: 0, vy: 0,
      size: rnd(.28, .62), s: sprites[(Math.random() * sprites.length) | 0],
      ph: rnd(0, 6.28), seed: rnd(0, 100), cruise: rnd(.6, 1.3), boost: 0, ang: 0,
      r: rnd(18, 125), th: rnd(0, 6.28), om: rnd(.01, .028) * (Math.random() < .88 ? 1 : -1)
    });
  }
  const flow = (x, y, t, s) =>
    Math.sin(x * .004 + t * .25 + s) * 2 + Math.cos(y * .005 - t * .2 + s * 1.7) * 2 + Math.sin((x + y) * .002 + t * .1);
  const ease = v => v * v * (3 - 2 * v);

  const release = (cx, cy) => {
    const fromCluster = ease(g) > .5;
    const ox = fromCluster ? C.x : cx, oy = fromCluster ? C.y : cy;
    rings.push({ x: ox, y: oy, r: 0, a: 1 });
    for (let i = 0; i < 80; i++) {
      const a = rnd(0, 6.283), s = rnd(.8, 6);
      sparks.push({ x: ox, y: oy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, d: rnd(.012, .03), h: rnd(180, 340) });
    }
    for (const f of flies) {
      const dx = f.x - ox, dy = f.y - oy, d = Math.hypot(dx, dy);
      let a = Math.atan2(dy, dx) + rnd(-.6, .6);
      if (d < 25) a = rnd(0, 6.283);
      const power = rnd(5.5, 10.5) * (1.15 - Math.min(d / Math.max(W, H), .5)) * (1.35 - f.size * .6);
      f.vx += Math.cos(a) * power; f.vy += Math.sin(a) * power; f.boost = 1;
    }
    g = 0; freeUntil = performance.now() + 7500; released = true;
    Cn.x = Math.max(W * .2, Math.min(W * .8, cx)); Cn.y = Math.max(H * .25, Math.min(H * .75, cy));
  };
    let lastTrigger = 0;
  const triggerSelector = '#searchForm, #searchForm *, [data-platform], #criticalToggle, #searchAgain, #loadMore, .video-card a';
  const triggerButterflies = event => {
    const target = event.target instanceof Element ? event.target.closest(triggerSelector) : null;
    if (!target) return;
    const now = performance.now();
    if (now - lastTrigger < 320) return;
    lastTrigger = now;
    let x = event.clientX, y = event.clientY;
    if (typeof x !== 'number' || typeof y !== 'number' || (!x && !y)) {
      const box = target.getBoundingClientRect(); x = box.left + box.width / 2; y = box.top + box.height / 2;
    }
    release(x, y);
  };
  document.addEventListener('pointerdown', triggerButterflies, true);
  document.addEventListener('click', event => { if (event.detail === 0) triggerButterflies(event); }, true);
  document.addEventListener('focusin', event => {
    const target = event.target instanceof Element ? event.target.closest('#query') : null;
    if (!target) return;
    const box = target.getBoundingClientRect();
    triggerButterflies({ target, clientX: box.left + box.width / 2, clientY: box.top + box.height / 2 });
  }, true);

  let prev = performance.now(), hintState = '', paused = false;
  const setHint = (txt) => {
    if (txt === hintState) return; hintState = txt;
    if (txt) { hint.textContent = txt; hint.classList.add('on'); } else hint.classList.remove('on');
  };

  const frame = now => {
    if (paused) return;
    const dt = Math.min((now - prev) / 16.667, 3); prev = now;
    const t = now / 1000;
    if (now > freeUntil) g = Math.min(1, g + .003 * dt);
    const ge = ease(g);
    C.x += (Cn.x - C.x) * .03 * dt; C.y += (Cn.y - C.y) * .03 * dt;
    setHint(!released ? 'Touch search or a video to release the butterflies' : g > .97 ? 'Touch search or a video to scatter them again' : '');

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(0,0,0,' + Math.min(.24 * dt, .55) + ')';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';

    // soft nebula glow where the swarm collapses
    if (ge > .02) {
      const r = 170 * UI, hh = 230 + 40 * Math.sin(t * .4), a = .17 * ge * (.85 + .15 * Math.sin(t * 2));
      const gr = ctx.createRadialGradient(C.x, C.y, 0, C.x, C.y, r);
      gr.addColorStop(0, `hsla(${hh},100%,65%,${a})`);
      gr.addColorStop(.5, `hsla(${hh + 60},100%,50%,${a * .4})`);
      gr.addColorStop(1, 'hsla(0,0%,0%,0)');
      ctx.fillStyle = gr; ctx.fillRect(C.x - r, C.y - r, 2 * r, 2 * r);
    }

    const tilt = t * .12, ct = Math.cos(tilt), st = Math.sin(tilt);
    for (const f of flies) {
      // collapsed vortex target
      f.th += f.om * dt;
      const rr = f.r * UI * (1 + .08 * Math.sin(t * 2 + f.seed));
      const ex = Math.cos(f.th) * rr, ey = Math.sin(f.th) * rr * .55;
      const tx = C.x + ex * ct - ey * st, ty = C.y + ex * st + ey * ct;
      let ux = (tx - f.x) * .07, uy = (ty - f.y) * .07;
      const um = Math.hypot(ux, uy); if (um > 12) { ux *= 12 / um; uy *= 12 / um; }
      // free wandering
      const a = flow(f.x, f.y, t, f.seed) + f.seed;
      const wx = Math.cos(a) * f.cruise, wy = Math.sin(a) * f.cruise;
      const dvx = wx * (1 - ge) + ux * ge, dvy = wy * (1 - ge) + uy * ge;
      const sp = Math.hypot(f.vx, f.vy);
      const k = (sp > 4 && ge < .5) ? 1 - Math.exp(-.012 * dt) : 1 - Math.exp(-(.03 + .1 * ge) * dt);
      f.vx += (dvx - f.vx) * k; f.vy += (dvy - f.vy) * k;
      f.x += f.vx * dt; f.y += f.vy * dt;
      if (ge < .3) {
        const m = 80;
        if (f.x < -m) f.x = W + m; else if (f.x > W + m) f.x = -m;
        if (f.y < -m) f.y = H + m; else if (f.y > H + m) f.y = -m;
      }

      f.boost *= Math.exp(-.02 * dt);
      f.ph += (.085 + sp * .012 + f.boost * .09 + ge * .03) * dt;
      const target = Math.atan2(f.vy, f.vx) + Math.PI / 2;
      let da = target - f.ang; da = Math.atan2(Math.sin(da), Math.cos(da));
      f.ang += da * (1 - Math.exp(-.07 * dt));

      const kk = f.size * UI * (1 - .3 * ge), b = 2 * kk;
      const sf = .1 + .9 * Math.abs(Math.cos(f.ph)), sh = .1 + .9 * Math.abs(Math.cos(f.ph - .7));
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.ang); ctx.globalAlpha = .92;
      for (const dir of [1, -1]) {
        ctx.save(); ctx.scale(dir * sh, 1); ctx.drawImage(f.s.h, -OX * kk, -OY * kk, SW * kk, SH * kk); ctx.restore();
        ctx.save(); ctx.scale(dir * sf, 1); ctx.drawImage(f.s.f, -OX * kk, -OY * kk, SW * kk, SH * kk); ctx.restore();
      }
      ctx.globalAlpha = 1;
      const bc = `hsla(${f.s.p[0]},45%,88%,.9)`;
      ctx.fillStyle = bc; ctx.strokeStyle = bc; ctx.lineWidth = Math.max(.6, .45 * b);
      ctx.beginPath(); ctx.ellipse(0, 9 * b, 1.5 * b, 10 * b, 0, 0, 7); ctx.fill();   // abdomen
      ctx.beginPath(); ctx.ellipse(0, -3 * b, 2.4 * b, 5 * b, 0, 0, 7); ctx.fill();   // thorax
      ctx.beginPath(); ctx.arc(0, -9.5 * b, 1.9 * b, 0, 7); ctx.fill();               // head
      for (const dir of [1, -1]) {                                                      // antennae
        ctx.beginPath(); ctx.moveTo(dir * .8 * b, -11 * b);
        ctx.quadraticCurveTo(dir * 4 * b, -22 * b, dir * 9 * b, -26 * b); ctx.stroke();
        ctx.beginPath(); ctx.arc(dir * 9 * b, -26 * b, .9 * b, 0, 7); ctx.fill();
      }
      ctx.restore();
    }

    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i]; r.r += 7 * dt; r.a -= .02 * dt;
      if (r.a <= 0) { rings.splice(i, 1); continue; }
      ctx.strokeStyle = `rgba(160,190,255,${r.a * .5})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 7); ctx.stroke();
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]; s.x += s.vx * dt; s.y += s.vy * dt;
      s.vx *= Math.exp(-.04 * dt); s.vy *= Math.exp(-.04 * dt); s.life -= s.d * dt;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.fillStyle = `hsla(${s.h},100%,75%,${s.life})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, 1.5 * s.life + .3, 0, 7); ctx.fill();
    }
    requestAnimationFrame(frame);
  };
  document.addEventListener('blendcheck:results', e => {
    paused = Boolean(e.detail?.visible);
    if (!paused) requestAnimationFrame(frame);
  });
  requestAnimationFrame(frame);
})();
