import { Chess } from './lib/chess.js';
import { Board } from './board.js';
import { Engine, toCp, winPct } from './engine.js';

/* ---------- Speicher ---------- */
const KEY = 'schachpro-v1';
const DEF = { pr: 800, prN: 0, gr: 800, grN: 0, solved: {}, streak: 0, lastDay: '', day: {}, games: [], openings: {}, lessons: {}, tasks: {}, mistakes: [], rushBest: 0, set: { sound: true, coach: true, level: 3, color: 'w' }, stats: { pOk: 0, pBad: 0, w: 0, l: 0, d: 0 } };
let S; try { S = Object.assign(structuredClone(DEF), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { S = structuredClone(DEF); }
S.set = Object.assign({}, DEF.set, S.set); S.stats = Object.assign({}, DEF.stats, S.stats);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const dstr = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = () => dstr(new Date());
function day() { if (S.day.date !== today()) S.day = { date: today(), puzzles: 0, games: 0, openings: 0, lessons: 0 }; return S.day; }
function activity(kind, n = 1) {
  const d = day(); d[kind] = (d[kind] || 0) + n;
  if (S.lastDay !== today()) { const y = new Date(); y.setDate(y.getDate() - 1); S.streak = S.lastDay === dstr(y) ? S.streak + 1 : 1; S.lastDay = today(); }
  save();
}
const streakNow = () => { const y = new Date(); y.setDate(y.getDate() - 1); return (S.lastDay === today() || S.lastDay === dstr(y)) ? S.streak : 0; };

/* ---------- Helfer ---------- */
const $ = (s, r = document) => r.querySelector(s);
const main = $('#main');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const uciOf = m => m.from + m.to + (m.promotion || '');
const parseUci = u => ({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
const RANKS = [[0, 'Bauer', '♟'], [800, 'Springer', '♞'], [1100, 'Läufer', '♝'], [1400, 'Turm', '♜'], [1700, 'Dame', '♛'], [2000, 'König', '♚'], [2300, 'Großmeister', '👑']];
const rankOf = r => { let i = 0; while (i < RANKS.length - 1 && r >= RANKS[i + 1][0]) i++; return { cur: RANKS[i], next: RANKS[i + 1] }; };
function toast(t, cls = '') { const e = document.createElement('div'); e.className = 'toast ' + cls; e.innerHTML = t; document.body.appendChild(e); setTimeout(() => e.classList.add('out'), 1900); setTimeout(() => e.remove(), 2400); }
function sanLine(fen, pv, n = 8) { const c = new Chess(fen); const out = []; for (const u of pv.slice(0, n)) { const num = c.moveNumber(), col = c.turn(); let m; try { m = c.move(parseUci(u)); } catch { break; } out.push(col === 'w' ? num + '. ' + de(m.san) : (out.length ? de(m.san) : num + '… ' + de(m.san))); } return out.join(' '); }
const DE = { N: 'S', B: 'L', R: 'T', Q: 'D', K: 'K' };
const de = san => String(san).replace(/[NBRQK]/g, c => DE[c]);
const deText = t => String(t).replace(/\b([NBRQK])(?=[a-h]?[1-8]?x?[a-h][1-8])/g, c => DE[c]);
const fmtEval = (cpWhite, mate) => mate != null ? (mate > 0 ? '#' : '#-') + Math.abs(mate) : (cpWhite > 0 ? '+' : '') + (cpWhite / 100).toFixed(1);

/* ---------- Sound ---------- */
let AC = null;
function snd(kind) {
  if (!S.set.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime;
    const tone = (f, d, type = 'sine', v = .18, at = 0) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(.001, t + at + d); o.connect(g).connect(AC.destination); o.start(t + at); o.stop(t + at + d); };
    if (kind === 'move') tone(520, .07, 'triangle', .22);
    else if (kind === 'cap') { tone(300, .09, 'square', .12); tone(180, .08, 'triangle', .2, .02); }
    else if (kind === 'check') { tone(880, .1, 'triangle', .18); tone(660, .12, 'triangle', .15, .08); }
    else if (kind === 'ok') { tone(660, .1); tone(880, .12, 'sine', .18, .09); tone(1320, .18, 'sine', .14, .18); }
    else if (kind === 'bad') { tone(200, .22, 'sawtooth', .1); }
    else if (kind === 'win') { [523, 659, 784, 1046].forEach((f, i) => tone(f, .25, 'sine', .16, i * .11)); }
  } catch {}
}
const moveSound = m => snd(m.san.includes('+') || m.san.includes('#') ? 'check' : m.captured ? 'cap' : 'move');

/* ---------- Engines (lazy) ---------- */
let _coach, _bot;
const coach = () => _coach || (_coach = new Engine());
const bot = () => _bot || (_bot = new Engine());

/* ---------- Daten ---------- */
let PZ = null;
async function puzzles() { if (!PZ) PZ = await (await fetch('puzzles.json')).json(); return PZ; }
function pickPuzzle(target, theme, exclude = S.solved) {
  const L = PZ; let best = null;
  for (const w of [80, 150, 300, 600, 3000]) {
    const c = []; for (let i = 0; i < L.length; i++) { const p = L[i]; if (exclude[i]) continue; if (theme && !(' ' + p[3] + ' ').includes(' ' + theme + ' ')) continue; if (Math.abs(p[2] - target) <= w) c.push(i); }
    if (c.length) { best = c[Math.floor(Math.random() * c.length)]; break; }
  }
  return best;
}

/* ---------- Navigation ---------- */
let cleanup = null; let curView = 'home';
function go(view, arg) {
  if (cleanup) { try { cleanup(); } catch {} cleanup = null; }
  curView = view; window.scrollTo(0, 0);
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.v === view || (b.dataset.v === 'learn' && ['lesson', 'endgame'].includes(view)) || (b.dataset.v === 'openings' && ['opening', 'drill'].includes(view)) || (b.dataset.v === 'play' && ['review', 'analysis'].includes(view)) || (b.dataset.v === 'puzzle' && ['rush', 'mistakes'].includes(view))));
  (VIEWS[view] || VIEWS.home)(arg);
}
document.querySelector('#nav').addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(b.dataset.v); });

/* =========================================================
   START
   ========================================================= */
function viewHome() {
  const d = day(); const rk = rankOf(S.pr); const st = streakNow();
  const due = dueLines().length;
  const plan = [
    ['Taktik', Math.min(d.puzzles || 0, 15), 15, 'puzzle'],
    ['Partie mit Coach', Math.min(d.games || 0, 1), 1, 'play'],
    ['Eröffnung wiederholen', Math.min(d.openings || 0, 1), 1, 'openings'],
    ['Lektion / Endspiel', Math.min(d.lessons || 0, 1), 1, 'learn']
  ];
  const done = plan.filter(p => p[1] >= p[2]).length;
  const nextLesson = LESSONS.find(l => !S.lessons[l.id]) || LESSONS[0];
  const prog = rk.next ? Math.round((S.pr - rk.cur[0]) / (rk.next[0] - rk.cur[0]) * 100) : 100;
  main.innerHTML = `
  <header class="hero">
    <div class="hero-top"><div><div class="kicker">Schach Pro</div><h1>Hey Lukas 👋</h1></div>
      <div class="flame ${st ? 'on' : ''}"><b>${st}</b><span>🔥 Tage</span></div></div>
    <div class="rank">
      <div class="rank-ic">${rk.cur[2]}</div>
      <div class="rank-tx"><div class="mut">Dein Rang</div><div class="rank-n">${rk.cur[1]}</div>
        <div class="bar"><i style="width:${prog}%"></i></div>
        <div class="mut sm">${rk.next ? `Noch ${rk.next[0] - S.pr} Punkte bis ${rk.next[1]}` : 'Höchster Rang erreicht'}</div></div>
    </div>
    <div class="stats3">
      <div><b>${S.pr}</b><span>Taktik-Elo</span></div>
      <div><b>${S.gr}</b><span>Partie-Elo</span></div>
      <div><b>${S.stats.pOk}</b><span>Aufgaben gelöst</span></div>
    </div>
  </header>
  <section class="card">
    <div class="card-h"><h2>Tagesplan</h2><span class="pill ${done === 4 ? 'ok' : ''}">${done}/4</span></div>
    ${plan.map(p => `<button class="plan ${p[1] >= p[2] ? 'done' : ''}" data-go="${p[3]}"><span class="chk">${p[1] >= p[2] ? '✓' : ''}</span><span class="pl-t">${p[0]}</span><span class="pl-n">${p[1]}/${p[2]}</span></button>`).join('')}
    ${done === 4 ? '<div class="win-note">Tagesziel geschafft – so wird man stark. 💪</div>' : ''}
  </section>
  <section class="grid2">
    <button class="tile t-gold" data-go="puzzle"><span class="ti">⚡</span><b>Taktik</b><span>Aufgaben auf deinem Level</span></button>
    <button class="tile t-blue" data-go="play"><span class="ti">♞</span><b>Spielen</b><span>Gegen Stockfish mit Coach</span></button>
    <button class="tile t-red" data-go="rush"><span class="ti">⏱</span><b>Puzzle Rush</b><span>Rekord: ${S.rushBest}</span></button>
    <button class="tile t-green" data-go="analysis"><span class="ti">🔍</span><b>Analyse</b><span>Deine Partien checken</span></button>
  </section>
  ${S.mistakes.length ? `<button class="card cta" data-go="mistakes"><div><h2>Fehler-Training</h2><div class="mut">${S.mistakes.length} Stellung${S.mistakes.length > 1 ? 'en' : ''} aus deinen Partien – lern aus deinen Fehlern.</div></div><span class="arrow">›</span></button>` : ''}
  <button class="card cta" data-go="lesson" data-arg="${nextLesson.id}"><div><div class="kicker">Nächste Lektion</div><h2>${esc(nextLesson.title)}</h2><div class="mut">${esc(nextLesson.summary)}</div></div><span class="arrow">›</span></button>
  ${due ? `<button class="card cta" data-go="drill" data-arg="due"><div><div class="kicker">Eröffnungen</div><h2>${due} Linie${due > 1 ? 'n' : ''} fällig</h2><div class="mut">Kurz wiederholen, damit es sitzt.</div></div><span class="arrow">›</span></button>` : ''}
  <section class="card set">
    <label class="row"><span>Sound</span><input type="checkbox" id="sndT" ${S.set.sound ? 'checked' : ''}></label>
    <div class="mut sm">Spiele: ${S.stats.w} Siege · ${S.stats.d} Remis · ${S.stats.l} Niederlagen</div>
    <button class="link" id="resetB">Fortschritt zurücksetzen</button>
  </section>`;
  main.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go, b.dataset.arg));
  $('#sndT').onchange = e => { S.set.sound = e.target.checked; save(); };
  $('#resetB').onclick = () => { if (confirm('Wirklich ALLES zurücksetzen?')) { localStorage.removeItem(KEY); location.reload(); } };
}

