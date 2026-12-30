// Reads telemetry batches and prints the tables that the analysis starts from. No packages, Node 20 or newer.
//   npx wrangler d1 execute my-game-telemetry --remote --json --command "SELECT * FROM batches" > data.json
//   node report.mjs data.json [--stage demo] [--build 0.3.1] [--steps open,start,death,restart,level_1_done] [--quiet 72]
// Every share is printed with its count and a 95% range (Wilson). Under 20 players the ranges are the message.
import fs from 'node:fs';

export function wilson(k, n, z = 1.96) {
  if (!n) return [0, 1];
  const p = k / n, d = 1 + z * z / n, c = p + z * z / (2 * n), m = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n));
  return [Math.max(0, (c - m) / d), Math.min(1, (c + m) / d)];
}
export function quantile(list, q) {
  if (!list.length) return null;
  const a = [...list].sort((x, y) => x - y), i = (a.length - 1) * q, lo = Math.floor(i);
  return a[lo] + (a[Math.min(lo + 1, a.length - 1)] - a[lo]) * (i - lo);
}
const pc = (x) => Math.round(x * 100) + '%';
const share = (k, n) => { if (!n) return 'none'; const [a, b] = wilson(k, n); return `${k} of ${n}, ${pc(k / n)} (${pc(a)} to ${pc(b)})`; };
const mins = (s) => s === null ? '' : s < 90 ? Math.round(s) + ' s' : (s / 60).toFixed(1) + ' min';
const group = (list, f) => { const m = new Map(); for (const x of list) { const k = f(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); } return m; };
const players = (list) => new Set(list.map((e) => e.player)).size;
const table = (head, rows) => rows.length ? ['| ' + head.join(' | ') + ' |', '|' + head.map(() => '---').join('|') + '|', ...rows.map((r) => '| ' + r.map((c) => c ?? '').join(' | ') + ' |')].join('\n') : 'NO DATA';

export function read(raw) {
  const rows = (Array.isArray(raw) && raw[0]?.results ? raw.flatMap((r) => r.results) : raw);
  return rows.map((b) => ({ ...b, events: typeof b.events === 'string' ? JSON.parse(b.events) : b.events }));
}

