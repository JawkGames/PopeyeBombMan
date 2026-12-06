#!/usr/bin/env python3
"""levels/campaign.json (kaynak) -> levels/index.json (dünyalar + bölüm başlıkları) + levels/stages/L<id>.json, B<dünya>.json
Oyun açılışta sadece küçük index.json'u indirir; her bölüm girilirken (bir sonraki önceden) ayrı dosyadan gelir.
Kullanım: python3 tools/bolumleri_bol.py   (campaign.json her değiştiğinde çalıştır)"""
import json, os

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
c = json.load(open(os.path.join(KOK, "levels/campaign.json"), encoding="utf-8"))
out = os.path.join(KOK, "levels/stages")
os.makedirs(out, exist_ok=True)

def yaz(path, data):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))

index = {k: v for k, v in c.items() if k not in ("levels", "bonusStages")}
index["levels"] = [{"id": l["id"], "world": l["world"], "stage": l["stage"], "title": l["title"]} for l in c["levels"]]
index["bonusStages"] = [{"id": b["id"], "world": b["world"], "afterLevel": b.get("afterLevel"), "title": b["title"]} for b in c["bonusStages"]]
yaz(os.path.join(KOK, "levels/index.json"), index)
for l in c["levels"]:
    yaz(os.path.join(out, f"L{l['id']}.json"), l)
for b in c["bonusStages"]:
    yaz(os.path.join(out, f"B{b['world']}.json"), b)
print("index.json +", len(c["levels"]), "bölüm +", len(c["bonusStages"]), "bonus")
