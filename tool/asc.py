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
def durum():
    _,v=call("GET",f"/v1/apps/{APP}/appStoreVersions?filter[versionString]=1.1&filter[platform]=IOS"); v=v["data"][0]
    print("SURUM",v["id"],v["attributes"].get("appVersionState") or v["attributes"].get("appStoreState"),v["attributes"].get("releaseType"))
    _,b=call("GET",f"/v1/appStoreVersions/{v['id']}/build"); b=b.get("data"); print("SECILI BUILD",b and b["attributes"]["version"])
    _,n=call("GET",f"/v1/builds?filter[app]={APP}&filter[version]=8&filter[preReleaseVersion.version]=1.1"); n=n["data"][0]
    print("BUILD 8",n["id"],n["attributes"]["processingState"],"expired",n["attributes"]["expired"],"enc",n["attributes"].get("usesNonExemptEncryption"))
    _,d=call("GET",f"/v1/appStoreVersions/{v['id']}/appStoreReviewDetail"); d=d["data"]; print("NOT UZUNLUK",len(d["attributes"].get("notes") or ""),"demo",d["attributes"].get("demoAccountRequired"))
    _,s=call("GET",f"/v1/reviewSubmissions?filter[app]={APP}&filter[platform]=IOS&limit=20")
    for x in s["data"]: print("GONDERIM",x["id"],x["attributes"]["state"],x["attributes"].get("submittedDate"))
    a=[x for x in s["data"] if x["attributes"]["state"]=="UNRESOLVED_ISSUES"]
    for x in a:
        _,i=call("GET",f"/v1/reviewSubmissions/{x['id']}/items?limit=50")
        for k in i.get("data",[]): print("  OGE",k["id"],k["attributes"].get("state"))
    return v,b,n,d,a
v,b,n,d,a=durum()