export function report(batches, { stage, build, steps, quiet = 72, now = Date.now() } = {}) {
  const all = batches.length;
  batches = batches.filter((b) => (stage ? b.stage === stage : b.stage !== 'dev') && (!build || b.build === build));
  const ev = batches.flatMap((b) => b.events.map((e) => ({ player: b.player, session: b.session, build: b.build, at: b.at, seq: b.seq, name: e.n, t: e.t, p: e.p || {} })));
  ev.sort((a, b) => a.at - b.at || a.seq - b.seq || a.t - b.t);
  const byPlayer = group(ev, (e) => e.player), bySession = group(ev, (e) => e.session), N = byPlayer.size;
  const named = (n) => ev.filter((e) => e.name === n);
  const out = [];
  const part = (title, text) => out.push(`## ${title}\n\n${text}`);

  // Can this data be trusted at all.
  const seqs = [...group(batches, (b) => b.session).values()];
  const gaps = seqs.filter((l) => new Set(l.map((b) => b.seq)).size < Math.max(...l.map((b) => b.seq)) + 1).length;
  const noEnd = [...bySession.values()].filter((l) => !l.some((e) => e.name === 'leave')).length;
  const late = batches.filter((b) => b.got && Math.abs(b.got - b.at) > 7 * 86400000).length;
  part('0. Can the data be trusted', table(['check', 'value'], [
    ['batches read / kept after the filters', `${all} / ${batches.length}`],
    ['players, sessions, events', `${N}, ${bySession.size}, ${ev.length}`],
    ['builds (players)', [...group(ev, (e) => e.build)].map(([k, l]) => `${k} (${players(l)})`).join(', ')],
    ['sessions with a missing batch', share(gaps, seqs.length)],
    ['sessions with no "leave" event', share(noEnd, bySession.size)],
    ['batches a week or more from their session\'s clock', String(late)],
    ['busiest player\'s share of all events', pc(Math.max(0, ...[...byPlayer.values()].map((l) => l.length)) / (ev.length || 1))],
  ]));

  // Time and coming back. A pulse with a minute or more without input takes its 30 s off: nobody was there.
  const len = new Map([...bySession].map(([k, l]) => [k, Math.max(0, Math.max(...l.map((e) => e.t)) - 30 * l.filter((e) => e.name === 'beat' && e.p.idle >= 60).length)]));
  const total = [...byPlayer.values()].map((l) => [...new Set(l.map((e) => e.session))].reduce((s, k) => s + len.get(k), 0));
  const day = (ms) => Math.floor(ms / 86400000);
  const back = [...byPlayer.values()].filter((l) => new Set(l.map((e) => day(e.at))).size > 1).length;
  const again = [...byPlayer.values()].filter((l) => new Set(l.map((e) => e.session)).size > 1).length;
  const q = (l) => [0.25, 0.5, 0.75].map((x) => mins(quantile(l, x)));
  part('1. Time', table(['', 'quarter are under', 'median', 'quarter are over'], [['a session', ...q([...len.values()])], ['a player, all sessions', ...q(total)]])
    + `\n\nOpened it a second time: ${share(again, N)}. On another day: ${share(back, N)}.`);

  // The funnel: people, never events.
  const did = group(named('first'), (e) => e.p.step);
  const order = steps || [...did].sort((a, b) => players(b[1]) - players(a[1])).map(([k]) => k);
  let before = N;
  part('2. Funnel' + (steps ? '' : ' (no --steps given: sorted by size, which hides the real order)'), table(['step', 'players', 'of all', 'of the step before', 'median time to it'], order.map((s) => {
    const l = did.get(s) || [], n = players(l), r = [s, n, share(n, N), n <= before ? share(n, before) : 'not a later step', mins(quantile(l.map((e) => e.t), 0.5))];
    before = n;
    return r;
  })));

  // Where each player was last seen. Silent for `quiet` hours counts as gone; the others may be back tomorrow.
  const last = [...byPlayer.values()].map((l) => {
    const e = l.at(-1), place = l.findLast((x) => x.p.place)?.p.place ?? '?';
    const did2 = l.filter((x) => !['leave', 'perf', 'first', 'beat'].includes(x.name)).at(-1);
    return { player: e.player, place, name: (did2?.name ?? 'nothing but steps') + (did2?.name === 'run_end' ? ':' + did2.p.result : ''), gone: now - Math.max(...l.map((x) => x.at + x.t * 1000)) > quiet * 3600000 };
  });
  part('3. Last seen', table(['place', 'players', `silent for ${quiet} h`, 'may be back', 'share of all'], [...group(last, (x) => x.place)].sort((a, b) => b[1].length - a[1].length).map(([k, l]) => [k, l.length, l.filter((x) => x.gone).length, l.filter((x) => !x.gone).length, share(l.length, N)]))
    + '\n\n' + table(['last thing before it', 'players'], [...group(last, (x) => x.name)].sort((a, b) => b[1].length - a[1].length).map(([k, l]) => [k, l.length])));

  // Places: a level, a floor, a scene, a day.
  const placeEnd = group(named('place_end'), (e) => e.p.place), enter = group(named('place_enter'), (e) => e.p.place);
  part('4. Places', table(['place', 'players in', 'players who finished it', 'visits', 'visits lost', 'losses that were the player\'s last act', 'median time of a finished visit'], [...enter].map(([k, l]) => {
    const e = placeEnd.get(k) || [], won = e.filter((x) => x.p.result === 'done'), lost = e.filter((x) => x.p.result === 'lost');
    return [k, players(l), share(players(won), players(l)), l.length, share(lost.length, l.length), share(lost.filter((x) => !byPlayer.get(x.player).some((y) => y.name === 'place_enter' && (y.at > x.at || y.at === x.at && y.t > x.t))).length, lost.length), mins(quantile(won.map((x) => x.p.time).filter(Number.isFinite), 0.5))];
  })));

  // Runs, and what ended them. "players" beside "times" shows when one stubborn player makes the row.
  const ends = named('run_end');
  part('5. Runs', table(['result', 'runs', 'players'], [...group(ends, (e) => e.p.result)].map(([k, l]) => [k, l.length, players(l)]))
    + '\n\n' + table(['lost to', 'at', 'runs', 'players'], [...group(ends.filter((e) => e.p.result === 'lost'), (e) => `${e.p.cause} | ${e.p.place}`)].sort((a, b) => players(b[1]) - players(a[1]) || b[1].length - a[1].length).slice(0, 20).map(([k, l]) => [k, l.length, players(l)])));

  // Harm: the share of an average player beside the share of the sum.
  const hurt = named('hurt'), sum = hurt.reduce((s, e) => s + (e.p.amount || 1), 0), hurtBy = group(hurt, (e) => e.player);
  part('6. What hurts', table(['by', 'hits', 'share of all harm', 'share for the average player', 'players hit'], [...group(hurt, (e) => e.p.by)].map(([k, l]) => {
    const own = [...hurtBy].map(([, h]) => h.filter((e) => e.p.by === k).reduce((s, e) => s + (e.p.amount || 1), 0) / h.reduce((s, e) => s + (e.p.amount || 1), 0));
    return [k, l.length, l.reduce((s, e) => s + (e.p.amount || 1), 0) / sum, own.reduce((s, x) => s + x, 0) / own.length, share(players(l), hurtBy.size)];
  }).sort((a, b) => b[3] - a[3]).slice(0, 15).map((r) => [r[0], r[1], pc(r[2]), pc(r[3]), r[4]])));

  // Choices: taken out of offered. Never taken out of all runs: what was never offered cannot be picked.
  const offers = named('offer'), seen = new Map();
  for (const e of offers) for (const o of e.p.options || []) { const k = `${e.p.kind} | ${o}`, r = seen.get(k) || { n: 0, took: 0, who: new Set() }; r.n++; r.who.add(e.player); if (e.p.took === o) r.took++; seen.set(k, r); }
  part('7. Choices', table(['kind', 'option', 'taken of offered', 'players offered it'], [...seen].sort((a, b) => b[1].n - a[1].n).slice(0, 30).map(([k, r]) => [k, share(r.took, r.n), r.who.size])));

  const flow = [...named('gain').map((e) => ['gain', e]), ...named('spend').map((e) => ['spend', e])];
  if (flow.length) part('8. Coming in and going out', table(['', 'what', 'from or on', 'amount', 'players'], [...group(flow, ([d, e]) => `${d} | ${e.p.what} | ${e.p.source}`)].sort().map(([k, l]) => [k, l.reduce((s, [, e]) => s + (e.p.amount || 0), 0), players(l.map((x) => x[1]))])));

  const perf = group(named('perf').filter((e) => Number.isFinite(e.p.low)), (e) => e.player);
  if (perf.size) {
    const slow = new Map([...perf].map(([k, l]) => [k, quantile(l.map((e) => e.p.low), 0.5)])), bands = [[0, 25], [25, 50], [50, 1e9]];
    part('9. Speed', table(['slowest moments, fps', 'players', 'median time played'], bands.map(([a, b]) => { const who = [...slow].filter(([, f]) => f >= a && f < b).map(([k]) => k); return [b > 1e6 ? `${a} and more` : `${a} to ${b}`, who.length, mins(quantile(who.map((k) => total[[...byPlayer.keys()].indexOf(k)]), 0.5))]; })));
  }
  const errs = named('error');
  if (errs.length) part('10. Errors', table(['where', 'times', 'players'], [...group(errs, (e) => e.p.where)].sort((a, b) => players(b[1]) - players(a[1])).slice(0, 20).map(([k, l]) => [k, l.length, players(l)])));
  return out.join('\n\n') + '\n';
}

if (process.argv[1] && import.meta.url.endsWith(encodeURI(process.argv[1].replaceAll('\\', '/').split('/').pop()))) {
  const [file, ...rest] = process.argv.slice(2), arg = (n) => { const i = rest.indexOf('--' + n); return i < 0 ? undefined : rest[i + 1]; };
  if (!file) { console.error('node report.mjs data.json [--stage demo] [--build 0.3.1] [--steps a,b,c] [--quiet 72]'); process.exit(2); }
  process.stdout.write(report(read(JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))), { stage: arg('stage'), build: arg('build'), steps: arg('steps')?.split(','), quiet: +(arg('quiet') || 72) }));
}
