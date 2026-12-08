// Математика зума и сдвига по одной оси. Чистые функции — легко тестировать.

// Масштабирует отрезок [a, b] в factor раз вокруг точки c, оставаясь в [lo, hi].
export function zoomAxis(a, b, c, factor, lo, hi, minRange) {
  let len = (b - a) * factor;
  len = Math.min(hi - lo, Math.max(minRange, len));
  const frac = (c - a) / (b - a);
  let na = c - frac * len;
  let nb = na + len;
  if (na < lo) { nb += lo - na; na = lo; }
  if (nb > hi) { na -= nb - hi; nb = hi; }
  return [Math.max(lo, na), nb];
}

export function panAxis(a, b, delta, lo, hi) {
  const d = Math.max(lo - a, Math.min(hi - b, delta));
  return [a + d, b + d];
}

// «Красивый» шаг делений оси, чтобы получилось примерно target штрихов.
export function niceStep(range, target) {
  const raw = range / Math.max(1, target);
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  for (const m of [1, 2, 5, 10]) if (m * pow >= raw) return m * pow;
  return 10 * pow;
}