/* =========================================================
   TAKTIK
   ========================================================= */
const THEME_CHIPS = ['', 'mateIn1', 'mateIn2', 'fork', 'pin', 'skewer', 'discoveredAttack', 'sacrifice', 'deflection', 'hangingPiece', 'backRankMate', 'endgame', 'quietMove', 'defensiveMove', 'mateIn3', 'zugzwang'];
let puzzleTheme = '';

function puzzleUI(title, extra = '') {
  main.innerHTML = `
  <div class="topbar"><h1>${title}</h1>${extra}</div>
  <div class="bwrap"><div id="bd"></div></div>
  <div id="pstat" class="pstat"></div>
  <div class="btns" id="pbtn"></div>`;
  return new Board($('#bd'));
}

// Spielt eine Aufgabe; resolve({ok, hint})
function runPuzzle(board, p, ui = {}) {
  return new Promise(resolve => {
    const chess = new Chess(p[0]); const mv = p[1].split(' '); let i = 0; let failed = false, hinted = 0, finished = false;
    board.orientation = chess.turn() === 'w' ? 'b' : 'w';
    board.set(chess, { lastMove: null });
    const me = board.orientation;
    const status = (t, c = '') => ui.status && ui.status(t, c);
    const step = async () => {
      await sleep(i === 0 ? 550 : 320);
      const m = chess.move(parseUci(mv[i])); i++; moveSound(m);
      board.set(chess, { lastMove: m, anim: true });
      status(`Du spielst <b>${me === 'w' ? 'Weiß' : 'Schwarz'}</b> – finde den besten Zug.`);
    };
    const done = ok => { if (finished) return; finished = true; resolve({ ok, hinted, failed }); };
    board.canMove = () => !finished && chess.turn() === me && i < mv.length && i % 2 === 1;
    board.onMove = (from, to, promo) => {
      const exp = mv[i]; const uci = from + to + (promo || '');
      const test = new Chess(chess.fen()); let tm; try { tm = test.move({ from, to, promotion: promo }); } catch { return; }
      if (uci === exp || test.isCheckmate()) {
        const m = chess.move({ from, to, promotion: promo }); i++; moveSound(m);
        board.set(chess, { lastMove: m });
        if (i >= mv.length || test.isCheckmate()) { snd('ok'); status('✓ Richtig! Stark gespielt.', 'ok'); done(!failed); return; }
        status('✓ Gut – weiter!', 'ok');
        step();
      } else {
        snd('bad'); board.shake(); board.render();
        if (!failed) { failed = true; ui.onFail && ui.onFail(); }
        status(`✗ Nicht ganz. ${de(tm.san)} ist nicht der beste Zug – versuch es nochmal.`, 'bad');
      }
    };
    ui.hint = () => {
      if (finished || i % 2 === 0) return; hinted++;
      const e = parseUci(mv[i]);
      if (hinted === 1) { board.setMarks({ [e.from]: 'hint' }); status('Tipp: Diese Figur ist die Lösung.'); }
      else board.setArrows([{ from: e.from, to: e.to, color: 'g' }]);
    };
    ui.solve = async () => {
      if (finished) return; failed = true; finished = true; ui.onFail && ui.onFail();
      status('Lösung:', 'bad');
      while (i < mv.length) { const m = chess.move(parseUci(mv[i])); i++; moveSound(m); board.set(chess, { lastMove: m, anim: true }); await sleep(800); }
      resolve({ ok: false, hinted, failed: true });
    };
    step();
  });
}

function eloUpdate(r, n, opp, score) { const K = n < 20 ? 40 : n < 60 ? 24 : 16; const e = 1 / (1 + Math.pow(10, (opp - r) / 400)); return Math.round(K * (score - e)); }

async function viewPuzzle(arg) {
  // arg: {theme, count, taskKey, label}
  const task = arg && typeof arg === 'object' ? arg : null;
  const theme = task ? task.theme : puzzleTheme;
  main.innerHTML = '<div class="loading">Lade Aufgaben…</div>';
  await puzzles();
  if (curView !== 'puzzle') return;
  let n = 0, okC = 0;
  const board = puzzleUI(task ? esc(task.label) : 'Taktik', task ? `<span class="pill" id="tprog">0/${task.count}</span>` : `<span class="pill gold" id="prt">${S.pr}</span>`);
  if (!task) {
    const chips = document.createElement('div'); chips.className = 'chips';
    chips.innerHTML = THEME_CHIPS.map(t => `<button data-t="${t}" class="${t === theme ? 'on' : ''}">${t ? THEMES[t] : 'Alle'}</button>`).join('');
    main.insertBefore(chips, $('.bwrap'));
    chips.onclick = e => { const b = e.target.closest('button'); if (!b) return; puzzleTheme = b.dataset.t; go('puzzle'); };
  }
  const stat = $('#pstat'), btn = $('#pbtn');
  let alive = true; cleanup = () => { alive = false; };
  while (alive) {
    const idx = pickPuzzle(S.pr, theme); if (idx == null) { stat.innerHTML = 'Keine Aufgaben mehr in diesem Thema 🎉'; break; }
    const p = PZ[idx];
    const ui = { status: (t, c) => { stat.className = 'pstat ' + c; stat.innerHTML = t + `<div class="meta">Aufgabe ${p[2]} · ${p[3].split(' ').filter(t => THEMES[t] && !['middlegame', 'endgame', 'opening'].includes(t)).slice(0, 2).map(t => THEMES[t]).join(', ') || 'Taktik'}</div>`; } };
    btn.innerHTML = '<button class="b2" id="hintB">💡 Tipp</button><button class="b2" id="solB">Lösung</button>';
    $('#hintB').onclick = () => ui.hint(); $('#solB').onclick = () => ui.solve();
    const r = await runPuzzle(board, p, ui);
    if (!alive) return;
    S.solved[idx] = 1; n++;
    let delta = 0;
    if (r.ok && !r.hinted) delta = eloUpdate(S.pr, S.prN, p[2], 1);
    else if (!r.ok || r.failed) delta = eloUpdate(S.pr, S.prN, p[2], 0);
    S.pr = Math.max(100, S.pr + delta); S.prN++;
    if (r.ok) { S.stats.pOk++; okC++; } else S.stats.pBad++;
    activity('puzzles');
    if ($('#prt')) $('#prt').textContent = S.pr;
    if (task) $('#tprog').textContent = `${n}/${task.count}`;
    stat.insertAdjacentHTML('beforeend', `<div class="delta ${delta >= 0 ? 'up' : 'down'}">${delta >= 0 ? '+' : ''}${delta} Elo</div>`);
    if (task && n >= task.count) {
      S.tasks[task.taskKey] = true; activity('lessons'); save();
      btn.innerHTML = `<button class="b1" id="backB">Fertig – ${okC}/${n} richtig ✓</button>`;
      $('#backB').onclick = () => go('lesson', task.lesson); return;
    }
    await new Promise(res => { btn.innerHTML = '<button class="b1" id="nextB">Nächste Aufgabe ›</button>'; $('#nextB').onclick = res; });
  }
}

