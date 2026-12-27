"""Course part 3 stills: media/course/c{14..17}_{step}.webp (missing only)."""
import os, sys, math, random, subprocess
base = open('tools/blender/model_zzzzzz_course.py', encoding='utf-8').read()
SCENES = '''
    def grid(f):
        for i in range(20):
            for j in range(20):
                x, y = -1.9 + i * .2, -1.9 + j * .2
                m, h = f(x, y)
                box((.19, .19, h), (x, y, h / 2), m)
    if c == 14:
        wet = lambda x, y: math.hypot(x + .5, y) < 1
        if k < 2:
            grid(lambda x, y: ((blue if wet(x, y) else red) if k == 1 else soil, .15))
            for i in range(5):
                for j in range(3):
                    for z in range(1, 4): ball(.03, (-1.6 + i * .8, -1 + j, .15 + z * .3), sunm, seg=6)
        else:
            for i in range(3):
                for j in range(3):
                    box((1.25, 1.25, .2), (-1.3 + i * 1.3, -1.3 + j * 1.3, .1), (blue, red, sunm)[(i + j) % 3])
        sat((0, 0, 2.6))
    elif c == 15:
        h = lambda x: .12 * math.sin(x * 2)
        for i in range(36):
            x = -2.6 + i * .15
            box((.14, 1.6, .5 + h(x)), (x, 0, (.5 + h(x)) / 2), water)
        sat((0, 0, 3)); line((0, 0, 2.7), (0, 0, .55), .025, sunm)
        if k >= 1: line((-2.8, 0, 3), (2.8, 0, 3), .012, blue); line((.5, 0, 3), (.5, 0, 0), .012, red)
        if k == 2:
            for dz, m in ((.85, green), (1.1, red)):
                for i in range(35): line((-2.6 + i * .15, -.9, dz + h(i * .15)), (-2.45 + i * .15, -.9, dz + h(i * .15 + .15)), .02, m)
    elif c == 16:
        if k < 2:
            ground()
            for z, m in ((.6, blue), (1.3, mat((.8, .8, .85))), (2, sunm)):
                for _ in range(70): ball(.05, (random.uniform(-2.8, 2.8), random.uniform(-1, 1), z + random.gauss(0, .1)), m, seg=6)
            if k == 1: sat((0, 0, 3)); line((0, 0, 2.8), (0, 0, 0), .025, red)
        else:
            grid(lambda x, y: ((green if math.hypot(x, y) < .7 else blue) if x < .8 else red, .15))
    else:
        town_at = lambda x, y: x > .5 and y > .3
        river = lambda x, y: abs(y - math.sin(x * 1.5) * .6) < .25
        def land(x, y):
            if k == 0:
                edge = abs(max(abs(x), abs(y)) - 1.3) < .1
                return (red, .35) if edge else (water if river(x, y) else town if town_at(x, y) else green, .12)
            if k == 1:
                v = 0 if river(x, y) else .15 if town_at(x, y) else .5 + .3 * math.sin(x * 2) * math.cos(y * 2)
                return mat((1 - v, .1 + v, .05), emit=.6), .1 + v * .5
            return (blue if river(x, y) else red if town_at(x, y) else green), .15
        grid(land)
        cam = ((0, -8, 6.5), (0, 0, .2), 48)
    camera(*cam)'''
start, end = base.index('    if c == 0:'), base.index('    camera(*cam)')
code = base[:start] + SCENES.lstrip('\n') + base[end + len('    camera(*cam)'):]
g = {'__name__': 'course_base'}
exec(code.split('\ndef driver')[0], g)

def driver():
    for c in range(14, 18):
        for k in range(3):
            p = f'media/course/c{c}_{k}.webp'
            if not os.path.exists(p):
                subprocess.check_call([sys.executable, os.path.abspath('tools/blender/model_zzzzzzzz_course3.py'), str(c), str(k)])
            subprocess.run(['git', 'add', p], check=True)

if __name__ == '<run_path>':
    driver()
elif __name__ == '__main__' and sys.argv[-1].isdigit():
    g['render'](int(sys.argv[-2]), int(sys.argv[-1]))
