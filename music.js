/* The score. Loops change on the musical pulse; one-off cues lead into the next loop. */
window.Score = (() => {
  const BAR = 6 * 60 / 108 / 2, PULSE = BAR / 2, LEVEL = .85;
  const LOOPS = { mystery: 16, joy: 16, tender: 16, shuffle: 4, china: 16 };
  const SHOTS = ['flourish', 'doors', 'chime', 'fate', 'seal', 'love'];
  const raw = {}, buf = {};
  let ctx, master, cur = null, want = null, on = true;
  try { on = localStorage.getItem('bday-music') !== 'off'; } catch {}
  const load = n => raw[n] ??= fetch(`assets/audio/${n}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(() => null);
  const decode = n => buf[n] ??= load(n).then(b => b && ctx.decodeAudioData(b.slice(0))).catch(() => null);
  ['mystery', 'flourish', 'joy'].forEach(load);

  function start() {                      // call from a tap or key press
    if (ctx) { if (ctx.state !== 'running') ctx.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
      ctx = new AC();
      const lim = ctx.createDynamicsCompressor();
      lim.threshold.value = -4; lim.knee.value = 3; lim.ratio.value = 18; lim.attack.value = .003; lim.release.value = .22;
      master = ctx.createGain(); master.gain.value = on ? LEVEL : 0;
      master.connect(lim).connect(ctx.destination);
      ctx.resume().catch(() => {});
      [...Object.keys(LOOPS), ...SHOTS].forEach(decode);
      if (want) loop(want, 1.2);
    } catch { ctx = null; }
  }
  function fade(v, at, secs) {
    if (!v) return;
    const g = v.g.gain;
    g.cancelScheduledValues(at); g.setValueAtTime(v.level, at); g.linearRampToValueAtTime(0, at + secs);
    try { v.s.stop(at + secs + .05); } catch {}
  }
  let ticket = 0;
  async function loop(n, secs = 1.6, delay = 0) {
    want = n;
    if (!ctx || (cur && cur.n === n)) return;
    const my = ++ticket, t0 = ctx.currentTime;
    const b = await decode(n);
    if (my !== ticket || !b) return;
    let at = Math.max(ctx.currentTime + .03, t0 + delay);
    if (cur && !delay) at = cur.t + Math.ceil((at - cur.t) / PULSE) * PULSE;
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = b; s.loop = true; s.loopStart = .2; s.loopEnd = .2 + LOOPS[n] * BAR;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(1, at + secs);
    s.connect(g).connect(master); s.start(at, .03);
    fade(cur, at, secs * 1.1); cur = { n, s, g, t: at, level: 1 };
  }
  function quiet(secs = 1) { ticket++; want = null; if (ctx) { fade(cur, ctx.currentTime, secs); } cur = null; }
  async function shot(n, { clear = 0, delay = 0, then, thenAt = 0, thenFade = 1.5 } = {}) {
    if (then) want = then;
    if (!ctx) return;
    const t0 = ctx.currentTime;
    if (clear) { ticket++; fade(cur, t0 + delay, clear); cur = null; }
    if (then) loop(then, thenFade, delay + thenAt);
    const mine = ticket, b = await decode(n);
    if (!b || (clear && mine !== ticket)) return;
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.connect(g).connect(master);
    const at = Math.max(ctx.currentTime, t0 + delay); s.start(at);
    if (n === 'love') { cur = { n, s, g, t: at, level: 1 }; want = null; }
  }
  function set(v) {
    on = v; try { localStorage.setItem('bday-music', v ? 'on' : 'off'); } catch {}
    if (ctx) { const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setTargetAtTime(v ? LEVEL : 0, t, .12); }
  }
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume().catch(() => {}); });
  return { start, loop, shot, quiet, set, get on() { return on; }, get state() { return { ctx: ctx && ctx.state, cur: cur && cur.n, want }; } };
})();
