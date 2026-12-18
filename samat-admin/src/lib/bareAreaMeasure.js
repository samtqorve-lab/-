// اندازه‌گیری مساحت «خاک شدیداً برهنه» (کلاس قرمز BSI) از تصویر رنگی‌شده‌ی Sentinel-2 داخل محدوده‌ی معدن.
// تصویر همان خروجی SAT_EVALSCRIPT_BSI است: قرمز ≈ BSI>0.2 ، پیکسل شفاف (alpha=0) = ابر/سایه/برف.
const R_EARTH = 6371000;

export function pointInPolygon(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]; const [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export const isBareRed = (r, g, b, a) => a > 200 && r > 180 && g < 100 && b < 80;

/**
 * @param {Uint8ClampedArray} rgba داده‌ی RGBA تصویر
 * @param {[number,number,number,number]} bbox [west,south,east,north]
 * @param {[number,number][]} corners [lat,lon]
 * @returns {{area:number, perimeter:number, cloudPct:number, insidePx:number}}
 */
export function measureBareArea(rgba, width, height, bbox, corners) {
  const [w, s, e, n] = bbox;
  const midLat = ((s + n) / 2) * (Math.PI / 180);
  const cellW = ((e - w) / width) * (Math.PI / 180) * R_EARTH * Math.cos(midLat);
  const cellH = ((n - s) / height) * (Math.PI / 180) * R_EARTH;
  const poly = corners.map(([lat, lon]) => [lon, lat]);
  const inside = new Uint8Array(width * height);
  const bare = new Uint8Array(width * height);
  let insidePx = 0; let cloudPx = 0; let barePx = 0;
  for (let j = 0; j < height; j++) {
    const lat = n - ((j + 0.5) / height) * (n - s);
    for (let i = 0; i < width; i++) {
      const lon = w + ((i + 0.5) / width) * (e - w);
      if (!pointInPolygon(lon, lat, poly)) continue;
      const k = j * width + i;
      inside[k] = 1; insidePx++;
      const p = k * 4;
      if (rgba[p + 3] <= 200) { cloudPx++; continue; }
      if (isBareRed(rgba[p], rgba[p + 1], rgba[p + 2], rgba[p + 3])) { bare[k] = 1; barePx++; }
    }
  }
  let perimeter = 0;
  for (let j = 0; j < height; j++) {
    for (let i = 0; i < width; i++) {
      const k = j * width + i;
      if (!bare[k]) continue;
      if (i === 0 || !bare[k - 1]) perimeter += cellH;
      if (i === width - 1 || !bare[k + 1]) perimeter += cellH;
      if (j === 0 || !bare[k - width]) perimeter += cellW;
      if (j === height - 1 || !bare[k + width]) perimeter += cellW;
    }
  }
  return { area: barePx * cellW * cellH, perimeter, cloudPct: insidePx ? (cloudPx / insidePx) * 100 : 0, insidePx };
}
