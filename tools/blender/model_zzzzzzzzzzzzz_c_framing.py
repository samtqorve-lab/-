"""Camera fix for eye scenes 6 and 7; re-renders them once if they were made with the old cameras."""
import os, subprocess

p = 'tools/blender/model_zzzzzzzzzzzzz_eye.py'
s = open(p, encoding='utf-8').read()
new = s.replace('((0, -7.5, 8), (0, .4, 0), 45)', '((0, -9, 11), (0, -.35, 0), 45)')
new = new.replace('((0, -3.5, 11), (0, -.1, 0), 55)', '((0, -4.2, 13), (0, -.45, 0), 52)')
if new != s:
    open(p, 'w', encoding='utf-8').write(new)
    subprocess.run(['git', 'add', p], check=True)
    for i in (6, 7):
        if os.path.exists(f'media/eye{i}.webp'):
            os.remove(f'media/eye{i}.webp')
