import { describe, it, expect } from 'vitest';
import { estimateAnnualExtraction } from './annualExtraction.js';

const base = { areaBefore: 10000, areaAfter: 14000, perimeterAfter: 500, pixelM: 10, depthM: 5, density: 2.5, licensedTons: 20000 };

describe('estimateAnnualExtraction', () => {
  it('computes volume and tons', () => {
    const r = estimateAnnualExtraction(base);
    expect(r.volume).toBe(20000);
    expect(r.tons).toBe(50000);
    expect(r.verdict).toBe('unclear');
  });
  it('flags over-license only when the lower bound exceeds it', () => {
    expect(estimateAnnualExtraction({ ...base, licensedTons: 3000 }).verdict).toBe('over');
    expect(estimateAnnualExtraction({ ...base, licensedTons: 500000 }).verdict).toBe('within');
  });
  it('reports unclear when range straddles the license', () => {
    expect(estimateAnnualExtraction({ ...base, licensedTons: 40000 }).verdict).toBe('unclear');
  });
  it('never returns negative volume', () => {
    const r = estimateAnnualExtraction({ ...base, areaAfter: 9000 });
    expect(r.volume).toBe(0);
    expect(r.volumeLow).toBe(0);
  });
});
