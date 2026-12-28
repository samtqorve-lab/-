"""Framing fixes for chapters 7, 14, 16; runs before ..._real3.py"""
import subprocess
p = 'tools/blender/model_zzzzzzzzzzzzzzzz_real3.py'
s = open(p, encoding='utf-8').read()
for a, b in (
    ('pulse = beam((.2, .8, 1), .03)\n', 'pulse = beam((.2, .8, 1), .03); cam = ((0, -11, 6.5), (0, 0, 1.1), 40)\n'),
    ('cam = ((0, -11, 4.5), (0, 0, 1.3), 48)', 'cam = ((0, -11, 4.5), (0, 0, 1.9), 42)'),
    ('d = drone(); blocks.sort(', 'box((8, 6, .1), (0, 0, -1.3), ms[4]); d = drone(); blocks.sort('),
):
    if b not in s:
        s = s.replace(a, b)
open(p, 'w', encoding='utf-8').write(s)
subprocess.run(['git', 'add', p], check=False)
