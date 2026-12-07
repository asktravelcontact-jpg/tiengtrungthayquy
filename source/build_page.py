S='/private/tmp/claude-501/-Users-m2/41d50762-8507-4602-92b1-fa32c5587813/scratchpad'
d=open(f'{S}/build/data.json').read().replace('</','<\\/')
h=open(f'{S}/build/index.src.html').read().replace('/*DATA*/',d)
open(f'{S}/site/index.html','w').write(h); print(len(h))
