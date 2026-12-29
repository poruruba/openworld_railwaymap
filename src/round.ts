/**
 * The map draws curves as straight pieces. This rounds them: a smooth line through every mapped point, running
 * on without a corner from one edge into the next, with switches leaving the through line along its direction.
 */
import type { Network } from './area';

const PIECE = 2.5; // metres between the points of a rounded line
const CORNER = 0.75; // radians: a sharper turn than this is not one line carrying on, so it stays a corner

type V = [number, number];
const unit = (x: number, z: number): V => {
  const d = Math.hypot(x, z) || 1;
  return [x / d, z / d];
};

export function round(edges: Network['edges']): number[][] {
  // the direction of each end of each edge, taken along the edge from a to b
  const along: [V | null, V | null][] = edges.map(() => [null, null]);
  const nodes = new Map<number, { i: number; end: 0 | 1; out: V; length: number; main: boolean }[]>();
  edges.forEach((e, i) => {
    const p = e.p, n = p.length;
    for (const end of [0, 1] as const) {
      const [x, z, u, v] = end ? [p[n - 2], p[n - 1], p[n - 4], p[n - 3]] : [p[0], p[1], p[2], p[3]];
      const node = end ? e.b : e.a;
      (nodes.get(node) ?? nodes.set(node, []).get(node)!).push({ i, end, out: unit(u - x, v - z), length: Math.hypot(u - x, v - z), main: e.k === 1 });
    }
  });
  for (const ends of nodes.values()) {
    // the through line: the straightest pair here, running lines first
    let best: [number, number, number] | null = null;
    for (let a = 0; a < ends.length; a++)
      for (let b = a + 1; b < ends.length; b++) {
        const bend = Math.acos(Math.max(-1, Math.min(1, -(ends[a].out[0] * ends[b].out[0] + ends[a].out[1] * ends[b].out[1]))));
        const score = bend + (ends[a].main && ends[b].main ? 0 : 1);
        if (bend < CORNER && (!best || score < best[2])) best = [a, b, score];
      }
    if (!best) continue;
    const [p, q] = [ends[best[0]], ends[best[1]]];
    const line = unit(q.out[0] - p.out[0], q.out[1] - p.out[1]); // from p's side through to q's
    for (const e of ends) {
      const dot = e.out[0] * line[0] + e.out[1] * line[1];
      if (Math.abs(dot) < Math.cos(CORNER)) continue;
      const leaving = Math.sign(dot), sign = e.end ? -leaving : leaving; // as seen going from a to b
      along[e.i][e.end] = [line[0] * sign, line[1] * sign];
    }
  }

  return edges.map((e, i) => {
    const p = e.p, n = p.length / 2;
    const at = (k: number): V => [p[k * 2], p[k * 2 + 1]];
    const chord = Array.from({ length: n - 1 }, (_v, k) => Math.hypot(at(k + 1)[0] - at(k)[0], at(k + 1)[1] - at(k)[1]));
    const tangent = Array.from({ length: n }, (_v, k): V => {
      const before = k > 0 ? unit(at(k)[0] - at(k - 1)[0], at(k)[1] - at(k - 1)[1]) : null;
      const after = k < n - 1 ? unit(at(k + 1)[0] - at(k)[0], at(k + 1)[1] - at(k)[1]) : null;
      if (before && after) return unit(before[0] + after[0], before[1] + after[1]);
      return along[i][k ? 1 : 0] ?? (before ?? after)!;
    });
    const out = [...at(0)];
    for (let k = 0; k < n - 1; k++) {
      const a = at(k), b = at(k + 1), d = chord[k];
      // a handle no longer than the neighbouring piece allows, so a long straight next to a curve stays straight
      const h0 = Math.min(d, chord[k - 1] ?? d) / 3, h1 = Math.min(d, chord[k + 1] ?? d) / 3;
      const c: V = [a[0] + tangent[k][0] * h0, a[1] + tangent[k][1] * h0];
      const c2: V = [b[0] - tangent[k + 1][0] * h1, b[1] - tangent[k + 1][1] * h1];
      const pieces = Math.max(1, Math.ceil(d / PIECE));
      for (let j = 1; j <= pieces; j++) {
        const t = j / pieces, s = 1 - t;
        for (const m of [0, 1]) out.push(s * s * s * a[m] + 3 * s * s * t * c[m] + 3 * s * t * t * c2[m] + t * t * t * b[m]);
      }
    }
    return out;
  });
}
