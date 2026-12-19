"""Einmalig: Farben der übernommenen Gutenberg-Module in den Ratgeber-Artikeln
auf die Farbwelt des Seitendesigns (Variante C) abbilden. Struktur bleibt unverändert.
Aufruf: python3 tools/ratgeber-farben.py src/content/de/ratgeber/*.html
"""
import re, sys

GREEN, DARK, INK, MUTED, LINE = "#465b48", "#344338", "#343b31", "#5a6258", "#c8c5b9"
BEIGE, SAND, PAPER = "#f3eee5", "#e6e0d5", "#faf7f1"
HEX = {
    # Markenblau und Blautöne -> Grün
    "#1083b2": GREEN, "#075777": DARK, "#075d80": DARK, "#075e82": DARK, "#075c80": DARK,
    "#075b7f": DARK, "#075b7d": DARK, "#123c50": DARK, "#123b50": DARK, "#17323f": DARK,
    # Rot -> dunkles Grün, Hellgrün -> Linienton
    "#ee1f27": DARK, "#81b640": LINE, "#416d26": GREEN, "#17210f": "#19221b",
    # Schrift
    "#5d5b5c": MUTED, "#252525": INK, "#222": INK, "#494949": INK, "#1f2a30": INK, "#222b30": INK,
    # helle Flächen
    "#d7e2e7": SAND, "#d9e2e6": SAND, "#d8e6ec": SAND, "#dce6d7": SAND, "#dbe5de": SAND,
    "#eef7fb": PAPER, "#f4f8fa": PAPER, "#f7fbfd": PAPER, "#f5fbfd": PAPER, "#f4f9fc": PAPER,
    "#f7f9f9": PAPER, "#fff3f3": PAPER, "#f6faf3": PAPER, "#f7faf5": PAPER, "#f5f9f2": PAPER,
}
RGB = {
    (16, 131, 178): (70, 91, 72), (238, 31, 39): (52, 67, 56), (129, 182, 64): (200, 197, 185),
    (9, 99, 135): (52, 67, 56), (7, 92, 128): (52, 67, 56), (10, 91, 127): (52, 67, 56),
    (10, 80, 120): (52, 67, 56), (10, 70, 100): (52, 67, 56), (0, 84, 122): (52, 67, 56),
    (16, 83, 111): (52, 67, 56), (16, 53, 70): (52, 67, 56), (25, 55, 72): (52, 67, 56),
}

def hexrep(m):
    v = m.group(0).lower()
    return HEX.get(v, m.group(0))

def rgbrep(m):
    nums = tuple(int(x) for x in m.group(2).split(","))
    if nums in RGB:
        return f"{m.group(1)}({', '.join(map(str, RGB[nums]))}{m.group(3)}"
    return m.group(0)

for f in sys.argv[1:]:
    s = open(f, encoding="utf8").read()
    head, sep, body = s.partition("\n---\n")  # Frontmatter unberührt
    if not sep:
        continue
    _, sep2, rest = body.partition("---\n") if False else ("", "", body)
    body = re.sub(r"#[0-9a-fA-F]{3,6}\b", hexrep, body)
    body = re.sub(r"(rgba?)\(\s*(\d+\s*,\s*\d+\s*,\s*\d+)(\s*[,)])", lambda m: rgbrep(type("M", (), {"group": lambda self, i: [m.group(0), m.group(1), m.group(2).replace(" ", ""), m.group(3)][i]})()), body)
    open(f, "w", encoding="utf8").write(head + sep + body)
