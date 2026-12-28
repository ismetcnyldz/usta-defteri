import os,sys,time,json,jwt,urllib.request,urllib.error
APP="6848999446"; MODE=os.environ.get("MODE","oku")
def tok():
    n=int(time.time())
    return jwt.encode({"iss":os.environ["ASC_ISSUER_ID"],"iat":n,"exp":n+900,"aud":"appstoreconnect-v1"},os.environ["ASC_KEY_P8"],algorithm="ES256",headers={"kid":os.environ["ASC_KEY_ID"]})
def call(m,p,b=None):
    r=urllib.request.Request("https://api.appstoreconnect.apple.com"+p,method=m,data=json.dumps(b).encode() if b else None,headers={"Authorization":"Bearer "+tok(),"Content-Type":"application/json"})
    try:
        with urllib.request.urlopen(r) as x:
            t=x.read(); return x.status,(json.loads(t) if t else {})
    except urllib.error.HTTPError as e:
        d=json.loads(e.read() or b"{}"); print("HATA",m,p.split("?")[0],e.code,json.dumps([(i.get("code"),i.get("detail")) for i in d.get("errors",[])],ensure_ascii=False)); return e.code,d
for ad,app in (("UstaDefteri","6848999446"),("Vakitbil","6850082775"),("YildizBahcesi","6850092620")):
    _,v=call("GET",f"/v1/apps/{app}/appStoreVersions?limit=5")
    for x in v.get("data",[]): print("SURUM",ad,x["attributes"]["versionString"],x["attributes"].get("appVersionState") or x["attributes"].get("appStoreState"),x["attributes"].get("releaseType"),x["attributes"].get("createdDate"))
    _,s=call("GET",f"/v1/reviewSubmissions?filter[app]={app}&limit=5")
    for x in s.get("data",[]): print("GONDERIM",ad,x["attributes"]["state"],x["attributes"].get("submittedDate"))
