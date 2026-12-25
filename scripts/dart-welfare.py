#!/usr/bin/env python3
"""사업보고서의 '육아지원제도 사용 현황'·'유연근무제도 사용 현황' → src/data/dart/dartWelfare.ts

    DART_API_KEY=... python3 scripts/dart-welfare.py fetch [--cache <폴더>]   원문에서 그 부분만 받아 둔다(한 번에 하나, 쉬어 가며. 다시 돌리면 이어서)
    python3 scripts/dart-welfare.py build [--cache <폴더>] [--check]          받아 둔 것으로 파일을 만든다(네트워크·키 없음)

회사와 접수번호는 src/data/dart/dartStaff.ts 를 따른다. 숫자는 회사가 적은 그대로다. 읽을 수 없는 칸은 비워 두고, 채우거나 고쳐 쓰지 않는다.
남녀 사용률은 (1) 0~100% 이고 (2) 전체 사용률이 남녀 사이에 있고 (3) 여성 사용률이 15% 이상일 때만 싣는다. 벗어난 회사는 분모를 다르게 센 것이라 다른 회사와 견줄 수 없다.
캐시는 저장소에 넣지 않는다(.gitignore 의 .dart-cache). 키는 환경 변수로만 받고 화면에 찍지 않는다.
"""
from decimal import ROUND_HALF_UP, Decimal
import glob
import html
import io
import os
import re
import sys
import time
import urllib.request
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STAFF = os.path.join(ROOT, "src", "data", "dart", "dartStaff.ts")
OUT = os.path.join(ROOT, "src", "data", "dart", "dartWelfare.ts")
ARGS = sys.argv[1:]
CACHE = ARGS[ARGS.index("--cache") + 1] if "--cache" in ARGS else os.path.join(ROOT, "scripts", ".dart-cache", "welfare")


def companies():
    text = open(STAFF, encoding="utf-8").read()
    return re.findall(r'"(\d{8})":\s*\["(\d{14})"', text)


def fiscal_year():
    return int(re.search(r'DART_STAFF_FISCAL_YEAR = "(\d{4})"', open(STAFF, encoding="utf-8").read()).group(1))


def excerpt(text):
    """두 표가 든 부분만 잘라 낸다. 표가 없는 보고서면 None"""
    found = [m.start() for m in re.finditer("육아지원제도|유연근무제도|육아휴직 사용률", text)]
    if not found:
        return None
    start = max(0, min(found) - 600)
    first = text.find("육아휴직 사용")
    table = text.rfind("<TABLE", 0, first) if first > 0 else -1
    if 0 < table and first - table < 20000:
        start = min(start, table)
    ends = [x for x in (text.find("이사ㆍ감사의 보수", max(found)), text.find("임원의 보수", max(found))) if x > 0]
    stop = min(ends) if ends else max(found) + 20000
    return text[start:min(stop, max(found) + 40000)]


def fetch():
    key = os.environ["DART_API_KEY"].strip()
    os.makedirs(CACHE, exist_ok=True)
    failures = 0
    for corp, rcept in companies():
        path = os.path.join(CACHE, corp + ".xml")
        if os.path.exists(path):
            continue
        try:
            url = f"https://opendart.fss.or.kr/api/document.xml?crtfc_key={key}&rcept_no={rcept}"
            body = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=90).read()
            if body[:2] != b"PK":
                raise RuntimeError(re.sub(r"\s+", " ", body[:300].decode("utf-8", "ignore")))
            archive, best = zipfile.ZipFile(io.BytesIO(body)), None
            for name in archive.namelist():
                raw = archive.read(name)
                try:
                    text = raw.decode("utf-8")
                except UnicodeDecodeError:
                    text = raw.decode("cp949", "replace")
                best = excerpt(text)
                if best:
                    break
            with open(path, "w", encoding="utf-8") as out:
                out.write(f"<!-- {rcept} {'ok' if best else 'NOT FOUND'} -->\n{best or ''}")
            failures = 0
        except Exception as error:  # noqa: BLE001 — 오류 글에 주소(키)가 섞일 수 있어 가려서 찍는다
            failures += 1
            print(corp, rcept, "ERROR", str(error).replace(key, "***")[:160], flush=True)
            if failures >= 3:
                sys.exit("세 번 잇달아 실패해 멈춘다. 잠시 뒤 다시 돌리면 이어서 받는다.")
            time.sleep(20)
        time.sleep(0.9)
    print(len(glob.glob(os.path.join(CACHE, "*.xml"))), "files")


