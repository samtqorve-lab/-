# Vegetation and moisture indices, Dehgolan plain, 2026, Sentinel-2 L2A
import json, os, calendar
import numpy as np
from PIL import Image
from pystac_client import Client
from odc.stac import load

BBOX = [47.20, 35.15, 47.60, 35.42]
RES = 40
os.makedirs('media/crop', exist_ok=True)
cat = Client.open('https://earth-search.aws.element84.com/v1')
months, ndvi, ndmi, rgbs = [], [], [], {}
for m in range(4, 10):
    period = f'2026-{m:02d}-01/2026-{m:02d}-{calendar.monthrange(2026, m)[1]}'
    items = list(cat.search(collections=['sentinel-2-l2a'], bbox=BBOX, datetime=period, query={'eo:cloud_cover': {'lt': 40}}).items())
    if not items:
        continue
    ds = load(items, bands=['red', 'green', 'blue', 'nir08', 'swir16', 'scl'], bbox=BBOX, crs='EPSG:32638', resolution=RES, groupby='solar_day', resampling='nearest')
    bad = ds.scl.isin([0, 1, 3, 6, 8, 9, 10]).values
    shift = {}
    for it in items:
        p = it.properties
        need = float(p.get('s2:processing_baseline', '0')) >= 4 and not p.get('earthsearch:boa_offset_applied', False)
        shift[str(it.datetime.date())] = 1000 if need else 0
    off = np.array([shift.get(str(t)[:10], 0) for t in ds.time.values])[:, None, None]
    def med(name):
        a = ds[name].values.astype('float32')
        a[(a == 0) | bad] = np.nan
        return np.nanmedian(np.clip((a - off) / 10000.0, 0, 1.5), axis=0)
    r, g, b, n, s = [med(x) for x in ['red', 'green', 'blue', 'nir08', 'swir16']]
    months.append(m)
    ndvi.append((n - r) / (n + r + 1e-6))
    ndmi.append((n - s) / (n + s + 1e-6))
    rgbs[m] = (np.clip(np.nan_to_num(np.dstack([r, g, b])) / 0.3, 0, 1) * 255).astype('uint8')

crop = np.nanmax(np.stack(ndvi), axis=0) > 0.5

def save(a, name):
    img = Image.fromarray(a)
    img.thumbnail((900, 900))
    img.save(f'media/crop/{name}.jpg', quality=82)

k = months.index(7)
save(rgbs[7], 'rgb')
m = rgbs[7].copy()
green = crop & (ndvi[k] > 0.4)
classes = []
for label, lo, hi, color in [('رطوبت کم', -9, 0.1, (220, 40, 30)), ('رطوبت متوسط', 0.1, 0.25, (250, 200, 0)), ('رطوبت بیشتر', 0.25, 9, (0, 110, 255))]:
    sel = green & (ndmi[k] >= lo) & (ndmi[k] < hi)
    m[sel] = color
    classes.append({'label': label, 'ha': round(float(sel.sum()) * RES * RES / 1e4)})
save(m, 'map')
mean = lambda a: round(float(np.nanmean(a[crop])), 2)
json.dump({'series': [{'month': mm, 'ndvi': mean(v), 'ndmi': mean(w)} for mm, v, w in zip(months, ndvi, ndmi)], 'classes': classes, 'crop_ha': round(float(crop.sum()) * RES * RES / 1e4)}, open('media/crop/results.json', 'w'), ensure_ascii=False)
print(classes)
