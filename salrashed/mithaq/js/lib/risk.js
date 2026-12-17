// Annual loss model. Each risk happens at most once a year; the loss, when it
// happens, sits between low and high and leans towards the low end.
export const TRIALS = 10_000;

function mulberry32(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function exposure(risk, controlled) {
  const p = controlled ? risk.control.probability : 1;
  const i = controlled ? risk.control.impact : 1;
  return { probability: risk.probability * p, low: risk.low * i, high: risk.high * i };
}

export function simulate(risks, isControlled, seed = 20271) {
  const random = mulberry32(seed);
  const inputs = risks.map((r) => exposure(r, isControlled(r)));
  const losses = new Float64Array(TRIALS);
  for (let t = 0; t < TRIALS; t++) {
    let total = 0;
    for (const { probability, low, high } of inputs) {
      // Always draw three numbers so runs stay comparable when a control changes.
      const happens = random() < probability;
      const size = random() * random();
      if (happens) total += low + (high - low) * size;
    }
    losses[t] = total;
  }
  return losses.sort();
}

export const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
export const percentile = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];
export const chanceAbove = (xs, limit) => xs.reduce((n, x) => n + (x > limit), 0) / xs.length;

const band = (value, limits) => 1 + limits.filter((l) => value > l).length;
export const rate = ({ probability, high }) => {
  const likelihood = band(probability, [0.1, 0.25, 0.45, 0.7]);
  const impact = band(high, [0.8, 1.5, 3, 5]);
  const score = likelihood * impact;
  return { likelihood, impact, score, level: score >= 15 ? 'High' : score >= 8 ? 'Medium' : 'Low' };
};

export function histogram(values, max, bins) {
  const counts = new Array(bins).fill(0);
  for (const v of values) counts[Math.min(bins - 1, Math.floor((v / max) * bins))]++;
  return counts;
}