/* ---------- Puzzle Rush ---------- */
async function viewRush() {
  main.innerHTML = '<div class="loading">Lade Aufgaben…</div>';
  await puzzles(); if (curView !== 'rush') return;
  main.innerHTML = `<div class="topbar"><h1>Puzzle Rush</h1></div>
   <section class="card center"><div class="big">⏱</div><h2>3 Minuten. 3 Leben.</h2><p class="mut">Löse so viele Aufgaben wie möglich. Sie werden immer schwerer. Dein Rekord: <b>${S.rushBest}</b></p><button class="b1" id="goR">Los geht's</button></section>`;
  $('#goR').onclick = rushRun;
}
async function rushRun() {
  const board = puzzleUI('Rush', '<span class="pill gold" id="rt">3:00</span>');
  const stat = $('#pstat'), btn = $('#pbtn');
  let score = 0, lives = 3, level = 450, alive = true; const used = {};
  const end = Date.now() + 180000;
  let finish; const over = new Promise(r => finish = r);
  const tick = setInterval(() => { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); $('#rt') && ($('#rt').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')); if (s <= 0) finish(); }, 250);
  cleanup = () => { alive = false; clearInterval(tick); finish(); };
  const hud = () => `<div class="rush-hud"><span>✓ ${score}</span><span>${'❤️'.repeat(lives)}${'🖤'.repeat(3 - lives)}</span></div>`;
  btn.innerHTML = '<button class="b2" id="skipB">Aufgeben</button>'; $('#skipB').onclick = finish;
  (async () => {
    while (alive && lives > 0 && Date.now() < end) {
      const idx = pickPuzzle(level, '', used); used[idx] = 1; const p = PZ[idx];
      let failRes; const failP = new Promise(r => failRes = r);
      const ui = { status: (t, c) => { stat.className = 'pstat ' + c; stat.innerHTML = hud() + t; }, onFail: () => { lives--; ui.status('✗ Falsch!', 'bad'); board.canMove = () => false; failRes({ ok: false }); } };
      const pr = runPuzzle(board, p, ui);
      const r = await Promise.race([pr, failP, over.then(() => null)]);
      if (!r || !alive) break;
      if (r.ok) { score++; level += 70; activity('puzzles'); } else { level = Math.max(400, level - 40); if (lives <= 0) break; }
      await sleep(r.ok ? 250 : 700);
    }
    finish();
  })();
  await over; if (!alive && curView !== 'rush') return; clearInterval(tick); alive = false;
  const rec = score > S.rushBest; if (rec) S.rushBest = score; save(); if (rec) snd('win');
  board.canMove = () => false;
  stat.className = 'pstat'; stat.innerHTML = `<div class="rush-end"><div class="big">${score}</div><div>${rec ? '🏆 Neuer Rekord!' : 'Rekord: ' + S.rushBest}</div></div>`;
  btn.innerHTML = '<button class="b1" id="againB">Nochmal</button><button class="b2" id="homeB">Fertig</button>';
  $('#againB').onclick = () => go('rush'); $('#homeB').onclick = () => go('home');
}

/* ---------- Fehler-Training ---------- */
async function viewMistakes() {
  if (!S.mistakes.length) { main.innerHTML = '<div class="topbar"><h1>Fehler-Training</h1></div><section class="card center"><p>Keine offenen Fehler. Spiel eine Partie und lass sie analysieren – deine Fehler landen hier.</p><button class="b1" id="pl">Partie spielen</button></section>'; $('#pl').onclick = () => go('play'); return; }
  const board = puzzleUI('Fehler-Training', `<span class="pill">${S.mistakes.length}</span>`);
  const stat = $('#pstat'), btn = $('#pbtn'); let alive = true; cleanup = () => { alive = false; };
  const m = S.mistakes[0]; const chess = new Chess(m.fen);
  board.orientation = chess.turn(); board.set(chess, { lastMove: null });
  stat.className = 'pstat'; stat.innerHTML = `In deiner Partie hast du hier <b>${de(m.san)}</b> gespielt (${esc(m.cls)}). Finde den besseren Zug!`;
  btn.innerHTML = '<button class="b2" id="hB">💡 Zeigen</button><button class="b2" id="sB">Überspringen</button>';
  $('#hB').onclick = () => board.setArrows([{ ...parseUci(m.best), color: 'g' }]);
  $('#sB').onclick = () => { S.mistakes.push(S.mistakes.shift()); save(); go('mistakes'); };
  board.onMove = async (from, to, promo) => {
    const c2 = new Chess(m.fen); let mv; try { mv = c2.move({ from, to, promotion: promo }); } catch { return; }
    board.set(c2, { lastMove: mv }); board.canMove = () => false;
    stat.innerHTML = 'Prüfe…';
    let good = uciOf(mv) === m.best;
    if (!good) { const r = await coach().analyze(c2.fen(), { depth: 12 }); if (!alive) return; const wp = 100 - winPct(toCp(r.lines[0])); good = m.bestWp - wp < 4; }
    if (good) { snd('ok'); S.mistakes.shift(); activity('puzzles'); stat.className = 'pstat ok'; stat.innerHTML = '✓ Genau! Diesen Fehler machst du nicht nochmal.'; }
    else { snd('bad'); stat.className = 'pstat bad'; stat.innerHTML = `✗ ${de(mv.san)} ist auch nicht gut. Bester Zug: <b>${de(new Chess(m.fen).move(parseUci(m.best)).san)}</b>`; board.setArrows([{ ...parseUci(m.best), color: 'g' }]); S.mistakes.push(S.mistakes.shift()); }
    save();
    btn.innerHTML = '<button class="b1" id="nB">Weiter ›</button>'; $('#nB').onclick = () => go('mistakes');
  };
  board.canMove = () => true;
}

/* =========================================================
   SPIELEN gegen Stockfish
   ========================================================= */
const LEVELS = [
  { name: 'Anfänger', elo: 500, rand: .12, depth: 3, mpv: 5, T: 110 },
  { name: 'Einsteiger', elo: 800, rand: .03, depth: 5, mpv: 4, T: 55 },
  { name: 'Hobbyspieler', elo: 1100, rand: 0, depth: 8, mpv: 3, T: 25 },
  { name: 'Clubspieler', elo: 1350, uci: 1350 },
  { name: 'Starker Clubspieler', elo: 1550, uci: 1550 },
  { name: 'Turnierspieler', elo: 1750, uci: 1750 },
  { name: 'Experte', elo: 1950, uci: 1950 },
  { name: 'Kandidatenmeister', elo: 2150, uci: 2150 },
  { name: 'Internationaler Meister', elo: 2400, uci: 2400 },
  { name: 'Großmeister', elo: 2700, uci: 2700 },
  { name: 'Stockfish MAX', elo: 3200, max: true }
];
async function botPick(fen, L) {
  if (L.max) return (await bot().analyze(fen, { movetime: 1200 })).best;
  if (L.uci) return (await bot().analyze(fen, { movetime: 500, options: { UCI_LimitStrength: 'true', UCI_Elo: L.uci } })).best;
  const c = new Chess(fen); const legal = c.moves({ verbose: true });
  if (Math.random() < L.rand) { const caps = legal.filter(m => m.captured); const pool = caps.length && Math.random() < .5 ? caps : legal; return uciOf(pool[Math.floor(Math.random() * pool.length)]); }
  const r = await bot().analyze(fen, { depth: L.depth, multipv: L.mpv });
  const ls = r.lines.filter(l => l.pv && l.pv.length); if (!ls.length) return r.best;
  const top = toCp(ls[0]); const w = ls.map(l => Math.exp((toCp(l) - top) / L.T)); let s = w.reduce((a, b) => a + b) * Math.random();
  for (let i = 0; i < ls.length; i++) { s -= w[i]; if (s <= 0) return ls[i].pv[0]; } return ls[0].pv[0];
}
const CLS = [
  [20, 'Patzer', '??', 'blunder'], [10, 'Fehler', '?', 'mistake'], [5, 'Ungenau', '?!', 'inacc']
];
function classify(loss, isBest) { for (const c of CLS) if (loss >= c[0]) return { name: c[1], sym: c[2], k: c[3] }; return isBest ? { name: 'Bester Zug', sym: '!', k: 'best' } : { name: 'Guter Zug', sym: '', k: 'good' }; }

let G = null;
// Automatischer Gegner: immer etwas stärker als du (Partie-Elo + 150)
const autoLevel = () => { const t = S.gr + 150; const i = LEVELS.findIndex(L => L.elo >= t); return i < 0 ? LEVELS.length - 1 : i; };
function viewPlay() {
  if (G && !G.over) return gameUI();
  const lv = S.set.level;
  main.innerHTML = `<div class="topbar"><h1>Spielen</h1></div>
  <section class="card">
    <h2>Gegner</h2>
    <div class="seg" id="modeS"><button data-v="auto" class="${S.set.auto !== false ? 'on' : ''}">🔥 Fordernd (automatisch)</button><button data-v="man" class="${S.set.auto === false ? 'on' : ''}">Selbst wählen</button></div>
    <div class="lvl"><div class="lvl-n" id="lvN"></div><div class="lvl-e" id="lvE"></div></div>
    <input type="range" min="0" max="${LEVELS.length - 1}" value="${lv}" id="lvR" class="range">
    <p class="mut sm" id="autoTx"></p>
    <h2 class="mt">Deine Farbe</h2>
    <div class="seg" id="colS">${[['w', '♔ Weiß'], ['r', '🎲 Zufall'], ['b', '♚ Schwarz']].map(([v, t]) => `<button data-v="${v}" class="${S.set.color === v ? 'on' : ''}">${t}</button>`).join('')}</div>
    <label class="row mt"><span><b>Coach-Modus</b><br><span class="mut sm">Bewertet jeden deiner Züge und warnt vor Patzern</span></span><input type="checkbox" id="coT" ${S.set.coach ? 'checked' : ''}></label>
    <button class="b1 mt" id="startB">Partie starten</button>
  </section>
  <section class="card"><div class="card-h"><h2>Letzte Partien</h2></div>
   ${S.games.length ? S.games.slice(0, 8).map((g, i) => `<button class="gl" data-i="${i}"><span class="res r-${g.res}">${g.res === 'w' ? 'Sieg' : g.res === 'l' ? 'Niederlage' : 'Remis'}</span><span>vs ${esc(LEVELS[g.lv].name)} (${LEVELS[g.lv].elo})</span><span class="mut sm">${g.date}</span></button>`).join('') : '<p class="mut">Noch keine Partien.</p>'}
  </section>`;
  const upd = () => {
    const auto = S.set.auto !== false; if (auto) $('#lvR').value = autoLevel();
    const L = LEVELS[+$('#lvR').value]; $('#lvN').textContent = L.name; $('#lvE').textContent = '≈ ' + L.elo + ' Elo';
    $('#lvR').style.display = auto ? 'none' : '';
    $('#autoTx').textContent = auto ? `Dein Gegner spielt immer etwas stärker als du (deine Partie-Elo: ${S.gr}). Gewinnst du, wird er härter.` : '';
  };
  upd(); $('#lvR').oninput = upd;
  $('#modeS').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.set.auto = b.dataset.v === 'auto'; save(); $('#modeS').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); upd(); };
  $('#colS').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.set.color = b.dataset.v; save(); $('#colS').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); };
  $('#coT').onchange = e => { S.set.coach = e.target.checked; save(); };
  main.querySelectorAll('.gl').forEach(b => b.onclick = () => { const g = S.games[+b.dataset.i]; go('review', { moves: g.moves, user: g.color, res: g.res }); });
  $('#startB').onclick = () => {
    S.set.level = +$('#lvR').value; save();
    const color = S.set.color === 'r' ? (Math.random() < .5 ? 'w' : 'b') : S.set.color;
    G = { chess: new Chess(), user: color, lv: S.set.level, coach: S.set.coach, over: false, cache: new Map(), hints: 0, takebacks: 0 };
    coach(); bot();
    gameUI();
  };
}
function gameUI() {
  const L = LEVELS[G.lv];
  main.innerHTML = `<div class="topbar"><h1>${esc(L.name)} <span class="mut">${L.elo}</span></h1>${G.coach ? '<span class="pill gold">Coach an</span>' : ''}</div>
  <div class="bwrap"><div class="evalbar" id="evB"><i></i></div><div id="bd"></div></div>
  <div id="coachBox" class="coach"></div>
  <div class="moves" id="mvL"></div>
  <div class="btns"><button class="b2" id="hintB">💡 Tipp</button><button class="b2" id="undoB">↶ Zurück</button><button class="b2" id="flipB">⇅</button><button class="b2 danger" id="resB">Aufgeben</button></div>`;
  const board = new Board($('#bd'), { orientation: G.user });
  G.board = board;
  const ch = G.chess; const hist = ch.history({ verbose: true });
  board.set(ch, { lastMove: hist[hist.length - 1] || null });
  let alive = true; cleanup = () => { alive = false; };
  const cbox = $('#coachBox');
  const setEval = cpWhite => { const pct = Math.max(3, Math.min(97, winPct(cpWhite))); $('#evB i').style.height = pct + '%'; $('#evB').dataset.v = (cpWhite > 0 ? '+' : '') + (Math.abs(cpWhite) > 5000 ? '#' : (cpWhite / 100).toFixed(1)); };
  $('#evB').style.display = G.coach ? '' : 'none';
  const renderMoves = () => { const h = ch.history(); let s = ''; for (let i = 0; i < h.length; i += 2) s += `<span><i>${i / 2 + 1}.</i>${de(h[i])} ${de(h[i + 1] || '')}</span>`; $('#mvL').innerHTML = s; $('#mvL').scrollTop = 1e6; };
  renderMoves();
  const analyzeCached = (fen, depth = 12) => { if (!G.cache.has(fen)) G.cache.set(fen, coach().analyze(fen, { depth })); return G.cache.get(fen); };
  const prefetch = () => { if (G.coach && !G.over && ch.turn() === G.user) analyzeCached(ch.fen()).then(r => { if (alive && r && ch.turn() === G.user) setEval((ch.turn() === 'w' ? 1 : -1) * toCp(r.lines[0])); }); };
  const checkEnd = () => {
    if (!ch.isGameOver()) return false;
    let res, why;
    if (ch.isCheckmate()) { res = ch.turn() === G.user ? 'l' : 'w'; why = 'Schachmatt'; }
    else { res = 'd'; why = ch.isStalemate() ? 'Patt' : ch.isThreefoldRepetition() ? 'Stellungswiederholung' : ch.isInsufficientMaterial() ? 'Zu wenig Material' : '50-Züge-Regel'; }
    endGame(res, why); return true;
  };
  const botTurn = async () => {
    if (G.over || ch.turn() === G.user) return;
    board.canMove = () => false;
    const t0 = Date.now(); const fen = ch.fen();
    const u = await botPick(fen, L);
    if (!alive || G.over || ch.fen() !== fen) return;
    await sleep(Math.max(0, 450 - (Date.now() - t0)));
    if (!alive || G.over || ch.fen() !== fen) return;
    const m = ch.move(parseUci(u)); moveSound(m);
    board.set(ch, { lastMove: m, anim: true }); renderMoves();
    board.canMove = () => !G.over && ch.turn() === G.user;
    if (!checkEnd()) prefetch();
  };
  G.botTurn = botTurn;
  board.canMove = () => !G.over && ch.turn() === G.user;
  board.onMove = async (from, to, promo) => {
    if (G.over || ch.turn() !== G.user) return;
    const fenB = ch.fen(); let m; try { m = ch.move({ from, to, promotion: promo }); } catch { return; }
    moveSound(m); board.set(ch, { lastMove: m }); renderMoves(); cbox.innerHTML = '';
    if (checkEnd()) return;
    if (G.coach) {
      board.canMove = () => false;
      cbox.innerHTML = '<div class="cb thinking">Coach denkt…</div>';
      const [before, after] = await Promise.all([analyzeCached(fenB), analyzeCached(ch.fen(), 11)]);
      if (!alive) return;
      const wpB = winPct(toCp(before.lines[0])), wpA = 100 - winPct(toCp(after.lines[0]));
      const loss = Math.max(0, wpB - wpA); const c = classify(loss, uciOf(m) === before.best);
      setEval((ch.turn() === 'w' ? 1 : -1) * toCp(after.lines[0]));
      const bestSan = before.best ? de(new Chess(fenB).move(parseUci(before.best)).san) : '';
      if (c.k === 'blunder' || c.k === 'mistake') {
        snd('bad');
        cbox.innerHTML = `<div class="cb ${c.k}"><b>${c.sym} ${c.name}!</b> ${wpA >= 55 ? `${de(m.san)} ist okay, aber du verpasst eine große Chance – es gab einen deutlich stärkeren Zug. Schau nach Schlägen und Drohungen!` : `${de(m.san)} verschlechtert deine Stellung deutlich. ${loss >= 20 ? 'Hier hängt etwas oder es droht eine Taktik.' : 'Was droht dein Gegner?'}`}<div class="cb-b"><button class="b1" id="tbB">↶ Nochmal versuchen</button><button class="b2" id="goB">Weiterspielen</button><button class="b2" id="whyB">Besser war…</button></div></div>`;
        $('#tbB').onclick = () => { ch.undo(); G.takebacks++; G.cache.delete(ch.fen()); const hh = ch.history({ verbose: true }); board.set(ch, { lastMove: hh[hh.length - 1] || null }); renderMoves(); cbox.innerHTML = '<div class="cb">Schau dir die Stellung nochmal genau an: Was droht dein Gegner?</div>'; board.canMove = () => !G.over && ch.turn() === G.user; prefetch(); };
        $('#goB').onclick = () => { cbox.innerHTML = ''; botTurn(); };
        $('#whyB').onclick = e => { board.setArrows([{ ...parseUci(before.best), color: 'g' }, { from: m.from, to: m.to, color: 'r' }]); e.target.outerHTML = `<span class="mut">Besser: <b>${bestSan}</b></span>`; };
        return;
      }
      cbox.innerHTML = `<div class="cb ${c.k}"><b>${c.sym ? c.sym + ' ' : ''}${c.name}</b>${c.k === 'inacc' ? ` – besser war ${bestSan}` : ''}</div>`;
    }
    botTurn();
  };
  $('#hintB').onclick = async () => {
    if (G.over || ch.turn() !== G.user) return; G.hints++;
    const r = await analyzeCached(ch.fen()); if (!alive || !r.best) return;
    board.setArrows([{ ...parseUci(r.best), color: 'g' }]);
  };
  $('#undoB').onclick = () => {
    if (G.over || !ch.history().length) return;
    ch.undo(); while (ch.history().length && ch.turn() !== G.user) ch.undo();
    G.takebacks++; const hh = ch.history({ verbose: true }); board.set(ch, { lastMove: hh[hh.length - 1] || null }); renderMoves(); cbox.innerHTML = '';
    board.canMove = () => !G.over && ch.turn() === G.user;
    if (ch.turn() !== G.user) botTurn(); else prefetch();
  };
  $('#flipB').onclick = () => board.flip();
  $('#resB').onclick = () => { if (confirm('Wirklich aufgeben?')) endGame('l', 'Aufgegeben'); };
  if (ch.turn() !== G.user) botTurn(); else prefetch();
}
function endGame(res, why) {
  if (G.over) return; G.over = true; const L = LEVELS[G.lv];
  const score = res === 'w' ? 1 : res === 'd' ? .5 : 0;
  const delta = eloUpdate(S.gr, S.grN, L.elo, score); S.gr = Math.max(100, S.gr + delta); S.grN++;
  S.stats[res]++; activity('games');
  const moves = G.chess.history();
  S.games.unshift({ res, lv: G.lv, color: G.user, moves, date: new Date().toLocaleDateString('de-DE') }); S.games = S.games.slice(0, 30); save();
  snd(res === 'w' ? 'win' : res === 'l' ? 'bad' : 'move');
  G.board && (G.board.canMove = () => false);
  const ov = document.createElement('div'); ov.className = 'modal';
  ov.innerHTML = `<div class="modal-c"><div class="big">${res === 'w' ? '🏆' : res === 'd' ? '🤝' : '💀'}</div><h2>${res === 'w' ? 'Gewonnen!' : res === 'd' ? 'Remis' : 'Verloren'}</h2><p class="mut">${why}</p>
   <div class="delta ${delta >= 0 ? 'up' : 'down'}">${delta >= 0 ? '+' : ''}${delta} Partie-Elo → ${S.gr}</div>
   <p class="mut sm">Im Bericht siehst du, was gut war und was du besser machen kannst.</p>
   <button class="b1" id="revB">🔍 Coach-Bericht ansehen</button><button class="b2" id="newB">Neue Partie</button></div>`;
  document.body.appendChild(ov);
  $('#revB').onclick = () => { ov.remove(); go('review', { moves, user: G.user, res }); };
  $('#newB').onclick = () => { ov.remove(); if (res === 'w' && G.lv < LEVELS.length - 1 && S.set.auto === false) { S.set.level = G.lv + 1; save(); } G = null; go('play'); };
}

