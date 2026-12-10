"""Junta ao campaigns.json as campanhas aprovadas no painel (uma por arquivo em fila/)."""
import datetime as dt
import glob
import json
import os

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
CAMP = os.path.join(RAIZ, "campaigns.json")
NOVIDADES = os.path.join(RAIZ, "novidades.json")


def salvar(p, obj):
    with open(p, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=2)
        f.write("\n")


def main():
    arquivos = sorted(glob.glob(os.path.join(RAIZ, "fila", "*.json")))
    if not arquivos:
        return
    with open(CAMP, encoding="utf-8") as f:
        camp = json.load(f)
    ids = {c["id"] for c in camp}
    entrou = 0
    for arquivo in arquivos:
        with open(arquivo, encoding="utf-8") as f:
            row = json.load(f)
        if row["id"] not in ids:
            camp.insert(0, row)
            ids.add(row["id"])
            entrou += 1
            print("+", row["id"])
        os.remove(arquivo)
    if entrou:
        salvar(CAMP, camp)
        agora = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        salvar(NOVIDADES, {"atualizado": agora, "total": len(camp), "ultimo": camp[0]["id"]})


if __name__ == "__main__":
    main()
