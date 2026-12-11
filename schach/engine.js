// Stockfish 19 (lite, single-thread WASM) als Web Worker.
export class Engine {
  constructor(path = 'engine/stockfish.js') {
    this.w = new Worker(path);
    this.ls = new Set();
    this.w.onmessage = e => { if (typeof e.data !== 'string') return; for (const l of e.data.split('\n')) this.ls.forEach(f => f(l)); };
    this.lock = Promise.resolve();
    this.ready = this._init();
    this.searching = false;
  }
  send(c) { this.w.postMessage(c); }
  waitFor(p) { return new Promise(r => { const f = l => { if (p(l)) { this.ls.delete(f); r(l); } }; this.ls.add(f); }); }
  async _init() {
    this.send('uci'); await this.waitFor(l => l === 'uciok');
    this.send('setoption name Hash value 16');
    this.send('isready'); await this.waitFor(l => l === 'readyok');
  }
  stop() { if (this.searching) this.send('stop'); }
  // Liefert {best, lines:[{cp,mate,pv:[uci],depth}]} – Bewertung aus Sicht der Seite am Zug.
  analyze(fen, o = {}) {
    const job = async () => {
      if (o.cancelled && o.cancelled()) return null;
      const opts = Object.assign({ UCI_LimitStrength: 'false', 'Skill Level': 20 }, o.options || {});
      for (const k in opts) this.send(`setoption name ${k} value ${opts[k]}`);
      this.send('setoption name MultiPV value ' + (o.multipv || 1));
      this.send('position fen ' + fen);
      const lines = [];
      const f = l => {
        if (!l.startsWith('info') || l.indexOf(' pv ') < 0 || l.includes('bound')) return;
        const mp = +(l.match(/ multipv (\d+)/) || [0, 1])[1];
        const sc = l.match(/ score (cp|mate) (-?\d+)/); if (!sc) return;
        const depth = +(l.match(/ depth (\d+)/) || [0, 0])[1];
        lines[mp - 1] = { cp: sc[1] === 'cp' ? +sc[2] : null, mate: sc[1] === 'mate' ? +sc[2] : null, pv: l.split(' pv ')[1].trim().split(' '), depth };
        if (o.onInfo) o.onInfo(lines.filter(Boolean));
      };
      this.ls.add(f); this.searching = true;
      this.send('go ' + (o.movetime ? 'movetime ' + o.movetime : 'depth ' + (o.depth || 12)));
      const bm = await this.waitFor(l => l.startsWith('bestmove'));
      this.searching = false; this.ls.delete(f);
      const best = bm.split(' ')[1];
      return { best: best === '(none)' ? null : best, lines: lines.filter(Boolean) };
    };
    const p = this.lock.then(() => this.ready).then(job);
    this.lock = p.catch(() => {});
    return p;
  }
}
// Bewertung in Centipawns (Sicht Seite am Zug), Matt als großer Wert
export const toCp = l => l ? (l.mate != null ? (l.mate > 0 ? 10000 - l.mate * 10 : l.mate === 0 ? -10000 : -10000 - l.mate * 10) : l.cp) : 0;
export const winPct = cp => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * Math.max(-2000, Math.min(2000, cp)))) - 1);
