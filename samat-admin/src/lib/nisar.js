// کاتالوگ صحنه‌های راداری NISAR (باند L) از CMR ناسا — جست‌وجو عمومی است و توکن نمی‌خواهد.
// دانلود خود فایل‌ها (HDF5) حساب رایگان NASA Earthdata لازم دارد.
const CMR_URL = 'https://cmr.earthdata.nasa.gov/search/granules.json';

export const NISAR_PRODUCTS = {
  GCOV: 'GCOV — بازپراکنش (تغییر سطح زمین)',
  GUNW: 'GUNW — تداخل‌سنجی (جابه‌جایی زمین، حدود ۸۰ متر)',
};

export function buildNisarUrl(bbox, product) {
  const p = new URLSearchParams({ bounding_box: bbox.join(','), sort_key: '-start_date', page_size: '100' });
  // داده‌ی کالیبره: VALIDATED و PROVISIONAL
  p.append('short_name[]', `NISAR_L2_${product}_V1`);
  p.append('short_name[]', `NISAR_L2_${product}_PROVISIONAL_V1`);
  return `${CMR_URL}?${p}`;
}

export function parseGranule(entry) {
  const title = entry.producer_granule_id || entry.title || '';
  // NISAR_L2_PR_GCOV_<cycle>_<track>_<A|D>_<frame>_...
  const m = title.match(/_(?:GCOV|GUNW)_(\d{3})_(\d{3})_([AD])_(\d{3})_/);
  const links = entry.links || [];
  const find = (rel) => links.find((l) => !l.inherited && (l.rel || '').endsWith(rel) && (l.href || '').startsWith('https'))?.href || null;
  return {
    title,
    date: (entry.time_start || '').slice(0, 10),
    track: m ? m[2] : '',
    direction: m ? m[3] : '',
    frame: m ? m[4] : '',
    download: find('/data#'),
    browse: find('/browse#'),
  };
}

export async function searchNisar(bbox, product) {
  const res = await fetch(buildNisarUrl(bbox, product));
  if (!res.ok) throw new Error(`خطای کاتالوگ ناسا (کد ${res.status})`);
  const data = await res.json();
  return (data.feed?.entry || []).map(parseGranule);
}
