# 공공기관(알리오)과 지방공기업(클린아이)의 신입 초임·평균보수를 모두 읽어 src/data/publicPayAll.ts 를 만든다.
#   python scripts/public_pay_all.py [원문을 모아 둘 폴더]
# 해마다 4월 결산 공시 뒤에 YEAR 를 올리고 다시 돌린다. 요청은 한 번에 하나씩, 사이를 두고 보낸다(처음 한 번에 6분쯤).
#
# 알리오: 기관 목록(findOrganApbaList.json) → 기관마다 '직원 평균보수' 공시(reportFormRootNo=2060)의 표
#   평균보수 = '1인당 평균 보수액'(일반정규직, 성과상여금 포함) · 신입 = '신입사원 초임'의 합계
# 클린아이: 공기업통계의 직원평균임금(정규직총괄)·신입사원평균임금(기본급+급여성복리후생비+제수당) 표
#   신입 칸은 기관이 총액을 잘못 넣은 곳이 있어(초임이 5억원인 곳도 있다) 말이 되는 값만 쓴다 — plausible_local
import html
import json
import os
import re
import sys
import tempfile
import time
import urllib.request

YEAR = 2025
CACHE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(tempfile.gettempdir(), "public-pay-all")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "data", "publicPayAll.ts")
MIN_WAGE_YEAR = {2025: 10_030 * 209 * 12 / 1000, 2026: 10_320 * 209 * 12 / 1000}[YEAR]  # 천원
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}
KINDS = {"공기업": 0, "준정부기관": 1, "기타공공기관": 2}
PLACES = {"서울특별시": "서울", "부산광역시": "부산", "대구광역시": "대구", "인천광역시": "인천", "대전광역시": "대전", "울산광역시": "울산", "세종특별자치시": "세종",
          "경기도": "경기", "강원도": "강원", "충청북도": "충북", "충청남도": "충남", "전라북도": "전북", "경상북도": "경북", "경상남도": "경남",
          "제주특별자치도": "제주", "전남광주통합특별시": "전남·광주", "광주광역시": "전남·광주", "전라남도": "전남·광주"}
# 정식 이름만으로는 알아보기 어려운 곳
SHOWN = {"중소기업은행": "기업은행(중소기업은행)", "대한무역투자진흥공사": "코트라(대한무역투자진흥공사)", "에스알": "에스알(SR)"}
# 정식 이름보다 줄임말로 더 찾는 곳 — 이름 찾기에만 쓴다
SHORT = {"한국철도공사": "코레일", "한국전력공사": "한전", "한국수력원자력": "한수원", "한국토지주택공사": "LH", "한국수자원공사": "K-water", "국민건강보험공단": "건보공단",
         "건강보험심사평가원": "심평원", "국민연금공단": "NPS", "신용보증기금": "신보", "기술보증기금": "기보", "예금보험공사": "예보", "한국자산관리공사": "캠코 KAMCO", "주택도시보증공사": "HUG",
         "한국주택금융공사": "HF", "코트라(대한무역투자진흥공사)": "KOTRA", "한국국제협력단": "코이카 KOICA", "기업은행(중소기업은행)": "IBK", "한국산업은행": "KDB", "한국수출입은행": "수은", "한국투자공사": "KIC",
         "한국개발연구원": "KDI", "국방과학연구소": "ADD", "한국인터넷진흥원": "KISA", "한국지능정보사회진흥원": "NIA", "한국콘텐츠진흥원": "KOCCA", "중소벤처기업진흥공단": "중진공", "소상공인시장진흥공단": "소진공",
         "서민금융진흥원": "서금원", "한국산업인력공단": "산인공", "한국산업안전보건공단": "안전보건공단", "한국무역보험공사": "무보 K-SURE", "인천국제공항공사": "인국공", "한국도로공사": "도공", "에스알(SR)": "수서고속철도 SRT",
         "기초과학연구원": "IBS", "서울교통공사": "서교공", "서울주택도시개발공사": "SH", "경기주택도시공사": "GH", "한국에너지공단": "에공단", "한국전력거래소": "KPX", "한국교통안전공단": "TS", "국가철도공단": "KR",
         "한국남동발전": "KOEN", "한국동서발전": "EWP", "한국서부발전": "WP", "한국남부발전": "KOSPO", "한국중부발전": "KOMIPO", "공무원연금공단": "GEPS"}