/* =========================================================
   PARTIE-REVIEW
   ========================================================= */
async function viewReview(arg) {
  const { moves, user, res } = arg; const c = new Chess(); const pos = [c.fen()]; const vm = [];
  for (const s of moves) { const m = c.move(s); vm.push(m); pos.push(c.fen()); }
  main.innerHTML = `<div class="topbar"><h1>Analyse</h1></div><section class="card center"><h2>Stockfish analysiert…</h2><div class="bar big"><i id="prg" style="width:0%"></i></div><p class="mut" id="prgT">0/${pos.length}</p></section>`;
  let alive = true; cleanup = () => { alive = false; };
  const ev = [];
  for (let i = 0; i < pos.length; i++) {
    const ch = new Chess(pos[i]);
    if (ch.isCheckmate()) ev.push({ cp: -10000, best: null, mate: 0 });
    else if (ch.isGameOver()) ev.push({ cp: 0, best: null });
    else { const r = await coach().analyze(pos[i], { depth: 12 }); if (!alive) return; ev.push({ cp: toCp(r.lines[0]), best: r.best, mate: r.lines[0] && r.lines[0].mate }); }
    $('#prg').style.width = Math.round((i + 1) / pos.length * 100) + '%'; $('#prgT').textContent = `${i + 1}/${pos.length}`;
  }
  // Bewertung je Zug
  const info = vm.map((m, i) => {
    const wpB = winPct(ev[i].cp), wpA = 100 - winPct(ev[i + 1].cp); const loss = Math.max(0, wpB - wpA);
    const acc = Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * loss) - 3.1669));
    const cpLoss = Math.max(0, clampCp(ev[i].cp) - clampCp(-ev[i + 1].cp));
    let cls = classify(loss, uciOf(m) === ev[i].best);
    if (cpLoss >= 280 && (cls.k === 'good' || cls.k === 'best' || cls.k === 'inacc')) cls = { name: 'Fehler', sym: '?', k: 'mistake' };
    const acc2 = Math.min(acc, Math.max(0, 100 - cpLoss / 6));
    return { m, loss, acc, acc2, cpLoss, cls, best: ev[i].best, fen: pos[i], wpB };
  });
  const sideAcc = col => strictAcc(info.filter(x => x.m.color === col));
  // Fehler speichern
  let added = 0;
  if (user) for (const x of info) if (x.m.color === user && (x.cls.k === 'blunder' || x.cls.k === 'mistake') && x.best && !S.mistakes.some(q => q.fen === x.fen)) { S.mistakes.push({ fen: x.fen, best: x.best, san: x.m.san, cls: x.cls.name, bestWp: x.wpB }); added++; }
  S.mistakes = S.mistakes.slice(-60); save();
  const cnt = (col, k) => info.filter(x => x.m.color === col && x.cls.k === k).length;
  const me = user || 'w';
  // Graph
  const pts = ev.map((e, i) => { const w = (i % 2 === 0 ? 1 : -1) * e.cp; return [i / Math.max(1, ev.length - 1) * 100, 50 - (winPct(w) - 50) * .9]; });
  const graph = `<svg viewBox="0 0 100 50" preserveAspectRatio="none" class="graph" id="gr"><path d="M0,50 ${pts.map(p => 'L' + p[0].toFixed(2) + ',' + (p[1] / 2).toFixed(2)).join(' ')} L100,50Z" class="g-w"/><line x1="0" y1="25" x2="100" y2="25" class="g-m"/><line id="gCur" x1="0" y1="0" x2="0" y2="50" class="g-c"/></svg>`;
  main.innerHTML = `<div class="topbar"><h1>Analyse</h1></div>
  <section class="card"><div class="acc">
   <div><span class="mut sm">Weiß${me === 'w' && user ? ' (du)' : ''}</span><b>${sideAcc('w')}%</b></div>
   <div><span class="mut sm">Schwarz${me === 'b' && user ? ' (du)' : ''}</span><b>${sideAcc('b')}%</b></div></div>
   <div class="cls-row">${[['blunder', 'Patzer'], ['mistake', 'Fehler'], ['inacc', 'Ungenau'], ['best', 'Beste']].map(([k, n]) => `<span class="ck c-${k}">${cnt(me, k)} ${n}</span>`).join('')}</div>
   ${added ? `<p class="mut sm">${added} Fehler wurden ins Fehler-Training übernommen.</p>` : ''}
   ${graph}</section>
  ${user ? coachReport(info, ev, pos, user, res) : ''}
  <div class="bwrap" id="rvBoard"><div id="bd"></div></div>
  <div id="rvInfo" class="coach"></div>
  <div class="btns"><button class="b2" id="r0">⏮</button><button class="b2" id="rP">◀</button><button class="b2" id="rN">▶</button><button class="b2" id="rE">⏭</button><button class="b2" id="rF">⇅</button></div>
  <div class="mlist" id="ml">${info.map((x, i) => `${i % 2 === 0 ? `<i>${i / 2 + 1}.</i>` : ''}<button data-i="${i + 1}" class="c-${x.cls.k}">${de(x.m.san)}${x.cls.sym}</button>`).join('')}</div>`;
  const board = new Board($('#bd'), { orientation: me }); board.canMove = () => false;
  let cur = 0;
  const show = i => {
    cur = Math.max(0, Math.min(pos.length - 1, i)); const ch = new Chess(pos[cur]); const x = info[cur - 1];
    board.set(ch, { lastMove: x ? x.m : null });
    $('#gCur').setAttribute('x1', pts[cur][0]); $('#gCur').setAttribute('x2', pts[cur][0]);
    main.querySelectorAll('#ml button').forEach(b => b.classList.toggle('cur', +b.dataset.i === cur));
    const evW = (cur % 2 === 0 ? 1 : -1) * ev[cur].cp;
    if (!x) { $('#rvInfo').innerHTML = '<div class="cb">Tippe auf einen Zug oder nutze die Pfeile.</div>'; return; }
    const ar = [];
    if (x.best && uciOf(x.m) !== x.best && ['blunder', 'mistake', 'inacc'].includes(x.cls.k)) { ar.push({ ...parseUci(x.best), color: 'g' }); }
    board.setArrows(ar);
    const bs = x.best ? de(new Chess(x.fen).move(parseUci(x.best)).san) : '';
    const why = ar.length ? explainMistake(x, ev[cur], pos[cur]) : '';
    $('#rvInfo').innerHTML = `<div class="cb ${x.cls.k}"><b>${de(x.m.san)}${x.cls.sym} – ${x.cls.name}</b> <span class="mut">(${Math.abs(evW) > 5000 ? 'Matt' : fmtEval(evW)})</span>${ar.length ? `<br>Besser war <b>${bs}</b> (grüner Pfeil).${why}` : ''}</div>`;
  };
  $('#r0').onclick = () => show(0); $('#rP').onclick = () => show(cur - 1); $('#rN').onclick = () => show(cur + 1); $('#rE').onclick = () => show(pos.length - 1); $('#rF').onclick = () => board.flip();
  $('#ml').onclick = e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); };
  main.querySelectorAll('[data-km]').forEach(b => b.onclick = () => { show(+b.dataset.km); $('#rvBoard').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  main.querySelectorAll('[data-train]').forEach(b => b.onclick = () => { const t = b.dataset.train; if (t === 'mistakes') go('mistakes'); else if (t.startsWith('lesson:')) go('lesson', t.slice(7)); else go('puzzle', { theme: t, count: 10, label: '10× ' + (THEMES[t] || 'Taktik'), taskKey: 'rep:' + t, lesson: 'denken' }); });
  $('#gr').onclick = e => { const r = e.currentTarget.getBoundingClientRect(); show(Math.round((e.clientX - r.left) / r.width * (pos.length - 1))); };
  const firstBad = info.findIndex(x => x.m.color === me && (x.cls.k === 'blunder' || x.cls.k === 'mistake'));
  show(firstBad >= 0 ? firstBad + 1 : 0);
}

/* ---------- Coach-Bericht ---------- */
const clampCp = v => Math.max(-4000, Math.min(4000, v));
// Genauigkeit wie Lichess: Durchschnitt + harmonisches Mittel; Materialverluste zählen auch in verlorenen Stellungen
function strictAcc(list) {
  if (!list.length) return 0;
  const a = list.map(x => Math.max(1, x.acc2 != null ? x.acc2 : x.acc));
  const mean = a.reduce((p, q) => p + q, 0) / a.length; const harm = a.length / a.reduce((p, q) => p + 1 / q, 0);
  return Math.round((mean + harm) / 2);
}
const PNAME = { p: 'Bauer', n: 'Springer', b: 'Läufer', r: 'Turm', q: 'Dame', k: 'König' };
const PVAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const PART = { p: 'den Bauern', n: 'den Springer', b: 'den Läufer', r: 'den Turm', q: 'die Dame', k: 'den König' };
// Beschreibt, was ein Zug macht: Matt, Schach, Schlagen, Gabel
function describe(fen, uci, mate) {
  if (!uci) return '';
  const c = new Chess(fen); let m; try { m = c.move(parseUci(uci)); } catch { return ''; }
  const parts = [];
  if (c.isCheckmate()) return `${de(m.san)} (setzt sofort matt)`;
  if (mate != null && mate > 0) parts.push(`führt zu Matt in ${mate}`);
  if (m.captured) parts.push(`schlägt ${PART[m.captured]}`);
  if (c.inCheck()) parts.push('gibt Schach');
  let hit = [];
  try { for (const row of c.board()) for (const pc of row) if (pc && pc.color !== m.color && (PVAL[pc.type] >= 3 || pc.type === 'k') && c.attackers(pc.square, m.color).includes(m.to)) hit.push(pc.type); } catch {}
  if (hit.length >= 2) parts.push(`ist eine Gabel (greift ${hit.map(t => PNAME[t]).join(' und ')} an)`);
  else if (!parts.length && m.promotion) parts.push('wandelt um');
  return `${de(m.san)}${parts.length ? ' (' + parts.join(', ') + ')' : ''}`;
}
function explainMistake(x, evAfter, fenAfter) {
  const parts = [];
  const good = describe(x.fen, x.best, null); if (good.includes('(')) parts.push(`Bester Zug: ${good}.`);
  const reply = evAfter && evAfter.best ? describe(fenAfter, evAfter.best, evAfter.mate) : '';
  if (reply.includes('(')) parts.push(`Starke Antwort deines Gegners: ${reply}.`);
  return parts.length ? '<br><span class="why">' + parts.join(' ') + '</span>' : '';
}
function material(fen) { let t = 0; for (const row of new Chess(fen).board()) for (const pc of row) if (pc && pc.type !== 'p' && pc.type !== 'k') t += PVAL[pc.type]; return t; }
function coachReport(info, ev, pos, me, res) {
  const mine = info.map((x, i) => ({ ...x, i })).filter(x => x.m.color === me);
  if (mine.length < 3) return '';
  const avg = a => a.length ? strictAcc(a) : null;
  const acc = strictAcc(mine);
  const nBl = mine.filter(x => x.cls.k === 'blunder').length, nMi = mine.filter(x => x.cls.k === 'mistake').length;
  const perf = Math.round(Math.max(300, Math.min(2800, 400 + (acc - 50) * 40 - nBl * 120 - nMi * 50)) / 50) * 50;
  // Phasen
  const phase = x => x.i < 20 ? 'op' : material(x.fen) <= 13 ? 'eg' : 'mg';
  const ph = { op: mine.filter(x => phase(x) === 'op'), mg: mine.filter(x => phase(x) === 'mg'), eg: mine.filter(x => phase(x) === 'eg') };
  const errIn = l => l.some(x => x.cls.k === 'blunder' || x.cls.k === 'mistake');
  const gradeP = l => { if (!l.length) return ''; const a = strictAcc(l); if (l.some(x => x.cls.k === 'blunder')) return '<b class="g-bad">schwach</b>'; return a >= 85 && !errIn(l) ? '<b class="g-ok">stark</b>' : a >= 70 ? '<b class="g-mid">okay</b>' : '<b class="g-bad">schwach</b>'; };
  const good = [], bad = [], train = [];
  // --- Eröffnung ---
  const opMoves = mine.filter(x => x.i < 24).map(x => x.m);
  const castled = mine.find(x => x.m.san.startsWith('O-O'));
  const castledEarly = castled && castled.i < 24;
  const minorsOut = (() => { const c = new Chess(pos[Math.min(pos.length - 1, 24)]); const home = me === 'w' ? ['b1', 'g1', 'c1', 'f1'] : ['b8', 'g8', 'c8', 'f8']; return home.filter(sq => { const p = c.get(sq); return p && p.color === me && (p.type === 'n' || p.type === 'b'); }).length; })();
  const earlyQueen = mine.find(x => x.i < 10 && x.m.piece === 'q' && !x.m.captured);
  const moved = {}; let doubleMoves = 0; for (const m of opMoves.slice(0, 8)) { if (m.piece !== 'p' && m.piece !== 'k') { if (moved[m.from]) doubleMoves++; moved[m.to] = 1; } }
  if (castledEarly) good.push('Du hast früh rochiert – dein König war sicher.');
  else if (info.length > 24) { bad.push('Du hast in den ersten 12 Zügen <b>nicht rochiert</b>. Ein König in der Mitte ist ein Angriffsziel.'); train.push(['lesson:eroeffnung', 'Lektion Eröffnungsprinzipien']); }
  if (info.length > 24) { if (minorsOut === 0) good.push('Alle Springer und Läufer waren nach 12 Zügen entwickelt.'); else bad.push(`Nach 12 Zügen standen noch <b>${minorsOut} Leichtfigur${minorsOut > 1 ? 'en' : ''}</b> auf dem Ausgangsfeld. Erst entwickeln, dann angreifen.`); }
  if (earlyQueen) bad.push(`Du hast die <b>Dame sehr früh</b> gezogen (${de(earlyQueen.m.san)}). Der Gegner kann sie mit Entwicklungszügen jagen und gewinnt Zeit.`);
  if (doubleMoves >= 2) bad.push('In der Eröffnung hast du <b>Figuren mehrfach gezogen</b>, statt neue zu entwickeln.');
  if (ph.op.length >= 5 && !errIn(ph.op) && avg(ph.op) >= 80) good.push('Deine Eröffnung war sauber gespielt.');
  // --- Taktik ---
  const blunders = mine.filter(x => x.cls.k === 'blunder'), mistakes = mine.filter(x => x.cls.k === 'mistake');
  let hanging = 0, missed = 0, ignoredThreat = 0;
  for (const x of [...blunders, ...mistakes]) {
    const evA = ev[x.i + 1]; const wpA = x.wpB - x.loss;
    let reply = null; try { if (evA.best) { const c = new Chess(pos[x.i + 1]); reply = c.move(parseUci(evA.best)); } } catch {}
    if (reply && reply.captured && PVAL[reply.captured] >= 3 && x.cpLoss >= 200) hanging++;
    else if (wpA >= 55) missed++;
    else ignoredThreat++;
  }
  if (hanging) { bad.push(`<b>${hanging}× hast du eine Figur hängen lassen</b> oder ungedeckt hingestellt. Mach vor jedem Zug den Blunder-Check: „Was kann er nach meinem Zug schlagen?“`); train.push(['hangingPiece', 'Hängende Figuren']); }
  if (missed) { bad.push(`<b>${missed}× hast du eine starke Chance verpasst</b> (z.B. Figurengewinn oder Angriff). Prüfe immer zuerst: Schachs, Schläge, Drohungen.`); train.push(['fork', 'Gabeln finden']); }
  if (ignoredThreat) { bad.push(`<b>${ignoredThreat}× hast du eine Drohung deines Gegners übersehen.</b> Frag dich nach jedem gegnerischen Zug: „Was will er?“`); train.push(['defensiveMove', 'Verteidigung']); }
  // Gegnerfehler bestraft?
  let punished = 0, notPunished = 0;
  for (const x of info) if (x.m.color !== me && (x.cls.k === 'blunder' || x.cls.k === 'mistake')) { const nx = info[x.i + 1] || info[info.indexOf(x) + 1]; if (!nx) continue; if (nx.loss < 5) punished++; else notPunished++; }
  if (punished) good.push(`Du hast <b>${punished} Fehler deines Gegners sofort bestraft</b> – genau so gewinnt man Partien.`);
  if (notPunished) { bad.push(`${notPunished}× hat dein Gegner einen Fehler gemacht und <b>du hast es nicht ausgenutzt</b>. Nach jedem gegnerischen Zug: Hängt jetzt etwas bei ihm?`); train.push(['hangingPiece', 'Hängende Figuren']); }
  // Serie guter Züge
  let run = 0, best = 0; for (const x of mine) { if (x.loss < 5) { run++; best = Math.max(best, run); } else run = 0; }
  if (best >= 8) good.push(`Du hattest eine Serie von <b>${best} guten Zügen am Stück</b> ohne Ungenauigkeit.`);
  const bestCnt = mine.filter(x => x.cls.k === 'best').length;
  if (bestCnt >= 3) good.push(`${bestCnt}× hast du exakt den Zug von Stockfish gefunden.`);
  if (!blunders.length && mine.length >= 10) good.push('<b>Kein einziger Patzer</b> in der ganzen Partie – stark!');
  // Gewinnstellung verschenkt?
  const hadWin = mine.some(x => x.wpB >= 85);
  if (hadWin && res && res !== 'w') { bad.push('Du hattest zwischendurch eine <b>gewonnene Stellung</b>, aber nicht gewonnen. Wenn du vorne liegst: Figuren tauschen, keine Risiken, ruhig verwerten.'); train.push(['lesson:grundmatts', 'Endspiel-Technik']); }
  if (ph.eg.length >= 4 && (avg(ph.eg) < 70 || errIn(ph.eg))) { bad.push('Im <b>Endspiel</b> hast du Genauigkeit verloren.'); train.push(['lesson:bauernend', 'Lektion Bauernendspiele']); }
  if (!good.length) good.push('Du hast die Partie bis zum Ende gekämpft – jede analysierte Partie macht dich stärker.');
  if (!bad.length) bad.push('Kaum etwas zu meckern. Spiel als Nächstes gegen einen stärkeren Gegner!');
  // Schlüsselmomente: die 3 größten Fehler
  const sev = x => x.loss + x.cpLoss / 25;
  const key = [...mine].filter(x => ['blunder', 'mistake', 'inacc'].includes(x.cls.k) && x.best).sort((a, b) => sev(b) - sev(a)).slice(0, 3).sort((a, b) => a.i - b.i);
  const keyHtml = key.map(x => {
    const n = Math.floor(x.i / 2) + 1; const bs = de(new Chess(x.fen).move(parseUci(x.best)).san);
    const bd = describe(x.fen, x.best, null); const evA = ev[x.i + 1];
    const rp = evA && evA.best ? describe(pos[x.i + 1], evA.best, evA.mate) : '';
    return `<button class="km" data-km="${x.i + 1}"><span class="km-n c-${x.cls.k}">${n}${me === 'b' ? '…' : '.'} ${de(x.m.san)}${x.cls.sym}</span><span class="km-t">Besser: <b>${bd || bs}</b>.${rp.includes('(') ? ` <span class="why">Gegner-Antwort: ${rp}.</span>` : ''}</span><span class="arrow">›</span></button>`;
  }).join('');
  const uniq = [...new Map(train.map(t => [t[0], t])).values()].slice(0, 3);
  if (mine.some(x => x.cls.k === 'blunder' || x.cls.k === 'mistake')) uniq.unshift(['mistakes', 'Deine Fehler aus dieser Partie']);
  const verdict = nBl >= 2 || acc < 55 ? 'Schwierige Partie – aber genau daraus lernst du am meisten.' : nBl === 1 || acc < 70 ? 'Ein großer Fehler hat viel gekostet.' : nMi >= 2 || acc < 80 ? 'Solide, aber mit ein paar Lücken.' : acc >= 92 ? 'Hervorragend gespielt!' : 'Starke Partie!';
  return `<section class="card report">
    <div class="kicker">Coach-Bericht</div><h2>${verdict}</h2>
    <p class="mut sm">Genauigkeit ${acc}% · gespielt wie ca. <b>${perf} Elo</b></p>
    <div class="phases"><div><span>Eröffnung</span>${gradeP(ph.op) || '–'}</div><div><span>Mittelspiel</span>${gradeP(ph.mg) || '–'}</div><div><span>Endspiel</span>${gradeP(ph.eg) || '–'}</div></div>
    <h3 class="g-ok">✅ Das war gut</h3><ul>${good.slice(0, 4).map(t => `<li>${t}</li>`).join('')}</ul>
    <h3 class="g-bad">🔧 Das kannst du besser machen</h3><ul>${bad.slice(0, 4).map(t => `<li>${t}</li>`).join('')}</ul>
    ${keyHtml ? `<h3>🎯 Schlüsselmomente</h3><div class="kms">${keyHtml}</div>` : ''}
    ${uniq.length ? `<h3>📚 Dein Training jetzt</h3><div class="btns">${uniq.map(t => `<button class="b2" data-train="${t[0]}">${t[1]}</button>`).join('')}</div>` : ''}
  </section>`;
}

/* =========================================================
   ANALYSE-BRETT
   ========================================================= */
function viewAnalysis() {
  main.innerHTML = `<div class="topbar"><h1>Analyse-Brett</h1></div>
  <div class="bwrap"><div class="evalbar" id="evB"><i></i></div><div id="bd"></div></div>
  <div class="lines" id="lines"><div class="mut">Engine startet…</div></div>
  <div class="btns"><button class="b2" id="a0">⏮</button><button class="b2" id="aP">◀</button><button class="b2" id="aN">▶</button><button class="b2" id="aF">⇅</button><button class="b2" id="aR">Neu</button></div>
  <div class="mlist" id="ml"></div>
  <section class="card"><h2>Partie oder Stellung laden</h2><p class="mut sm">PGN von chess.com/Lichess (Teilen → PGN kopieren) oder einen FEN-Code einfügen.</p>
   <textarea id="pgnT" rows="4" placeholder="1. e4 e5 2. Nf3 …  oder  FEN"></textarea>
   <div class="seg mt" id="colS"><button data-v="w" class="on">Ich war Weiß</button><button data-v="b">Ich war Schwarz</button></div>
   <div class="btns mt"><button class="b1" id="ldB">Laden</button><button class="b2" id="rvB">Komplette Partie-Analyse</button></div></section>`;
  let start = new Chess().fen(); let line = []; let cur = 0; let alive = true; let token = 0; let me = 'w';
  const board = new Board($('#bd'));
  const posAt = i => { const c = new Chess(start); for (let k = 0; k < i; k++) c.move(line[k]); return c; };
  const show = () => {
    const c = posAt(cur); const last = cur ? (() => { const d = posAt(cur - 1); return d.move(line[cur - 1]); })() : null;
    board.set(c, { lastMove: last });
    $('#ml').innerHTML = line.map((s, i) => `<button data-i="${i + 1}" class="${i + 1 === cur ? 'cur' : ''}">${de(s)}</button>`).join(' ');
    analyse(c);
  };
  const analyse = async c => {
    const my = ++token; coach().stop();
    if (c.isGameOver()) { $('#lines').innerHTML = `<div class="mut">${c.isCheckmate() ? 'Schachmatt' : 'Remis'}</div>`; return; }
    const fen = c.fen(); const sgn = c.turn() === 'w' ? 1 : -1;
    $('#lines').innerHTML = '<div class="mut">Rechne…</div>';
    await coach().analyze(fen, {
      depth: 18, multipv: 3, cancelled: () => my !== token || !alive,
      onInfo: ls => {
        if (my !== token || !alive) return;
        const w = sgn * toCp(ls[0]); $('#evB i').style.height = Math.max(3, Math.min(97, winPct(w))) + '%'; $('#evB').dataset.v = ls[0].mate != null ? '#' + Math.abs(ls[0].mate) : fmtEval(w);
        $('#lines').innerHTML = ls.map(l => `<div class="ln"><b>${l.mate != null ? (sgn * l.mate > 0 ? '#' : '#-') + Math.abs(l.mate) : fmtEval(sgn * l.cp)}</b><span>${esc(sanLine(fen, l.pv, 7))}</span></div>`).join('') + `<div class="mut sm">Tiefe ${ls[0].depth}</div>`;
        board.setArrows(ls[0].pv[0] ? [{ ...parseUci(ls[0].pv[0]), color: 'b' }] : []);
      }
    });
  };
  cleanup = () => { alive = false; token++; coach().stop(); };
  board.onMove = (from, to, promo) => {
    const c = posAt(cur); let m; try { m = c.move({ from, to, promotion: promo }); } catch { return; }
    moveSound(m); line = line.slice(0, cur); line.push(m.san); cur++; show();
  };
  $('#a0').onclick = () => { cur = 0; show(); }; $('#aP').onclick = () => { if (cur) { cur--; show(); } }; $('#aN').onclick = () => { if (cur < line.length) { cur++; show(); } };
  $('#aF').onclick = () => board.flip(); $('#aR').onclick = () => { start = new Chess().fen(); line = []; cur = 0; show(); };
  $('#ml').onclick = e => { const b = e.target.closest('button'); if (b) { cur = +b.dataset.i; show(); } };
  $('#colS').onclick = e => { const b = e.target.closest('button'); if (!b) return; me = b.dataset.v; $('#colS').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); board.orientation = me; board.render(); };
  $('#ldB').onclick = () => {
    const t = $('#pgnT').value.trim(); if (!t) return;
    try {
      if (/^[rnbqkpRNBQKP1-8]+(\/[rnbqkpRNBQKP1-8]+){7}\s[wb]/.test(t)) { new Chess(t); start = t; line = []; cur = 0; }
      else { const c = new Chess(); c.loadPgn(t); start = c.header().FEN || new Chess().fen(); line = c.history(); cur = 0; }
      board.orientation = me; show(); toast('Geladen ✓'); window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) { toast('Konnte das nicht lesen', 'bad'); }
  };
  $('#rvB').onclick = () => { if (!line.length) { toast('Erst eine Partie laden oder Züge machen'); return; } if (start !== new Chess().fen()) { toast('Review nur für komplette Partien ab Startstellung'); return; } go('review', { moves: line, user: me }); };
  show();
}

