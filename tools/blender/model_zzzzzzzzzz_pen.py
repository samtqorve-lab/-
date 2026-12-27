"""رندر انیمیشن‌های نفوذ به خاک؛ هر صحنه بلافاصله روی main ذخیره می‌شود."""
import os, sys, json, shutil, subprocess

PUB = '/tmp/pen_publish'
JOBS = [('pen_render.py', 'presanim', 'pres-anim.js', ('depth', 'wet', 'sand', 'insar')),
        ('pen_more.py', 'presanim2', 'pres-anim2.js', ('layer', 'smos', 'nisar', 'faraday', 'bio', 'grace', 'swarm', 'mars', 'mine')),
        ('pen_extra.py', 'presanim2', 'pres-anim2.js', ('rough', 'pol', 'thermal', 'field'))]
ROWS = [
    ('زبری سطح', 'rough', 'چپ: سطح صاف موج را آینه‌وار دور می‌کند؛ راست: سطح زبر بخشی را به سوی سنجنده پراکنده می‌کند.'),
    ('قطبش و', 'pol', 'زرد: قطبش اولیه در بازتاب سطح؛ سبز: قطبش تغییرکرده پس از پراکنش حجمی از سنگ‌ریزه‌ها.'),
    ('اینرسی حرارتی', 'thermal', 'سطح بالای دیوار مدفون روزها خنک‌تر (آبی) و شب‌ها گرم‌تر (قرمز) از اطراف است؛ اختلاف دما اغراق‌شده است.'),
    ('راستی‌آزمایی', 'field', 'ابتدا GPR مرز لایه را دنبال می‌کند، سپس گمانه جنس و عمق آن را تأیید می‌کند.')]

def git(*a, cwd=None, check=True):
    return subprocess.run(['git', *a], cwd=cwd, check=check).returncode

def latest():
    git('fetch', '-q', '--depth=1', 'origin', 'main')

def on_main(p):
    return git('cat-file', '-e', 'FETCH_HEAD:' + p, check=False) == 0

def publish(scene, out, sid, js):
    """در یک worktree جدا روی آخرین main ثبت می‌کند تا با اجراهای دیگر تداخل نکند."""
    for _ in range(5):
        latest()
        git('worktree', 'remove', '--force', PUB, check=False)
        git('worktree', 'add', '-q', '--detach', PUB, 'FETCH_HEAD')
        os.makedirs(f'{PUB}/media/pres', exist_ok=True)
        shutil.copy(out, f'{PUB}/media/pres/{scene}.webp')
        mp = f'{PUB}/patches/manifest.json'
        m = json.load(open(mp, encoding='utf-8'))
        if not any(x['id'] == sid for x in m['scripts']):
            m['scripts'].append({'file': js, 'id': sid})
            json.dump(m, open(mp, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        jp = f'{PUB}/patches/pres-anim2.js'
        src = open(jp, encoding='utf-8').read()
        if "'rough'" not in src:
            add = ''.join(f"['{a}','{b}','{c}'],\n" for a, b, c in ROWS)
            open(jp, 'w', encoding='utf-8').write(src.replace('const A=[\n', 'const A=[\n' + add, 1))
        git('add', 'media/pres', 'patches', cwd=PUB)
        if git('diff', '--cached', '--quiet', cwd=PUB, check=False) == 0:
            return
        git('-c', 'user.name=github-actions', '-c', 'user.email=github-actions@users.noreply.github.com',
            'commit', '-q', '-m', f'انیمیشن نفوذ به خاک: {scene}', cwd=PUB)
        if git('push', '-q', 'origin', 'HEAD:main', cwd=PUB, check=False) == 0:
            return
    raise SystemExit(f'push failed: {scene}')

if __name__ == '<run_path>':
    subprocess.check_call([sys.executable, '-m', 'pip', 'install', '-q', 'pillow'])
    for script, sid, js, scenes in JOBS:
        for s in scenes:
            p = f'media/pres/{s}.webp'
            latest()
            if os.path.exists(p) or on_main(p):
                continue
            subprocess.check_call([sys.executable, os.path.abspath('tools/blender/' + script), s])
            publish(s, p, sid, js)
            os.remove(p)
