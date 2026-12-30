# Burn severity (dNBR), Marivan fire, August 2023, Sentinel-2 L2A
import json, os
import numpy as np
from PIL import Image
from pystac_client import Client
from odc.stac import load

BBOX = [45.95, 35.35, 46.45, 35.75]
RES = 40
os.makedirs('media/fire', exist_ok=True)
cat = Client.open('https://earth-search.aws.element84.com/v1')

def composite(period):
    items = list(cat.search(collections=['sentinel-2-l2a'], bbox=BBOX, datetime=period, query={'eo:cloud_cover': {'lt': 20}}).items())
    ds = load(items, bands=['red', 'green', 'blue', 'nir08', 'swir22', 'scl'], bbox=BBOX, crs='EPSG:32638', resolution=RES, groupby='solar_day', resampling='nearest')
    bad = ds.scl.isin([0, 1, 3, 6, 8, 9, 10]).values
    shift = {}
    for it in items:
        p = it.properties
        need = float(p.get('s2:processing_baseline', '0')) >= 4 and not p.get('earthsearch:boa_offset_applied', False)
        shift[str(it.datetime.date())] = 1000 if need else 0
    off = np.array([shift.get(str(t)[:10], 0) for t in ds.time.values])[:, None, None]
    out = {}
    for name in ['red', 'green', 'blue', 'nir08', 'swir22']:
        a = ds[name].values.astype('float32')
        a[(a == 0) | bad] = np.nan
        out[name] = np.nanmedian(np.clip((a - off) / 10000.0, 0, 1.5), axis=0)
    return out

pre = composite('2023-07-01/2023-08-02')
post = composite('2023-08-12/2023-09-10')
nbr = lambda d: (d['nir08'] - d['swir22']) / (d['nir08'] + d['swir22'] + 1e-6)
d = nbr(pre) - nbr(post)
veg = (pre['nir08'] - pre['red']) / (pre['nir08'] + pre['red'] + 1e-6) > 0.25
valid = np.isfinite(d)

def picture(c):
    rgb = np.nan_to_num(np.dstack([c['red'], c['green'], c['blue']]))
    return (np.clip(rgb / 0.3, 0, 1) * 255).astype('uint8')

def save(a, name):
    img = Image.fromarray(a)
    img.thumbnail((900, 900))
    img.save(f'media/fire/{name}.jpg', quality=82)

save(picture(pre), 'pre')
save(picture(post), 'post')
m = picture(post)
classes = []
for label, lo, hi, color in [('کم', 0.1, 0.27, (255, 220, 0)), ('متوسط', 0.27, 0.66, (255, 120, 0)), ('شدید', 0.66, 9, (200, 0, 0))]:
    sel = valid & veg & (d >= lo) & (d < hi)
    m[sel] = color
    classes.append({'label': label, 'ha': round(float(sel.sum()) * RES * RES / 1e4)})
save(m, 'map')
json.dump({'classes': classes, 'valid_pct': round(float(valid.mean()) * 100, 1)}, open('media/fire/results.json', 'w'), ensure_ascii=False)
print(classes)
