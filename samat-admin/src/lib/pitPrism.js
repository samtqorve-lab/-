// حجم خاک‌برداری به روش منشور مثلثی: سطح زمین و سطح طراحی روی گره‌ها خوانده می‌شوند، هر خانه دو مثلث است
// و حجم هر منشور = مساحت × میانگین عمق سه گوشه. سطح طراحی شامل کف، سینه‌ی شیب‌دار و برم است (رمپ لحاظ نمی‌شود).
const inside = (p, x, y) => {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i, i += 1) {
    if ((p[i][1] > y) !== (p[j][1] > y) && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
  }
  return c;
};
const distance = (p, x, y) => p.reduce((best, a, i) => {
  const b = p[(i + 1) % p.length];
  const dx = b[0] - a[0]; const dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return Math.min(best, Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy));
}, Infinity);

/** تراز سطح طراحی؛ بیرون از آخرین چندضلعی همان شیب آخرین پله ادامه می‌یابد */
export function surfaceZ(benches, faceDeg, x, y) {
  let i = benches.findIndex((b) => inside(b.polygon, x, y));
  if (i === 0) return benches[0].elevation;
  if (i < 0) i = benches.length - 1;
  if (i === 0) return benches[0].elevation;
  const inner = benches[i - 1];
  const rise = faceDeg ? distance(inner.polygon, x, y) * Math.tan((faceDeg * Math.PI) / 180) : Infinity;
  return Math.min(benches[i].elevation, inner.elevation + rise);
}

/** برای هر منشور مثلثی visit را با مرکز، مساحت و سه گوشه (زمین s و طرح d) صدا می‌زند */
export function forEachPrism(benches, faceDeg, heightFn, size, visit) {
  const outer = benches[benches.length - 1].polygon;
  const xs = outer.map((p) => p[0]); const ys = outer.map((p) => p[1]);
  const x0 = Math.min(...xs); const y0 = Math.min(...ys);
  const nx = Math.max(1, Math.ceil((Math.max(...xs) - x0) / size));
  const ny = Math.max(1, Math.ceil((Math.max(...ys) - y0) / size));
  const sx = (Math.max(...xs) - x0) / nx; const sy = (Math.max(...ys) - y0) / ny;
  const cache = new Map();
  const node = (i, j) => {
    const key = j * (nx + 1) + i;
    if (!cache.has(key)) {
      const x = x0 + i * sx; const y = y0 + j * sy;
      cache.set(key, { x, y, s: heightFn(x, y), d: surfaceZ(benches, faceDeg, x, y) });
    }
    return cache.get(key);
  };
  for (let j = 0; j < ny; j += 1) {
    for (let i = 0; i < nx; i += 1) {
      [[[i, j], [i + 1, j], [i + 1, j + 1]], [[i, j], [i + 1, j + 1], [i, j + 1]]].forEach((tri) => {
        const v = tri.map(([a, b]) => node(a, b));
        const x = (v[0].x + v[1].x + v[2].x) / 3; const y = (v[0].y + v[1].y + v[2].y) / 3;
        if (inside(outer, x, y)) visit({ x, y, area: (sx * sy) / 2, v });
      });
    }
  }
}
