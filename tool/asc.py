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
NOTE="""

UPDATE FOR BUILD 1.1 (8) - Guideline 2.1(b)
The app now retries loading the subscriptions several times and, if needed, requests them directly from the App Store. We tested this build with TestFlight on an iPhone: the monthly subscription loads and the App Store subscription window opens with its price. The Paid Apps Agreement is active, and both products (net.ustadefteri.aylik, net.ustadefteri.yillik) are available in all countries and regions.
To find them: sign in with the demo account, open Settings (gear icon), scroll to "Üyeliğim" (My membership), then tap "Aylık abone ol" (monthly) or "Yıllık abone ol" (yearly).
If they still do not load, please send us a screenshot of the message. It now includes an error code."""
def need(r,ad):
    if r[0]>=300: print("HATA durdu:",ad); sys.exit(1)
    print("TAMAM",ad)
if MODE=="gonder":
    assert len(a)==1 and n["attributes"]["processingState"]=="VALID"
    if not b or b["id"]!=n["id"]:
        need(call("PATCH",f"/v1/appStoreVersions/{v['id']}/relationships/build",{"data":{"type":"builds","id":n["id"]}}),"build 8 secildi")
    old=d["attributes"].get("notes") or ""
    if "BUILD 1.1 (8)" not in old:
        assert len(old+NOTE)<=4000
        need(call("PATCH",f"/v1/appStoreReviewDetails/{d['id']}",{"data":{"type":"appStoreReviewDetails","id":d["id"],"attributes":{"notes":old+NOTE}}}),"not eklendi")
    sid=a[0]["id"]; _,i=call("GET",f"/v1/reviewSubmissions/{sid}/items?limit=50")
    assert len(i["data"])==4
    for k in i["data"]:
        if k["attributes"]["state"]=="REJECTED":
            need(call("PATCH",f"/v1/reviewSubmissionItems/{k['id']}",{"data":{"type":"reviewSubmissionItems","id":k["id"],"attributes":{"resolved":True}}}),"oge cozuldu")
    need(call("PATCH",f"/v1/reviewSubmissions/{sid}",{"data":{"type":"reviewSubmissions","id":sid,"attributes":{"submitted":True}}}),"incelemeye gonderildi")
    time.sleep(8); durum()
    for k in call("GET",f"/v1/reviewSubmissions/{sid}/items?limit=50")[1].get("data",[]): print("  OGE",k["id"][-8:],k["attributes"]["state"])
