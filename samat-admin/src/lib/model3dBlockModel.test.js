import { test, expect } from 'vitest';
import { buildBlockModel } from './model3dBlockModel.js';

test('حجم باطله و ماده‌ی معدنی گودال مکعبی', () => {
  const polygon = [[0, 0], [100, 0], [100, 100], [0, 100]];
  const m = buildBlockModel({ benches: [{ polygon, elevation: 0 }], heightFn: () => 20, geo: { overburden: 5, thickness: 10 }, sg: 2.5, wasteSg: 2, size: 5 });
  expect(Math.round(m.ore)).toBe(100000);
  expect(Math.round(m.waste)).toBe(100000);
  expect(m.srT).toBeCloseTo(0.8);
});

test('منشور مثلثی: گودال مربعی با سینه‌ی ۴۵ درجه برابر حجم هرم ناقص', () => {
  const sq = (a) => [[-a, -a], [a, -a], [a, a], [-a, a]];
  const design = { benches: [{ polygon: sq(20), elevation: 0 }, { polygon: sq(30), elevation: 10 }], params: { benchFaceAngleDeg: 45 } };
  const flat = { heightFn: () => 10 };
  const m = buildBlockModel({ benches: design.benches, faceDeg: 45, ...flat, geo: { overburden: 2, thickness: 5 }, size: 0.5 });
  const exact = (10 / 3) * (1600 + 3600 + 40 * 60);
  expect(Math.abs(m.ore + m.waste - exact) / exact).toBeLessThan(0.02);
});
