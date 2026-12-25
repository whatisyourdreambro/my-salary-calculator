# 공공기관·지방공기업별 연봉 쪽(/public-institutions/[slug])의 자료 → src/data/publicInstitutions.ts
#   python scripts/public_institutions.py [원문을 모아 둘 폴더]
# 대상과 주소 이름은 scripts/public-institution-slugs.json (공공기관은 알리오 기관 코드, 지방공기업은 이름이 열쇠).
# 알리오: 2060 직원 평균보수·신입사원 초임 · 2050 임원연봉 · 2020 임직원 수 · 2040 신규채용 · 2140 육아휴직
# 클린아이 공기업통계: 신입사원평균임금 · 직원평균임금 · 성별평균임금 · 직원수(정원)
# 금액은 천원 단위 원문 값이고 추정은 하나도 넣지 않는다. 읽지 못했거나 말이 안 되는 칸은 null 로 두고 화면에서 그 줄을 뺀다.
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import public_pay_all as base  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
YEAR = base.YEAR
# 공시를 읽은 날 — 원문을 다시 모을 때 고친다(화면의 확인 날짜와 사이트맵 날짜)
READ_ON = "2026-12-26"
YEARS = list(range(YEAR, YEAR - 5, -1))
OUT = os.path.join(HERE, "..", "src", "data", "publicInstitutions.ts")
PARTS = (("base", "기본급"), ("fixed", "고정수당"), ("overtime", "실적수당"), ("welfare", "급여성"), ("bonus", "성과상여금"), ("other", "기타"))


def label(row):
    return row[0].replace(" ", "") if row else ""


def find(rows, key):
    return next((r for r in rows if label(r).startswith(key)), None)


def settled(rows):
    """'결산' 머리글 다섯 칸이 있는 표만 — (머리글 행부터, 연도 → 칸)"""
    start = next((i for i, r in enumerate(rows) if sum("결산" in c for c in r) >= 5), None)
    if start is None:
        return None, {}
    rows = rows[start:]
    return rows, {int(re.search(r"20\d\d", h).group()): i for i, h in enumerate(rows[0]) if "결산" in h and re.search(r"20\d\d", h)}


def cell(row, column):
    return base.number(row[column]) if row and column is not None and column < len(row) else None


def pay(apba):
    out, tables = {}, base.tables(base.alio_form(apba))
    for rows in tables:
        rows, at = settled(rows)
        if not rows or YEAR not in at:
            continue
        labels = [label(r) for r in rows]
        c = at[YEAR]
        if any(x.startswith("1인당평균보수액") for x in labels):
            average = find(rows, "1인당평균보수액")
            men, women = ([r for r in rows if label(r) == f"({x})"] for x in ("남성", "여성"))
            record = {
                "years": [(y, cell(average, at.get(y)), cell(find(rows, "성과상여금"), at.get(y))) for y in YEARS],
                "parts": {k: cell(find(rows, name), c) for k, name in PARTS},
                "tenure": cell(find(rows, "평균근속연수"), c),
                "men": (cell(men[0], c), cell(men[-1], c)) if len(men) >= 3 else None,
                "women": (cell(women[0], c), cell(women[-1], c)) if len(women) >= 3 else None,
                "people": cell(find(rows, "상시종업원수"), c),
            }
            # 첫 표가 일반정규직, 둘째 표가 무기계약직(공무직)이다. 무기계약직이 없는 기관은 둘째 표의 금액이 0 이다
            if "regular" not in out:
                out["regular"] = record
            elif "contract" not in out and record["years"][0][1]:
                out["contract"] = record
        elif "entry" not in out and "합계" in labels and any(x.startswith("기본급") for x in labels):
            total = find(rows, "합계")
            budget = next((i for i, h in enumerate(rows[0]) if "예산" in h), None)
            out["entry"] = {"years": [cell(total, at.get(y)) for y in YEARS], "parts": {k: cell(find(rows, name), c) for k, name in PARTS}, "budget": cell(total, budget)}
    return out


