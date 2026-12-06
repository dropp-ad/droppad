"""Aplica as decisões do painel à cópia pública do catálogo.

Se o Supabase não responder, a publicação segue sem marcar nada: o site também esconde as
campanhas ocultas direto no navegador (moderacao-publica.js), então uma falha aqui nunca deve
impedir que o site seja publicado.
"""
import json
import sys
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


def ocultas():
    request = Request(
        "https://lwbqnvmagcplfheabcqp.supabase.co/rest/v1/rpc/listar_campanhas_ocultas",
        headers={"apikey": "sb_publishable__1jrNtYNIVBoCi-AoZrkBQ_fiWexkIf"},
    )
    for tentativa in range(3):
        try:
            with urlopen(request, timeout=15) as response:
                ids = json.load(response)
            if isinstance(ids, list):
                return {i for i in ids if isinstance(i, str)}
            print("moderação: resposta inesperada; publicando sem ela", file=sys.stderr)
            return set()
        except HTTPError as error:
            if error.code == 404:
                return set()  # migração ainda não instalada
            print("moderação: HTTP %s (tentativa %d)" % (error.code, tentativa + 1), file=sys.stderr)
        except (URLError, TimeoutError, OSError, ValueError) as error:
            print("moderação: %s (tentativa %d)" % (error, tentativa + 1), file=sys.stderr)
    print("moderação indisponível; publicando sem ela (o navegador ainda esconde as ocultas)", file=sys.stderr)
    return set()


def main(database):
    hidden = ocultas()
    if not hidden:
        return
    campaigns = json.loads(database.read_text(encoding="utf-8"))
    for campaign in campaigns:
        if campaign.get("id") in hidden:
            campaign["hidden"] = True
    database.write_text(json.dumps(campaigns, ensure_ascii=False), encoding="utf-8")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
