#!/usr/bin/env python3
"""사업보고서 원문 '직원 등의 현황' 표의 합계 줄(1인평균 급여액) → scripts/dart-filing-totals.json

    DART_API_KEY=... python3 scripts/dart-filing-totals.py fetch [--cache <폴더>]   원문에서 그 표만 받아 둔다(회사마다 한 번, 쉬어 가며. 다시 돌리면 이어서)
    python3 scripts/dart-filing-totals.py build [--cache <폴더>] [--check]          받아 둔 것으로 파일을 만든다(네트워크·키 없음). 이어서 dart-etl.mjs emit

왜: OpenDART 직원현황 API 는 부문·성별 줄만 주고 합계 줄은 주지 않는다. 줄별 평균을 우리가 인원으로 묶으면 회사가 적은 공식 평균과 다를 수 있다
(2026-12-27 회사 쪽 293곳을 원문과 대조: HD현대중공업 9,500만 → 1억 1,422만원, 키움증권 1억 4,300만 → 1억 6,603만원, GS리테일 6,700만 → 7,700만원).
쓰는 조건: 합계 줄의 1인평균이 줄별 1인평균의 최저와 최고 사이에 있을 때만(남녀 값을 더해 적은 휴젤 128백만원 같은 오기를 거른다). 줄별 값이 비어 있으면
급여총액÷인원과 35% 안일 때만. 평균 근속은 합계 줄이 줄별 가중 평균과 반년 넘게 다를 때만 함께 적는다(CJ제일제당 9.3 → 7.7년). 걸러진 회사는 화면에 적어 주고 파일에 넣지 않는다 — 그 회사는 dart-etl.mjs 의 종전 계산을 쓴다.
접수번호가 같은 보고서에만 쓰이므로(dart-etl.mjs), 다음 해 4월 새 보고서가 나오면 fetch → build 를 다시 돌린다. 캐시는 저장소에 넣지 않는다(.gitignore 의 .dart-cache).
키는 환경 변수로만 받고 화면에 찍지 않는다.
"""
import io
import json
import os
import re
import sys
import time
import urllib.request
import zipfile

sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DART = os.path.join(ROOT, "src", "data", "dart")
OUT = os.path.join(ROOT, "scripts", "dart-filing-totals.json")
ARGS = sys.argv[1:]
CACHE = ARGS[ARGS.index("--cache") + 1] if "--cache" in ARGS else os.path.join(ROOT, "scripts", ".dart-cache")
FILING = os.path.join(CACHE, "filing")
API = "https://opendart.fss.or.kr/api/document.xml?crtfc_key=%s&rcept_no=%s"
RANGE = (1200, 30000)  # 만원 — dart-etl.mjs 의 V3 와 같다
EXTRA_STOCKS = {"003620"}  # 회사 쪽은 없지만 글의 표에 이름과 평균이 실린 상장사(KG모빌리티 — src/data/payStats2026.ts)


def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


def number(text):
    text = str(text or "").replace(",", "")
    m = re.search(r"\d+(?:\.\d+)?", text)
    return float(m.group(0)) if m else None


def manwon(value, near):
    """원·천원·만원·백만원 가운데 급여 범위에 드는 단위로 만원을 만든다. 둘이면 near 에 가까운 쪽"""
    found = [value * scale for scale in (1e-4, 0.1, 1, 100) if RANGE[0] <= value * scale <= RANGE[1]]
    return min(found, key=lambda x: abs(x - near)) if found else None


def years(text):
    """'9년 3개월'·'9.3년'·'9.3'·'111개월' → 년"""
    text = str(text or "")
    m = re.search(r"(\d+(?:\.\d+)?)\s*년\s*(?:(\d+)\s*개?월)?", text)
    if m:
        return float(m.group(1)) + int(m.group(2) or 0) / 12
    if "개월" in text:
        return (number(text) or 0) / 12 or None
    return number(text)


def filed_tenure(cell_text, rows):
    value = years(cell_text)
    each = [(years(r.get("avrg_cnwk_sdytrn")), number(r.get("sm"))) for r in rows]
    each = [(y, n) for y, n in each if y and n]
    if not value or not each or not min(y for y, _ in each) <= value <= max(y for y, _ in each):
        return None
    mean = sum(y * n for y, n in each) / sum(n for _, n in each)
    return round(value, 1) if abs(value - mean) >= 0.5 else None


def employees(corp):
    path = os.path.join(CACHE, "emp", corp + ".json")
    return json.loads(read(path))["list"] if os.path.exists(path) else []


def targets():
    """회사 쪽이 있는 회사 전부 + 상장사 쪽 가운데 줄별 평균이 비었거나 두 계산이 크게 다른 큰 회사"""
    codes = set(re.findall(r'corpCode:\s*"(\d{8})"', read(os.path.join(DART, "corpCodeMap.ts"))))
    text = read(os.path.join(DART, "dartDisclosed.ts"))
    listed, _ = json.JSONDecoder().raw_decode(text[text.index("= [") + 2:])
    for row in listed:
        if row["stockCode"] in EXTRA_STOCKS or row.get("reportedAvgManwonRaw") is None or ((row.get("divergencePct") or 0) >= 8 and row["employeeCount"] >= 300):
            codes.add(row["corpCode"])
    return sorted((corp, employees(corp)[0]["rcept_no"]) for corp in codes if employees(corp))


