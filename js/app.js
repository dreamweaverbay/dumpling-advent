/* Dumpling Advent — app logic: countdown, steamers, reveal, squish physics, kitchen, shelf. */
'use strict';
(() => {
  const D = Dumplings;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- icons ---------- */
  const st = 'fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
  const ICONS = {
    home: `<svg viewBox="0 0 24 24" ${st}><path d="M3.5 11.5 12 4l8.5 7.5"/><path d="M6 10v9.5h4.5V15h3v4.5H18V10"/></svg>`,
    back: `<svg viewBox="0 0 24 24" ${st}><path d="M15 5l-7 7 7 7"/></svg>`,
    soundOn: `<svg viewBox="0 0 24 24" ${st}><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="currentColor"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>`,
    soundOff: `<svg viewBox="0 0 24 24" ${st}><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>`,
    gear: `<svg viewBox="0 0 24 24" ${st}><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8"/><circle cx="12" cy="12" r="6.6"/></svg>`,
    moon: `<svg viewBox="0 0 24 24"><path d="M20 14.6A8.2 8.2 0 1 1 9.4 4a6.6 6.6 0 0 0 10.6 10.6z" fill="currentColor"/></svg>`,
    dice: `<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="8.5" cy="8.5" r="1.7" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.7" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.7" fill="currentColor"/></svg>`,
    finger: `<svg viewBox="0 0 24 24" ${st}><path d="M9 12V4.6a1.6 1.6 0 0 1 3.2 0V11"/><path d="M12.2 10.2a1.6 1.6 0 0 1 3.2 0v1.4"/><path d="M15.4 11a1.6 1.6 0 0 1 3.2 0v4.2c0 3.6-2.4 6-5.8 6-2.4 0-3.9-1-5.3-2.9l-2.6-3.6a1.6 1.6 0 0 1 2.5-2L9 14.4"/></svg>`,
    star: `<svg viewBox="0 0 24 24"><path d="${D.star5(12, 12.6, 11, 4.8)}" fill="currentColor"/></svg>`,
    twinkle: `<svg viewBox="0 0 24 24"><path d="${D.star4(11)}" transform="translate(12 12)" fill="currentColor"/></svg>`,
    bulb: `<svg viewBox="0 0 24 24" ${st}><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z" fill="#FFE27A"/></svg>`,
    lock: `<svg viewBox="0 0 24 24" ${st}><rect x="5" y="10.5" width="14" height="10" rx="3" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>`,
  };
  $$('[data-icon]').forEach(el => { el.innerHTML = ICONS[el.dataset.icon]; });
  $('#defs').innerHTML = D.sharedDefs();

  /* ---------- storage ---------- */
  const Store = {
    key: 'dumplingAdvent.v1',
    data: { opened: [], peek: false, sound: true, math: true, creations: [] },
    load() {
      try { const raw = localStorage.getItem(this.key); if (raw) Object.assign(this.data, JSON.parse(raw)); } catch (e) { /* private mode: keep going in memory */ }
    },
    save() { try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch (e) { /* ignore */ } },
    isOpened(day) { return this.data.opened.includes(day); },
    open(day) { if (!this.isOpened(day)) { this.data.opened.push(day); this.save(); } },
  };
  Store.load();

  /* ---------- dates ---------- */
  // ?date=2026-12-07 lets a grown-up preview a specific day.
  const OFFSET = (() => {
    const q = new URLSearchParams(location.search).get('date');
    if (!q || !/^\d{4}-\d{2}-\d{2}$/.test(q)) return 0;
    const [y, m, d] = q.split('-').map(Number);
    const n = new Date();
    return new Date(y, m - 1, d, n.getHours(), n.getMinutes(), n.getSeconds()) - n;
  })();
  const now = () => new Date(Date.now() + OFFSET);
  const midnight = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const sleepsBetween = (d, target) => Math.round((midnight(target) - midnight(d)) / 86400000);
  function christmasTarget(d) {
    const y = d.getFullYear();
    return d >= new Date(y, 11, 26) ? new Date(y + 1, 11, 25) : new Date(y, 11, 25);
  }
  const isChristmas = d => d.getMonth() === 11 && d.getDate() === 25;
  function dayAvailable(n) {
    if (Store.data.peek) return true;
    const d = now(), m = d.getMonth();
    if (m === 11) return d.getDate() >= n;
    if (m === 0) return true; // January: everything stays open
    return false;
  }
  function sleepsToDay(n) { const d = now(); return sleepsBetween(d, new Date(d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear(), 11, n)); }
  function todayDay() { const d = now(); return d.getMonth() === 11 && d.getDate() <= 24 ? d.getDate() : null; }

  /* ---------- sound (made with Web Audio, no files, no voices) ---------- */
  const Sound = {
    ctx: null, noise: null,
    get on() { return Store.data.sound; },
    init() {
      if (this.ctx) return;
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const len = this.ctx.sampleRate;
        const b = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const ch = b.getChannelData(0);
        for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
        this.noise = b;
        this.master = this.ctx.createGain(); this.master.gain.value = 0.9; this.master.connect(this.ctx.destination);
      } catch (e) { this.ctx = null; }
    },
    resume() { this.init(); if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
    tone(type, f1, f2, dur, vol = 0.2, delay = 0) {
      if (!this.on || !this.ctx) return;
      const t = this.ctx.currentTime + delay;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.05);
    },
    hiss(dur, type, f1, f2, vol = 0.2, delay = 0, q = 1) {
      if (!this.on || !this.ctx) return;
      const t = this.ctx.currentTime + delay;
      const s = this.ctx.createBufferSource(); s.buffer = this.noise;
      const f = this.ctx.createBiquadFilter(); f.type = type; f.Q.value = q;
      f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g); g.connect(this.master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
    },
    squish() { this.hiss(0.32, 'lowpass', 1500, 160, 0.45, 0, 2); this.tone('sine', 230, 80, 0.3, 0.22); },
    rise() { this.tone('sine', 120, 300, 1.1, 0.07); this.hiss(0.9, 'lowpass', 300, 900, 0.08); },
    boing() { this.tone('sine', 170, 560, 0.2, 0.2); this.tone('sine', 560, 320, 0.18, 0.08, 0.17); },
    tap() { this.tone('triangle', 820, 560, 0.07, 0.1); },
    rattle(n = 1) { for (let i = 0; i < 2 + n; i++) this.hiss(0.05, 'bandpass', 1800 + Math.random() * 900, 1500, 0.35, i * 0.065, 5); this.tone('triangle', 300 + n * 60, 240, 0.08, 0.06); },
    steam() { this.hiss(1.1, 'highpass', 2200, 5200, 0.16); },
    pop() { this.tone('sine', 760, 110, 0.16, 0.35); this.hiss(0.09, 'bandpass', 1300, 700, 0.3, 0, 2); },
    chime(stars) {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568, 2093];
      for (let i = 0; i < Math.min(notes.length, stars + 2); i++) {
        this.tone('triangle', notes[i], notes[i], 0.6, 0.12, 0.1 + i * 0.09);
        this.tone('sine', notes[i] * 2, notes[i] * 2, 0.4, 0.04, 0.1 + i * 0.09);
      }
    },
    jingle() { for (let i = 0; i < 7; i++) this.hiss(0.07, 'bandpass', 6800 + (i % 2) * 900, 6500, 0.22, 0.25 + i * 0.075, 9); },
    bonk() { this.tone('sine', 200, 110, 0.2, 0.22); },
  };
  document.addEventListener('pointerdown', () => Sound.resume(), { passive: true });

  function syncSoundButtons() {
    $$('.sound-btn').forEach(b => { b.innerHTML = Store.data.sound ? ICONS.soundOn : ICONS.soundOff; b.setAttribute('aria-pressed', String(Store.data.sound)); });
  }
  $$('.sound-btn').forEach(b => b.addEventListener('click', () => {
    Store.data.sound = !Store.data.sound; Store.save(); syncSoundButtons();
    if (Store.data.sound) { Sound.resume(); Sound.tap(); }
  }));
  syncSoundButtons();
  const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { /* ignore */ } };

  /* ---------- squish physics ---------- */
  const Live = {
    set: new Set(), running: false, last: 0,
    add(s) { this.set.add(s); if (!this.running) { this.running = true; this.last = performance.now(); requestAnimationFrame(this.tick); } },
    tick: t => {
      const dt = Math.min(0.05, (t - Live.last) / 1000); Live.last = t;
      Live.set.forEach(s => { if (!s.root.isConnected) Live.set.delete(s); else s.update(dt); });
      if (Live.set.size) requestAnimationFrame(Live.tick); else Live.running = false;
    },
  };

  class Squishy {
    constructor(root, opts = {}) {
      this.root = root;
      this.body = root.querySelector('.squish-body');
      this.svgEl = root.querySelector('svg');
      this.opts = opts;
      this.s = 0; this.w = 0; this.wv = 0; this.lean = 0; this.leanTarget = 0;
      this.energy = 0; this.relief = 0; this.t = Math.random() * 10;
      this.dimples = $$('.dimple', root);
      this.demoT = 1.2; this.demoPress = 0;
      if (opts.demo) { this.ripple = document.createElement('span'); this.ripple.className = 'belly-ripple'; root.appendChild(this.ripple); }
      this.trio = !!opts.trio;
      this.particles = $$('.gp', root).map(el => {
        const x = +el.dataset.x, y = +el.dataset.y, dx = (x - 100) / 74, dy = (y - 120) / 58;
        return { el, ang: Math.atan2(dy, dx), rad: Math.min(0.98, Math.hypot(dx, dy)), spd: (0.35 + Math.random() * 0.9) * (Math.random() < 0.5 ? -1 : 1), bob: Math.random() * 6 };
      });
      root.addEventListener('pointerdown', e => this.down(e));
      root.addEventListener('pointermove', e => this.move(e));
      root.addEventListener('pointerup', e => this.up(e));
      root.addEventListener('pointercancel', e => this.up(e));
      root.addEventListener('contextmenu', e => e.preventDefault());
      // Safari on iPhone/iPad can claim a long press for scrolling, text selection or the magnifier
      // before pointer events finish. Native touch events with preventDefault keep the press ours.
      root.addEventListener('touchstart', e => {
        e.preventDefault();
        const t = e.changedTouches[0];
        if (!this.holding) this.down({ clientX: t.clientX, clientY: t.clientY, preventDefault() {} });
      }, { passive: false });
      root.addEventListener('touchmove', e => { e.preventDefault(); const t = e.changedTouches[0]; this.move({ clientX: t.clientX, clientY: t.clientY }); }, { passive: false });
      root.addEventListener('touchend', e => { e.preventDefault(); this.up(); }, { passive: false });
      root.addEventListener('touchcancel', () => this.up());
      Live.add(this);
    }
    down(e) {
      if (this.opts.disabled) return;
      e.preventDefault();
      Sound.resume();
      this.touched = true; this.demoPress = 0;
      if (this.ripple) { this.ripple.remove(); this.ripple = null; }
      this.holding = true; this.downAt = performance.now(); this.startX = e.clientX;
      if (e.pointerId != null) { try { this.root.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } }
      Sound.squish(); buzz(12);
      if (!this.trio && this.svgEl) {
        const r = this.svgEl.getBoundingClientRect(), vb = this.svgEl.viewBox.baseVal;
        const x = clamp(vb.x + (e.clientX - r.left) / r.width * vb.width, 40, 160);
        const y = clamp(vb.y + (e.clientY - r.top) / r.height * vb.height, 70, 160);
        this.dimples.forEach(d => { d.setAttribute('cx', x.toFixed(1)); d.setAttribute('cy', y.toFixed(1)); });
      }
      this.opts.onSquish && this.opts.onSquish();
    }
    move(e) {
      if (!this.holding) return;
      const r = this.root.getBoundingClientRect();
      this.leanTarget = clamp((e.clientX - this.startX) / r.width, -0.6, 0.6) * 30;
    }
    up() {
      if (!this.holding) return;
      this.holding = false; this.leanTarget = 0;
      if (performance.now() - this.downAt < 170) { this.wv -= 3.4; Sound.boing(); }
      else { Sound.rise(); this.releasing = true; }
    }
    poke() { this.wv -= 2.6; }
    update(dt) {
      this.t += dt;
      if (this.opts.demo && !this.touched && !this.opts.disabled && !this.holding && !reduceMotion) {
        this.demoT -= dt;
        if (this.demoT <= 0) {
          this.demoT = 3.6; this.demoPress = 0.38;
          if (this.ripple) { this.ripple.classList.remove('go'); void this.ripple.offsetWidth; this.ripple.classList.add('go'); }
        }
      }
      if (this.demoPress > 0) {
        this.demoPress -= dt;
        this.s += (0.55 - this.s) * Math.min(1, dt * 8);
        this.energy = Math.min(1.2, this.energy + dt * 3);
        if (this.demoPress <= 0) this.releasing = true;
      } else if (this.holding) {
        this.s += (0.95 - this.s) * Math.min(1, dt * 5);
        this.energy = Math.min(2.2, this.energy + dt * 4);
      } else {
        // slow-rise foam: eases back up over ~2 seconds
        this.s -= this.s * Math.min(1, dt * 1.45);
        if (this.releasing && this.s < 0.04) { this.releasing = false; this.wv += 1.7; this.relief = 0.9; }
        this.energy *= Math.pow(0.3, dt);
      }
      const a = -140 * this.w - 10 * this.wv;
      this.wv += a * dt; this.w += this.wv * dt;
      this.lean += (this.leanTarget * this.s - this.lean) * Math.min(1, dt * 10);
      const breathe = this.holding || reduceMotion ? 0 : Math.sin(this.t * 2.1) * 0.013;
      const sy = 1 - 0.43 * this.s + this.w * 0.6 + breathe;
      const sx = 1 + 0.34 * this.s - this.w * 0.42 - breathe * 0.6;
      this.body.style.transform = `skewX(${(-this.lean).toFixed(2)}deg) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;

      const squished = this.s > 0.3;
      if (squished !== this._sq) { this._sq = squished; this.root.classList.toggle('is-squished', squished); }
      if (this.relief > 0) this.relief -= dt;
      const rel = this.relief > 0 && !squished;
      if (rel !== this._rel) { this._rel = rel; this.root.classList.toggle('is-relief', rel); }
      const dop = (this.s * 0.95).toFixed(3);
      if (dop !== this._dop) { this._dop = dop; this.dimples.forEach(d => d.setAttribute('opacity', dop)); }

      if (this.particles.length) {
        const k = 0.22 + this.energy * 1.9;
        for (const p of this.particles) {
          p.ang += p.spd * dt * k;
          const rr = p.rad * (1 - this.s * 0.25) + Math.sin(this.t * 1.3 + p.bob) * 0.02;
          const x = 100 + Math.cos(p.ang) * rr * 74;
          const y = 120 + Math.sin(p.ang) * rr * 58;
          p.el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
        }
      }
    }
  }

  function mountSquishy(container, spec, opts = {}) {
    container.innerHTML = `<div class="squishy"><div class="squish-body">${D.svg(spec, { label: opts.label, sheen: opts.sheen })}</div></div>`;
    return new Squishy(container.firstElementChild, Object.assign({ trio: spec.size === 'trio' }, opts));
  }
  function hintHTML(text) { return `<div class="squish-hint">${text}</div>`; }

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  /* ---------- snow ---------- */
  (function snow() {
    const c = $('#snow'), x = c.getContext('2d');
    let W = 0, H = 0, flakes = [];
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    function size() {
      W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(W * H / 22000);
      flakes = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 3, vy: 12 + Math.random() * 26, ph: Math.random() * 6, a: 0.35 + Math.random() * 0.5 }));
      draw(0);
    }
    function draw(dt) {
      x.clearRect(0, 0, W, H);
      for (const f of flakes) {
        f.y += f.vy * dt; f.ph += dt; const fx = f.x + Math.sin(f.ph * 0.8) * 10;
        if (f.y > H + 6) { f.y = -6; f.x = Math.random() * W; }
        x.globalAlpha = f.a; x.fillStyle = '#fff'; x.beginPath(); x.arc(fx, f.y, f.r, 0, 6.283); x.fill();
      }
      x.globalAlpha = 1;
    }
    let last = performance.now();
    function loop(t) {
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      if (!document.hidden && !$('#stage').classList.contains('open')) draw(dt);
      requestAnimationFrame(loop);
    }
    addEventListener('resize', size); size();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) size(); });
    addEventListener('pageshow', size);
    addEventListener('hashchange', size);
    if (!reduceMotion) requestAnimationFrame(loop);
  })();

  /* ---------- confetti ---------- */
  const Confetti = {
    c: $('#confetti'), parts: [], running: false,
    burst(x, y, n, colors) {
      const c = this.c, dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = c.clientWidth * dpr; c.height = c.clientHeight * dpr;
      this.ctx = c.getContext('2d'); this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, sp = 260 + Math.random() * 520;
        this.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 320, r: 5 + Math.random() * 8, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10,
          shape: ['star', 'flake', 'dot', 'star'][i % 4], col: colors[i % colors.length], life: 2.4 + Math.random() * 1.2 });
      }
      if (!this.running) { this.running = true; this.last = performance.now(); requestAnimationFrame(t => this.tick(t)); }
    },
    tick(t) {
      const dt = Math.min(0.05, (t - this.last) / 1000); this.last = t;
      const x = this.ctx, W = this.c.clientWidth, H = this.c.clientHeight;
      x.clearRect(0, 0, W, H);
      this.parts = this.parts.filter(p => (p.life -= dt) > 0);
      for (const p of this.parts) {
        p.vy += 700 * dt; p.vx *= Math.pow(0.4, dt); p.vy *= Math.pow(0.55, dt);
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        x.save(); x.translate(p.x, p.y); x.rotate(p.rot); x.globalAlpha = Math.min(1, p.life);
        x.fillStyle = p.col; x.strokeStyle = p.col; x.lineWidth = 2.2; x.lineCap = 'round';
        if (p.shape === 'dot') { x.beginPath(); x.arc(0, 0, p.r * 0.55, 0, 6.283); x.fill(); }
        else if (p.shape === 'flake') { x.beginPath(); for (let i = 0; i < 3; i++) { x.rotate(Math.PI / 3); x.moveTo(-p.r, 0); x.lineTo(p.r, 0); } x.stroke(); }
        else { x.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? p.r * 0.45 : p.r; const a = -Math.PI / 2 + i * Math.PI / 5; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.closePath(); x.fill(); }
        x.restore();
      }
      if (this.parts.length) requestAnimationFrame(tt => this.tick(tt)); else { this.running = false; x.clearRect(0, 0, W, H); }
    },
  };

  /* ---------- router ---------- */
  const VIEWS = ['home', 'calendar', 'kitchen', 'shelf'];
  let current = 'home';
  function route() {
    const v = location.hash.slice(1);
    current = VIEWS.includes(v) ? v : 'home';
    $$('.view').forEach(el => el.classList.toggle('active', el.id === 'view-' + current));
    ({ home: renderHome, calendar: renderCalendar, kitchen: renderKitchen, shelf: renderShelf })[current]();
  }
  addEventListener('hashchange', () => {
    if (Stage.el.classList.contains('open')) Stage.close(false);
    Sound.tap(); route();
  });

  /* ---------- home ---------- */
  const MASCOT = { body: 'solid', color: '#FFF1DE', face: 'joy', topper: 'santa' };
  let mascotSq = null, countdownTimer = null;
  function renderHome() {
    if (!mascotSq || !mascotSq.root.isConnected) {
      $('#mascotStack').innerHTML = D.steamerClosed(null);
      const m = $('#mascot');
      mascotSq = mountSquishy(m, MASCOT, { label: 'A squishy dumpling in a Santa hat', demo: true, onSquish: () => { const h = $('.squish-hint', m); if (h) h.classList.add('gone'); } });
      m.insertAdjacentHTML('beforeend', hintHTML('Squish me!'));
      $('#openPic').innerHTML = D.steamerClosed(null);
      $('#kitchenPic').innerHTML = D.svg({ body: 'solid', color: '#FFB5C8', face: 'happy', topper: 'elf' });
      $('#shelfPic').innerHTML = D.svg({ body: 'glitter', color: '#FFC6DC', face: 'joy' });
    }
    updateCountdown(true);
    clearInterval(countdownTimer);
    countdownTimer = setInterval(() => { if (current === 'home') updateCountdown(false); }, 1000);
  }
  function setTile(id, v) {
    const el = $('#' + id), s = String(v);
    if (el.textContent !== s) { el.textContent = s; if (!reduceMotion) { el.classList.remove('boop'); void el.offsetWidth; el.classList.add('boop'); } }
  }
  function updateCountdown(first) {
    const d = now();
    const xmas = isChristmas(d);
    $('#doughTiles').hidden = xmas;
    $('#parade').hidden = !xmas;
    if (xmas) {
      $('#sleepsNum').textContent = '0';
      $('#sleepsNum').hidden = true;
      $('#sleepsLabel').textContent = 'Merry Christmas!';
      if (first) {
        const opened = D.ADVENT.filter(a => Store.isOpened(a.day));
        $('#parade').innerHTML = (opened.length ? opened : D.ADVENT.slice(0, 6)).map((a, i) => `<div class="mini" style="animation-delay:${(i * 0.08).toFixed(2)}s">${D.svg(a)}</div>`).join('');
      }
    } else {
      const target = christmasTarget(d);
      const diff = Math.max(0, target - d);
      const sleeps = sleepsBetween(d, target);
      $('#sleepsNum').hidden = false;
      $('#sleepsNum').textContent = sleeps;
      $('#sleepsLabel').innerHTML = `${ICONS.moon}${sleeps === 1 ? 'sleep' : 'sleeps'} until Christmas`;
      setTile('tD', Math.floor(diff / 86400000));
      setTile('tH', Math.floor(diff / 3600000) % 24);
      setTile('tM', Math.floor(diff / 60000) % 60);
      setTile('tS', Math.floor(diff / 1000) % 60);
    }
    if (first) {
      const td = todayDay();
      const ready = D.ADVENT.some(a => dayAvailable(a.day) && !Store.isOpened(a.day));
      let note;
      if (xmas) note = 'Merry Christmas! Tap the tree on the calendar for your dumpling parade.';
      else if (Store.data.peek) note = 'Peek mode is on, so every day is open.';
      else if (td && !Store.isOpened(td)) note = `Dumpling number ${td} is ready to open!`;
      else if (ready) note = 'Some dumplings are still waiting for you.';
      else if (td) note = 'You opened today\'s dumpling. Another one is ready after you sleep.';
      else if (d.getMonth() === 0) note = 'Every dumpling is open. Squish them all on your shelf!';
      else { const s = sleepsToDay(1); note = `The first dumpling opens on December 1. That's ${s} ${s === 1 ? 'sleep' : 'sleeps'} away.`; }
      $('#todayNote').textContent = note;
      $('#openBtn').classList.toggle('ready', ready);
    }
  }

  /* ---------- calendar: a real December, Sunday to Saturday ---------- */
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function xmasOpen() { if (Store.data.peek) return true; const d = now(); return (d.getMonth() === 11 && d.getDate() >= 25) || d.getMonth() === 0; }
  function calYear() { const d = now(); return d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear(); }
  function renderCalendar() {
    const g = $('#calGrid');
    const d = now(), td = todayDay();
    const cells = [];
    for (let day = 1; day <= 24; day++) {
      const spec = D.ADVENT[day - 1];
      const today = day === td ? ' today' : '';
      if (Store.isOpened(day)) cells.push(`<button class="tile open${today}" data-day="${day}" aria-label="December ${day}: ${spec.name}">${D.steamerOpen(day, spec)}</button>`);
      else if (dayAvailable(day)) cells.push(`<button class="tile ready${today}" data-day="${day}" aria-label="December ${day}, ready to open"><span class="wisp"></span><span class="wisp"></span><span class="wisp"></span>${D.steamerClosed(day)}</button>`);
      else cells.push(`<button class="tile locked" data-day="${day}" aria-label="December ${day}, not yet"><span class="badge">${ICONS.moon}</span>${D.steamerClosed(day)}</button>`);
    }
    const xo = xmasOpen();
    cells.push(`<button class="tile xmas ${xo ? 'ready' : 'locked'}${d.getMonth() === 11 && d.getDate() === 25 ? ' today' : ''}" data-day="25" aria-label="Christmas Day">${xo ? '' : `<span class="badge">${ICONS.moon}</span>`}${D.christmasTile()}</button>`);
    g.innerHTML = cells.join('');

    $('#calDate').innerHTML = `<span>${MONTHS[d.getMonth()]}</span><b>${d.getDate()}</b>`;
    let note = '';
    if (Store.data.peek) note = 'Peek mode is on, so every day is open.';
    else if (td && !Store.isOpened(td)) note = `Find dumpling number ${td}!`;
    else if (td && D.ADVENT.some(a => dayAvailable(a.day) && !Store.isOpened(a.day))) note = 'Some dumplings you missed are still glowing. Open them anytime!';
    else if (td) note = 'Come back after you sleep for the next dumpling.';
    else if (xo) note = 'Merry Christmas! Tap the tree for your dumpling parade.';
    else if (d.getMonth() !== 0) { const s = sleepsToDay(1); note = `The first dumpling opens on December 1, in ${s} ${s === 1 ? 'sleep' : 'sleeps'}.`; }
    $('#calNote').textContent = note;
    fitCalendar();
  }
  // 25 squares in a centered wrap; pick the column count that gives the biggest squares.
  function fitCalendar() {
    const g = $('#calGrid');
    if (!g.clientHeight) return;
    const n = g.children.length;
    const gap = parseFloat(getComputedStyle(g).columnGap) || 12;
    const w = g.clientWidth - 16, h = g.clientHeight - 20;
    let best = 0;
    for (let cols = 3; cols <= 9; cols++) {
      const rows = Math.ceil(n / cols);
      const t = Math.min((w - gap * (cols - 1)) / cols, (h - gap * (rows - 1)) / rows / 1.02, 200);
      if (t > best) best = t;
    }
    g.style.setProperty('--tile', Math.floor(Math.max(56, best)) + 'px');
  }
  addEventListener('resize', () => { if (current === 'calendar') fitCalendar(); });
  $('#calGrid').addEventListener('click', e => {
    const tile = e.target.closest('.tile'); if (!tile) return;
    const day = +tile.dataset.day;
    Sound.resume();
    if (day === 25) {
      if (tile.classList.contains('ready')) { Sound.tap(); Stage.openChristmas(); }
      else lockedNudge(tile, 25);
      return;
    }
    const spec = D.ADVENT[day - 1];
    if (tile.classList.contains('open')) { Sound.tap(); Stage.open({ mode: 'view', spec, day, name: spec.name, tier: spec.tier }); return; }
    if (tile.classList.contains('ready')) { Sound.tap(); Stage.open({ mode: 'advent', spec, day, name: spec.name, tier: spec.tier }); return; }
    lockedNudge(tile, day);
  });
  function lockedNudge(el, day) {
    Sound.bonk(); buzz(30);
    el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
    $$('.sleep-bubble').forEach(b => b.remove());
    const s = sleepsToDay(day);
    const moons = s > 0 && s <= 5 ? ICONS.moon.repeat(s) : ICONS.moon;
    const label = s > 5 || s <= 0 ? `${Math.max(1, s)} more sleeps` : `${s} more ${s === 1 ? 'sleep' : 'sleeps'}`;
    el.insertAdjacentHTML('beforeend', `<span class="sleep-bubble">${moons}<span>${label}</span></span>`);
    setTimeout(() => { const b = $('.sleep-bubble', el); if (b) b.remove(); }, 2200);
  }

  /* ---------- reveal stage ---------- */
  const Stage = {
    el: $('#stage'), scene: $('#scene'), back: $('#bsBack'), front: $('#bsFront'), lid: $('#bsLid'),
    clip: $('#riseClip'), box: $('#dumplingBox'), info: $('#stageInfo'), meter: $('#tapMeter'), hint: $('#tapHint'), rays: $('#rays'),
    token: 0, phase: 'idle',
    open(o) {
      this.o = o; this.token++; this.taps = 0; this.saved = false;
      this.setNav('back');
      this.el.classList.add('open'); this.el.classList.remove('lights-off');
      $('#lightsBtn').hidden = o.spec.body !== 'glow'; $('#lightsBtn').classList.remove('on');
      $('#stageDay').textContent = o.day ? `December ${o.day}` : (o.mode === 'kitchen' ? 'Dumpling Kitchen' : 'My dumpling');
      this.back.innerHTML = D.steamerBack();
      this.front.innerHTML = D.steamerFront(o.day || null);
      this.lid.innerHTML = D.steamerLid();
      [this.back, this.front, this.lid, this.box].forEach(el => { el.getAnimations().forEach(a => a.cancel()); el.style.transform = ''; el.style.opacity = ''; });
      this.lid.style.display = '';
      this.rays.classList.remove('show');
      this.info.innerHTML = ''; this.info.classList.remove('reveal');
      this.info.classList.toggle('tall', o.mode === 'kitchen');
      $('#stageBanner').innerHTML = '';
      this.scene.classList.remove('xmas', 'puzzling');
      $('#puzzle').hidden = true; $('#xmasParade').innerHTML = '';
      $$('.puff', this.scene).forEach(p => p.remove());
      this.sq = mountSquishy(this.box, o.spec, { label: o.name, disabled: true, demo: true, sheen: o.tier !== 'common',
        onSquish: () => { const h = $('.squish-hint', this.box); if (h) h.classList.add('gone'); } });
      this.layout();
      if (o.mode === 'view') this.finalState(false);
      else if (o.mode === 'advent' && Store.data.math !== false) this.puzzlePhase();
      else this.tapPhase();
    },
    setNav(kind) {
      const b = $('#stageBack');
      this.nav = kind;
      b.innerHTML = ICONS[kind];
      b.setAttribute('aria-label', kind === 'home' ? 'Home' : 'Back');
    },
    goHome() {
      this.close(false);
      if (location.hash === '#home') route(); else location.hash = '#home';
    },
    openChristmas() {
      this.token++; this.phase = 'done';
      this.setNav('back');
      this.o = { mode: 'christmas', spec: { body: 'solid' }, name: 'Merry Christmas!', tier: 'legendary' };
      this.el.classList.add('open'); this.el.classList.remove('lights-off');
      $('#lightsBtn').hidden = true;
      $('#stageDay').textContent = 'December 25';
      $('#stageBanner').innerHTML = ''; this.info.classList.remove('tall');
      this.hint.hidden = true; this.meter.hidden = true; $('#puzzle').hidden = true;
      this.box.innerHTML = '';
      this.scene.classList.remove('puzzling', 'tappable'); this.scene.classList.add('xmas');
      const found = D.ADVENT.filter(a => Store.isOpened(a.day));
      const par = $('#xmasParade');
      const W = this.scene.clientWidth, H = this.scene.clientHeight;
      const n = Math.max(1, found.length);
      const cols = Math.ceil(Math.sqrt(n * W / H * 1.1));
      const pw = Math.floor(Math.min(150, W * 0.94 / cols - 10, H / Math.ceil(n / cols) / 1.15));
      par.style.setProperty('--pw', pw + 'px');
      par.innerHTML = found.length ? found.map(() => '<div></div>').join('') : '<p>Open some December dumplings to fill your Christmas parade!</p>';
      found.forEach((a, i) => { const el = par.children[i]; mountSquishy(el, a, { label: a.name }); el.firstElementChild.style.animationDelay = (i * 0.09).toFixed(2) + 's'; });
      this.rays.style.setProperty('--ray', 'rgba(255,211,110,.22)'); this.rays.classList.add('show');
      Object.assign(this.rays.style, { top: '50%' });
      this.info.innerHTML = `<h2 class="info-name">Merry Christmas!</h2><div class="info-line">${found.length} of 24 dumplings found</div>`;
      this.info.classList.add('reveal');
      const sr = this.el.getBoundingClientRect();
      Confetti.burst(sr.width / 2, sr.height * 0.4, 160, ['#FFFFFF', '#FFD36E', '#E2463F', '#2FA35B', '#9AD2FF']);
      Sound.chime(5); Sound.jingle();
    },
    close(reroute = true) {
      this.token++; this.phase = 'idle';
      this.el.classList.remove('open', 'lights-off');
      this.scene.classList.remove('xmas', 'puzzling');
      $('#puzzle').hidden = true; $('#xmasParade').innerHTML = '';
      this.box.innerHTML = '';
      Confetti.parts = [];
      if (reroute) route();
    },
    layout() {
      const W = this.scene.clientWidth, H = this.scene.clientHeight;
      const spec = this.o.spec;
      const S = Math.min(W * (H > W * 1.1 ? 0.66 : 0.5), H * 0.74);
      const sh = S * 0.85;
      const left = (W - S) / 2, top = H - sh - H * 0.03;
      [this.back, this.front, this.lid].forEach(el => Object.assign(el.style, { left: left + 'px', top: top + 'px', width: S + 'px', height: sh + 'px' }));
      const trio = spec.size === 'trio';
      const scale = trio ? 1 : D.SIZES[spec.size || 'regular'].scale;
      const ratio = trio ? 240 / 328 : 240 / 228;
      const Dw = Math.min(trio ? S * 1.1 : S * 0.84 * scale, H * 0.78 / ratio);
      const Dh = Dw * ratio;
      const rimY = top + sh * (97 / 170);
      const finalTop = H * 0.985 - Dh * 0.95;
      Object.assign(this.box.style, { width: Dw + 'px', left: (W - Dw) / 2 + 'px', top: finalTop + 'px' });
      const startTop = rimY + 6 - Dh * 0.08;
      const risenTop = rimY + Dh * 0.22 - Dh * 0.95;
      this.g = { W, H, S, sh, rimY, Dh, k: Math.min(1, (trio ? 0.95 : 0.76) * S / Dw), startOff: startTop - finalTop, risenOff: risenTop - finalTop, steamFinal: `translateY(${-S * 0.06}px) scale(.9)` };
      Object.assign(this.rays.style, { left: '50%', top: (this.scene.offsetTop + finalTop + Dh * 0.55) + 'px' });
      // if the "Squish me!" bubble would bump the rarity banner, tuck it lower over the dumpling
      this.box.classList.toggle('hint-low', finalTop - Dh * 0.14 - 34 < H * 0.015 + 56);
    },
    tapPhase() {
      this.phase = 'tap';
      this.clip.classList.remove('above');
      this.clip.style.clipPath = this.clip.style.webkitClipPath = `inset(0 0 ${this.g.H - this.g.rimY}px 0)`;
      this.box.style.transform = `translateY(${this.g.startOff}px) scale(${this.g.k})`;
      this.box.style.visibility = 'hidden';
      this.hint.hidden = false; this.hint.textContent = 'Tap 3 times to open!';
      this.meter.hidden = false; $$('span', this.meter).forEach(s => s.classList.remove('on'));
      this.scene.classList.add('tappable');
      this.info.innerHTML = '';
    },
    shake(n) {
      const amp = 2 + n * 2.2;
      const frames = [{ transform: 'rotate(0)' }, { transform: `rotate(${-amp}deg) translateY(-${n * 3}px)` }, { transform: `rotate(${amp}deg)` }, { transform: `rotate(${-amp * 0.6}deg)` }, { transform: 'rotate(0)' }];
      [this.back, this.front, this.lid].forEach(el => el.animate(frames, { duration: 380, easing: 'ease-out' }));
      this.lid.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-6 - n * 5}px) rotate(${n % 2 ? 3 : -3}deg)` }, { transform: 'translateY(0)' }], { duration: 300, delay: 40, easing: 'ease-out', composite: 'add' });
    },
    puffs(count, big) {
      const g = this.g;
      for (let i = 0; i < count; i++) {
        const p = document.createElement('div'); p.className = 'puff';
        const size = (big ? 0.34 : 0.16) * g.S * (0.7 + Math.random() * 0.6);
        Object.assign(p.style, { width: size + 'px', height: size + 'px', left: (g.W / 2 - size / 2 + (Math.random() - 0.5) * g.S * 0.7) + 'px', top: (g.rimY - g.sh * 0.25 - size / 2) + 'px' });
        this.scene.appendChild(p);
        const dx = (Math.random() - 0.5) * g.S * (big ? 0.9 : 0.3), dy = -g.S * (big ? 0.6 + Math.random() * 0.5 : 0.35);
        p.animate([{ transform: 'translate(0,0) scale(.4)', opacity: 0 }, { opacity: 0.95, offset: 0.2 }, { transform: `translate(${dx}px, ${dy}px) scale(${big ? 2.4 : 1.6})`, opacity: 0 }],
          { duration: big ? 1500 + Math.random() * 600 : 1100, delay: i * (big ? 40 : 90), easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }).finished.then(() => p.remove());
      }
    },
    tap() {
      if (this.phase !== 'tap') return;
      this.taps++;
      $$('span', this.meter).forEach((s, i) => s.classList.toggle('on', i < this.taps));
      Sound.rattle(this.taps); buzz(20);
      this.shake(this.taps);
      this.puffs(this.taps + 1, false);
      if (this.taps >= 3) this.reveal();
    },
    async reveal() {
      this.phase = 'reveal';
      const tk = this.token, g = this.g;
      this.hint.hidden = true; this.meter.hidden = true; this.scene.classList.remove('tappable');
      await wait(380);
      if (tk !== this.token) return;
      Sound.pop(); Sound.steam(); buzz(40);
      this.lid.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${g.S * 0.18}px, ${-g.S * 0.62}px) rotate(16deg)`, opacity: 1, offset: 0.55 }, { transform: `translate(${g.S * 0.62}px, ${-g.S * 0.2}px) rotate(48deg)`, opacity: 0 }],
        { duration: 760, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' });
      this.puffs(9, true);
      await wait(200);
      if (tk !== this.token) return;
      this.box.style.visibility = 'visible';
      Sound.rise();
      const k = g.k;
      const sc = (x, y) => `scale(${(x * k).toFixed(3)}, ${(y * k).toFixed(3)})`;
      await this.box.animate([
        { transform: `translateY(${g.startOff}px) ${sc(0.88, 1.12)}` },
        { transform: `translateY(${g.risenOff - g.Dh * 0.07}px) ${sc(0.94, 1.1)}`, offset: 0.72 },
        { transform: `translateY(${g.risenOff}px) ${sc(1.04, 0.96)}`, offset: 0.88 },
        { transform: `translateY(${g.risenOff}px) ${sc(1, 1)}` },
      ], { duration: 1150, easing: 'cubic-bezier(.25,.8,.35,1)', fill: 'forwards' }).finished;
      if (tk !== this.token) return;
      await wait(380);
      if (tk !== this.token) return;
      this.clip.style.clipPath = this.clip.style.webkitClipPath = 'none'; this.clip.classList.add('above');
      const arc = Math.min(g.risenOff, 0) - g.Dh * 0.32;
      [this.back, this.front].forEach(el => el.animate([{ transform: 'none' }, { transform: g.steamFinal }], { duration: 700, easing: 'cubic-bezier(.3,.8,.3,1)', fill: 'forwards' }));
      const hop = this.box.animate([
        { transform: `translateY(${g.risenOff}px) ${sc(1, 1)}` },
        { transform: `translateY(${g.risenOff + g.Dh * 0.04}px) ${sc(1.1, 0.9)}`, offset: 0.12 },
        { transform: `translateY(${arc}px) scale(.94,1.08)`, offset: 0.48 },
        { transform: 'translateY(0) scale(1.22,.76)', offset: 0.8 },
        { transform: 'translateY(0) scale(.95,1.05)', offset: 0.91 },
        { transform: 'translateY(0) scale(1,1)' },
      ], { duration: 820, easing: 'ease-in-out', fill: 'forwards' });
      setTimeout(() => { if (tk === this.token) { Sound.boing(); buzz(25); } }, 650);
      await hop.finished;
      if (tk !== this.token) return;
      this.finalState(true);
    },
    finalState(celebrate) {
      const o = this.o, g = this.g;
      this.phase = 'done';
      this.hint.hidden = true; this.meter.hidden = true; this.scene.classList.remove('tappable');
      [this.back, this.front, this.lid, this.box].forEach(el => el.getAnimations().forEach(a => a.cancel()));
      this.lid.style.display = 'none';
      this.back.style.transform = this.front.style.transform = g.steamFinal;
      this.clip.style.clipPath = this.clip.style.webkitClipPath = 'none'; this.clip.classList.add('above');
      this.box.style.transform = 'none'; this.box.style.visibility = 'visible';
      this.sq.opts.disabled = false;
      if (!$('.squish-hint', this.box)) this.box.insertAdjacentHTML('beforeend', hintHTML('Squish me!'));
      const tier = D.TIERS[o.tier];
      if (tier.stars >= 2 && !$('.halo', this.box)) {
        this.box.insertAdjacentHTML('afterbegin', `<div class="halo" style="--hc:${o.tier === 'legendary' ? '#FFE27A' : tier.color}">${('<span>' + ICONS.twinkle + '</span>').repeat(6)}</div>`);
      }
      this.rays.style.setProperty('--ray', hexA(tier.color, tier.stars >= 3 ? 0.28 : 0.14));
      this.rays.classList.add('show');
      this.renderInfo();
      if (celebrate || o.mode === 'kitchen') this.setNav('home');
      if (celebrate) {
        this.info.classList.add('reveal');
        const r = this.box.getBoundingClientRect(), sr = this.el.getBoundingClientRect();
        const colors = o.tier === 'legendary' ? ['#FFD36E', '#FFE9A0', '#FFFFFF', '#F5B921', '#FFD36E'] : ['#FFFFFF', '#FFD36E', '#E2463F', '#9BE59B', tier.color, D.baseColor(o.spec)];
        Confetti.burst(r.left - sr.left + r.width / 2, r.top - sr.top + r.height * 0.4, 50 + tier.stars * 30, colors);
        Sound.chime(tier.stars);
        if (tier.stars >= 2) { Sound.jingle(); if (tier.stars >= 4) setTimeout(() => Sound.chime(tier.stars), 650); }
        buzz([20, 40, 20]);
        if (o.mode === 'advent') Store.open(o.day);
      }
    },
    renderInfo() {
      const o = this.o, tier = D.TIERS[o.tier];
      const banner = tier.stars >= 2 ? `<div class="rare-banner${o.tier === 'legendary' ? ' legendary' : ''}" style="--tc:${tier.color}">${ICONS.star.repeat(tier.stars)}<span>${tier.label}!</span></div>` : '';
      $('#stageBanner').innerHTML = banner;
      let html = `<h2 class="info-name"><span id="infoName">${o.name}</span>${o.mode === 'kitchen' ? `<button class="btn btn-dough rename-btn" id="reroll">${ICONS.dice}New name</button>` : ''}</h2>`;
      if (o.mode === 'kitchen') {
        html += `<div class="info-actions">${this.saved ? '<button class="btn btn-gold" id="goShelf">See my shelf</button>' : '<button class="btn btn-gold" id="saveCreation">Save to my shelf</button>'}<button class="btn btn-dough" id="makeAnother">Make another</button></div>`;
      } else if (o.day && D.FACTS[o.day]) {
        html += `<div class="info-actions"><button class="btn btn-dough fact-btn" id="factBtn">${ICONS.bulb}Dumpling fact!</button></div>`;
      }
      this.info.innerHTML = html;
    },

    /* picture math: the answer is the day's number */
    puzzlePhase() {
      this.phase = 'puzzle';
      const o = this.o, pz = makePuzzle(o.day);
      this.pz = pz; this.counted = 0;
      this.scene.classList.add('puzzling');
      this.hint.hidden = true; this.meter.hidden = true;
      this.box.style.visibility = 'hidden';
      const el = $('#puzzle');
      const colors = ['#FFB5C8', '#AFDAF5', '#B5EBC8'];
      let visual = '', units = [], rows = 1;
      if (pz.type === 'sub') {
        const tray = pz.total > 10;
        visual = pzGroup(pz.total, '#D9C2FF', { tray, cross: pz.minus });
        if (tray) for (let t = 0; t < Math.ceil(pz.total / 10); t++) units.push(5.6);
        else units.push(Math.min(5, pz.total) + 0.6);
        rows = tray ? 2 : Math.ceil(pz.total / 5);
      } else {
        const big = pz.n > 10;
        visual = pz.parts.map((p, i) => (i ? '<div class="pz-pair"><span class="pz-plus" aria-hidden="true">+</span>' : '<div class="pz-pair">') + pzGroup(p, colors[i % 3], { tray: big }) + '</div>').join('');
        pz.parts.forEach((p, i) => { if (i) units.push(1.1); units.push(big ? 5.6 : Math.min(5, p) + 0.6); rows = Math.max(rows, big ? 2 : Math.ceil(p / 5)); });
      }
      const W = this.scene.clientWidth, H = this.scene.clientHeight;
      const sum = a => a.reduce((x, y) => x + y, 0);
      const one = Math.min(W * 0.92 / (sum(units) * 1.2), H * 0.42 / (rows * 1.32));
      let size = one, maxW = '';
      if (units.length > 1) {
        const half = Math.ceil(units.length / 2);
        const line = Math.max(sum(units.slice(0, half)), sum(units.slice(half)));
        const two = Math.min(W * 0.92 / (line * 1.2), H * 0.5 / (rows * 2 * 1.32 + 0.8));
        if (two > one * 1.15) { size = two; maxW = Math.ceil(line * two * 1.2 + 30) + 'px'; }
      }
      size = clamp(size, 30, 86);
      el.style.setProperty('--pz', Math.floor(size) + 'px');
      const choices = pzChoices(pz.n);
      el.innerHTML = `<div class="pz-eq">${ICONS.lock.replace('<svg ', '<svg class="lock" ')}<span>${pz.text}</span></div>
        <div class="pz-visual" style="max-width:${maxW || '100%'}">${visual}</div>
        <div class="pz-help">Tap the dumplings to count them.</div>
        <div class="pz-choices">${choices.map(c => `<button class="pz-choice" data-v="${c}">${c}</button>`).join('')}</div>`;
      el.hidden = false;
      el.getAnimations().forEach(a => a.cancel());
      el.animate([{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'ease-out' });
    },
    pzTap(btn) {
      if (btn.classList.contains('crossed')) { Sound.bonk(); btn.classList.remove('squish'); void btn.offsetWidth; btn.classList.add('squish'); return; }
      btn.classList.remove('squish'); void btn.offsetWidth; btn.classList.add('squish');
      if (!btn.classList.contains('counted')) {
        this.counted++;
        btn.classList.add('counted');
        btn.insertAdjacentHTML('beforeend', `<b class="pz-num">${this.counted}</b>`);
        Sound.tone('triangle', 420 + Math.min(this.counted, 24) * 28, 380 + Math.min(this.counted, 24) * 28, 0.12, 0.12);
      } else Sound.squish();
      buzz(8);
    },
    async pzAnswer(btn) {
      if (this.phase !== 'puzzle' || btn.classList.contains('wrong')) return;
      if (+btn.dataset.v !== this.pz.n) { btn.classList.add('wrong'); Sound.bonk(); buzz(30); return; }
      this.phase = 'unlocking';
      const tk = this.token;
      btn.classList.add('right'); Sound.chime(3); buzz([15, 30, 15]);
      await wait(650);
      if (tk !== this.token) return;
      const el = $('#puzzle');
      await el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.85) translateY(30px)' }], { duration: 320, easing: 'ease-in', fill: 'forwards' }).finished;
      if (tk !== this.token) return;
      el.hidden = true; el.getAnimations().forEach(a => a.cancel());
      this.scene.classList.remove('puzzling');
      [this.back, this.front, this.lid].forEach(l => l.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.08,.94)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.3,.8,.3,1.3)' }));
      Sound.boing();
      await wait(650);
      if (tk !== this.token) return;
      const rib = $('.ribbon', this.lid);
      if (rib) {
        rib.style.transformBox = 'fill-box'; rib.style.transformOrigin = 'center';
        Sound.tone('sine', 300, 1200, 0.35, 0.14);
        await rib.animate([{ transform: 'translateY(0) scale(1)', opacity: 1 }, { transform: 'translateY(-18px) scale(1.15)', opacity: 1, offset: 0.4 }, { transform: 'translateY(-60px) scale(.6)', opacity: 0 }], { duration: 650, easing: 'ease-in', fill: 'forwards' }).finished;
        if (tk !== this.token) return;
      }
      this.tapPhase();
    },
  };

  function makePuzzle(n) {
    const r = seededRand(n * 7919 + calYear());
    if (n === 1) return { type: 'count', parts: [1], n, text: 'How many?' };
    if (n % 3 === 0) { const b = 1 + Math.floor(r() * 3); return { type: 'sub', total: n + b, minus: b, n, text: `${n + b} \u2212 ${b} = ?` }; }
    let parts;
    if (n <= 10) { const a = 1 + Math.floor(r() * (n - 1)); parts = [a, n - a]; }
    else if (n < 20) parts = [10, n - 10];
    else parts = n === 20 ? [10, 10] : [10, 10, n - 20];
    return { type: 'add', parts, n, text: parts.join(' + ') + ' = ?' };
  }
  function seededRand(seed) {
    let a = seed >>> 0;
    return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function pzChoices(n) {
    const near = [n - 2, n - 1, n + 1, n + 2, n + 3].filter(v => v > 0 && v !== n);
    const pick = [];
    while (pick.length < 2) { const v = near[Math.floor(Math.random() * near.length)]; if (!pick.includes(v)) pick.push(v); }
    const all = [n, ...pick];
    for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
    return all;
  }
  const pzSvgCache = {};
  function pzDumpling(color) { return pzSvgCache[color] || (pzSvgCache[color] = D.svg({ body: 'solid', color, face: 'happy' }, { blinkDelay: 99, still: true })); }
  function pzGroup(count, color, opts = {}) {
    const cells = [];
    const slots = opts.tray ? Math.max(10, Math.ceil(count / 10) * 10) : count;
    for (let i = 0; i < slots; i++) {
      if (i < count) {
        const crossed = opts.cross && i >= count - opts.cross;
        cells.push(`<button class="pz-d${crossed ? ' crossed' : ''}" type="button" aria-label="${crossed ? 'Taken away' : 'Dumpling'}">${pzDumpling(color)}</button>`);
      } else cells.push('<span class="pz-slot" aria-hidden="true"></span>');
    }
    if (opts.tray) {
      let html = '';
      for (let t = 0; t < cells.length; t += 10) html += `<div class="pz-tray">${cells.slice(t, t + 10).join('')}</div>`;
      return `<div class="pz-group">${html}</div>`;
    }
    return `<div class="pz-group loose" style="--cols:${Math.min(5, count)}">${cells.join('')}</div>`;
  }
  $('#puzzle').addEventListener('click', e => {
    const d = e.target.closest('.pz-d'); if (d) { Stage.pzTap(d); return; }
    const c = e.target.closest('.pz-choice'); if (c) Stage.pzAnswer(c);
  });
  function hexA(hex, a) { const h = hex.replace('#', ''); return `rgba(${parseInt(h.substr(0, 2), 16)},${parseInt(h.substr(2, 2), 16)},${parseInt(h.substr(4, 2), 16)},${a})`; }

  $('#scene').addEventListener('pointerdown', e => {
    if (Stage.phase === 'tap') { e.preventDefault(); Sound.resume(); Stage.tap(); }
  });
  $('#stageBack').addEventListener('click', () => {
    Sound.tap();
    if (Stage.nav === 'home') { Stage.goHome(); return; }
    if (Stage.o && Stage.o.mode === 'kitchen') keepKitchen = true; // backed out before steaming: keep the design
    Stage.close();
  });
  $('#lightsBtn').addEventListener('click', () => {
    const off = Stage.el.classList.toggle('lights-off');
    $('#lightsBtn').classList.toggle('on', off);
    $('#lightsBtn').setAttribute('aria-label', off ? 'Turn the lights on' : 'Turn the lights off');
    Sound.tone('sine', off ? 500 : 300, off ? 260 : 600, 0.25, 0.12);
  });
  $('#stageInfo').addEventListener('click', e => {
    const o = Stage.o;
    if (e.target.closest('#reroll')) {
      o.name = D.makeName(o.spec); $('#infoName').textContent = o.name; Sound.boing(); Stage.sq.poke();
      if (Stage.saved) { const last = Store.data.creations[0]; if (last) { last.name = o.name; Store.save(); } }
    } else if (e.target.closest('#saveCreation')) {
      if (Stage.saved) return;
      Stage.saved = true;
      Store.data.creations.unshift({ spec: o.spec, name: o.name, tier: o.tier, t: Date.now() });
      Store.data.creations = Store.data.creations.slice(0, 60);
      Store.save();
      const b = $('#saveCreation'); b.outerHTML = '<button class="btn btn-gold" id="goShelf">See my shelf</button>';
      Sound.chime(2); toast(`${o.name} is on your shelf`);
    } else if (e.target.closest('#goShelf')) {
      Sound.tap(); Stage.close(false);
      if (location.hash === '#shelf') route(); else location.hash = '#shelf';
    } else if (e.target.closest('#makeAnother')) {
      Sound.tap(); Stage.close();
    } else if (e.target.closest('#factBtn')) {
      const f = D.FACTS[o.day]; if (!f) return;
      $('#factPic').innerHTML = D.factPic(f.pic);
      $('#factText').textContent = f.text;
      $('#factModal').hidden = false; Sound.chime(1);
    }
  });
  addEventListener('resize', () => {
    if (!Stage.el.classList.contains('open')) return;
    if (Stage.o && Stage.o.mode === 'christmas') return;
    if (Stage.phase === 'done') { Stage.layout(); Stage.finalState(false); }
    else if (Stage.phase === 'puzzle') Stage.layout();
    else if (Stage.phase === 'tap') { Stage.layout(); Stage.tapPhase(); $$('span', Stage.meter).forEach((s, i) => s.classList.toggle('on', i < Stage.taps)); }
  });

  /* ---------- kitchen ---------- */
  // The kitchen starts fresh every visit and after "Make another".
  const K_START = { tab: 'dough', color: '#FFE9C7', special: 'plain', face: 'happy', topper: 'none', extra: 'none', size: 'regular' };
  const K = Object.assign({}, K_START);
  let keepKitchen = false;
  const KTABS = [['dough', 'Dough'], ['special', 'Sparkle'], ['face', 'Face'], ['topper', 'Hat'], ['extra', 'Extras'], ['size', 'Size']];
  let kSq = null;
  function kSpec(over = {}) {
    const k = Object.assign({}, K, over);
    const spec = { body: k.special === 'plain' ? 'solid' : k.special, color: k.color, face: k.face, topper: k.topper, extras: k.extra !== 'none' ? [k.extra] : [], size: k.size };
    if (k.special === 'stripes') spec.colors = [['#FBF6EF', '#FFE9C7'].includes(k.color) ? '#E2463F' : k.color, '#FFF8F0'];
    if (k.special === 'glow') spec.color = '#E6FFD4';
    if (k.special === 'neon' && D.shade && ['#FBF6EF', '#FFE9C7'].includes(k.color)) spec.color = '#5BF0FF';
    return spec;
  }
  function renderKitchen() {
    if (!keepKitchen) Object.assign(K, K_START);
    keepKitchen = false;
    $('#kTabs').innerHTML = KTABS.map(([id, label]) => `<button class="k-tab" role="tab" data-tab="${id}" aria-selected="${K.tab === id}">${label}</button>`).join('');
    if (!$('#steamPic').firstChild) $('#steamPic').innerHTML = D.steamerClosed(null);
    renderKPreview(false);
    renderKOptions();
  }
  function renderKPreview(boing) {
    const box = $('#kPreview');
    box.className = 'k-dumpling size-' + K.size;
    kSq = mountSquishy(box, kSpec(), { label: 'Your dumpling' });
    if (boing) kSq.poke();
  }
  function renderKOptions() {
    const tab = K.tab, el = $('#kOptions');
    let items = [];
    if (tab === 'dough') {
      items = D.DOUGH.map(([c, label]) => `<button class="opt" data-k="color" data-v="${c}" aria-pressed="${K.color === c}"><span class="swatch" style="background:${c}"></span>${label}</button>`);
    } else {
      const list = { special: D.SPECIALS, face: D.FACES, topper: D.TOPPERS, extra: D.EXTRAS, size: [['mini', 'Mini'], ['regular', 'Regular'], ['mega', 'Mega']] }[tab];
      items = list.map(([v, label]) => {
        const spec = kSpec({ [tab]: v, size: 'regular' });
        const w = tab === 'size' ? { mini: 44, regular: 60, mega: 76 }[v] : 74;
        return `<button class="opt" data-k="${tab}" data-v="${v}" aria-pressed="${K[tab] === v}"><span class="opt-pic"><span style="width:${w}px;display:block">${D.svg(spec, { blinkDelay: 99, still: true })}</span></span>${label}</button>`;
      });
    }
    el.innerHTML = items.join('');
  }
  $('#kTabs').addEventListener('click', e => {
    const b = e.target.closest('.k-tab'); if (!b) return;
    K.tab = b.dataset.tab; Sound.tap();
    $$('.k-tab').forEach(t => t.setAttribute('aria-selected', String(t === b)));
    renderKOptions(); $('#kOptions').scrollTop = 0;
  });
  $('#kOptions').addEventListener('click', e => {
    const b = e.target.closest('.opt'); if (!b) return;
    K[b.dataset.k] = b.dataset.v;
    Sound.squish();
    const keep = $('#kOptions').scrollTop;
    renderKPreview(true); renderKOptions();
    $('#kOptions').scrollTop = keep;
  });
  $('#steamIt').addEventListener('click', () => {
    const spec = kSpec();
    Sound.tap();
    Stage.open({ mode: 'kitchen', spec, name: D.makeName(spec), tier: D.kitchenTier(spec) });
  });

  /* ---------- shelf ---------- */
  function renderShelf() {
    const opened = Store.data.opened.length;
    $('#advCount').textContent = `${opened} of 24 found`;
    $('#advShelf').innerHTML = D.ADVENT.map(a => {
      if (Store.isOpened(a.day)) return `<button class="shelf-item" data-day="${a.day}"><span class="pic">${D.svg(a, { still: true })}</span><span class="num">Dec ${a.day}</span>${a.name}</button>`;
      return `<button class="shelf-item mystery" data-day="${a.day}" aria-label="December ${a.day}, still a surprise"><span class="pic">${D.steamerClosed(a.day)}</span><span class="num">Dec ${a.day}</span>Surprise</button>`;
    }).join('');
    const cr = Store.data.creations;
    $('#kitCount').textContent = cr.length ? `${cr.length} made` : '';
    $('#kitShelf').innerHTML = cr.length
      ? `<div class="shelf-grid">${cr.map((c, i) => `<button class="shelf-item" data-c="${i}"><span class="pic">${D.svg(c.spec, { still: true })}</span>${c.name}</button>`).join('')}</div>`
      : `<div class="empty-note">Nothing here yet. Design one and steam it!<a class="btn btn-dough" href="#kitchen">Dumpling Kitchen</a></div>`;
  }
  $('#advShelf').addEventListener('click', e => {
    const b = e.target.closest('.shelf-item'); if (!b) return;
    const day = +b.dataset.day, spec = D.ADVENT[day - 1];
    if (Store.isOpened(day)) { Sound.tap(); Stage.open({ mode: 'view', spec, day, name: spec.name, tier: spec.tier }); }
    else if (dayAvailable(day)) { Sound.tap(); Stage.open({ mode: 'advent', spec, day, name: spec.name, tier: spec.tier }); }
    else lockedNudge(b, day);
  });
  $('#kitShelf').addEventListener('click', e => {
    const b = e.target.closest('.shelf-item'); if (!b) return;
    const c = Store.data.creations[+b.dataset.c]; if (!c) return;
    Sound.tap(); Stage.open({ mode: 'view', spec: c.spec, name: c.name, tier: c.tier });
  });

  /* ---------- grown-up settings ---------- */
  const Gate = {
    answer: 0, typed: '',
    open() {
      const a = 11 + Math.floor(Math.random() * 9), b = 6 + Math.floor(Math.random() * 4);
      this.answer = a + b; this.typed = '';
      $('#gateQ').textContent = `${a} + ${b}`;
      $('#gateDisplay').textContent = '';
      $('#gateStep').hidden = false; $('#settingsStep').hidden = true;
      $('#grownup').hidden = false;
    },
    key(k) {
      const d = $('#gateDisplay');
      if (k === 'C') this.typed = '';
      else if (k === 'OK') {
        if (+this.typed === this.answer) { this.showSettings(); return; }
        d.classList.remove('wrong'); void d.offsetWidth; d.classList.add('wrong'); Sound.bonk();
        this.typed = '';
      } else if (this.typed.length < 3) this.typed += k;
      d.textContent = this.typed;
    },
    showSettings() {
      $('#gateStep').hidden = true; $('#settingsStep').hidden = false;
      $('#peekToggle').checked = Store.data.peek;
      $('#mathToggle').checked = Store.data.math !== false;
      $('#soundToggle').checked = Store.data.sound;
      $('#resetAdvent').textContent = 'Start December over'; delete $('#resetAdvent').dataset.armed;
      $('#clearKitchen').textContent = 'Clear kitchen creations'; delete $('#clearKitchen').dataset.armed;
    },
  };
  $('#keypad').innerHTML = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'].map(k => `<button data-k="${k}" class="${k === 'OK' ? 'ok' : ''}" aria-label="${k === 'C' ? 'Clear' : k}">${k}</button>`).join('');
  $('#keypad').addEventListener('click', e => { const b = e.target.closest('button'); if (b) Gate.key(b.dataset.k); });
  $('#factClose').addEventListener('click', () => { $('#factModal').hidden = true; Sound.tap(); });
  $('#factModal').addEventListener('click', e => { if (e.target.id === 'factModal') $('#factModal').hidden = true; });
  $('#grownupBtn').addEventListener('click', () => { Sound.tap(); Gate.open(); });
  $('#grownupClose').addEventListener('click', () => { $('#grownup').hidden = true; route(); });
  $('#peekToggle').addEventListener('change', e => { Store.data.peek = e.target.checked; Store.save(); toast(Store.data.peek ? 'Peek mode on' : 'Peek mode off'); });
  $('#mathToggle').addEventListener('change', e => { Store.data.math = e.target.checked; Store.save(); toast(Store.data.math ? 'Math puzzle on' : 'Math puzzle off'); });
  $('#soundToggle').addEventListener('change', e => { Store.data.sound = e.target.checked; Store.save(); syncSoundButtons(); });
  function armed(btn, confirmText, fn) {
    if (btn.dataset.armed) { fn(); delete btn.dataset.armed; return; }
    btn.dataset.armed = '1'; btn.textContent = confirmText;
  }
  $('#resetAdvent').addEventListener('click', e => armed(e.currentTarget, 'Tap again to start over', () => { Store.data.opened = []; Store.save(); e.currentTarget.textContent = 'December starts fresh'; toast('Every dumpling is closed again'); }));
  $('#clearKitchen').addEventListener('click', e => armed(e.currentTarget, 'Tap again to clear them', () => { Store.data.creations = []; Store.save(); e.currentTarget.textContent = 'Kitchen shelf cleared'; toast('Kitchen creations cleared'); }));

  /* ---------- go ---------- */
  route();
})();
