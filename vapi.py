import json,sys,urllib.request,os
A=os.path.expanduser("~/Library/Application Support/com.vercel.cli/auth.json")
T=json.load(open(A))['token']; TEAM="team_MgFipzON416msUCaImh6VQMS"
def get(p,raw=False):
    sep='&' if '?' in p else '?'
    r=urllib.request.urlopen(urllib.request.Request("https://api.vercel.com"+p+sep+"teamId="+TEAM,headers={"Authorization":"Bearer "+T}))
    b=r.read(); return b if raw else json.loads(b)
if __name__=="__main__":
    d=get("/v13/deployments/tiengtrungthayquy.vercel.app")
    print(d['id'],d.get('url'),d.get('source'),d.get('createdAt'),d.get('projectId'))
