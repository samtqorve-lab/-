"""Fixes for model_zzzz_pres.py; runs just before it (sorted order) on the CI checkout."""
import subprocess

def patch(path, pairs):
    s = open(path, encoding='utf-8').read()
    for a, b in pairs:
        s = s.replace(a, b)
    open(path, 'w', encoding='utf-8').write(s)
    subprocess.run(['git', 'add', path], check=True)

patch('tools/blender/model_zzzz_pres.py', [
    ('(-1.6, 0, 1.9)', '(-1.6, 0, 1.25)'),
    ('2.6 * math.sin(a), 1.6)', '2.6 * math.sin(a), .75)'),
    ('(0, 0, -.4), 50)', '(0, 0, .05), 48)'),
    ('media/scene', 'media/view'),
    # runpy.run_path replaces sys.argv[0], so detect it by module name
    ("elif os.path.basename(sys.argv[0]) == 'satellite_parts.py':", "elif __name__ == '<run_path>':"),
])
patch('patches/pres3d.js', [('/media/scene', '/media/view')])
