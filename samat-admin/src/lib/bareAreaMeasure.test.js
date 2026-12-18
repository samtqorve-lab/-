import { describe, it, expect } from 'vitest';
import { measureBareArea, pointInPolygon } from './bareAreaMeasure.js';

function img(w, h, fn) {
  const d = new Uint8ClampedArray(w * h * 4);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d.set(fn(i, j), (j * w + i) * 4);
  return d;
}
const RED = [209, 51, 31, 255]; const GREEN = [26, 128, 51, 255]; const CLOUD = [140, 140, 140, 0];
// مربع ~ ۱۰۰ متر در ۱۰۰ متر نزدیک عرض ۳۵ درجه
const bbox = [47.0, 35.0, 47.0011, 35.0009];
const corners = [[35.0, 47.0], [35.0, 47.0011], [35.0009, 47.0011], [35.0009, 47.0]];

describe('bareAreaMeasure', () => {
  it('point in polygon', () => {
    expect(pointInPolygon(0.5, 0.5, [[0, 0], [1, 0], [1, 1], [0, 1]])).toBe(true);
    expect(pointInPolygon(2, 2, [[0, 0], [1, 0], [1, 1], [0, 1]])).toBe(false);
  });
  it('measures half-red image as half the polygon area', () => {
    const all = measureBareArea(img(100, 100, () => RED), 100, 100, bbox, corners);
    const half = measureBareArea(img(100, 100, (i) => (i < 50 ? RED : GREEN)), 100, 100, bbox, corners);
    expect(half.area / all.area).toBeCloseTo(0.5, 1);
    expect(half.perimeter).toBeGreaterThan(0);
    expect(half.cloudPct).toBe(0);
  });
  it('excludes cloud pixels and reports their share', () => {
    const r = measureBareArea(img(100, 100, (i) => (i < 25 ? CLOUD : RED)), 100, 100, bbox, corners);
    expect(r.cloudPct).toBeCloseTo(25, 0);
  });
});