def clean(markup):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", markup))).strip()


def grid(table):
    """합친 칸(ROWSPAN·COLSPAN)을 펼친 표"""
    out, carry = [], {}
    for tr in re.findall(r"<TR\b.*?</TR>", table, flags=re.S):
        cells = re.findall(r"<(T[DEUH])\b([^>]*)>(.*?)</\1>", tr, flags=re.S)
        row, col, k = [], 0, 0
        while k < len(cells) or col in carry:
            if col in carry:
                value, left = carry[col]
                row.append(value)
                if left > 1:
                    carry[col] = (value, left - 1)
                else:
                    del carry[col]
                col += 1
                continue
            _, attrs, content = cells[k]
            k += 1
            rows = int((re.search(r'ROWSPAN="(\d+)"', attrs) or [0, 1])[1])
            cols = int((re.search(r'COLSPAN="(\d+)"', attrs) or [0, 1])[1])
            value = clean(content)
            for _ in range(cols):
                row.append(value)
                if rows > 1:
                    carry[col] = (value, rows - 1)
                col += 1
        if row:
            out.append(row)
    return out


def norm(text):
    return re.sub(r"[\s()（）·,.:]", "", text).replace("後", "후")


BLANK = re.compile(
    r"^(-|－|—|–|해당(사항)?없음|해당무|N/?A|n/a|미집계|(당사|제도)?미(운영|활용|적용|도입|시행|사용|실시)|활용하지않음|운영하지않음|없음|X|x|×|N|n|No|무|전직원|전사원|)$"
)


def tidy(text):
    text = text.replace(" ", "").replace(",", "").replace("％", "%")
    return re.sub(r"(주\d*\)|\(주\d*\)|\*+\d*\)?|※)$", "", text)


def number(text):
    text = tidy(text).replace("명", "")
    m = re.fullmatch(r"\(?(\d+)\)?", text)
    return int(m.group(1)) if m and not BLANK.match(text) else None


def percent(text):
    text = tidy(text)
    m = (
        re.fullmatch(r"(\d+(?:\.\d+)?)%?", text)
        or re.fullmatch(r"\d+/\d+명?\((\d+(?:\.\d+)?)%\)", text)
        or re.fullmatch(r"(\d+(?:\.\d+)?)%\(\d+/\d+명?\)", text)
    )
    if not m or BLANK.match(text):
        return None
    value = float(Decimal(m.group(1)).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP))
    return int(value) if value == int(value) else value


ROWS = [
    ("leaveMen", r"^육아휴직사용(자수?|인원).*남[성자]?$", number),
    ("leaveWomen", r"^육아휴직사용(자수?|인원).*여[성자]?$", number),
    ("leaveAll", r"^육아휴직사용(자수?|인원).*(전체|합계|계)$", number),
    ("rateMen", r"^육아휴직사용[률율룔].*남[성자]?$", percent),
    ("rateWomen", r"^육아휴직사용[률율룔].*여[성자]?$", percent),
    ("rateAll", r"^육아휴직사용[률율룔].*(전체|합계|계)$", percent),
    ("shorter", r"^육아기.*단축근[무로]제?(사용(자수?|인원))?B?$", number),
    ("paternity", r"^배우자출산휴[가자]사용(자수?|인원)", number),
    ("stagger", r"^[시사]차출퇴?근제?.*사용", number),
    ("select", r"^(선택적?근무제?|선택적근로시간제|선택근로제).*사용", number),
    ("remote", r"^원격근무제?(.*사용|재택근무포함$)", number),
]
PERIOD = re.compile(r"당기|전기|20\d\d|제\d+기|\d+기|^2\d12$")


def newest_first(head):
    """열 순서가 '올해, 작년, 재작년'이면 True, 거꾸로면 False, 알 수 없으면 None"""
    h = [norm(x) for x in head]

    def rank(x):
        year = re.search(r"20(2\d)", x)
        short = re.fullmatch(r"(2\d)12", x)
        return 2000 + int(year.group(1)) if year else 2000 + int(short.group(1)) if short else 0 if "전전" in x else 1 if "전기" in x or "전)" in x else 2 if "당" in x else None

    ranks = [rank(x) for x in h if x]
    if len(ranks) >= 2 and None not in ranks and ranks[0] != ranks[-1]:
        return ranks[0] > ranks[-1]
    terms = [int(m.group(1)) for x in h if (m := re.search(r"(\d+)(?:당|전전|전)?기", x))]
    return terms[0] > terms[-1] if len(terms) >= 2 and terms[0] != terms[-1] else None