/* =========================================================
   LERNEN
   ========================================================= */
function viewLearn() {
  const done = LESSONS.filter(l => S.lessons[l.id]).length;
  main.innerHTML = `<div class="topbar"><h1>Lernen</h1><span class="pill">${done}/${LESSONS.length}</span></div>
  <p class="intro">Dein Kurs vom Anfänger zum Spieler, den niemand in deinem Umfeld mehr schlägt. Jede Lektion: kurze Theorie, dann gezieltes Training.</p>
  <div class="lessons">${LESSONS.map((l, i) => {
    const tk = l.tasks.filter(t => t.type !== 'go'); const td = tk.filter((t, j) => S.tasks[l.id + ':' + l.tasks.indexOf(t)]).length;
    return `<button class="lesson ${S.lessons[l.id] ? 'done' : ''}" data-id="${l.id}"><span class="ln-n">${S.lessons[l.id] ? '✓' : i + 1}</span><span class="ln-b"><span class="tag t-${l.tag}">${l.tag}</span><b>${esc(l.title)}</b><span class="mut sm">${esc(l.summary)}</span>${tk.length ? `<span class="bar sm"><i style="width:${td / tk.length * 100}%"></i></span>` : ''}</span></button>`;
  }).join('')}</div>`;
  main.querySelectorAll('.lesson').forEach(b => b.onclick = () => go('lesson', b.dataset.id));
}
function viewLesson(id) {
  const l = LESSONS.find(x => x.id === id) || LESSONS[0];
  main.innerHTML = `<div class="topbar"><button class="back" id="bk">‹</button><h1>${esc(l.title)}</h1></div>
  <article class="card lesson-art">${l.sections.map(s => `<h3>${s.h}</h3><div>${s.p}</div>`).join('')}</article>
  <section class="card"><h2>Training</h2>${l.tasks.map((t, i) => { const k = l.id + ':' + i; return `<button class="plan ${S.tasks[k] ? 'done' : ''}" data-i="${i}"><span class="chk">${S.tasks[k] ? '✓' : ''}</span><span class="pl-t">${esc(t.label)}</span><span class="pl-n">›</span></button>`; }).join('')}
  <button class="b1 mt" id="doneB">${S.lessons[l.id] ? 'Lektion abgeschlossen ✓' : 'Lektion als gelesen markieren'}</button></section>`;
  $('#bk').onclick = () => go('learn');
  $('#doneB').onclick = () => { if (!S.lessons[l.id]) { S.lessons[l.id] = true; activity('lessons'); toast('Lektion abgeschlossen ✓', 'ok'); } go('learn'); };
  main.querySelectorAll('.plan').forEach(b => b.onclick = () => {
    const i = +b.dataset.i; const t = l.tasks[i]; const k = l.id + ':' + i;
    if (t.type === 'puzzles') go('puzzle', { theme: t.theme, count: t.count, label: t.label, taskKey: k, lesson: l.id });
    else if (t.type === 'endgame') go('endgame', { ...t, taskKey: k, lesson: l.id });
    else if (t.type === 'go') go(t.to);
  });
}

