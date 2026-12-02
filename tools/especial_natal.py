"""Inclui as capas da coleção e marca os links que abrem a partir do especial."""
import html
import json
import re
import sys
from pathlib import Path

LINK = re.compile(r'(<a (?:class="campaign" )?href=")(/(?:en/|es/)?c/([\w-]+)/)(">)(\n?)')


def main(database, special):
    campaigns = {item["id"]: item for item in json.loads(database.read_text())}
    page = special / "index.html"

    def decorate(match):
        start, path, slug, end, newline = match.groups()
        link = f"{start}{path}?from=christmas{end}{newline}"
        if 'class="campaign"' not in start:
            return link

        local = f"thumbs/{slug}.webp"
        campaign = campaigns[slug]
        if (special / local).is_file():
            image = local
        elif campaign.get("image"):
            image = campaign["image"]
        elif campaign.get("yt"):
            image = f"https://i.ytimg.com/vi/{campaign['yt'][0]}/hqdefault.jpg"
        elif campaign.get("vimeo"):
            image = f"https://vumbnail.com/{campaign['vimeo'][0]}_large.jpg"
        else:
            image = "/logo-poster.jpg"

        return (f'{link}<img class="campaign-thumb" src="{html.escape(image, quote=True)}" '
                'alt="" width="480" height="270" loading="lazy" decoding="async">\n')

    hidden = {slug for slug, campaign in campaigns.items() if campaign.get("hidden")}
    text = re.sub(
        r'<a (?:class="campaign" )?href="/(?:en/|es/)?c/([\w-]+)/">.*?</a>\n?',
        lambda match: "" if match[1] in hidden else match[0],
        page.read_text(),
        flags=re.S,
    )
    count = text.count('<a class="campaign"')
    text = re.sub(r">\d+ campaigns</output>", f">{count} campaigns</output>", text)
    page.write_text(LINK.sub(decorate, text))


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]))