def hires(apba):
    for rows in base.tables(base.alio_form(apba, "2040")):
        at = next((i for i, r in enumerate(rows) if label(r).startswith("일반정규직총신규채용")), None)
        if at is None:
            continue
        head = next((r for r in reversed(rows[:at]) if label(r) == "구분"), None)
        if not head:
            return None
        columns = {int(re.search(r"20\d\d", h).group()): i for i, h in enumerate(head) if re.search(r"20\d\d", h)}
        quarter = re.search(r"(\d)/4분기", head[columns[YEAR + 1]]) if YEAR + 1 in columns else None
        body = rows[at:]
        get = lambda key, y=YEAR: cell(find(body, key), columns.get(y))
        return {"total": [cell(body[0], columns.get(y)) for y in YEARS], "next": cell(body[0], columns.get(YEAR + 1)), "quarter": int(quarter.group(1)) if quarter else None,
                "youth": get("청년"), "women": get("여성"), "highschool": get("고졸인력"), "local": get("비수도권지역인재") if find(body, "비수도권지역인재") else get("비수도권")}
    return None


def staff(apba):
    """현원: 일반정규직·무기계약직(가장 최근 분기)"""
    for rows in base.tables(base.alio_form(apba, "2020")):
        flat = [[c.replace(" ", "") for c in r] for r in rows]
        if not any("임직원총계(A+B+C)" in "".join(r) for r in flat):
            continue
        out, kind = {}, None
        for r in flat:
            joined = "".join(r[:3])
            if "일반정규직" in joined:
                kind = "regular"
            elif "무기계약직" in joined:
                kind = "contract"
            elif "비정규직" in joined:
                break
            if kind and kind not in out and "현원" in joined and "계" in joined:
                out[kind] = base.number(r[-1])
        head = next((r for r in rows if label(r) == "구분"), None)
        return {**out, "asOf": head[-1] if head else None}
    return None


def leave(apba):
    for rows in base.tables(base.alio_form(apba, "2140")):
        men, women = find(rows, "남성사용자수"), find(rows, "여성사용자수")
        head = next((r for r in rows if label(r) == "구분"), None)
        if men and women and head:
            c = next((i for i, h in enumerate(head) if str(YEAR) in h), None)
            return cell(men, c), cell(women, c)
    return None


def head_pay(apba):
    """상임기관장 연봉 합계"""
    text = base.alio_form(apba, "2050")
    for rows in base.tables(text):
        rows, at = settled(rows)
        if rows and YEAR in at and find(rows, "합계"):
            return cell(find(rows, "합계"), at[YEAR])
    return None


def duties(contents):
    """기관이 적은 주요 기능 가운데 짧고 끊기지 않은 것 세 개까지"""
    lines = [re.sub(r"^[\s\-–·ㆍo○●ㅇ□■▪▣*]+|^\s*(?:\d{1,2}|[가-하])[.)]\s*|^\s*[①-⑮]\s*", "", html_text(x)).strip(" .;,").replace("ㆍ", "·") for x in re.split(r"&cr;|\r?\n", contents or "")]
    broken = re.compile(r"^(및 |그 ?밖|기타|목적을|조사, 연구$)|(대한|위한|관한|및|하는|등|로서|환|에)$|\([^)]*$")
    return [x for x in lines if 6 <= len(x) <= 60 and not broken.search(x)][:3]


def html_text(text):
    return re.sub(r"\s+", " ", base.html.unescape(re.sub(r"<[^>]+>", " ", text)))


def five(rows, name):
    row = rows.get(name)
    return [base.number(x) for x in reversed(row)] if row else None


def local_table(page):
    """클린아이 통계표 하나: 이름 → 숫자 칸들"""
    text = base.cached(f"cleaneye-{page}.html", lambda: base.get(f"https://www.cleaneye.go.kr/user/{page}.do").decode("utf-8", "ignore"))
    out = {}
    for rows in base.tables(text):
        for r in rows:
            if r and r[0].isdigit() and len(r) >= 5:
                out.setdefault(r[1], r[2:])
    return out


