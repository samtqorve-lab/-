// کش خواندن برای کار در معدن بدون اینترنت: آخرین پاسخ موفقِ داده‌های لازم برای باز شدن اپ
// (نقش کاربر، فهرست معادن، تنظیمات) روی گوشی می‌ماند و وقتی شبکه نیست از همان استفاده می‌شود.
const PREFIX = 'samat_rc:';
const CACHED = /\/rest\/v1\/(user_roles|mine_records|exploration_records|processing_records|public_settings)\?/;

function readFromCache(key) {
  try {
    const hit = localStorage.getItem(PREFIX + key);
    return hit === null ? null : new Response(hit, { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch {
    return null;
  }
}

export async function cachingFetch(input, init = {}) {
  const url = typeof input === 'string' ? input : input.url || String(input);
  if ((init.method || 'GET').toUpperCase() !== 'GET' || !CACHED.test(url)) return fetch(input, init);
  // .single() شکل دیگری از پاسخ می‌خواهد؛ کلید کش با Accept جدا می‌شود
  const key = `${new Headers(init.headers).get('Accept') || ''} ${url}`;
  if (!navigator.onLine) {
    const hit = readFromCache(key);
    if (hit) return hit;
  }
  try {
    const res = await fetch(input, init);
    if (res.ok) {
      const body = await res.clone().text();
      try { localStorage.setItem(PREFIX + key, body); } catch { /* حافظه پر است */ }
    }
    return res;
  } catch (err) {
    const hit = readFromCache(key);
    if (hit) return hit;
    throw err;
  }
}

export function clearReadCache() {
  try {
    Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => localStorage.removeItem(k));
  } catch { /* بدون حافظه */ }
}

/** بدون اینترنت، توکنِ منقضی قابل تازه‌سازی نیست؛ نشست ذخیره‌شده برای باز ماندن اپ برگردانده می‌شود */
export function keepSessionOffline(sb) {
  const original = sb.auth.getSession.bind(sb.auth);
  sb.auth.getSession = async () => {
    const result = await original();
    const networkProblem = !navigator.onLine || result.error?.name === 'AuthRetryableFetchError';
    if (result.data?.session || !networkProblem) return result;
    try {
      const session = JSON.parse(localStorage.getItem(sb.auth.storageKey));
      if (session?.user) return { data: { session }, error: null };
    } catch { /* نشست ذخیره‌شده‌ای نیست */ }
    return result;
  };
  sb.auth.onAuthStateChange((event) => { if (event === 'SIGNED_OUT') clearReadCache(); });
}