def get(url, data=None, headers=None):
    for i in range(4):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers={**UA, **(headers or {})}, data=data), timeout=60).read()
        except Exception:
            if i == 3:
                raise
            time.sleep(1.5 * (i + 1))


def cached(name, load):
    path = os.path.join(CACHE, name)
    if not os.path.exists(path):
        text = load()
        with open(path, "w", encoding="utf-8") as f:
            f.write(text)
        time.sleep(0.3)
    return open(path, encoding="utf-8").read()


def plain(fragment):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", fragment))).strip()


def tables(text):
    text = re.sub(r"<!--(?! ).*?-->", "", text, flags=re.S)
    return [[[plain(c) for c in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", r, re.S | re.I)] for r in re.findall(r"<tr.*?</tr>", t, re.S | re.I)]
            for t in re.findall(r"<table.*?</table>", text, re.S | re.I)]


def number(text):
    text = (text or "").replace(",", "").strip()
    return float(text) if re.fullmatch(r"-?\d+(\.\d+)?", text) else 0.0


def institutions():
    head = {"Content-Type": "application/json;charset=UTF-8", "X-Requested-With": "XMLHttpRequest"}

    def load():
        out, page = [], 1
        while True:
            body = json.dumps({"apbaType": [], "jidtDptm": [], "area": [], "apbaNa": "", "apba_id": "", "pageNo": page}).encode()
            data = json.loads(get("https://www.alio.go.kr/organ/findOrganApbaList.json", body, head))["data"]["organList"]
            out += [[x["apbaId"], x["apbaNa"], x["typeNa"], x["addrCd"]] for x in data["result"]]
            if page >= data["page"]["totalPage"]:
                return json.dumps(out, ensure_ascii=False)
            page += 1
            time.sleep(0.3)

    return json.loads(cached("list.json", load))


def alio_form(apba, form="2060"):
    def load():
        page = get(f"https://www.alio.go.kr/item/itemReportTerm.do?apbaId={apba}&reportFormRootNo={form}").decode("utf-8", "ignore")
        doc = re.search(r"(/upload/disclosure/[^\"]+/doc\.html)", page)
        if not doc:
            return ""
        raw = get("https://www.alio.go.kr" + doc.group(1))
        try:
            return raw.decode("utf-8")
        except UnicodeDecodeError:
            return raw.decode("cp949", "ignore")

    return cached(f"{apba}_{form}.html", load)


def alio_pay(apba):
    """(신입 초임 합계, 그 안의 성과상여금, 평균보수, 평균근속 개월) 천원 — 표가 없으면 None"""
    regular = entry = None
    for rows in tables(alio_form(apba)):
        start = next((i for i, r in enumerate(rows) if sum("결산" in c for c in r) >= 5), None)
        if start is None:
            continue
        rows = rows[start:]
        labels = [r[0].replace(" ", "") if r else "" for r in rows]
        has_average = any("1인당평균보수액" in x for x in labels)
        if regular is None and has_average:
            regular = rows
        elif entry is None and not has_average and "합계" in labels and any("기본급" in x for x in labels):
            entry = rows

    def value(rows, key):
        column = next(i for i, h in enumerate(rows[0]) if str(YEAR) in h and "결산" in h)
        row = next((r for r in rows if r and r[0].replace(" ", "").startswith(key)), None)
        return number(row[column]) if row and column < len(row) else 0.0

    if regular is None:
        return None
    total, bonus = (value(entry, "합계"), value(entry, "성과상여금")) if entry else (0.0, 0.0)
    if entry:
        parts = sum(value(entry, k) for k in ("기본급", "고정수당", "실적수당", "급여성", "성과상여금", "기타"))
        if abs(parts - total) > 5:
            raise SystemExit(f"{apba}: 신입 초임 항목의 합 {parts} 이 합계 {total} 와 다릅니다")
    return total, bonus, value(regular, "1인당평균보수액"), value(regular, "평균근속연수")


def local_rows(page):
    text = cached(f"cleaneye-{page}.html", lambda: get(f"https://www.cleaneye.go.kr/user/{page}.do").decode("utf-8", "ignore"))
    out = {}
    for rows in tables(text):
        head = next((r for r in rows if r and r[0] == "번호"), None)
        if head and str(YEAR) in head:
            at, before = head.index(str(YEAR)), head.index(str(YEAR - 1))
            out.update({r[1]: (number(r[at]), number(r[before])) for r in rows if r and r[0].isdigit() and len(r) > at})
    return out


def plausible_local(entry, before, average):
    return MIN_WAGE_YEAR <= entry <= average * 0.8 and (not before or abs(entry / before - 1) <= 0.2)


def main():
    os.makedirs(CACHE, exist_ok=True)
    rows = []
    for apba, name, kind, place in institutions():
        pay = alio_pay(apba)
        if not pay or not pay[2]:
            print("공시 없음:", apba, name)
            continue
        name = re.sub(r"\((주|재|사)\)|주식회사|^재단법인", "", name).strip()
        name = SHOWN.get(name, name)
        rows.append((apba, name, KINDS[re.sub(r"\(.*", "", kind)], PLACES[place], round(pay[0]) or None, round(pay[2]), round(pay[3]) or None, int(pay[1] >= 10)))
    averages, entries, dropped = local_rows("empAvrSalStat"), local_rows("newEmpAvrSalStat"), []
    for name, (average, _) in averages.items():
        if not average or re.search(r"폐지|통합\)|합병", name):
            continue
        entry, before = entries.get(name, (0.0, 0.0))
        ok = plausible_local(entry, before, average)
        if entry and not ok:
            dropped.append(f"{name} {entry:,.0f}")
        rows.append(("", name, 3, "", round(entry) if ok else None, round(average), None, 0))
    names = [r[1] for r in rows]
    if len(set(names)) != len(names):
        raise SystemExit("이름이 겹칩니다: " + ", ".join(sorted({n for n in names if names.count(n) > 1})))
    n = lambda v: "null" if v is None else f"{v:_}"
    lines = [
        "// src/data/publicPayAll.ts — scripts/public_pay_all.py 가 만든다. 손으로 고치지 않는다.",
        "//",
        f"// 공공기관 {sum(r[2] < 3 for r in rows)}곳(알리오 '직원 평균보수' 공시)과 지방공기업 {sum(r[2] == 3 for r in rows)}곳(클린아이 공기업통계)의 {YEAR}년 결산, 천원 단위 원문 값.",
        "// 알리오 신입 초임은 항목(기본급·수당·복리후생비·성과상여금)을 더해 공시 합계와 같은 것만 실었다.",
        f"// 클린아이 신입사원평균임금은 최저임금 아래이거나 직원 평균의 80%를 넘거나 전년과 20% 넘게 다른 {len(dropped)}곳을 비웠다(총액을 잘못 넣은 곳이 있다).",
        "/** [알리오 기관 코드(지방공기업은 빈칸), 이름, 유형, 본사 시도, 신입 초임, 평균보수, 평균 근속(개월), 신입 초임에 성과상여금이 들었나, 줄임말] */",
        "export type PublicPayAllRow = readonly [apbaId: string, name: string, kind: 0 | 1 | 2 | 3, place: string, entry: number | null, average: number, tenureMonths: number | null, bonusInEntry: 0 | 1, short?: string];",
        "",
        f"export const PUBLIC_PAY_ALL_YEAR = {YEAR};",
        "",
        "export const PUBLIC_PAY_ALL: readonly PublicPayAllRow[] = [",
    ]
    for r in rows:
        short = SHORT.get(r[1])
        lines.append(f'  ["{r[0]}", "{r[1]}", {r[2]}, "{r[3]}", {n(r[4])}, {n(r[5])}, {n(r[6])}, {r[7]}{f", {json.dumps(short, ensure_ascii=False)}" if short else ""}],')
    lines.append("];")
    with open(OUT, "w", encoding="utf-8", newline="") as f:
        f.write("\r\n".join(lines) + "\r\n")
    unused = [k for k in SHORT if k not in names]
    print("행", len(rows), "신입 값", sum(r[4] is not None for r in rows), "지방공기업 신입 값 제외", len(dropped), dropped, "안 쓰인 줄임말", unused)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
