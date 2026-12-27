"""Course part 2 stills: media/course/c{8..13}_{step}.webp (missing only)."""
import os, sys, math, random, subprocess
base = open('tools/blender/model_zzzzzz_course.py', encoding='utf-8').read()
SCENES = '''
    if c == 8:
        ground((green, soil, green))
        for i in range(36):
            box((.35, .35, random.uniform(.15, .7)), (random.uniform(-2.6, 2.6), random.uniform(-.9, .9), .2), town if k == 2 else soil)
        if k < 2:
            for x in (-1.8, 0, 1.8):
                sat((x, 0, 2.8), .3)
                for dx in (-1.2, 1.2): line((x, 0, 2.7), (x + dx, 0, 0), .008, sunm)
        if k >= 1:
            for _ in range(400): ball(.025, (random.uniform(-2.8, 2.8), random.uniform(-1, 1), random.uniform(0, .8)), blue, seg=6)
        if k == 2:
            for x in (-2.6, 2.6):
                for y in (-.9, .9): ball(.13, (x, y, .15), red)
    elif c == 9:
        for i in range(20):
            for j in range(20):
                x, y = -1.9 + i * .2, -1.9 + j * .2
                if k == 0: x, y = x + .25 * y + .15 * math.sin(y * 3), y + .12 * math.sin(x * 2)
                box((.19, .19, .12), (x, y, 0), water if 8 <= j <= 10 else soil if i < 7 else green)
        if k == 1:
            for x in (-2, 2):
                for y in (-2, 2): cyl(.07, 0, .5, (x, y, .3), red)
        if k < 2:
            for _ in range(250): ball(.03, (random.uniform(-2, 2), random.uniform(-2, 2), random.uniform(.3, 1)), mat((.7, .8, 1), alpha=.5), seg=6)
    elif c == 10:
        n = 6 if k == 0 else 28
        for i in range(n):
            box((3, 2.4, 1.8 / n * (.5 if k == 0 else .85)), (-.6, 0, i * 2.1 / n), cols[i * 6 // n])
        if k == 2:
            pts = [(1.6 + i * .2, -1.2, .4 + h) for i, h in enumerate((.1, .2, .4, .2, .1, .9, 1.4, 1.5, 1.3, .8))]
            for a, b in zip(pts, pts[1:]): line(a, b, .03, sunm)
    elif c == 11:
        for i in range(20):
            for j in range(20):
                old = i < 7 and j < 9
                new = not old and i < 13 and j < 13
                m = town if old or (new and k == 1) else green
                h = .35 if m is town else .1
                if new and k == 2: m, h = red, .4
                box((.19, .19, h), (-1.9 + i * .2, -1.9 + j * .2, h / 2), m)
    elif c == 12:
        if k < 2:
            for m, ctr in ((green, (-1.5, 0, 1.6)), (water, (1.4, 0, .5)), (soil, (.6, 0, 2.2))):
                for _ in range(70): ball(.07, tuple(v + random.gauss(0, .25) for v in ctr), m, seg=8)
            if k == 1:
                line((-1.4, 0, 0), (.1, 0, 3), .03, sunm); line((-.3, 0, 1.4), (2.6, 0, 1.8), .03, sunm)
        else:
            layers = [[(x, 0, .3 + z * .5) for z in range(n)] for x, n in ((-2.4, 6), (-.8, 4), (.8, 4), (2.4, 3))]
            for a, b in zip(layers, layers[1:]):
                for p in a:
                    for q in b: line(p, q, .006, blue)
            for l in layers:
                for p in l: ball(.17, p, sunm)
    elif c == 13:
        if k == 0:
            for i in range(7, 0, -1):
                o = ring(i * .3, .15, soil if i % 2 else town); o.location = (0, 0, i * .22)
        else:
            for i in range(20):
                for j in range(20):
                    x, y = -1.9 + i * .2, -1.9 + j * .2
                    r = math.hypot(x, y * 1.5)
                    if k == 1:
                        m = green if math.hypot(x - .5, y) > 1.1 else soil if r % .5 > .2 else sunm
                    else:
                        m = water if r < 1.3 else soil if r < 1.7 else green
                    box((.19, .19, .1 if m is water else .2), (x, y, 0), m)
        cam = ((0, -8, 6.5), (0, 0, .4), 48)
    camera(*cam)'''
start, end = base.index('    if c == 0:'), base.index('    camera(*cam)')
code = base[:start] + SCENES.lstrip('\n') + base[end + len('    camera(*cam)'):]
code = code.split('\ndef driver')[0]
g = {'__name__': 'course_base'}
exec(code, g)

def driver():
    for c in range(8, 14):
        for k in range(3):
            p = f'media/course/c{c}_{k}.webp'
            if not os.path.exists(p):
                subprocess.check_call([sys.executable, os.path.abspath('tools/blender/model_zzzzzzz_course2.py'), str(c), str(k)])
            subprocess.run(['git', 'add', p], check=True)

if __name__ == '<run_path>':
    driver()
elif __name__ == '__main__' and sys.argv[-1].isdigit():
    g['render'](int(sys.argv[-2]), int(sys.argv[-1]))
