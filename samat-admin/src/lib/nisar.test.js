import { describe, it, expect } from 'vitest';
import { buildNisarUrl, parseGranule } from './nisar.js';

describe('nisar', () => {
  it('builds a CMR query with both calibrated collections', () => {
    const u = decodeURIComponent(buildNisarUrl([47, 35, 48, 36], 'GCOV'));
    expect(u).toContain('bounding_box=47,35,48,36');
    expect(u).toContain('NISAR_L2_GCOV_V1');
    expect(u).toContain('NISAR_L2_GCOV_PROVISIONAL_V1');
  });
  it('parses track, direction, frame and links', () => {
    const g = parseGranule({
      title: 'NISAR_L2_PR_GCOV_006_068_D_093_4005_DHDH_A_20261101T000000',
      time_start: '2026-11-01T00:00:00Z',
      links: [{ rel: 'http://esipfed.org/ns/fedsearch/1.1/data#', href: 'https://x/a.h5' }],
    });
    expect(g).toMatchObject({ date: '2026-11-01', track: '068', direction: 'D', frame: '093', download: 'https://x/a.h5', browse: null });
  });
});