def read(text, year):
    found = {}
    for m in re.finditer(r"<TABLE\b.*?</TABLE>", text, flags=re.S):
        table = m.group(0)
        division = re.search(r"\[[^\]]{1,20}부문\]\s*(\([^)]*\)\s*)?$", clean(text[max(0, m.start() - 600):m.start()]))
        g = grid(table)
        head = next((r for r in g if any(PERIOD.search(norm(c)) and "기준일" not in c for c in r)), None)
        while head and len(head) > 4 and re.fullmatch(r"비고.*|주\d*|기타|", norm(head[-1])):  # 맨 끝의 비고 칸은 해가 아니다
            width = len(head)
            g, head = [r[:-1] if len(r) == width else r for r in g], head[:-1]
        flat = norm(" ".join(" ".join(r) for r in g))
        if not re.search("육아휴직사용|선택적?근[무로]|원격근무|배우자출산휴[가자]|육아기단축근[무로]|시차출", flat):
            continue
        two = bool(head) and len(head) == 3  # 생긴 지 얼마 안 된 회사는 두 해뿐이다
        ordered = newest_first(head[1:] if two else head[-3:]) if head else None
        if ordered is None:
            continue
        years = [int(m.group(0)) for c in head if (m := re.search(r"20\d\d", c))]
        if years and max(years) != year:
            continue
        for r in g:
            if two and len(r) == 3:
                r = r + [""] if ordered else [r[0], "", r[1], r[2]]
            if len(r) < 4:
                continue
            label = re.sub(r"(주\d*|\*+\d*|※|비고|%|명)+$", "", norm("".join(dict.fromkeys(r[:-3]))))
            label = re.sub(r"^(주\d*|\*+\d*|※)+", "", label)  # 각주 표시. 사업부문별로 나눠 적은 표는 회사 전체 값이 아니라 읽지 않는다
            values = r[-3:] if ordered else r[-3:][::-1]
            for name, pattern, parse in ROWS:
                if re.search(pattern, label):
                    if division:  # 사업부문별 표: 인원은 더하고, 사용률은 더할 수 없어 싣지 않는다
                        if not name.startswith("rate"):
                            old, new = found.get(name, [None] * 3), [parse(v) for v in values]
                            found[name] = [None if a is None and b is None else (a or 0) + (b or 0) for a, b in zip(old, new)]
                    elif name not in found:
                        found[name] = [parse(v) for v in values]
                    break
    return found


def entry(raw):
    """화면에 쓸 값만. 공시 안에서 서로 맞지 않는 해는 비운다"""
    empty = [None] * 3
    get = lambda name: raw.get(name, empty)  # noqa: E731
    out = {}
    leave = []
    for men, women, total in zip(get("leaveMen"), get("leaveWomen"), get("leaveAll")):
        if men is not None or women is not None:
            whole = (men or 0) + (women or 0)
            leave.append(whole if total in (None, whole) else None)
        else:
            leave.append(total)
    out["leave"] = leave
    rates = list(zip(get("rateMen"), get("rateWomen"), get("rateAll")))
    fair = all(v is None or v <= 100 for row in rates for v in row) and all(
        None in row or min(row[0], row[1]) - 1 <= row[2] <= max(row[0], row[1]) + 1 for row in rates
    )
    # 여성 사용률이 0보다 크고 15%보다 작으면 분모를 전 직원으로 잡았거나 0.5 를 50%의 뜻으로 적은 것이다(2025년 공시에서 확인한 8곳이 모두 그랬다)
    if fair and not any(v is not None and 0 < v < 15 for v in get("rateWomen")):
        out["rateWomen"], out["rateMen"] = get("rateWomen"), get("rateMen")
    for name in ("shorter", "paternity", "remote", "select", "stagger"):
        out[name] = get(name)
    return {k: v for k, v in out.items() if any(x is not None for x in v)}


YEAR_BASIS = re.compile(
    r"(출산이후|출산후|출산일기준|출산일로부터|출생일로부터|출생후|생후)1년|1년이내의?자녀|12개월이하의?자녀|당해(년도|연도)?에?(본인또는배우자가)?출산|당해(년도|연도)출생한?자녀|당해출생"
    r"|만1세미만|출생아부모|출생예정일|당기출생|(당해|해당)(년도|연도)에?(자녀를)?(출산한|출생한|태어난)|사업(년도|연도)내출생|12개월이내출생|만1년이내출산|년에자녀를출산한|내출산자녀가있는|해당기간에자녀가출생"
)
WIDE_BASIS = re.compile(r"사용률.{0,200}?(8세이하|9세이하|초등학교2학년|육아휴직대상(근로자|자|인원|연령)|대상자녀가있는|사용가능한?(근로자|대상자|인원|자)|육아휴직가능인원)")


