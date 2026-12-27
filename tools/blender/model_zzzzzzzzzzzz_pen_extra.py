import os, sys, subprocess

if __name__ == '<run_path>':
    for s in ('rough', 'pol', 'thermal', 'field'):
        p = f'media/pres/{s}.webp'
        if not os.path.exists(p):
            subprocess.check_call([sys.executable, os.path.abspath('tools/blender/pen_extra.py'), s])
        subprocess.run(['git', 'add', p], check=True)
    js = 'patches/pres-anim2.js'
    src = open(js, encoding='utf-8').read()
    if "'rough'" not in src:
        rows = [
            ('زبری سطح', 'rough', 'چپ: سطح صاف موج را آینه‌وار دور می‌کند؛ راست: سطح زبر بخشی را به سوی سنجنده پراکنده می‌کند.'),
            ('قطبش و', 'pol', 'زرد: قطبش اولیه در بازتاب سطح؛ سبز: قطبش تغییرکرده پس از پراکنش حجمی از سنگ‌ریزه‌ها.'),
            ('اینرسی حرارتی', 'thermal', 'سطح بالای دیوار مدفون روزها خنک‌تر (آبی) و شب‌ها گرم‌تر (قرمز) از اطراف است؛ اختلاف دما اغراق‌شده است.'),
            ('راستی‌آزمایی', 'field', 'ابتدا GPR مرز لایه را دنبال می‌کند، سپس گمانه جنس و عمق آن را تأیید می‌کند.')]
        add = ''.join(f"['{a}','{b}','{c}'],\n" for a, b, c in rows)
        assert 'const A=[\n' in src
        open(js, 'w', encoding='utf-8').write(src.replace('const A=[\n', 'const A=[\n' + add, 1))
    subprocess.run(['git', 'add', js], check=True)