def alio_record(apba, slug, info):
    p = pay(apba)
    regular, entry, contract = p["regular"], p["entry"], p.get("contract")
    name = re.sub(r"\((주|재|사)\)|주식회사|^재단법인", "", info["apbaNa"]).strip()
    average = [y[1] for y in regular["years"]]
    part = lambda parts, total: [parts[k] or 0 for k, _ in PARTS] if abs(sum(v or 0 for v in parts.values()) - total) <= 5 else None
    # 두세 명뿐인 무기계약직의 평균이 정규직보다 크게 높게 나오는 곳은 싣지 않는다
    if contract and contract["years"][0][1] > average[0]:
        contract = None
    head = head_pay(apba)
    leavers = leave(apba)
    h = hires(apba)
    s = staff(apba)
    return {
        "slug": slug, "apbaId": apba, "name": base.SHOWN.get(name, name), "kind": base.KINDS[re.sub(r"\(.*", "", info["typeNa"])], "ministry": info["jidtNa"],
        "place": base.PLACES[info["addrCd"]], "address": f'{info["addrCd"]} {info["addr1"]}'.strip(), "founded": int(info["fdate"][:4]) if re.fullmatch(r"(19|20)\d{6}", info["fdate"] or "") else None,
        "homepage": re.sub(r"^(https?://)?", "https://" if (info["homepage"] or "").startswith("https") else "http://", (info["homepage"] or "").strip()) if info["homepage"] else None,
        "duties": duties(info["contents"]),
        "entry": entry["years"], "entryParts": part(entry["parts"], entry["years"][0]), "entryBudget": entry["budget"] or None,
        "average": average, "averageBonus": [y[2] for y in regular["years"]], "averageParts": part(regular["parts"], average[0]),
        "tenure": regular["tenure"] or None, "men": regular["men"], "women": regular["women"],
        "contract": [contract["years"][0][1], contract["tenure"], contract["people"]] if contract else None,
        "staff": [s.get("regular"), s.get("contract")] if s and s.get("regular") else None,
        "hires": [h["total"], h["next"], h["youth"], h["women"], h["highschool"]] if h else None,
        "leave": list(leavers) if leavers and None not in leavers else None,
        # 비상근·명예직처럼 연봉이 아닌 금액은 뺀다
        "head": head if head and head >= 50_000 else None,
    }


def local_record(name, slug, tables):
    entry, average, gender, people = (five(tables[k], name) for k in ("entry", "average", "gender", "staff"))
    ok = base.plausible_local(entry[0], entry[1], average[0])
    return {
        "slug": slug, "apbaId": None, "name": name, "kind": 3, "ministry": None, "place": "", "address": None, "founded": None, "homepage": None, "duties": [],
        "entry": entry if ok else None, "entryParts": None, "entryBudget": None, "average": average, "averageBonus": None, "averageParts": None, "tenure": None,
        "men": [gender[2], None] if gender else None, "women": [gender[1], None] if gender else None, "contract": None,
        "staff": [people[0], None] if people else None, "hires": None, "leave": None, "head": None,
    }


def ts(value):
    if value is None:
        return "null"
    if isinstance(value, (list, tuple)):
        return "[" + ", ".join(ts(v) for v in value) + "]"
    if isinstance(value, (int, float)):
        return str(value) if isinstance(value, int) else f"{round(value):_}"
    return json.dumps(value, ensure_ascii=False)


