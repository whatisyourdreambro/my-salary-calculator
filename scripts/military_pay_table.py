# 군인의 봉급표(공무원보수규정 별표 13)를 국가법령정보센터의 PDF 에서 읽어 src/lib/militaryPayFull.ts 를 만든다.
#   python scripts/military_pay_table.py 2027      (그해 칸만 새로 쓰고 다른 해는 그대로 둔다)
# 지금 시행 중인 표를 읽으므로, 새 봉급표가 공포된 날 새 연도로 돌린다. pypdf 가 필요하다.
import html
import io
import json
import os
import re
import sys
import urllib.parse
import urllib.request

RANKS = ["소장", "준장", "대령", "중령", "소령", "대위", "중위", "소위", "준위", "원사", "상사", "중사", "하사"]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "lib", "militaryPayFull.ts")
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)", "Referer": "https://www.law.go.kr/", "X-Requested-With": "XMLHttpRequest"}


def get(url, data=None):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA, data=data), timeout=60).read()


def law_table(law, number):
    """시행 중인 법령의 별표 하나 — (시행·공포 문구, 글). 별표 PDF 를 저장하지 않고 읽는다"""
    import pypdf

    page = get("https://www.law.go.kr/" + urllib.parse.quote(f"법령별표서식/({law},별표{number})")).decode("utf-8", "ignore")
    value = lambda key: re.search(rf'id="{key}"[^>]*value="([^"]*)"', page).group(1)
    post = lambda path, body: get("https://www.law.go.kr/LSW/" + path, urllib.parse.urlencode(body).encode()).decode("utf-8", "ignore")
    listing = post("lsBylInfoR.do", {"bylSeq": value("bylSeq"), "lsiSeq": value("lsiSeq"), "vSct": "", "efYd": ""})
    option = next(o.split(",") for o in re.findall(r'<option value="([^"]+)"', listing) if o.split(",")[1:3] == [f"{number:04d}", "00"])
    body = post("lsBylContentsInfoR.do", {"bylSeq": option[0], "lsiSeq": value("lsiSeq"), "bylNo": option[1], "bylBrNo": option[2], "bylCls": option[3], "efYd": option[4]})
    pdf = get("https://www.law.go.kr/LSW/flDownload.do?flSeq=" + re.search(r"key=(\d+)", body).group(1))
    assert pdf[:4] == b"%PDF", "별표 파일이 PDF 가 아닙니다"
    return html.unescape(listing), "\n".join(p.extract_text(extraction_mode="layout") for p in pypdf.PdfReader(io.BytesIO(pdf)).pages)


def parse(text):
    amended = re.search(r"<개정\s*(\d{4})\.\s*(\d{1,2})\.\s*(\d{1,2})\.\s*>", text).groups()
    rows = {}
    for line in text.split("\n"):
        # 빈칸은 전각 공백(U+3000)으로 찍혀 있어 보통 공백으로만 자른다
        cells = [c for c in re.split(r"[ \t]+", line.strip(" \t")) if c]
        if cells and re.fullmatch(r"\d{1,2}", cells[0]) and len(cells) > 1 and all(re.fullmatch(r"[\d,]{7,}|\u3000+", c) for c in cells[1:]):
            values = [int(c.replace(",", "")) if c[0] != "\u3000" else None for c in cells[1:]]
            rows[int(cells[0])] = values + [None] * (len(RANKS) - len(values))
    notes = re.sub(r"\s+", " ", text[text.index("비고"):])
    won = lambda label: int(re.search(rf"{label}\s*:?\s*([\d,]+)\s*원", notes).group(1).replace(",", ""))
    extra = {k: won(k) for k in ("대장", "중장", "이등병", "일등병", "상등병", "병장")}
    grid = [rows[h] for h in range(1, max(rows) + 1)]
    assert all(len(r) == len(RANKS) for r in grid), "열 수가 13이 아닙니다"
    for c, rank in enumerate(RANKS):
        column = [r[c] for r in grid if r[c] is not None]
        assert column == sorted(set(column)) and all(r[c] is not None for r in grid[: len(column)]), f"{rank} 열이 호봉 순서대로 오르지 않습니다"
    return "-".join(f"{int(x):02d}" if i else x for i, x in enumerate(amended)), grid, extra


def main():
    year = int(sys.argv[1])
    path = OUT if os.path.exists(OUT) else None
    tables = json.loads(re.search(r"/\* tables (.*?) \*/", open(path, encoding="utf-8").read(), re.S).group(1)) if path else {}
    _, text = law_table("공무원보수규정", 13)
    amended, grid, extra = parse(text)
    assert amended.startswith(str(year)), f"시행 중인 별표 13의 개정일이 {amended} 입니다 — {year}년 표가 아직 공포되지 않았습니다"
    tables[str(year)] = {"amended": amended, "grid": grid, "extra": extra}
    n = lambda v: "null" if v is None else f"{v:_}"
    lines = [
        "// src/lib/militaryPayFull.ts — scripts/military_pay_table.py 가 만든다. 손으로 고치지 않는다.",
        "//",
        "// 군인의 봉급표 전체(월 봉급, 원) — 공무원보수규정 별표 13, 국가법령정보센터의 별표 PDF 를 읽은 값.",
        "// 줄은 1호봉부터, 칸은 MILITARY_RANKS 순서. 그 계급에 없는 호봉은 null.",
        f"/* tables {json.dumps(tables, ensure_ascii=False, separators=(',', ':'))} */",
        f"export const MILITARY_RANKS = {json.dumps(RANKS, ensure_ascii=False)} as const;",
        "export type MilitaryRank = (typeof MILITARY_RANKS)[number];",
        "",
        "export interface MilitaryPayTable {",
        "  /** 별표 13 개정일(공포일) */",
        "  amended: string;",
        "  grid: readonly (readonly (number | null)[])[];",
        "  /** 비고에 적힌 한 값짜리 봉급 */",
        "  extra: Readonly<Record<\"대장\" | \"중장\" | \"이등병\" | \"일등병\" | \"상등병\" | \"병장\", number>>;",
        "}",
        "",
        "/** 연도 → 봉급표. 공포되지 않은 해는 없다 */",
        "export const MILITARY_PAY_FULL: Readonly<Partial<Record<number, MilitaryPayTable>>> = {",
    ]
    for y in sorted(tables):
        t = tables[y]
        lines.append(f'  {y}: {{ amended: "{t["amended"]}", extra: {{ ' + ", ".join(f"{k}: {n(v)}" for k, v in t["extra"].items()) + " }, grid: [")
        lines += ["    [" + ", ".join(n(v) for v in row) + "]," for row in t["grid"]]
        lines.append("  ] },")
    lines.append("};")
    with open(OUT, "w", encoding="utf-8", newline="") as f:
        f.write("\r\n".join(lines) + "\r\n")
    print(year, "개정", amended, "호봉", len(grid), "비고", extra)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
