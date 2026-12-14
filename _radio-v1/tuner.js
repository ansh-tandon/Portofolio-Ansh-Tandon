/* Ansh Tandon · the tuner
   Every <section data-freq> is a station. The faceplate dial is played by hand;
   the pocket tuner at the bottom follows the scroll. Between stations: static. */
(() => {
  'use strict';
  window.__tunerOK = true;

  // Fill this in to show the Medium essays bar and footer link.
  const MEDIUM_URL = '';

  const MIN = 87.5, MAX = 108;
  const LOCK = 0.15;            // MHz within which a station is locked
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const pct = f => ((f - MIN) / (MAX - MIN)) * 100;

  const stations = $$('section[data-freq]').map(el => ({
    el, id: el.id, freq: parseFloat(el.dataset.freq), name: el.dataset.station, teaser: el.dataset.teaser || ''
  }));
  const nearest = f => stations.reduce((b, s) => Math.abs(s.freq - f) < Math.abs(b.freq - f) ? s : b, stations[0]);
  const noiseAt = f => clamp(Math.abs(nearest(f).freq - f) / 0.9, 0, 1);
  const fmt = f => f.toFixed(1);

  /* ---------------- sound: filtered noise, opt-in ---------------- */
  const sound = {
    on: false, ctx: null, gain: null,
    start() {
      if (!this.ctx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return false;
        const ctx = new Ctx();
        const len = ctx.sampleRate * 2;
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
        const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2200; bp.Q.value = 0.6;
        const g = ctx.createGain(); g.gain.value = 0;
        src.connect(bp).connect(g).connect(ctx.destination); src.start();
        this.ctx = ctx; this.gain = g;
      }
      this.ctx.resume();
      return true;
    },
    level(n) {
      if (!this.on || !this.gain) return;
      this.gain.gain.setTargetAtTime(n * 0.09, this.ctx.currentTime, 0.04);
    },
    pip() {
      if (!this.on || !this.ctx) return;
      const t = this.ctx.currentTime;
      [880, 1320].forEach((hz, i) => {
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.frequency.value = hz; o.type = 'sine';
        g.gain.setValueAtTime(0, t + i * 0.09);
        g.gain.linearRampToValueAtTime(0.05, t + i * 0.09 + 0.01);
        g.gain.linearRampToValueAtTime(0, t + i * 0.09 + 0.08);
        o.connect(g).connect(this.ctx.destination); o.start(t + i * 0.09); o.stop(t + i * 0.09 + 0.1);
      });
    }
  };
  let activeDial = null;
  $$('[data-sound]').forEach(btn => btn.addEventListener('click', () => {
    sound.on = !sound.on;
    if (sound.on && !sound.start()) sound.on = false;
    $$('[data-sound]').forEach(b => { b.setAttribute('aria-pressed', sound.on); b.textContent = sound.on ? 'Sound on' : 'Sound off'; });
    if (!sound.on && sound.gain) sound.gain.gain.setTargetAtTime(0, sound.ctx.currentTime, 0.03);
    else if (activeDial) sound.level(noiseAt(activeDial.freq));
  }));

  /* ---------------- a dial: scale, needle, static ---------------- */
  // A scale runs left to right on the faceplate, top to bottom on the rail.
  function buildScale(win, numbers, vertical) {
    const svg = $('.dial-ticks', win);
    const ns = 'http://www.w3.org/2000/svg';
    if (vertical) svg.setAttribute('viewBox', '0 0 100 1000');
    for (let f = 88; f <= 108.001; f += 0.5) {
      const p = pct(f) * 10;
      const major = Math.abs(f % 4) < 0.01, whole = Math.abs(f % 1) < 0.01;
      const len = major ? 100 : whole ? 66 : 38;
      const l = document.createElementNS(ns, 'line');
      if (vertical) { l.setAttribute('y1', p); l.setAttribute('y2', p); l.setAttribute('x1', 100 - len); l.setAttribute('x2', 100); }
      else { l.setAttribute('x1', p); l.setAttribute('x2', p); l.setAttribute('y1', 0); l.setAttribute('y2', len); }
      l.setAttribute('stroke-width', major ? 2.5 : 1.5);
      svg.appendChild(l);
    }
    const labels = $('.dial-labels', win);
    const side = vertical ? 'top' : 'left';
    if (numbers) for (let f = 88; f <= 108; f += 4) {
      const s = document.createElement('span'); s.className = 'dial-num'; s.style[side] = pct(f) + '%'; s.textContent = f;
      labels.appendChild(s);
    }
    return stations.map(st => {
      const s = document.createElement('span'); s.className = 'dial-st'; s.style[side] = pct(st.freq) + '%'; s.textContent = st.name;
      labels.appendChild(s); return s;
    });
  }
  // The scale is inset 3% at each end; convert a frequency to the needle's position %.
  const needlePos = f => 3 + pct(f) * 0.94;
  const freqFromPoint = (win, e, vertical) => {
    const r = win.getBoundingClientRect();
    const t = vertical ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width;
    return clamp(MIN + ((t - 0.03) / 0.94) * (MAX - MIN), MIN, MAX);
  };

  function makeDial(win, { numbers, vertical = false }) {
    const needle = $('.dial-needle', win);
    const canvas = $('.dial-static', win);
    const ctx = canvas.getContext('2d');
    canvas.width = vertical ? 30 : 220; canvas.height = vertical ? 220 : 44;
    const marks = buildScale(win, numbers, vertical);
    const dial = {
      win, freq: stations[0].freq, locked: stations[0], noise: 0, visible: true, raf: 0,
      set(f) {
        f = clamp(f, MIN, MAX);
        this.freq = f;
        needle.style[vertical ? 'top' : 'left'] = needlePos(f) + '%';
        this.noise = noiseAt(f);
        const near = nearest(f);
        const locked = Math.abs(near.freq - f) < LOCK ? near : null;
        if (locked !== this.locked) {
          marks.forEach((m, i) => m.classList.toggle('is-locked', stations[i] === locked));
          if (locked && this.locked === null) sound.pip();
          this.locked = locked;
        }
        win.setAttribute('aria-valuenow', fmt(f));
        win.setAttribute('aria-valuetext', `${fmt(f)} FM, ${locked ? locked.name : 'static'}`);
        if (activeDial === this) sound.level(this.noise);
        this.paint();
      },
      paint() {
        if (this.raf) return;
        const frame = () => {
          this.raf = 0;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          if (this.noise < 0.02 || !this.visible) return;
          const n = Math.floor(this.noise * (reduce ? 500 : 1400));
          ctx.fillStyle = '#1a2039';
          for (let i = 0; i < n; i++) {
            ctx.globalAlpha = 0.25 + Math.random() * 0.6;
            ctx.fillRect((Math.random() * canvas.width) | 0, (Math.random() * canvas.height) | 0, 1 + (Math.random() * 2 | 0), 1);
          }
          ctx.globalAlpha = 1;
          if (!reduce) this.raf = requestAnimationFrame(frame);
        };
        this.raf = requestAnimationFrame(frame);
      }
    };
    new IntersectionObserver(([e]) => { dial.visible = e.isIntersecting; if (dial.visible) dial.paint(); }).observe(win);
    return dial;
  }

  /* ---------------- the faceplate dial, played by hand ---------------- */
  const heroWin = $('#heroDial .dial-window');
  const hero = makeDial(heroWin, { numbers: true });
  activeDial = hero;
  const readout = $('.readout');
  const rFreq = $('[data-readout-freq]'), rName = $('[data-readout-name]'), rTeaser = $('[data-readout-teaser]');
  const tuneIn = $('[data-tune-in]');
  const knob = $('[data-knob]');

  function heroUpdate(f) {
    hero.set(f);
    rFreq.textContent = fmt(hero.freq);
    knob.style.transform = `rotate(${(hero.freq - MIN) / (MAX - MIN) * 300 - 150}deg)`;
    const near = nearest(hero.freq);
    const locked = hero.locked;
    readout.classList.toggle('is-static', !locked);
    if (locked) {
      rName.textContent = locked.name;
      rTeaser.textContent = locked.teaser;
    } else {
      rName.textContent = 'Static';
      rTeaser.textContent = `Nearest station: ${near.name} on ${fmt(near.freq)}. Keep turning.`;
    }
    const target = near === stations[0] ? stations[1] : near;
    tuneIn.href = '#' + target.id;
    tuneIn.textContent = locked && locked !== stations[0] ? `Tune in to ${target.name}` : `Tune to ${target.name}`;
  }

  let snapAnim = 0;
  function glide(from, to, ms, done) {
    cancelAnimationFrame(snapAnim);
    if (reduce) { heroUpdate(to); done && done(); return; }
    const t0 = performance.now();
    const step = now => {
      const t = clamp((now - t0) / ms, 0, 1);
      const e = 1 - Math.pow(1 - t, 3);
      heroUpdate(from + (to - from) * e);
      if (t < 1) snapAnim = requestAnimationFrame(step); else done && done();
    };
    snapAnim = requestAnimationFrame(step);
  }
  function snap() {
    const near = nearest(hero.freq);
    if (Math.abs(near.freq - hero.freq) < 0.8) glide(hero.freq, near.freq, 260);
  }

  // drag the window
  let dragging = false;
  heroWin.addEventListener('pointerdown', e => {
    dragging = true; activeDial = hero; cancelAnimationFrame(snapAnim);
    heroWin.setPointerCapture(e.pointerId);
    heroUpdate(freqFromPoint(heroWin, e));
  });
  heroWin.addEventListener('pointermove', e => { if (dragging) heroUpdate(freqFromPoint(heroWin, e)); });
  const endDrag = () => { if (dragging) { dragging = false; snap(); } };
  heroWin.addEventListener('pointerup', endDrag);
  heroWin.addEventListener('pointercancel', endDrag);

  // keys
  heroWin.addEventListener('keydown', e => {
    const i = stations.indexOf(nearest(hero.freq));
    const map = {
      ArrowLeft: () => hero.freq - 0.1, ArrowDown: () => hero.freq - 0.1,
      ArrowRight: () => hero.freq + 0.1, ArrowUp: () => hero.freq + 0.1,
      PageUp: () => stations[Math.min(i + 1, stations.length - 1)].freq,
      PageDown: () => stations[Math.max(i - 1, 0)].freq,
      Home: () => MIN, End: () => MAX
    };
    if (map[e.key]) { e.preventDefault(); activeDial = hero; heroUpdate(map[e.key]()); }
    if (e.key === 'Enter') tuneIn.click();
  });

  // turn the knob: 300 degrees covers the band
  let knobDrag = null;
  knob.addEventListener('pointerdown', e => {
    const r = knob.getBoundingClientRect();
    knobDrag = { cx: r.left + r.width / 2, cy: r.top + r.height / 2, last: null };
    knob.setPointerCapture(e.pointerId); activeDial = hero; cancelAnimationFrame(snapAnim);
  });
  knob.addEventListener('pointermove', e => {
    if (!knobDrag) return;
    const a = Math.atan2(e.clientY - knobDrag.cy, e.clientX - knobDrag.cx) * 180 / Math.PI;
    if (knobDrag.last !== null) {
      let d = a - knobDrag.last;
      if (d > 180) d -= 360; if (d < -180) d += 360;
      heroUpdate(hero.freq + d / 300 * (MAX - MIN));
    }
    knobDrag.last = a;
  });
  const endKnob = () => { if (knobDrag) { knobDrag = null; snap(); } };
  knob.addEventListener('pointerup', endKnob);
  knob.addEventListener('pointercancel', endKnob);

  heroUpdate(stations[0].freq);
  // On arrival the needle sweeps in through static and locks onto the first station.
  if (!reduce) { heroUpdate(104.6); setTimeout(() => glide(104.6, stations[0].freq, 1700), 450); }

  /* ---------------- the tuning rail, following the scroll ---------------- */
  const pocketEl = $('[data-pocket]');
  const pocketWin = $('.pocket-window', pocketEl);
  const pocket = makeDial(pocketWin, { numbers: false, vertical: true });
  const pFreq = $('[data-pocket-freq]'), pName = $('[data-pocket-name]');

  let keys = [];
  function computeKeys() {
    const vh = innerHeight, maxY = document.documentElement.scrollHeight - vh;
    keys = [];
    stations.forEach((st, i) => {
      const r = st.el.getBoundingClientRect();
      const top = r.top + scrollY, h = r.height;
      let a = i === 0 ? 0 : top - vh * 0.38;
      let b = top + h - vh * 0.62;
      if (i === stations.length - 1) b = maxY;
      if (b < a + 40) b = a + 40;
      keys.push([a, st.freq], [b, st.freq]);
    });
    keys.push([maxY + 1, keys[keys.length - 1][1]]);
    for (let i = 1; i < keys.length; i++) if (keys[i][0] < keys[i - 1][0]) keys[i][0] = keys[i - 1][0];
  }
  function freqAt(y) {
    if (y <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [y0, f0] = keys[i - 1], [y1, f1] = keys[i];
      if (y <= y1) return y1 === y0 ? f1 : f0 + (f1 - f0) * (y - y0) / (y1 - y0);
    }
    return keys[keys.length - 1][1];
  }
  let pocketDrag = null;
  function pocketUpdate(f) {
    pocket.set(f);
    pFreq.textContent = fmt(pocket.freq);
    pName.textContent = pocket.locked ? pocket.locked.name : 'Static';
  }
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking || pocketDrag) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; pocketUpdate(freqAt(scrollY)); });
  }, { passive: true });
  const relayout = () => { computeKeys(); pocketUpdate(freqAt(scrollY)); };
  addEventListener('resize', relayout);
  new ResizeObserver(relayout).observe(document.body);
  addEventListener('load', relayout);
  relayout();

  // The rail has its own column on wide screens, so it never covers the page.
  // Its static is heard once the faceplate has scrolled away.
  new IntersectionObserver(([e]) => {
    activeDial = e.intersectionRatio < 0.25 ? pocket : hero;
    if (sound.on) sound.level(activeDial.noise);
  }, { threshold: [0, 0.25, 0.5] }).observe($('.faceplate'));

  const goTo = st => st.el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  pocketWin.addEventListener('pointerdown', e => {
    pocketDrag = { x: e.clientX };
    pocketWin.setPointerCapture(e.pointerId);
    pocketUpdate(freqFromPoint(pocketWin, e, true));
  });
  pocketWin.addEventListener('pointermove', e => { if (pocketDrag) pocketUpdate(freqFromPoint(pocketWin, e, true)); });
  const endPocket = () => {
    if (!pocketDrag) return;
    pocketDrag = null;
    goTo(nearest(pocket.freq));
  };
  pocketWin.addEventListener('pointerup', endPocket);
  pocketWin.addEventListener('pointercancel', () => { pocketDrag = null; });
  pocketWin.addEventListener('keydown', e => {
    const i = stations.indexOf(nearest(pocket.freq));
    let j = null;
    // the rail runs downwards, like the page
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown') j = Math.min(i + 1, stations.length - 1);
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') j = Math.max(i - 1, 0);
    if (e.key === 'Home') j = 0;
    if (e.key === 'End') j = stations.length - 1;
    if (j !== null) { e.preventDefault(); goTo(stations[j]); }
  });

  /* ---------------- work: index with a preview ---------------- */
  const wide = matchMedia('(min-width: 960px)');
  const preview = $('[data-preview]');
  const tracks = $$('.track');
  function showTrack(t) {
    if (!wide.matches) return;
    if (t.classList.contains('current')) return;
    tracks.forEach(x => { x.classList.toggle('current', x === t); $('.track-row', x).setAttribute('aria-current', x === t); });
    preview.innerHTML = '<div>' + $('.track-detail', t).innerHTML + '</div>';
  }
  function setMode() {
    tracks.forEach(t => {
      const row = $('.track-row', t);
      if (wide.matches) { row.removeAttribute('aria-expanded'); t.classList.remove('open'); }
      else { row.setAttribute('aria-expanded', t.classList.contains('open')); row.removeAttribute('aria-current'); t.classList.remove('current'); }
    });
    if (wide.matches && tracks[0]) { tracks.forEach(t => t.classList.remove('current')); showTrack(tracks[0]); }
  }
  tracks.forEach(t => {
    const row = $('.track-row', t);
    row.addEventListener('mouseenter', () => showTrack(t));
    row.addEventListener('focus', () => showTrack(t));
    row.addEventListener('click', () => {
      if (wide.matches) { showTrack(t); return; }
      const open = !t.classList.contains('open');
      t.classList.toggle('open', open);
      row.setAttribute('aria-expanded', open);
    });
  });
  wide.addEventListener('change', setMode);
  setMode();

  /* ---------------- entrances ---------------- */
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('section, footer').forEach(sec => $$('.reveal', sec).forEach((el, i) => {
    el.style.setProperty('--d', Math.min(i * 80, 400) + 'ms');
    io.observe(el);
  }));

  /* ---------------- small things ---------------- */
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; }
    catch { location.href = 'mailto:' + b.dataset.copy; }
    setTimeout(() => { b.textContent = 'Copy email'; }, 1800);
  }));

  if (MEDIUM_URL) $$('[data-medium]').forEach(a => { a.href = MEDIUM_URL; });
  else $$('[data-medium]').forEach(a => (a.closest('details, li') || a).remove());

  const form = $('[data-request]');
  const note = $('[data-form-note]');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(form);
    const name = (d.get('name') || '').trim(), msg = (d.get('message') || '').trim();
    if (!name || !msg) {
      note.textContent = !name ? 'Add your name so I know who’s calling.' : 'Add a message, even a short one.';
      (!name ? form.elements.name : form.elements.message).focus();
      return;
    }
    const org = (d.get('org') || '').trim();
    const subject = `${d.get('about')} · from ${name}${org ? ' (' + org + ')' : ''}`;
    const body = `${msg}\n\n${name}${org ? '\n' + org : ''}`;
    location.href = `mailto:anshtandon1503@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    note.textContent = 'Your email app should open with this written. If it doesn’t, write to anshtandon1503@gmail.com.';
  });
})();