/* ---------- Endspiel-Übung gegen Stockfish ---------- */
function viewEndgame(t) {
  const ch = new Chess(t.fen); const me = t.side || ch.turn();
  const goalTxt = { mate: 'Setze matt! (max. 50 Züge)', promote: 'Bring deinen Bauern durch und wandle in eine Dame um.', hold: 'Verteidige dich: Verhindere die Umwandlung (30 Züge überleben = Remis).' }[t.goal];
  main.innerHTML = `<div class="topbar"><button class="back" id="bk">‹</button><h1>${esc(t.label)}</h1></div>
  <div class="goal">🎯 ${goalTxt}</div>
  <div class="bwrap"><div id="bd"></div></div><div id="pstat" class="pstat"></div>
  <div class="btns"><button class="b2" id="hB">💡 Tipp</button><button class="b2" id="rB">↺ Neu starten</button></div>`;
  const board = new Board($('#bd'), { orientation: me }); board.set(ch);
  let alive = true, over = false, myMoves = 0; cleanup = () => { alive = false; };
  const stat = (x, c = '') => { $('#pstat').className = 'pstat ' + c; $('#pstat').innerHTML = x; };
  stat(`Du spielst ${me === 'w' ? 'Weiß' : 'Schwarz'}. Stockfish verteidigt sich mit voller Stärke.`);
  const finish = ok => {
    over = true; board.canMove = () => false;
    if (ok) { snd('win'); stat('🏆 Geschafft! Ziel erreicht.', 'ok'); if (!S.tasks[t.taskKey]) { S.tasks[t.taskKey] = true; activity('lessons'); } save(); }
    else { snd('bad'); stat('✗ Ziel verfehlt – versuch es nochmal!', 'bad'); }
  };
  const judge = async lastByMe => {
    if (t.goal === 'mate') {
      if (ch.isCheckmate()) { finish(ch.turn() !== me); return true; }
      if (ch.isGameOver()) { finish(false); stat('✗ Remis (Patt oder zu wenig Material)! Lass dem König immer ein Feld, bis du mattsetzt.', 'bad'); return true; }
      if (myMoves >= 50) { finish(false); return true; }
    }
    if (t.goal === 'promote') {
      if (lastByMe && lastByMe.promotion) { const r = await coach().analyze(ch.fen(), { depth: 10 }); if (!alive) return true; if (-toCp(r.lines[0]) > 400) { finish(true); return true; } }
      if (ch.isGameOver()) { finish(ch.isCheckmate() && ch.turn() !== me); return true; }
      const mine = ['p', 'q', 'r'].some(tp => ch.findPiece({ type: tp, color: me }).length);
      if (!mine) { finish(false); return true; }
    }
    if (t.goal === 'hold') {
      const opp = me === 'w' ? 'b' : 'w';
      if (ch.findPiece({ type: 'q', color: opp }).length || ch.isCheckmate()) { finish(false); return true; }
      if (ch.isGameOver() || myMoves >= 30) { finish(true); return true; }
    }
    return over;
  };
  const engineMove = async () => {
    board.canMove = () => false; const fen = ch.fen();
    const r = await coach().analyze(fen, { movetime: 450 }); if (!alive || over || !r.best) return;
    await sleep(200); const m = ch.move(parseUci(r.best)); moveSound(m); board.set(ch, { lastMove: m, anim: true });
    if (await judge(null)) return;
    board.canMove = () => !over && ch.turn() === me;
  };
  board.canMove = () => !over && ch.turn() === me;
  board.onMove = async (from, to, promo) => {
    let m; try { m = ch.move({ from, to, promotion: promo }); } catch { return; }
    myMoves++; moveSound(m); board.set(ch, { lastMove: m });
    if (await judge(m)) return; engineMove();
  };
  $('#hB').onclick = async () => { if (over || ch.turn() !== me) return; const r = await coach().analyze(ch.fen(), { depth: 16 }); if (alive && r.best) board.setArrows([{ ...parseUci(r.best), color: 'g' }]); };
  $('#rB').onclick = () => go('endgame', t);
  $('#bk').onclick = () => go('lesson', t.lesson);
  if (ch.turn() !== me) engineMove();
}

