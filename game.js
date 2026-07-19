(() => {
  'use strict';

  const W = 1312;
  const H = 1199;
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d', { alpha: false });
  const loading = document.getElementById('loading');

  const scene = new Image();
  const playerImage = new Image();
  scene.src = 'assets/scene.webp';
  playerImage.src = 'assets/player.webp';

  const keys = new Set();
  const pointers = new Map();
  const particles = [];
  const sparks = [];

  const player = {
    x: 648,
    y: 643,
    radius: 24,
    speed: 205,
    facing: 1,
    moving: false,
    attack: 0,
    attackCooldown: 0,
    walkPhase: 0
  };

  const joystick = {
    active: false,
    pointerId: null,
    centerX: 154,
    centerY: 970,
    radius: 116,
    dx: 0,
    dy: 0,
    knobX: 0,
    knobY: 0
  };

  const attackButton = { x: 1185, y: 1027, radius: 91, pulse: 0 };

  const collisionRects = [
    { x: 125, y: 130, w: 390, h: 330 },
    { x: 26, y: 250, w: 145, h: 350 },
    { x: 707, y: 60, w: 225, h: 276 },
    { x: 900, y: 188, w: 300, h: 300 },
    { x: 1110, y: 430, w: 190, h: 290 },
    { x: 170, y: 600, w: 330, h: 270 },
    { x: 470, y: 760, w: 485, h: 190 },
    { x: 955, y: 710, w: 190, h: 170 }
  ];
  const collisionCircles = [
    { x: 807, y: 260, r: 87 },
    { x: 1018, y: 345, r: 96 }
  ];

  function loadAll() {
    return Promise.all([
      new Promise((resolve, reject) => { scene.onload = resolve; scene.onerror = reject; }),
      new Promise((resolve, reject) => { playerImage.onload = resolve; playerImage.onerror = reject; })
    ]);
  }

  function screenToWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) * W / rect.width,
      y: (clientY - rect.top) * H / rect.height
    };
  }

  function circleRectCollision(x, y, r, rect) {
    const nx = Math.max(rect.x, Math.min(x, rect.x + rect.w));
    const ny = Math.max(rect.y, Math.min(y, rect.y + rect.h));
    const dx = x - nx;
    const dy = y - ny;
    return dx * dx + dy * dy < r * r;
  }

  function blocked(x, y) {
    if (x < 70 || x > 1240 || y < 190 || y > 900) return true;
    for (const rect of collisionRects) {
      if (circleRectCollision(x, y, player.radius, rect)) return true;
    }
    for (const circle of collisionCircles) {
      const dx = x - circle.x;
      const dy = y - circle.y;
      const rr = player.radius + circle.r;
      if (dx * dx + dy * dy < rr * rr) return true;
    }
    return false;
  }

  function tryMove(dx, dy) {
    const nx = player.x + dx;
    if (!blocked(nx, player.y)) player.x = nx;
    const ny = player.y + dy;
    if (!blocked(player.x, ny)) player.y = ny;
  }

  function startAttack() {
    if (player.attackCooldown > 0) return;
    player.attack = 0.30;
    player.attackCooldown = 0.48;
    attackButton.pulse = 0.22;
    const direction = player.facing;
    for (let i = 0; i < 8; i++) {
      sparks.push({
        x: player.x + direction * (35 + Math.random() * 35),
        y: player.y - 72 + (Math.random() - 0.5) * 45,
        vx: direction * (80 + Math.random() * 150),
        vy: -80 + Math.random() * 160,
        life: 0.18 + Math.random() * 0.18,
        maxLife: 0.36
      });
    }
    if (navigator.vibrate) navigator.vibrate(18);
  }

  function updateJoystick(point) {
    let dx = point.x - joystick.centerX;
    let dy = point.y - joystick.centerY;
    const length = Math.hypot(dx, dy);
    if (length > joystick.radius) {
      dx = dx / length * joystick.radius;
      dy = dy / length * joystick.radius;
    }
    joystick.knobX = dx;
    joystick.knobY = dy;
    joystick.dx = dx / joystick.radius;
    joystick.dy = dy / joystick.radius;
  }

  function releasePointer(id) {
    pointers.delete(id);
    if (joystick.pointerId === id) {
      joystick.active = false;
      joystick.pointerId = null;
      joystick.dx = 0;
      joystick.dy = 0;
      joystick.knobX = 0;
      joystick.knobY = 0;
    }
  }

  canvas.addEventListener('pointerdown', event => {
    event.preventDefault();
    canvas.setPointerCapture(event.pointerId);
    const p = screenToWorld(event.clientX, event.clientY);
    pointers.set(event.pointerId, p);
    const joyDistance = Math.hypot(p.x - joystick.centerX, p.y - joystick.centerY);
    const attackDistance = Math.hypot(p.x - attackButton.x, p.y - attackButton.y);

    if (!joystick.active && joyDistance < joystick.radius * 1.35) {
      joystick.active = true;
      joystick.pointerId = event.pointerId;
      updateJoystick(p);
    } else if (attackDistance < attackButton.radius * 1.35) {
      startAttack();
    }
  }, { passive: false });

  canvas.addEventListener('pointermove', event => {
    if (!pointers.has(event.pointerId)) return;
    event.preventDefault();
    const p = screenToWorld(event.clientX, event.clientY);
    pointers.set(event.pointerId, p);
    if (joystick.pointerId === event.pointerId) updateJoystick(p);
  }, { passive: false });

  canvas.addEventListener('pointerup', event => releasePointer(event.pointerId));
  canvas.addEventListener('pointercancel', event => releasePointer(event.pointerId));
  canvas.addEventListener('contextmenu', event => event.preventDefault());

  window.addEventListener('keydown', event => {
    const key = event.key.toLowerCase();
    keys.add(key);
    if (key === ' ' || key === 'enter') {
      event.preventDefault();
      startAttack();
    }
  });
  window.addEventListener('keyup', event => keys.delete(event.key.toLowerCase()));

  function spawnDust() {
    particles.push({
      x: player.x + (Math.random() - 0.5) * 24,
      y: player.y - 4,
      vx: (Math.random() - 0.5) * 24,
      vy: -6 - Math.random() * 15,
      life: 0.35 + Math.random() * 0.25,
      maxLife: 0.6,
      size: 3 + Math.random() * 5
    });
  }

  function update(dt) {
    let ix = joystick.dx;
    let iy = joystick.dy;
    if (keys.has('a') || keys.has('arrowleft')) ix -= 1;
    if (keys.has('d') || keys.has('arrowright')) ix += 1;
    if (keys.has('w') || keys.has('arrowup')) iy -= 1;
    if (keys.has('s') || keys.has('arrowdown')) iy += 1;

    const length = Math.hypot(ix, iy);
    player.moving = length > 0.08;
    if (length > 1) { ix /= length; iy /= length; }
    if (player.moving) {
      if (Math.abs(ix) > 0.1) player.facing = ix < 0 ? -1 : 1;
      tryMove(ix * player.speed * dt, iy * player.speed * dt);
      player.walkPhase += dt * 11;
      if (Math.random() < dt * 11) spawnDust();
    }

    player.attack = Math.max(0, player.attack - dt);
    player.attackCooldown = Math.max(0, player.attackCooldown - dt);
    attackButton.pulse = Math.max(0, attackButton.pulse - dt);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.90;
      p.vy *= 0.90;
      if (p.life <= 0) sparks.splice(i, 1);
    }
  }

  function drawFireGlow(time) {
    const pulse = 0.82 + Math.sin(time * 8.4) * 0.08 + Math.sin(time * 13.1) * 0.04;
    const gradient = ctx.createRadialGradient(810, 258, 12, 810, 258, 115 * pulse);
    gradient.addColorStop(0, 'rgba(255,181,54,.20)');
    gradient.addColorStop(.42, 'rgba(255,103,24,.10)');
    gradient.addColorStop(1, 'rgba(255,70,15,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = gradient;
    ctx.fillRect(680, 120, 270, 280);
    ctx.restore();
  }

  function drawDust() {
    ctx.save();
    for (const p of particles) {
      const a = Math.max(0, p.life / p.maxLife) * 0.28;
      ctx.fillStyle = `rgba(181,116,67,${a})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPlayer() {
    const bob = player.moving ? Math.sin(player.walkPhase) * 2.5 : Math.sin(performance.now() / 520) * 0.7;
    const attackProgress = player.attack > 0 ? 1 - player.attack / 0.30 : 0;
    const lean = player.attack > 0 ? Math.sin(attackProgress * Math.PI) * player.facing * 8 : 0;
    const scaleX = player.facing;

    ctx.save();
    ctx.translate(player.x + lean, player.y + bob);
    ctx.scale(scaleX, 1);
    ctx.globalAlpha = 0.30;
    ctx.fillStyle = '#180a05';
    ctx.beginPath();
    ctx.ellipse(0, -3, 43, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.drawImage(playerImage, -57, -179, 114, 179);
    ctx.restore();

    if (player.attack > 0) {
      const p = attackProgress;
      const start = player.facing > 0 ? -1.35 : Math.PI + 0.15;
      const end = start + player.facing * (0.45 + p * 1.65);
      ctx.save();
      ctx.translate(player.x, player.y - 85);
      ctx.lineCap = 'round';
      ctx.strokeStyle = `rgba(255,227,170,${Math.sin(p * Math.PI) * .82})`;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(0, 0, 70, start, end, player.facing < 0);
      ctx.stroke();
      ctx.strokeStyle = `rgba(255,139,45,${Math.sin(p * Math.PI) * .44})`;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawSparks() {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const p of sparks) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = `rgba(255,194,81,${a})`;
      ctx.fillRect(p.x, p.y, 4 + a * 4, 2 + a * 2);
    }
    ctx.restore();
  }

  function drawJoystickOverlay() {
    if (!joystick.active) return;
    ctx.save();
    ctx.translate(joystick.centerX + joystick.knobX, joystick.centerY + joystick.knobY);
    const g = ctx.createRadialGradient(0, 0, 7, 0, 0, 48);
    g.addColorStop(0, 'rgba(255,205,128,.18)');
    g.addColorStop(1, 'rgba(255,174,83,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(246,198,118,.58)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawAttackOverlay() {
    if (attackButton.pulse <= 0) return;
    const a = attackButton.pulse / 0.22;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.strokeStyle = `rgba(255,196,90,${a * .8})`;
    ctx.lineWidth = 8 + (1 - a) * 10;
    ctx.beginPath();
    ctx.arc(attackButton.x, attackButton.y, 83 + (1 - a) * 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function render(time) {
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(scene, 0, 0, W, H);
    drawFireGlow(time / 1000);
    drawDust();
    drawPlayer();
    drawSparks();
    drawJoystickOverlay();
    drawAttackOverlay();
  }

  let previous = performance.now();
  function frame(now) {
    const dt = Math.min(0.034, (now - previous) / 1000);
    previous = now;
    update(dt);
    render(now);
    requestAnimationFrame(frame);
  }

  loadAll().then(() => {
    loading.classList.add('hidden');
    setTimeout(() => loading.remove(), 500);
    requestAnimationFrame(frame);
  }).catch(() => {
    loading.textContent = 'NIE UDAŁO SIĘ WCZYTAĆ ZASOBÓW';
  });

  window.addEventListener('blur', () => keys.clear());

  window.__tribalDebug = Object.freeze({
    getState: () => ({
      x: Math.round(player.x * 10) / 10,
      y: Math.round(player.y * 10) / 10,
      moving: player.moving,
      attacking: player.attack > 0,
      joystick: { x: joystick.dx, y: joystick.dy, active: joystick.active }
    }),
    attack: startAttack
  });

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