def saved():
    """받아 둔 보고서 전부 — targets() 는 emit 뒤의 자료를 보고 정하므로, 그것만 쓰면 다시 돌릴 때마다 목록이 달라진다"""
    for name in sorted(os.listdir(os.path.join(CACHE, "emp"))):
        corp = name[:-5]
        rows = employees(corp) if re.fullmatch(r"\d{8}\.json", name) else []
        if rows and os.path.exists(os.path.join(FILING, rows[0]["rcept_no"] + ".xml")):
            yield corp, rows[0]["rcept_no"]


def staff_part(archive):
    kept = ""
    for name in archive.namelist():
        raw = archive.read(name)
        try:
            text = raw.decode("utf-8")
        except UnicodeDecodeError:
            text = raw.decode("cp949", "replace")
        at = [m.start() for m in re.finditer(r"1인\s*평균\s*급여액", text)]
        if at:
            kept += text[max(0, min(at) - 9000):max(at) + 60000]
    return kept


def fetch():
    key = os.environ.get("DART_API_KEY", "").strip()
    if not key:
        sys.exit("DART_API_KEY 환경 변수가 없습니다")
    os.makedirs(FILING, exist_ok=True)
    todo = [(c, r) for c, r in targets() if not os.path.exists(os.path.join(FILING, r + ".xml"))]
    print("받을 보고서", len(todo), flush=True)
    failed = 0
    for corp, receipt in todo:
        try:
            request = urllib.request.Request(API % (key, receipt), headers={"User-Agent": "Mozilla/5.0"})
            body = urllib.request.urlopen(request, timeout=120).read()
            if body[:2] != b"PK":
                raise RuntimeError(re.sub(r"\s+", " ", body[:200].decode("utf-8", "ignore")))
            text = staff_part(zipfile.ZipFile(io.BytesIO(body)))
            with open(os.path.join(FILING, receipt + ".xml"), "w", encoding="utf-8") as f:
                f.write(text)
            failed = 0
            time.sleep(1.2)
        except Exception as error:  # noqa: BLE001 — 한 곳의 실패로 멈추지 않는다. 다시 돌리면 이어 받는다
            failed += 1
            print("실패", corp, receipt, str(error).replace(key, "***")[:140], flush=True)
            if failed >= 5:
                sys.exit("다섯 번 이어서 실패해 멈춥니다(한도나 점검일 수 있음)")
            time.sleep(15)


def cell(html):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>|&nbsp;|&cr;", " ", html)).strip()


def total_row(text):
    """직원 현황 표의 합계 줄: 합계 | 정규 전체 | 단시간 | 기간제 전체 | 단시간 | 인원 | 근속 | 급여총액 | 1인평균 | 비고"""
    for table in re.findall(r"<TABLE\b.*?</TABLE>", text, re.S | re.I):
        if not re.search(r"1인\s*평균", table) or not re.search(r"근속|기간의\s*정함", table):
            continue
        for row in re.findall(r"<TR\b.*?</TR>", table, re.S | re.I):
            cells = [cell(x) for x in re.findall(r"<T[DHEU]\b[^>]*>(.*?)</T[DHEU]>", row, re.S | re.I)]
            if len(cells) >= 9 and re.sub(r"\s", "", cells[0]) in ("합계", "총계", "총합계", "전체합계") and number(cells[8]):
                return number(cells[5]), cells[6], number(cells[7]), number(cells[8])
    return None


def build():
    totals, skipped = {}, []
    for corp, receipt in saved():
        found = total_row(read(os.path.join(FILING, receipt + ".xml")))
        if not found:
            skipped.append((corp, receipt, "합계 줄 없음"))
            continue
        people, tenure_text, payroll, average = found
        rows = [r for r in employees(corp) if number(r.get("jan_salary_am")) and number(r.get("sm"))]
        near = manwon(number(rows[0]["jan_salary_am"]), 7000) if rows else 7000
        value = manwon(average, near or 7000)
        if value is None:
            skipped.append((corp, receipt, "단위를 알 수 없음 %s" % average))
            continue
        each = [x for x in (manwon(number(r["jan_salary_am"]), value) for r in rows) if x]
        if each:
            ok = min(each) <= value <= max(each)
            why = "줄별 %d~%d 밖" % (min(each), max(each))
        else:
            ok = bool(people and payroll) and abs(payroll / people / average - 1) <= 0.35
            why = "급여총액÷인원과 다름"
        if ok:
            totals[corp] = {"rceptNo": receipt, "manwon": round(value, 1)}
            tenure = filed_tenure(tenure_text, rows)
            if tenure:
                totals[corp]["tenure"] = tenure
        else:
            skipped.append((corp, receipt, "%s: %s" % (why, round(value, 1))))
    text = "{\n" + ",\n".join('  "%s": %s' % (c, json.dumps(v)) for c, v in sorted(totals.items())) + "\n}\n"
    for item in skipped:
        print("뺌", *item)
    print("합계 줄", len(totals), "곳, 뺀 곳", len(skipped))
    if "--check" in ARGS:
        same = os.path.exists(OUT) and read(OUT).replace("\r\n", "\n") == text
        sys.exit(0 if same else "scripts/dart-filing-totals.json 이 받아 둔 원문과 다릅니다")
    with open(OUT, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


if __name__ == "__main__":
    command = ARGS[0] if ARGS else ""
    if command == "fetch":
        fetch()
    elif command == "build":
        build()
    else:
        sys.exit("사용법: dart-filing-totals.py fetch | build [--check]")