/* =========================================================
   ERÖFFNUNGEN
   ========================================================= */
const INTERVALS = [0, 1, 3, 7, 16, 35];
const lkey = (o, i) => o.id + ':' + i;
function dueLines() { const out = []; const now = Date.now(); for (const o of OPENINGS) o.lines.forEach((l, i) => { const st = S.openings[lkey(o, i)]; if (st && st.due <= now) out.push([o, i]); }); return out; }
function viewOpenings() {
  const groups = [...new Set(OPENINGS.map(o => o.group))];
  const due = dueLines().length;
  main.innerHTML = `<div class="topbar"><h1>Eröffnungen</h1></div>
  <p class="intro">Ein komplettes, schlankes Profi-Repertoire. Lerne jede Linie einmal, dann fragt dich die App im richtigen Abstand wieder ab (Spaced Repetition).</p>
  ${due ? `<button class="b1" id="dueB">${due} fällige Linie${due > 1 ? 'n' : ''} wiederholen</button>` : ''}
  ${groups.map(g => `<h2 class="gh">${g}</h2>` + OPENINGS.filter(o => o.group === g).map(o => {
    const m = o.lines.filter((l, i) => (S.openings[lkey(o, i)] || {}).box >= 2).length;
    return `<button class="op" data-id="${o.id}"><div class="op-b"><b>${esc(o.name)}</b><span class="mut sm">${o.lines.length} Linien · ${m} sicher</span><span class="bar sm"><i style="width:${m / o.lines.length * 100}%"></i></span></div><span class="arrow">›</span></button>`;
  }).join('')).join('')}`;
  if (due) $('#dueB').onclick = () => go('drill', 'due');
  main.querySelectorAll('.op').forEach(b => b.onclick = () => go('opening', b.dataset.id));
}
function viewOpening(id) {
  const o = OPENINGS.find(x => x.id === id);
  main.innerHTML = `<div class="topbar"><button class="back" id="bk">‹</button><h1>${esc(o.name)}</h1></div>
  <section class="card"><p>${esc(deText(o.intro))}</p><p class="mut sm">Du spielst <b>${o.side === 'w' ? 'Weiß' : 'Schwarz'}</b>.</p></section>
  ${o.lines.map((l, i) => { const st = S.openings[lkey(o, i)]; const lvl = st ? st.box : -1; return `<section class="card line"><div class="card-h"><h3>${esc(l.name)}</h3><span class="pill ${lvl >= 2 ? 'ok' : ''}">${lvl < 0 ? 'neu' : lvl >= 2 ? 'sicher' : 'lernen'}</span></div><p class="mut sm mono">${esc(fmtLine(l.moves))}</p><div class="btns"><button class="b2" data-l="${i}" data-m="learn">📖 Lernen</button><button class="b1" data-l="${i}" data-m="test">🎯 Abfragen</button></div></section>`; }).join('')}`;
  $('#bk').onclick = () => go('openings');
  main.querySelectorAll('[data-l]').forEach(b => b.onclick = () => go('drill', { o: o.id, l: +b.dataset.l, mode: b.dataset.m }));
}
const fmtLine = s => s.split(' ').map((m, i) => (i % 2 === 0 ? (i / 2 + 1) + '.' : '') + de(m)).join(' ');
async function viewDrill(arg) {
  let queue;
  if (arg === 'due') queue = dueLines().map(([o, i]) => ({ o, i, mode: 'test' }));
  else { const o = OPENINGS.find(x => x.id === arg.o); queue = [{ o, i: arg.l, mode: arg.mode }]; }
  if (!queue.length) return go('openings');
  let alive = true; cleanup = () => { alive = false; };
  for (let qi = 0; qi < queue.length && alive; qi++) {
    const { o, i, mode } = queue[qi]; const line = o.lines[i]; const mv = line.moves.split(' ');
    main.innerHTML = `<div class="topbar"><button class="back" id="bk">‹</button><h1>${esc(line.name)}</h1>${queue.length > 1 ? `<span class="pill">${qi + 1}/${queue.length}</span>` : ''}</div>
    <div class="goal">${mode === 'learn' ? '📖 Lernmodus: Spiel den grünen Pfeil nach.' : '🎯 Abfrage: Spiel die Linie aus dem Kopf.'} <span class="mut">${esc(o.name)}</span></div>
    <div class="bwrap"><div id="bd"></div></div><div id="pstat" class="pstat"></div><div class="moves" id="mvL"></div><div class="btns" id="pbtn"></div>`;
    $('#bk').onclick = () => go(arg === 'due' ? 'openings' : 'opening', arg === 'due' ? undefined : o.id);
    const ch = new Chess(); const board = new Board($('#bd'), { orientation: o.side }); board.set(ch);
    const stat = (x, c = '') => { $('#pstat').className = 'pstat ' + c; $('#pstat').innerHTML = x; };
    const rm = () => { const h = ch.history(); let s = ''; for (let k = 0; k < h.length; k += 2) s += `<span><i>${k / 2 + 1}.</i>${de(h[k])} ${de(h[k + 1] || '')}</span>`; $('#mvL').innerHTML = s; $('#mvL').scrollTop = 1e6; };
    let k = 0, errors = 0;
    await new Promise(async resolve => {
      const next = async () => {
        while (k < mv.length && alive) {
          const isMine = (k % 2 === 0) === (o.side === 'w');
          if (!isMine) { await sleep(450); if (!alive) return; const m = ch.move(mv[k]); k++; moveSound(m); board.set(ch, { lastMove: m, anim: true }); rm(); continue; }
          const exp = new Chess(ch.fen()).move(mv[k]);
          stat(mode === 'learn' ? `Spiele <b>${de(exp.san)}</b>` : 'Dein Zug?');
          if (mode === 'learn') board.setArrows([{ from: exp.from, to: exp.to, color: 'g' }]);
          board.canMove = () => true;
          return;
        }
        resolve();
      };
      board.onMove = (from, to, promo) => {
        const exp = new Chess(ch.fen()).move(mv[k]);
        if (exp.from === from && exp.to === to) { board.canMove = () => false; const m = ch.move(mv[k]); k++; moveSound(m); board.set(ch, { lastMove: m }); rm(); stat('✓', 'ok'); next(); }
        else { errors++; snd('bad'); board.shake(); board.render(); board.setArrows([{ from: exp.from, to: exp.to, color: 'g' }]); stat(`✗ In diesem Repertoire spielst du hier <b>${de(exp.san)}</b>.`, 'bad'); }
      };
      next();
    });
    if (!alive) return;
    const key = lkey(o, i); const st = S.openings[key] || { box: 0, due: 0 };
    if (mode === 'test' || st.box === 0) { st.box = errors === 0 ? Math.min(INTERVALS.length - 1, st.box + 1) : 1; st.due = Date.now() + INTERVALS[st.box] * 864e5 - 36e5; }
    S.openings[key] = st; activity('openings');
    snd(errors ? 'move' : 'ok');
    stat(`${errors ? `Fertig – ${errors} Fehler. Wird bald wiederholt.` : '✓ Perfekt! Linie sitzt.'}<div class="idea">💡 <b>Die Idee:</b> ${esc(deText(line.idea))}</div>`, errors ? '' : 'ok');
    await new Promise(r => { $('#pbtn').innerHTML = `<button class="b1" id="nx">${qi < queue.length - 1 ? 'Nächste Linie ›' : 'Fertig'}</button>${mode === 'learn' ? '<button class="b2" id="tst">Jetzt abfragen</button>' : ''}`; $('#nx').onclick = r; if ($('#tst')) $('#tst').onclick = () => { go('drill', { o: o.id, l: i, mode: 'test' }); }; });
  }
  if (alive) go(arg === 'due' ? 'openings' : 'opening', arg === 'due' ? undefined : queue[0].o.id);
}

const VIEWS = { home: viewHome, puzzle: viewPuzzle, rush: viewRush, mistakes: viewMistakes, play: viewPlay, review: viewReview, analysis: viewAnalysis, learn: viewLearn, lesson: viewLesson, endgame: viewEndgame, openings: viewOpenings, opening: viewOpening, drill: viewDrill };
go('home');
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
