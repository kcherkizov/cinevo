import json, os, urllib.request, urllib.error, pathlib, datetime
key=os.environ["KINOPOISK_API_KEY"].strip()
if not key: raise SystemExit("Missing API secret")
items={}
for kind in ("FILM","TV_SERIES"):
    for page in range(1,26):
        url=f"https://kinopoiskapiunofficial.tech/api/v2.2/films?order=NUM_VOTE&type={kind}&page={page}"
        req=urllib.request.Request(url,headers={"X-API-KEY":key,"Accept":"application/json"})
        try:
            with urllib.request.urlopen(req,timeout=30) as r:
                data=json.load(r)
        except urllib.error.HTTPError as e:
            print(f"Catalog request failed: HTTP {e.code}; type={kind}; page={page}", flush=True)
            raise SystemExit(1)
        if not data.get("items"): break
        for x in data.get("items",[]):
            name=x.get("nameRu") or x.get("nameOriginal") or x.get("nameEn")
            if not name or not x.get("kinopoiskId"): continue
            items[x["kinopoiskId"]]={"id":x["kinopoiskId"],"title":name,"type":"movie" if kind=="FILM" else "tv","year":x.get("year"),"genre":next((g["genre"] for g in x.get("genres",[]) if g.get("genre")),"Другое"),"rating":x.get("ratingKinopoisk"),"poster":x.get("posterUrlPreview") or x.get("posterUrl")}
if not items: raise SystemExit("Empty catalog; previous cache preserved")
pathlib.Path("catalog.json").write_text(json.dumps({"updated":datetime.datetime.now(datetime.timezone.utc).isoformat(),"items":list(items.values())},ensure_ascii=False,indent=2),encoding="utf-8")
print("Catalog entries:",len(items))
