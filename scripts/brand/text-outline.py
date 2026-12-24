"""Turn text into SVG outlines with the site's own font (Pretendard Variable subset, SIL OFL).

Usage: python scripts/brand/text-outline.py < requests.json > outlines.json
requests: {"key": {"text": "Money", "wght": 900, "size": 20, "tracking": -0.04}}
Each answer has "d" (path data, baseline at y=0, start at x=0) and "width".
"""
import io
import json
import os
import sys

from fontTools.misc.transform import Transform
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, "..", "..", "src", "app", "fonts", "PretendardVariable-subset.woff2")


def main() -> None:
    requests = json.load(io.TextIOWrapper(sys.stdin.buffer, encoding="utf-8"))
    font = TTFont(FONT)
    cmap = font.getBestCmap()
    units = font["head"].unitsPerEm
    out = {}
    for key, req in requests.items():
        glyphs = font.getGlyphSet(location={"wght": req["wght"]})
        scale = req["size"] / units
        pen = SVGPathPen(glyphs, ntos=lambda v: ("%.2f" % v).rstrip("0").rstrip("."))
        x = 0.0
        for ch in req["text"]:
            name = cmap.get(ord(ch))
            if name is None:
                raise SystemExit(f"glyph missing in subset: {ch!r} (U+{ord(ch):04X})")
            glyph = glyphs[name]
            glyph.draw(TransformPen(pen, Transform(scale, 0, 0, -scale, x, 0)))
            x += glyph.width * scale + req.get("tracking", 0) * req["size"]
        out[key] = {"d": pen.getCommands(), "width": round(x - req.get("tracking", 0) * req["size"], 2)}
    json.dump(out, io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8"), ensure_ascii=False)


if __name__ == "__main__":
    main()