# 회사가 적은 계산식(또는 숫자의 분모)이 위의 두 방법과 다르다 — 원문을 읽고 정한 목록(2026-12-25). 해마다 다시 읽는다
# 적힌 숫자가 그 줄의 뜻과 달라 싣지 않는 칸 — 원문을 읽고 정했다(2026-12-25). 열 번호: 0=올해, 1=작년, 2=재작년
LEAVE_OUT = {
    # 사용률이 '아이가 태어난 직원 가운데'가 아니라 '그해 육아휴직을 쓴 사람 가운데'의 몫이다
    "00425351": {"rate": (0, 1, 2)},  # 멀티캠퍼스 — 남녀 비중(7/45, 38/45)
    "00351092": {"rate": (0,)},  # 삼보모터스 — 남녀 비중(4/5, 1/5), 전체는 20.8%
    "00120216": {"rate": (0, 1, 2)},  # KB손해보험 — 1/13, 36/96, 37/109
    "00414850": {"rate": (0, 1, 2)},  # 효성 ITX — 9/22, 109/251, 118/273
    "00449379": {"rate": (0, 1, 2)},  # 도이치모터스 — 7/18, 3/6, 10/24
    "00102353": {"rate": (0,)},  # 경창산업 — 4/13, 1/2, 5/15
    "00101664": {"rate": (0,)},  # 경보제약 — 3/4, 7/8, 10/12
    "01316254": {"rate": (0, 1)},  # HS효성첨단소재 — 5/5, 4/4 (배우자 출산휴가는 14명)
    "01138364": {"rate": (0, 1)},  # 더핑크퐁컴퍼니 — 2/2, 22/22 (배우자 출산휴가는 3명)
    "00541349": {"rate": (0, 1, 2)},  # 셀트리온제약 — 분모가 육아휴직·배우자 출산휴가 사용자
    "00888347": {"rate": (0,)},  # 휴젤 — 남 88%·여 38%·전체 63%: 남녀가 바뀐 것으로 보인다
    "00125530": {"rate": (1, 2)},  # SPC삼립 — 여성 값이 전체 값과 같다(26.1, 28.9)
    "00871833": {"leave": (1, 2)},  # 에스티팜 — 2024·2023년 118·100명은 다른 기준
    # 사람 수가 아니다
    "00126380": {"remote": (0, 1, 2)}, "00992871": {"remote": (0, 1, 2)}, "00132992": {"remote": (0, 1, 2)},  # 연간 건수 ÷ 평일 수
    "01234507": {"remote": (0, 1, 2)}, "00120988": {"remote": (0, 1, 2)}, "00227333": {"remote": (0, 1, 2)},
    "00545716": {"remote": (0, 1, 2)},  # 롯데렌탈 — 사용 횟수(중복 포함)
    "00160144": {"remote": (0, 1, 2)},  # 한국투자증권 — 원격접속 계정 수
    "00113492": {"remote": (0, 1, 2)},  # 깨끗한나라 — 간주근로제 영업직원 수
    "00565154": {"remote": (0, 1, 2)},  # 이노션 — 연간 평균 사용률로 계산
    "00113359": {"select": (0, 1, 2)},  # 교보증권 — 2,921명(직원 972명)
}
OTHER_BASIS = {
    "00170558": "직전연도·당해연도 출생 자녀",  # 코웨이
    "00115676": "직전년도~당해년도 출생 자녀",  # KG스틸
    "01074862": "24~25년 출생 자녀",  # 메가스터디교육
    "00164724": "전기 9월~당기 8월 출산",  # 현대엘리베이터
    "00541349": "분모가 육아휴직·배우자 출산휴가 사용자",  # 셀트리온제약
    "00265324": "분모가 출산휴가 사용자",  # CJ ENM
    "00372873": "분모가 출산휴가 사용자",  # KTis
    "00653024": "분모가 출산휴가 개시 인원",  # 진에어
    "01204056": "분모가 출산휴가 사용자",  # 하이브
    "01203312": "전년도 출생 자녀",  # 케이뱅크
}


# 각주에 1년이라는 말이 있어도 사용자 수의 설명일 뿐, 사용률의 계산식은 적지 않은 회사
NO_BASIS = {"00555874", "00266961", "00679314"}  # 제주항공·네이버·동성케미컬


