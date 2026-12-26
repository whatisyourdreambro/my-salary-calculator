#!/usr/bin/env python3
"""상장사 쪽(/salary-db/listed/[stockCode])의 미등기임원 평균 보수와 세 해 실적 → src/data/dart/dartListedFacts.ts

    DART_API_KEY=... python3 scripts/dart-listed-facts.py fetch [--cache <폴더>]   OpenDART 에서 회사마다 두 번씩, 쉬어 가며 받아 둔다(다시 돌리면 이어서)
    python3 scripts/dart-listed-facts.py build [--cache <폴더>] [--check]          받아 둔 것으로 파일을 만든다(네트워크·키 없음)

회사는 src/data/dart/listedStockCodes.ts 를 따른다. 미등기임원이 세 명이 안 되는 회사는 한 사람의 보수가 드러나므로 싣지 않는다.
실적은 사업보고서 주요계정(연결 재무제표, 없으면 별도)의 매출액·영업이익·당기순이익이고 1억원 단위로 반올림한다. 12월 결산이고 원화로 적은 회사만 싣는다.
캐시는 저장소에 넣지 않는다(.gitignore 의 .dart-cache). 키는 환경 변수로만 받고 화면에 찍지 않는다. 해마다 4월 사업보고서가 나온 뒤 dart-etl.mjs 다음에 돌린다.
"""
import json
import os
import re
import sys
import time
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "src", "data")
OUT = os.path.join(DATA, "dart", "dartListedFacts.ts")
ARGS = sys.argv[1:]
CACHE = ARGS[ARGS.index("--cache") + 1] if "--cache" in ARGS else os.path.join(ROOT, "scripts", ".dart-cache")
API = {
    "exec": "https://opendart.fss.or.kr/api/unrstExctvMendngSttus.json",
    "fin": "https://opendart.fss.or.kr/api/fnlttSinglAcnt.json",
}
MIN_PEOPLE = 3
ACCOUNTS = (("매출액",), ("영업이익", "영업이익(손실)"), ("당기순이익(손실)", "당기순이익"))


def read(*parts):
    with open(os.path.join(DATA, *parts), encoding="utf-8") as f:
        return f.read()


def fiscal_year():
    return int(re.search(r'DART_STAFF_FISCAL_YEAR = "(\d{4})"', read("dart", "dartStaff.ts")).group(1))


def corps():
    codes = set(re.findall(r"\b[0-9][0-9A-Z]{5}\b", read("dart", "listedStockCodes.ts").split("LISTED_STOCK_CODES", 1)[1]))
    pairs = re.findall(r'"corpCode": "(\d{8})",\s*"stockCode": "([0-9A-Z]{6})"', read("dart", "dartDisclosed.ts"))
    found = {stock: corp for corp, stock in pairs if stock in codes}
    missing = codes - set(found)
    if missing:
        sys.exit(f"corpCode 를 찾지 못한 종목코드: {sorted(missing)[:5]}")
    return sorted(found.values())


def fetch():
    key = os.environ["DART_API_KEY"].strip()
    errors = 0
    for corp in corps():
        for kind, url in API.items():
            path = os.path.join(CACHE, kind, corp + ".json")
            if os.path.exists(path):
                continue
            os.makedirs(os.path.dirname(path), exist_ok=True)
            query = f"{url}?crtfc_key={key}&corp_code={corp}&bsns_year={fiscal_year()}&reprt_code=11011"
            try:
                with urllib.request.urlopen(urllib.request.Request(query, headers={"User-Agent": "Mozilla/5.0"}), timeout=30) as r:
                    data = json.loads(r.read().decode("utf-8"))
            except Exception as e:  # 주소에 키가 들어 있어 예외 내용은 찍지 않는다
                errors += 1
                print("error", kind, corp, type(e).__name__)
                if errors > 5:
                    sys.exit("too many errors")
                time.sleep(5)
                continue
            if data.get("status") not in ("000", "013"):
                sys.exit(f"stopped: {data.get('status')} {data.get('message')}")
            with open(path, "w", encoding="utf-8") as f:
                json.dump(data, f, ensure_ascii=False)
            time.sleep(0.7)


