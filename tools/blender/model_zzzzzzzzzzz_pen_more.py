import os, sys, json, subprocess

if __name__ == '<run_path>':
    for s in ('layer', 'smos', 'nisar', 'faraday', 'bio', 'grace', 'swarm', 'mars', 'mine'):
        p = f'media/pres/{s}.webp'
        if not os.path.exists(p):
            subprocess.check_call([sys.executable, os.path.abspath('tools/blender/pen_more.py'), s])
        subprocess.run(['git', 'add', p], check=True)
    mp = 'patches/manifest.json'
    m = json.load(open(mp, encoding='utf-8'))
    if not any(x['id'] == 'presanim2' for x in m['scripts']):
        m['scripts'].append({'file': 'pres-anim2.js', 'id': 'presanim2'})
        json.dump(m, open(mp, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
