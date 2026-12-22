import json, hashlib, subprocess, os, sys
from concurrent.futures import ThreadPoolExecutor
HERE = '/private/tmp/claude-501/s/718763277893/scratchpad/gr/'
OUT = HERE + 'audio/'; os.makedirs(OUT, exist_ok=True)
need = json.load(open(HERE + 'need.json'))
def job(item):
    k, txt = item
    fid = hashlib.md5(k.encode()).hexdigest()[:10]
    fn = OUT + fid + '.m4a'
    if not os.path.exists(fn):
        subprocess.run(['say', '-v', 'Meijia', '-o', fn, '--file-format=m4af', '--data-format=aac@22050', txt.replace('KTV', 'K T V')], check=True)
    return k, fid
with ThreadPoolExecutor(6) as ex:
    res = dict(ex.map(job, need.items()))
json.dump(res, open(HERE + 'aud_new.json', 'w'), ensure_ascii=False)
print(len(res))
