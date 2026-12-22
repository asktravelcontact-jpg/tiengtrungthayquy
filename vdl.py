import json,os,base64,sys
sys.path.insert(0,os.path.dirname(__file__))
from vapi import get
DID="dpl_9Eq1n2Uyoikci9twZgprwipGqth4"; OUT=sys.argv[1]
tree=get(f"/v6/deployments/{DID}/files")
n=0
def walk(items,base):
    global n
    for it in items:
        p=os.path.join(base,it['name'])
        if it['type']=='directory': walk(it.get('children',[]),p)
        elif it['type']=='file':
            os.makedirs(os.path.dirname(p),exist_ok=True)
            b=get(f"/v7/deployments/{DID}/files/{it['uid']}",raw=True)
            try:
                j=json.loads(b); b=base64.b64decode(j['data'])
            except Exception: pass
            open(p,'wb').write(b); n+=1
walk(tree,OUT); print("files",n)
