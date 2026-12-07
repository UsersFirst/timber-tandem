// @ts-check
// ============================================================
// notch — the alternating hatchet notch (PLAN §5)
// ============================================================
// Pure. Two faces of the notch: A chops the left face, B the right. Turns
// alternate and the lit face is the one that bites: a good hit on your lit
// face opens the notch a step and lights your partner's face. A hit out of
// turn only chips (you see it, no progress). A soft hit glances. Both
// hitting at the same moment is a comic clang. Spamming does nothing.
// ============================================================

/** @typedef {'A'|'B'} PlayerId */

export const NOTCH = Object.freeze({
  /** Hits within this window of each other, by both, clang. */
  CLANG_MS: 120,
});

/**
 * @typedef {object} NotchState
 * @property {number} steps      needed
 * @property {number} done
 * @property {PlayerId} lit
 * @property {{A:number,B:number}} lastHit
 * @property {{A:number,B:number}} good
 * @property {number} chips
 * @property {number} clangs
 */

/** @param {number} steps @param {PlayerId} [first] @returns {NotchState} */
export function createNotch(steps, first = 'A') {
  return { steps, done: 0, lit: first, lastHit: { A: -Infinity, B: -Infinity }, good: { A: 0, B: 0 }, chips: 0, clangs: 0 };
}

/**
 * @param {NotchState} st @param {PlayerId} player @param {number} t
 * @param {'soft'|'good'|'strong'} grade
 * @returns {{kind:'open'|'chip'|'glance'|'clang'|'done', player:PlayerId, lit:PlayerId}}
 */
export function notchHit(st, player, t, grade) {
  const other = player === 'A' ? 'B' : 'A';
  const clang = Math.abs(t - st.lastHit[other]) < NOTCH.CLANG_MS;
  st.lastHit[player] = t;
  if (st.done >= st.steps) return { kind: 'chip', player, lit: st.lit };
  if (clang) { st.clangs++; return { kind: 'clang', player, lit: st.lit }; }
  if (player !== st.lit) { st.chips++; return { kind: 'chip', player, lit: st.lit }; }
  if (grade === 'soft') return { kind: 'glance', player, lit: st.lit };
  st.done++;
  st.good[player]++;
  st.lit = other;
  return { kind: st.done >= st.steps ? 'done' : 'open', player, lit: st.lit };
}

/** @param {NotchState} st */
export const notchFrac = (st) => Math.min(1, st.done / st.steps);
