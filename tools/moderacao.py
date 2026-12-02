"""Aplica as decisões do painel à cópia pública do catálogo."""
import json
import sys
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen


def main(database):
    request = Request(
        "https://lwbqnvmagcplfheabcqp.supabase.co/rest/v1/rpc/listar_campanhas_ocultas",
        headers={"apikey": "sb_publishable__1jrNtYNIVBoCi-AoZrkBQ_fiWexkIf"},
    )
    try:
        with urlopen(request, timeout=15) as response:
            hidden = set(json.load(response))
    except HTTPError as error:
        if error.code == 404 and json.load(error).get("code") == "PGRST202":
            return  # Migração ainda não instalada.
        raise
    campaigns = json.loads(database.read_text())
    for campaign in campaigns:
        if campaign["id"] in hidden:
            campaign["hidden"] = True
    database.write_text(json.dumps(campaigns, ensure_ascii=False))


if __name__ == "__main__":
    main(Path(sys.argv[1]))
