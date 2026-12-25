"""Rewrite the size-adjusted system fallback faces in globals.css.

Not run by application builds. Requires fonttools==4.64.0 and brotli==1.2.0.
usage: python src/app/fonts/build-fallback-faces.py <folder with malgun.ttf, malgunbd.ttf,
       NotoSansKR-Regular.ttf, NotoSansKR-Bold.ttf> <plain text file with typical page text>

Until the web font arrives the page shows a system font. Malgun Gothic and Noto Sans CJK KR
are 6-16% wider than Pretendard, so lines broke differently and the page jumped (CLS) when the
web font replaced them. Each face below scales one character group of the installed font to the
average Pretendard width, weighted by how often the characters occur in the text file.
No font file is copied or served: src uses local() only, and a device without the font skips it.
"""
from collections import Counter
from pathlib import Path
import sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

HERE = Path(__file__).resolve().parent
CSS = HERE.parent / "globals.css"
START, END = "/* fallback-faces:start", "/* fallback-faces:end */"
FONTS = {
    "MSY Malgun": [("45 599", 400, "malgun.ttf", ["MalgunGothic", "Malgun Gothic"]),
                   ("600 930", 700, "malgunbd.ttf", ["MalgunGothicBold", "Malgun Gothic Bold"])],
    # Noto Sans KR and Noto Sans CJK KR share the same Hangul and Latin advance widths.
    "MSY Noto": [("45 599", 400, "NotoSansKR-Regular.ttf", ["NotoSansCJKkr-Regular", "Noto Sans CJK KR", "NotoSansKR-Regular"]),
                 ("600 930", 700, "NotoSansKR-Bold.ttf", ["NotoSansCJKkr-Bold", "Noto Sans CJK KR Bold", "NotoSansKR-Bold"])],
}
GROUPS = ["U+20", "U+B7", "U+2C,U+2E", "U+30-39", "U+41-5A,U+61-7A", "U+21-2B,U+2D,U+2F,U+3A-40,U+5B-60,U+7B-7E", "U+AC00-D7A3"]


def points(group):
    for part in group.split(","):
        first, _, last = part[2:].partition("-")
        yield from range(int(first, 16), int(last or first, 16) + 1)


def advance(font, point):
    return font["hmtx"][font.getBestCmap()[point]][0] / font["head"].unitsPerEm


folder, corpus = Path(sys.argv[1]), Counter(map(ord, Path(sys.argv[2]).read_text(encoding="utf-8")))
rules = []
for family, faces in FONTS.items():
    for weights, instance, filename, names in faces:
        web = instantiateVariableFont(TTFont(HERE / "PretendardVariable-subset.woff2"), {"wght": instance})
        system = TTFont(folder / filename)
        ascent, descent = (value / web["head"].unitsPerEm for value in (web["hhea"].ascent, -web["hhea"].descent))
        for group in GROUPS:
            used = [p for p in points(group) if corpus[p] and p in web.getBestCmap() and p in system.getBestCmap()]
            # All Hangul syllables share one advance width; sampling keeps this fast.
            used = used[:20] if group.startswith("U+AC00") else used
            ratio = sum(corpus[p] * advance(web, p) for p in used) / sum(corpus[p] * advance(system, p) for p in used)
            percent = round(ratio * 100, 1)
            rules.append(f'@font-face {{ font-family: "{family}"; src: {", ".join(f"local({chr(34)}{n}{chr(34)})" for n in names)}; font-weight: {weights}; '
                         f"size-adjust: {percent}%; ascent-override: {ascent / percent * 1e4:.1f}%; descent-override: {descent / percent * 1e4:.1f}%; unicode-range: {group}; }}")
raw = CSS.read_bytes().decode("utf-8")
newline = "\r\n" if "\r\n" in raw else "\n"
text = raw.replace("\r\n", "\n")
head, rest = text.split(START, 1)
note, rest = rest.split("*/", 1)
_, tail = rest.split(END, 1)
CSS.write_bytes((head + START + note + "*/\n" + "\n".join(rules) + "\n" + END + tail).replace("\n", newline).encode("utf-8"))
print(len(rules), "faces")
