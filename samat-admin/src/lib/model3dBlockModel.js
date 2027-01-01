import { forEachPrism } from './pitPrism.js';

// مدل بلوکی باطله/ماده‌ی معدنی روی طرح پله‌بندی (ENU محلی، متر).
// مدل زمین‌شناسی ساده: ماده‌ی معدنی بین دو عمق از سطح زمین است (روباره و ضخامت کانسار)، یا از گمانه‌ها
// با وزن‌دهی عکس فاصله درون‌یابی می‌شود. برآورد اولیه است و جای مدل اکتشافی را نمی‌گیرد.
/** عمق سقف و کف ماده‌ی معدنی در (x,y) */
export function oreDepths(geo, x, y) {
  const holes = geo.holes || [];
  if (!holes.length) return [geo.overburden, geo.overburden + geo.thickness];
  let w = 0; let top = 0; let bot = 0;
  for (const h of holes) {
    const k = 1 / Math.max(1, (h.x - x) ** 2 + (h.y - y) ** 2);
    w += k; top += k * h.top; bot += k * h.bottom;
  }
  return [top / w, bot / w];
}

export function buildBlockModel({ benches, faceDeg, heightFn, geo, sg = 2.5, wasteSg = 2.2, size = 0 }) {
  const all = benches[benches.length - 1].polygon;
  const xs = all.map((p) => p[0]); const ys = all.map((p) => p[1]);
  const box = (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys));
  const s = size > 0 ? Math.max(size, Math.sqrt(box / 40000)) : Math.max(2, Math.sqrt(box / 10000));
  const dz = Math.max(1, Math.abs((benches[1]?.elevation ?? benches[0].elevation + 5) - benches[0].elevation) / 2);
  const blocks = []; let ore = 0; let waste = 0;
  forEachPrism(benches, faceDeg, heightFn, s, ({ x, y, area, v }) => {
    const [top, bot] = oreDepths(geo, x, y);
    const mean = (f) => (f(v[0]) + f(v[1]) + f(v[2])) / 3;
    const depth = mean((n) => Math.max(0, n.s - n.d));
    if (!(depth > 0)) return;
    const base = mean((n) => Math.min(n.s, n.d));
    for (let k = 0; k * dz < depth - 1e-6; k += 1) {
      const lo = k * dz; const hi = Math.min(depth, lo + dz);
      // سهم ماده: هم‌پوشانی این لایه با بازه‌ی کانسار در سه گوشه
      const o = Math.min(hi - lo, mean((n) => {
        const d = Math.max(0, n.s - n.d);
        return Math.max(0, Math.min(d - lo, bot) - Math.max(d - lo - dz, top, 0));
      }));
      const b = { x, y, z: base + (lo + hi) / 2, ore: o * area, waste: (hi - lo - o) * area };
      ore += b.ore; waste += b.waste; blocks.push(b);
    }
  });
  const oreT = ore * sg; const wasteT = waste * wasteSg;
  return { blocks, size: s, dz, ore, waste, oreT, wasteT, sr: ore > 0 ? waste / ore : Infinity, srT: oreT > 0 ? wasteT / oreT : Infinity };
}

/**
 * چند طرح با حاشیه‌های مختلف تا مرز (بزرگی‌های مختلف گودبرداری) می‌سازد و از بین آن‌هایی که نسبت باطله‌ی مجاز
 * دارند، کوچک‌ترین طرحِ تأمین‌کننده‌ی ذخیره (و اگر نبود، پرماده‌ترین) را برمی‌گرداند.
 */
export function designByRatio({ plan, setbacks, heightFn, geo, maxSR, oreTargetM3, sg, wasteSg, size }) {
  const all = [];
  for (const setback of setbacks) {
    try {
      const p = plan(oreTargetM3 * (1 + maxSR), setback);
      all.push({ plan: p, setback, model: buildBlockModel({ benches: p.design.benches, faceDeg: p.design.params?.benchFaceAngleDeg, heightFn, geo, sg, wasteSg, size }) });
    } catch { /* محدوده برای این حاشیه کوچک است */ }
  }
  if (!all.length) throw new Error('طرحی در محدوده‌ی پروانه جا نشد');
  const ok = all.filter((c) => c.model.ore > 0 && c.model.sr <= maxSR);
  if (!ok.length) return { ...all.sort((a, b) => a.model.sr - b.model.sr)[0], ok: false };
  const enough = ok.filter((c) => c.model.ore >= oreTargetM3).sort((a, b) => a.model.ore - b.model.ore);
  return { ...(enough[0] || ok.sort((a, b) => b.model.ore - a.model.ore)[0]), ok: true, meets: enough.length > 0 };
}

export function blocksCsv(model, off = [0, 0, 0]) {
  return `\ufeffE,N,Z,ore_m3,waste_m3,type\n${model.blocks.map((b) => [(b.x + off[0]).toFixed(2), (b.y + off[1]).toFixed(2), (b.z + off[2]).toFixed(2), b.ore.toFixed(1), b.waste.toFixed(1), b.ore > b.waste ? 'ore' : 'waste'].join(',')).join('\n')}`;
}
