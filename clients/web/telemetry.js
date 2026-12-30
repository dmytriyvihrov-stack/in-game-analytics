// Telemetry for a browser game. Nothing is stored or sent before `consent(true)`.
//   const tm = createTelemetry({ url: 'https://.../e', build: '0.3.1', stage: 'demo' });
//   tm.consent(true);  tm.event('place_enter', { place: 'level_1' });  tm.first('tutorial_done');
export function createTelemetry({ url, build, stage, platform = 'web', every = 30, key = 'tm' }) {
  const id = () => [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, '0')).join('');
  const load = () => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } };
  const save = () => { try { localStorage.setItem(key, JSON.stringify(st)); } catch { /* private mode or full: play on */ } };
  const st = { yes: null, player: null, done: {}, queue: [], ...load() };
  const session = id(), at = Date.now(), t0 = performance.now();
  let seq = 0, open = [], busy = false, wait = 0, input = performance.now();

  const batch = () => {
    if (!open.length) return;
    st.queue.push({ v: 1, player: st.player, session, seq: seq++, build, stage, platform, at, events: open });
    st.queue = st.queue.slice(-20);
    open = [];
    save();
  };
  const event = (n, p = {}) => {
    if (!st.yes) return;
    open.push({ n, t: Math.round((performance.now() - t0) / 100) / 10, p });
    if (open.length >= 100) flush();
  };
  // A funnel step: only the first time this player ever takes it.
  const first = (step, p = {}) => {
    if (!st.yes || st.done[step]) return;
    st.done[step] = 1;
    event('first', { step, ...p });
    save();
  };
  async function flush() {
    batch();
    if (busy || !st.queue.length || performance.now() < wait) return;
    busy = true;
    try {
      while (st.queue.length) {
        const b = st.queue[0];
        const r = await fetch(url, { method: 'POST', body: JSON.stringify(b), signal: AbortSignal.timeout(10000) });
        if (r.status === 429 || r.status >= 500) throw new Error('later');
        if (!r.ok) console.warn('telemetry: the server refused a batch, code ' + r.status);   // for good: a mistake in the code
        st.queue = st.queue.filter((x) => x !== b);
        save();
      }
    } catch { wait = performance.now() + 60000; } finally { busy = false; }
  }
  // The tab may never come back from here. The batch stays in the queue as well: a resend is stored once.
  const leave = () => {
    if (!st.yes) return;
    event('leave');
    batch();
    const b = st.queue.at(-1);
    if (b) navigator.sendBeacon(url, JSON.stringify(b));
  };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') leave(); });
  for (const n of ['pointerdown', 'pointermove', 'keydown']) addEventListener(n, () => { input = performance.now(); }, { passive: true });
  // The pulse: when a player vanishes without a goodbye, the last one says when, and `idle` says whether anyone was there.
  setInterval(() => {
    if (document.visibilityState === 'visible') event('beat', { idle: Math.round((performance.now() - input) / 1000) });
    flush();
  }, every * 1000);

  return {
    event, first, flush,
    asked: () => st.yes !== null,
    consent(yes) {
      if (yes) { st.yes = true; st.player ||= id(); save(); event('session_start'); return; }
      Object.assign(st, { yes: false, queue: [], done: {} });
      open = [];
      save();
    },
    start() { if (st.yes) event('session_start'); },
    async forget() {
      const player = st.player;
      this.consent(false);
      st.player = null;
      save();
      if (player) await fetch(url.replace(/\/e$/, '/forget'), { method: 'POST', body: JSON.stringify({ player }) });
    },
  };
}
