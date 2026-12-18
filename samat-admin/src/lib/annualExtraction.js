// غربالگری سرانگشتی برداشت سالانه: حجم ≈ (رشد مساحت ناحیه‌ی برداشت‌شده) × (عمق متوسط).
// فقط برای اولویت‌بندی بازدید میدانی است، نه گزارش رسمی حجم.
export function estimateAnnualExtraction({ areaBefore, areaAfter, perimeterAfter, pixelM, depthM, depthErrPct = 30, density, licensedTons }) {
  const dA = areaAfter - areaBefore;
  // خطای مساحت: نیم‌پیکسل در امتداد مرز هر دو سال
  const errA = Math.sqrt(2) * perimeterAfter * (pixelM / 2);
  const mid = Math.max(0, dA) * depthM;
  const relDepth = depthErrPct / 100;
  const lo = Math.max(0, dA - errA) * depthM * (1 - relDepth);
  const hi = Math.max(0, dA + errA) * depthM * (1 + relDepth);
  const tons = (v) => v * density;
  const r = { dA, volume: mid, volumeLow: lo, volumeHigh: hi, tons: tons(mid), tonsLow: tons(lo), tonsHigh: tons(hi) };
  if (licensedTons > 0) {
    r.pctOfLicense = (r.tons / licensedTons) * 100;
    r.verdict = r.tonsLow > licensedTons ? 'over' : r.tonsHigh < licensedTons ? 'within' : 'unclear';
  }
  return r;
}
