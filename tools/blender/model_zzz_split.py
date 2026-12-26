"""Split the heavy models out of blender3d.js so the page opens before they download."""
import re, subprocess

RAW = 'https://raw.githubusercontent.com/samtqorve-lab/-/main/patches/'
src = open('patches/blender3d.js', encoding='utf-8').read()
core, *extra = src.split('\n;(function(){')
files = []
for i, body in enumerate(extra, 1):
    name = f'blender3d-{i}.js'
    with open('patches/' + name, 'w', encoding='utf-8') as f:
        f.write(';(function(){' + body)
    files.append(name)

BOOT = """
;(async function(){
for(const f of __FILES__){try{const r=await fetch('__RAW__'+f,{cache:'no-cache'});if(!r.ok)throw new Error(r.status);
 const s=document.createElement('script');s.textContent=await r.text();document.body.appendChild(s)}
 catch(e){console.warn(f,e);break}}
})();
"""
with open('patches/blender3d.js', 'w', encoding='utf-8') as f:
    f.write(core + BOOT.replace('__FILES__', str(files)).replace('__RAW__', RAW))
subprocess.run(['git', 'add', *['patches/' + n for n in files]], check=True)
