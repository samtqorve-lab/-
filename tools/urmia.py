# Lake Urmia water area, September of each year, Sentinel-2 L2A (Earth Search, public)
import json, os
import numpy as np
from PIL import Image
from pystac_client import Client
from odc.stac import load

BBOX = [44.95, 36.95, 46.05, 38.35]
RES = 200
os.makedirs('media/urmia', exist_ok=True)
cat = Client.open('https://earth-search.aws.element84.com/v1')
out = []
for year in range(2019, 2027):
    items = list(cat.search(collections=['sentinel-2-l2a'], bbox=BBOX, datetime=f'{year}-09-01/{year}-09-30', query={'eo:cloud_cover': {'lt': 20}}).items())
    if not items:
        continue
    ds = load(items, bands=['red', 'green', 'blue', 'nir', 'swir16', 'scl'], bbox=BBOX, crs='EPSG:32638', resolution=RES, groupby='solar_day', resampling='nearest')
    bad = ds.scl.isin([0, 1, 3, 8, 9, 10]).values
    # remove the +1000 DN offset where the provider has not already done it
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
    r, g, b, n, s = med('red'), med('green'), med('blue'), med('nir'), med('swir16')
    valid = np.isfinite(g) & np.isfinite(s) & np.isfinite(n)
    # salt crust also has high MNDWI, but it is bright in red and NIR; water is dark there
    water = valid & ((g - s) / (g + s + 1e-6) > 0.1) & (s < 0.12) & (n < 0.2) & (r < 0.3)
    area = float(water.sum()) * RES * RES / 1e6
    rgb = np.nan_to_num(np.dstack([r, g, b]))
    rgb = (np.clip(rgb / 0.4, 0, 1) * 255).astype('uint8')
    rgb[water] = (0.35 * rgb[water] + 0.65 * np.array([0, 110, 255])).astype('uint8')
    img = Image.fromarray(rgb)
    img.thumbnail((700, 900))
    img.save(f'media/urmia/{year}.jpg', quality=82)
    out.append({'year': year, 'area_km2': round(area), 'scenes': len(items), 'valid_pct': round(float(valid.mean()) * 100, 1)})
    print(out[-1], flush=True)
json.dump(out, open('media/urmia/results.json', 'w'))
