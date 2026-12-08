// Детерминированный генератор тестовых сигналов.
export function bandLimitedNoise(sampleRate, seconds, maxHz, stepHz = 40, minHz = 200) {
  const n = Math.floor(sampleRate * seconds);
  const out = new Float32Array(n);
  let seed = 12345;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const comps = [];
  for (let f = minHz; f <= maxHz; f += stepHz) comps.push([2 * Math.PI * f / sampleRate, rnd() * 2 * Math.PI]);
  const amp = 0.5 / Math.sqrt(comps.length);
  for (const [w, ph] of comps) for (let i = 0; i < n; i++) out[i] += amp * Math.sin(w * i + ph);
  return out;
}
