// Touch-freundliches Schachbrett: Tippen-Tippen oder Ziehen, Pfeile, Markierungen, Animation.
const FILES = 'abcdefgh';

export class Board {
  constructor(el, opts = {}) {
    this.el = el;
    this.orientation = opts.orientation || 'w';
    this.onMove = opts.onMove || (() => {});
    this.canMove = opts.canMove || (() => true);
    this.chess = null; this.sel = null; this.lastMove = null;
    this.arrows = []; this.marks = {}; this.drag = null;
    el.classList.add('board');
    el.innerHTML = '<div class="b-sq"></div><div class="b-pc"></div><svg class="b-ar" viewBox="0 0 8 8"><defs>' +
      ['g', 'r', 'b', 'y'].map(c => `<marker id="ah-${c}-${Board.n = (Board.n || 0) + 1}" class="ah-${c}" markerWidth="3" markerHeight="3" refX="1.6" refY="1.5" orient="auto"><path d="M0,0 L3,1.5 L0,3 z"/></marker>`).join('') +
      '</defs><g></g></svg><div class="b-promo"></div>';
    this.mk = {}; el.querySelectorAll('marker').forEach(m => this.mk[m.getAttribute('class').slice(3)] = m.id);
    this.sqL = el.querySelector('.b-sq'); this.pcL = el.querySelector('.b-pc');
    this.arL = el.querySelector('.b-ar g'); this.promoL = el.querySelector('.b-promo');
    el.addEventListener('pointerdown', e => this._down(e));
    el.addEventListener('pointermove', e => this._move(e));
    el.addEventListener('pointerup', e => this._up(e));
    el.addEventListener('pointercancel', () => { this.drag = null; this.render(); });
    el.addEventListener('contextmenu', e => e.preventDefault());
  }
  xy(sq) { const f = FILES.indexOf(sq[0]), r = +sq[1] - 1; return this.orientation === 'w' ? [f, 7 - r] : [7 - f, r]; }
  sqAt(x, y) { if (x < 0 || x > 7 || y < 0 || y > 7) return null; return this.orientation === 'w' ? FILES[x] + (8 - y) : FILES[7 - x] + (y + 1); }
  _evSq(e) { const r = this.el.getBoundingClientRect(); return this.sqAt(Math.floor((e.clientX - r.left) / r.width * 8), Math.floor((e.clientY - r.top) / r.height * 8)); }
  set(chess, o = {}) {
    this.chess = chess; this.sel = null;
    if ('lastMove' in o) this.lastMove = o.lastMove;
    if (!o.keepArrows) this.arrows = [];
    if (!o.keepMarks) this.marks = {};
    this.render(o.anim ? this.lastMove : null);
  }
  flip() { this.orientation = this.orientation === 'w' ? 'b' : 'w'; this.render(); }
  setArrows(a) { this.arrows = a || []; this._arrows(); }
  setMarks(m) { this.marks = m || {}; this.render(); }
  _legal(sq) { try { return this.chess.moves({ square: sq, verbose: true }); } catch { return []; } }
  render(anim) {
    if (!this.chess) return;
    const c = this.chess; let h = '';
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const sq = this.sqAt(x, y); const f = FILES.indexOf(sq[0]), r = +sq[1];
      let cls = 'sq ' + ((f + r) % 2 ? 'l' : 'd');
      if (this.lastMove && (sq === this.lastMove.from || sq === this.lastMove.to)) cls += ' lm';
      if (this.sel === sq) cls += ' sel';
      if (this.marks[sq]) cls += ' mk-' + this.marks[sq];
      let lab = '';
      if (x === 0) lab += `<i class="rk">${sq[1]}</i>`;
      if (y === 7) lab += `<i class="fl">${sq[0]}</i>`;
      h += `<div class="${cls}" style="left:${x * 12.5}%;top:${y * 12.5}%">${lab}</div>`;
    }
    if (c.inCheck()) {
      const k = c.findPiece({ type: 'k', color: c.turn() })[0];
      if (k) { const [x, y] = this.xy(k); h += `<div class="sq chk" style="left:${x * 12.5}%;top:${y * 12.5}%"></div>`; }
    }
    if (this.sel) for (const m of this._legal(this.sel)) {
      const [x, y] = this.xy(m.to);
      h += `<div class="dot ${m.captured ? 'cap' : ''}" style="left:${x * 12.5}%;top:${y * 12.5}%"></div>`;
    }
    this.sqL.innerHTML = h;
    let p = '';
    const bd = c.board();
    for (const row of bd) for (const pc of row) if (pc) {
      let [x, y] = this.xy(pc.square); let style = '';
      if (anim && pc.square === anim.to) { const [fx, fy] = this.xy(anim.from); style = `transform:translate(${fx * 100}%,${fy * 100}%)`; p += `<img class="pc anim" data-sq="${pc.square}" data-x="${x}" data-y="${y}" src="pieces/${pc.color}${pc.type.toUpperCase()}.svg" style="${style}" draggable="false">`; continue; }
      p += `<img class="pc" data-sq="${pc.square}" src="pieces/${pc.color}${pc.type.toUpperCase()}.svg" style="transform:translate(${x * 100}%,${y * 100}%)" draggable="false">`;
    }
    this.pcL.innerHTML = p;
    const a = this.pcL.querySelector('.anim');
    if (a) requestAnimationFrame(() => requestAnimationFrame(() => { a.classList.add('go'); a.style.transform = `translate(${a.dataset.x * 100}%,${a.dataset.y * 100}%)`; }));
    this._arrows();
  }
  _arrows() {
    let s = '';
    for (const ar of this.arrows) {
      const [x1, y1] = this.xy(ar.from), [x2, y2] = this.xy(ar.to); const c = ar.color || 'g';
      const ax = x1 + .5, ay = y1 + .5, bx = x2 + .5, by = y2 + .5; const d = Math.hypot(bx - ax, by - ay);
      const ex = bx - (bx - ax) / d * .35, ey = by - (by - ay) / d * .35;
      s += `<line class="arw ar-${c}" x1="${ax}" y1="${ay}" x2="${ex}" y2="${ey}" marker-end="url(#${this.mk[c]})"/>`;
    }
    this.arL.innerHTML = s;
  }
  _down(e) {
    if (!this.chess || this.promoL.classList.contains('on')) return;
    const sq = this._evSq(e); if (!sq) return;
    const pc = this.chess.get(sq);
    if (this.sel && this.sel !== sq && this._legal(this.sel).some(m => m.to === sq)) { this._try(this.sel, sq); return; }
    if (pc && pc.color === this.chess.turn() && this.canMove()) {
      const wasSel = this.sel === sq;
      this.sel = sq; this.render();
      const img = this.pcL.querySelector(`[data-sq="${sq}"]`);
      if (img) {
        img.classList.add('drag');
        this.drag = { sq, img, wasSel, moved: false, x0: e.clientX, y0: e.clientY };
        this.el.setPointerCapture(e.pointerId); this._place(e);
      }
    } else { this.sel = null; this.render(); }
  }
  _place(e) {
    const r = this.el.getBoundingClientRect(); const s = r.width / 8;
    const x = (e.clientX - r.left) / s - .5, y = (e.clientY - r.top) / s - .5;
    this.drag.img.style.transform = `translate(${x * 100}%,${y * 100}%) scale(1.12)`;
  }
  _move(e) { if (!this.drag) return; if (Math.hypot(e.clientX - this.drag.x0, e.clientY - this.drag.y0) > 6) this.drag.moved = true; this._place(e); }
  _up(e) {
    if (!this.drag) return;
    const d = this.drag; this.drag = null; const sq = this._evSq(e);
    if (sq && sq !== d.sq && this._legal(d.sq).some(m => m.to === sq)) { this._try(d.sq, sq); return; }
    if (sq === d.sq && d.wasSel && !d.moved) this.sel = null;
    this.render();
  }
  _try(from, to) {
    const pc = this.chess.get(from);
    if (pc.type === 'p' && (to[1] === '8' || to[1] === '1')) {
      this.promoL.innerHTML = ['q', 'r', 'b', 'n'].map(t => `<button data-p="${t}"><img src="pieces/${pc.color}${t.toUpperCase()}.svg"></button>`).join('');
      this.promoL.classList.add('on');
      this.promoL.onclick = ev => {
        const b = ev.target.closest('button'); this.promoL.classList.remove('on'); this.promoL.onclick = null;
        if (!b) { this.sel = null; this.render(); return; }
        this.sel = null; this.onMove(from, to, b.dataset.p);
      };
      this.promoL.onpointerdown = ev => ev.stopPropagation();
      return;
    }
    this.sel = null; this.onMove(from, to, undefined);
  }
  shake() { this.el.classList.remove('shake'); void this.el.offsetWidth; this.el.classList.add('shake'); }
}
