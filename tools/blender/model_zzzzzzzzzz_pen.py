"""رندر انیمیشن‌های ارائهٔ نفوذ به خاک (فقط فایل‌های ناموجود) و فعال‌سازی وصله."""
import os, sys, json, subprocess

if __name__ == '<run_path>':
    subprocess.check_call([sys.executable, '-m', 'pip', 'install', '-q', 'pillow'])
    for s in ('depth', 'wet', 'sand', 'insar'):
        p = f'media/pres/{s}.webp'
        if not os.path.exists(p):
            subprocess.check_call([sys.executable, os.path.abspath('tools/blender/pen_render.py'), s])
        subprocess.run(['git', 'add', p], check=True)
    mp = 'patches/manifest.json'
    m = json.load(open(mp, encoding='utf-8'))
    if not any(x['id'] == 'presanim' for x in m['scripts']):
        m['scripts'].append({'file': 'pres-anim.js', 'id': 'presanim'})
        json.dump(m, open(mp, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