def basis(corp, text):
    """사용률의 분모 — 'year': 아이가 태어난 지 1년 안인 직원(공시 서식의 계산법), 'wide': 육아휴직을 쓸 수 있는 직원 전체, None: 적지 않음"""
    if corp in OTHER_BASIS:
        return "other"
    if corp in NO_BASIS:
        return None
    flat = re.sub(r"\s+", "", clean(text))
    return "year" if YEAR_BASIS.search(flat) else "wide" if WIDE_BASIS.search(flat) else None


def build():
    year, rows, skipped = fiscal_year(), [], []
    for corp, rcept in companies():
        path = os.path.join(CACHE, corp + ".xml")
        text = open(path, encoding="utf-8").read() if os.path.exists(path) else ""
        data = entry(read(text, year)) if "NOT FOUND" not in text[:80] else {}
        if rcept.startswith(str(year)):  # 그해에 낸 보고서는 12월 결산이 아니다(신영증권 2024.4~2025.3) — 해 이름이 어긋나 싣지 않는다
            data = {}
        for group, columns in LEAVE_OUT.get(corp, {}).items():
            for name in ("rateWomen", "rateMen") if group == "rate" else (group,):
                if name in data:
                    data[name] = [None if i in columns else v for i, v in enumerate(data[name])]
        data = {k: v for k, v in data.items() if any(x is not None for x in v)}
        if len(data) < 2:
            skipped.append(corp)
            continue
        kind = basis(corp, text) if "rateWomen" in data or "rateMen" in data else None
        cells = (f'basis: "{kind}", ' if kind else "") + ", ".join(f"{k}: [{', '.join('null' if x is None else str(x) for x in v)}]" for k, v in data.items())
        rows.append(f'  "{corp}": {{ rcept: "{rcept}", {cells} }},')
    text = "\n".join([
        "// AUTO-GENERATED by scripts/dart-welfare.py — DO NOT EDIT.",
        f"// 사업보고서({year} 사업연도) '육아지원제도 사용 현황'·'유연근무제도 사용 현황'. 회사가 적은 값 그대로이고, 적지 않은 칸은 null 이다.",
        "// 남녀 사용률은 0~100%이고 전체 사용률과 앞뒤가 맞는 회사만 싣는다(분모를 다르게 센 회사는 뺀다). ★ 서버 전용 — 클라이언트 컴포넌트에서 import 금지.",
        "",
        "/** 올해·작년·재작년 순서 (DART_WELFARE_YEARS) */",
        "export type WelfareTriple = readonly [number | null, number | null, number | null];",
        "",
        "export interface WelfareEntry {",
        "  /** DART 접수번호 */",
        "  rcept: string;",
        "  /** 육아휴직 사용자(명) */",
        "  leave?: WelfareTriple;",
        "  /** 사용률의 분모 — year: 아이가 태어난 지 1년 안인 직원(공시 서식의 계산법), wide: 육아휴직을 쓸 수 있는 직원 전체, other: 회사가 정한 다른 방법, 없음: 계산식을 찾지 못함 */",
        '  basis?: "year" | "wide" | "other";',
        "  /** 육아휴직 사용률(%) */",
        "  rateWomen?: WelfareTriple;",
        "  rateMen?: WelfareTriple;",
        "  /** 육아기 단축근무·배우자 출산휴가(명) */",
        "  shorter?: WelfareTriple;",
        "  paternity?: WelfareTriple;",
        "  /** 원격근무(재택 포함)·선택근무·시차출퇴근(명) */",
        "  remote?: WelfareTriple;",
        "  select?: WelfareTriple;",
        "  stagger?: WelfareTriple;",
        "}",
        "",
        f'export const DART_WELFARE_YEARS = ["{year}", "{year - 1}", "{year - 2}"] as const;',
        "",
        "export const dartWelfare: Readonly<Record<string, WelfareEntry>> = {",
        *rows,
        "};",
        "",
    ])
    print(f"{len(rows)} companies, {len(skipped)} without the tables")
    if "--check" in ARGS:
        now = open(OUT, encoding="utf-8").read().replace("\r\n", "\n") if os.path.exists(OUT) else ""
        sys.exit(0 if now == text else "dartWelfare.ts 가 원문과 다르다")
    with open(OUT, "w", encoding="utf-8", newline="\n") as out:
        out.write(text)


{"fetch": fetch, "build": build}[ARGS[0]]()