def cached(kind, corp):
    path = os.path.join(CACHE, kind, corp + ".json")
    if not os.path.exists(path):
        return []
    with open(path, encoding="utf-8") as f:
        return json.load(f).get("list", [])


def number(text):
    text = (text or "").replace(",", "").strip()
    return int(text) if re.fullmatch(r"-?\d+", text) else None


def executives(corp):
    rows = [e for e in cached("exec", corp) if "미등기" in (e.get("se") or "")]
    if len(rows) != 1:
        return None
    people, won = number(rows[0].get("nmpr")), number(rows[0].get("jan_salary_am"))
    if not people or not won or people < MIN_PEOPLE or not 50_000_000 <= won <= 5_000_000_000:
        return None
    return [people, (won + 5_000) // 10_000]


def results(corp, year):
    rows = [r for r in cached("fin", corp) if r.get("sj_div") in ("IS", "CIS") and r.get("currency") == "KRW"]
    for basis in ("CFS", "OFS"):
        mine = [r for r in rows if r.get("fs_div") == basis]
        out = []
        for names in ACCOUNTS:
            row = next((r for name in names for r in mine if r.get("account_nm") == name), None)
            if row is None or not str(row.get("thstrm_dt", "")).startswith(f"{year}.01.01") or f"{year}.12.31" not in row["thstrm_dt"]:
                break
            values = [number(row.get(k)) for k in ("thstrm_amount", "frmtrm_amount", "bfefrmtrm_amount")]
            if values[0] is None:
                break
            out.append([None if v is None else round(v / 100_000_000) for v in values])
        if len(out) == len(ACCOUNTS):
            return [basis == "CFS", *out]
    return None


def build():
    year = fiscal_year()
    lines, counts = [], [0, 0]
    for corp in corps():
        people, money = executives(corp), results(corp, year)
        if people is None and money is None:
            continue
        counts[0] += people is not None
        counts[1] += money is not None
        lines.append(f'  "{corp}": {json.dumps([people, money], separators=(",", ":"))},')
    body = "\n".join(lines)
    return f"""// AUTO-GENERATED by scripts/dart-listed-facts.py — DO NOT EDIT.
// 사업보고서({year} 사업연도)의 [미등기임원 [인원, 1인 평균 보수(만원)], 실적 [연결이면 true·별도면 false, 매출액, 영업이익, 당기순이익]].
// 실적은 {year}·{year - 1}·{year - 2}년 순서이고 1억원 단위다. 미등기임원이 세 명이 안 되거나 12월 결산·원화가 아닌 회사는 null. ★ 서버 전용.
export const DART_LISTED_FACTS_YEAR = {year};

export type ListedResults = readonly [consolidated: boolean, sales: ListedTriple, operating: ListedTriple, net: ListedTriple];
export type ListedTriple = readonly [number | null, number | null, number | null];
export type ListedFacts = readonly [executives: readonly [people: number, avgManwon: number] | null, results: ListedResults | null];

export const dartListedFacts: Readonly<Record<string, ListedFacts>> = {{
{body}
}};
""", counts


if __name__ == "__main__":
    if ARGS and ARGS[0] == "fetch":
        fetch()
    elif ARGS and ARGS[0] == "build":
        text, counts = build()
        if "--check" in ARGS:
            with open(OUT, encoding="utf-8") as f:
                same = f.read().replace("\r\n", "\n") == text
            print(f"[dart-listed-facts] 임원 {counts[0]}곳·실적 {counts[1]}곳 {'같음' if same else '다름 — build 를 다시 돌릴 것'}")
            sys.exit(0 if same else 1)
        with open(OUT, "w", encoding="utf-8", newline="\n") as f:
            f.write(text)
        print(f"[dart-listed-facts] 임원 {counts[0]}곳·실적 {counts[1]}곳 → {os.path.relpath(OUT, ROOT)}")
    else:
        sys.exit(__doc__)