def main():
    base.CACHE = sys.argv[1] if len(sys.argv) > 1 else base.CACHE
    os.makedirs(base.CACHE, exist_ok=True)
    slugs = json.load(open(os.path.join(HERE, "public-institution-slugs.json"), encoding="utf-8"))
    info = institution_info()
    tables = {k: local_table(page) for k, page in (("entry", "newEmpAvrSalStat"), ("average", "empAvrSalStat"), ("gender", "genderAvgSal"), ("staff", "employeeNolmMajorStat"))}
    records = [alio_record(key, slug, info[key]) if re.fullmatch(r"C\d{4}", key) else local_record(key, slug, tables) for key, slug in slugs.items()]
    assert len({r["slug"] for r in records}) == len(records) == len({r["name"] for r in records})
    records.sort(key=lambda r: -((r["entry"] or [0])[0]))
    lines = [
        "// src/data/publicInstitutions.ts — scripts/public_institutions.py 가 만든다. 손으로 고치지 않는다.",
        "//",
        f"// 기관별 연봉 쪽 {len(records)}곳의 자료(알리오 {sum(r['kind'] < 3 for r in records)} · 클린아이 {sum(r['kind'] == 3 for r in records)}). 금액은 천원 단위 공시 원문이고 추정은 없다. null 은 공시에 없거나 읽지 못한 칸이다.",
        "// 해마다의 값은 2025년부터 2021년까지 최근 순서다. ⚠️ 서버에서만 쓴다.",
        "export interface PublicInstitution {",
        "  slug: string;",
        "  /** 알리오 기관 코드 — 지방공기업은 null */",
        "  apbaId: string | null;",
        "  name: string;",
        "  /** PUBLIC_PAY_KINDS 의 순서 */",
        "  kind: 0 | 1 | 2 | 3;",
        "  ministry: string | null;",
        "  place: string;",
        "  address: string | null;",
        "  founded: number | null;",
        "  homepage: string | null;",
        "  duties: readonly string[];",
        "  /** 신입 초임 합계 5년 */",
        "  entry: readonly number[] | null;",
        "  /** [기본급, 고정수당, 실적수당, 급여성 복리후생비, 성과상여금, 기타] — 더해서 합계와 다르면 null */",
        "  entryParts: readonly number[] | null;",
        "  /** 다음 해 예산 기준 신입 초임 */",
        "  entryBudget: number | null;",
        "  /** 정규직 1인당 평균보수 5년 */",
        "  average: readonly number[];",
        "  averageBonus: readonly number[] | null;",
        "  averageParts: readonly number[] | null;",
        "  /** 평균 근속(개월) */",
        "  tenure: number | null;",
        "  /** [평균보수, 평균 근속(개월)] */",
        "  men: readonly [number | null, number | null] | null;",
        "  women: readonly [number | null, number | null] | null;",
        "  /** 무기계약직(공무직) [평균보수, 평균 근속(개월), 인원] */",
        "  contract: readonly [number, number | null, number | null] | null;",
        "  /** [일반정규직, 무기계약직] 현원 — 공공기관은 2026년 9월 말, 지방공기업은 2025년 말 정원 */",
        "  staff: readonly [number, number | null] | null;",
        "  /** 일반정규직 신규채용 [5년, 2026년 1~9월, 2025년 청년, 여성, 고졸] */",
        "  hires: readonly [readonly (number | null)[], number | null, number | null, number | null, number | null] | null;",
        "  /** 2025년 육아휴직 사용자 [남성, 여성] */",
        "  leave: readonly number[] | null;",
        "  /** 2025년 기관장 연봉 합계 */",
        "  head: number | null;",
        "}",
        "",
        f'export const PUBLIC_INSTITUTIONS_READ_ON = "{READ_ON}";',
        "",
        "export const PUBLIC_INSTITUTIONS: readonly PublicInstitution[] = [",
    ]
    for r in records:
        lines.append("  { " + ", ".join(f"{k}: {ts(v)}" for k, v in r.items()) + " },")
    lines.append("];")
    with open(OUT, "w", encoding="utf-8", newline="") as f:
        f.write("\r\n".join(lines) + "\r\n")
    print("기관", len(records), "신입 값 없음", [r["name"] for r in records if not r["entry"]], "바이트", os.path.getsize(OUT))
    for key in ("entryParts", "averageParts", "contract", "hires", "staff", "leave", "head", "founded", "homepage"):
        missing = [r["name"] for r in records if r["kind"] < 3 and not r[key]]
        print(key, "없음", len(missing), missing[:12])
    print("하는 일 없음", [r["name"] for r in records if r["kind"] < 3 and not r["duties"]])


def institution_info():
    head = {"Content-Type": "application/json;charset=UTF-8", "X-Requested-With": "XMLHttpRequest"}

    def load():
        out, page = {}, 1
        while True:
            body = json.dumps({"apbaType": [], "jidtDptm": [], "area": [], "apbaNa": "", "apba_id": "", "pageNo": page}).encode()
            data = json.loads(base.get("https://www.alio.go.kr/organ/findOrganApbaList.json", body, head))["data"]["organList"]
            out.update({x["apbaId"]: {k: x.get(k) for k in ("apbaNa", "typeNa", "jidtNa", "addrCd", "addr1", "homepage", "fdate", "contents")} for x in data["result"]})
            if page >= data["page"]["totalPage"]:
                return json.dumps(out, ensure_ascii=False)
            page += 1
            base.time.sleep(0.3)

    return json.loads(base.cached("info.json", load))


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
