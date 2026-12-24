// 회사 쪽 사실 정정 고정 — N2-data-03 · N2-data-08 1단계 (R4, 2026-11-18)
//
// 사업·주주·소속·역사가 틀렸거나 자기 공시 카드와 어긋나던 회사 기록을 제자리에서 고쳤다.
// 모든 정정은 광고(CalcResultAd·CompanyTopAd·GuideMidAd·InArticleAd) 위 글자라 종전보다 넓어지면 안 된다.
// 폭 검사: 바뀐 부분(공통 앞·뒤를 뺀 가운데)의 글꼴 단위 합이 종전 이하. 글꼴 단위는 사이트 글꼴
// MoneySalaryText 기본 인스턴스의 advance(unitsPerEm 2048)를 fontTools 로 잰 값이다 — 한글 음절은 모두 1770,
// 숫자는 비례(1 이 가장 좁고 4 가 가장 넓다). 표에 없는 글자를 새로 쓰면 테스트가 실패한다(먼저 재고 표에 넣을 것).
// 공통 앞부분이 같고 가운데가 좁아지기만 하면 그 뒤 글자의 줄바꿈 위치는 같거나 앞당겨질 뿐 줄 수가 늘지 않는다.
// 회사 기록의 id·name·industry·tier·salary·lastUpdated 는 바꾸지 않는다(RL-19/34/35 선례).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { allCompanies } from "@/data/companies";

/** 사이트 글꼴 서브셋 6종의 unicode-range 합집합 — 새 문구에 서브셋 밖 글자가 없어야 한다 */
function siteFontCodepoints(): Set<number> {
  const source = readFileSync("src/app/fonts/siteFonts.generated.ts", "utf8");
  const set = new Set<number>();
  for (const range of source.matchAll(/prop: "unicode-range", value: "([^"]+)"/g)) {
    for (const part of range[1].split(",")) {
      const [first, last = first] = part.trim().slice(2).split("-").map((v) => parseInt(v, 16));
      for (let code = first; code <= last; code++) set.add(code);
    }
  }
  return set;
}
const FONT = siteFontCodepoints();
const outsideFont = (text: string) =>
  [...new Set([...text].filter((ch) => ch.codePointAt(0)! > 127 && !FONT.has(ch.codePointAt(0)!)))];

/** MoneySalaryText 기본 인스턴스 advance (2026-11-18 fontTools 측정, unitsPerEm 2048) */
const ADVANCE: Record<string, number> = {
  "0": 1220, "1": 898, "2": 1202, "3": 1264, "4": 1278, "5": 1222, "6": 1256, "7": 1130, "8": 1242, "9": 1256,
  " ": 514, "·": 520, ",": 528, ".": 520, "(": 698, ")": 698, K: 1272,
};
const HANGUL = 1770;
function advance(ch: string, side: "after" | "before"): number {
  if (/[가-힣]/.test(ch)) return HANGUL;
  if (ch in ADVANCE) return ADVANCE[ch];
  // 종전 쪽 글자는 0 으로 쳐도(아래 한계) 비교가 엄격해질 뿐이다. 새 쪽 글자는 반드시 잰 값이 있어야 한다.
  if (side === "before") return 0;
  throw new Error(`advance 표에 없는 새 글자: ${JSON.stringify(ch)}`);
}

/** 공통 앞·뒤를 뺀 가운데 부분 */
function changedMiddle(after: string, before: string): { a: string; b: string } {
  const A = [...after];
  const B = [...before];
  let p = 0;
  while (p < A.length && p < B.length && A[p] === B[p]) p++;
  let s = 0;
  while (s < A.length - p && s < B.length - p && A[A.length - 1 - s] === B[B.length - 1 - s]) s++;
  return { a: A.slice(p, A.length - s).join(""), b: B.slice(p, B.length - s).join("") };
}

/** after 가 before 보다 넓지 않다 — 바뀐 가운데의 글꼴 단위 합 비교 */
function notWider(after: string, before: string): boolean {
  const { a, b } = changedMiddle(after, before);
  const width = (text: string, side: "after" | "before") =>
    [...text].reduce((sum, ch) => sum + advance(ch, side), 0);
  return width(a, "after") <= width(b, "before");
}

function company(id: string) {
  const c = companyRepository.getById(id);
  if (!c) throw new Error(`missing company ${id}`);
  return c;
}

/** 원본 데이터 기록(파생 전) — lastUpdated 불변 확인용 */
function rawRecord(id: string) {
  const rows = allCompanies.filter((c) => c.id === id);
  if (rows.length !== 1) throw new Error(`raw record ${id}: ${rows.length}`);
  return rows[0];
}

describe("폭 검사 도구 자체", () => {
  it("숫자는 비례 폭 — 7→8 과 130→140 은 넓어지고, 같은 음절 수 한글 교체는 같다", () => {
    expect(notWider("8개", "7개")).toBe(false);
    expect(notWider("140년", "130년")).toBe(false);
    expect(notWider("K2소총", "K2전차")).toBe(true);
    expect(notWider("가나다", "가나")).toBe(false);
  });
});

describe("data-b03-M01 SNT모티브 — 방산 부문은 K2 소총 등 소화기(K2 전차 변속기는 SNT다이내믹스)", () => {
  it("히어로·키워드·장점에서 K2전차를 K2소총으로, 모두 종전 이하 폭", () => {
    const c = company("snt-motiv");
    expect(c.description).toBe("K2소총·방산 부품 및 자동차 모터를 생산하는 방산·자동차 복합 부품사. SNT그룹 핵심 계열사.");
    expect(c.culture.keywords).toEqual(["방산", "K2소총", "자동차모터"]);
    expect(c.culture.pros[0]).toBe("K2소총 등 총기류로 방산 수요 안정적");
    expect(JSON.stringify(c)).not.toContain("K2전차");
    expect(notWider(c.description, "K2전차 변속기·방산 부품 및 자동차 모터를 생산하는 방산·자동차 복합 부품사. SNT그룹 핵심 계열사.")).toBe(true);
    expect(notWider("K2소총", "K2전차")).toBe(true);
    expect(notWider(c.culture.pros[0], "K2전차 핵심 부품으로 방산 수요 안정적")).toBe(true);
    expect(outsideFont(c.description + c.culture.keywords.join("") + c.culture.pros.join(""))).toEqual([]);
    expect(rawRecord("snt-motiv").lastUpdated).toBe("2026-05-15");
  });
});

describe("data-b03-F07 동아에스티 — 박카스는 동아제약 브랜드, 동아에스티는 전문의약품 회사", () => {
  it("장점의 박카스 브랜드 영업력을 전문의약품·병의원 영업력으로 — 종전보다 좁다", () => {
    const c = company("dong-a-st");
    expect(c.culture.pros[1]).toBe("전문의약품 중심의 탄탄한 병의원 영업력");
    expect(JSON.stringify(c.culture)).not.toContain("박카스 브랜드 기반");
    expect(notWider(c.culture.pros[1], "박카스 브랜드 기반의 강력한 의약품 영업력")).toBe(true);
    // 히어로의 박카스 형제사(동아제약 분리) 설명은 사실이라 그대로
    expect(c.description).toContain("박카스");
    expect(outsideFont(c.culture.pros[1])).toEqual([]);
    expect(rawRecord("dong-a-st").lastUpdated).toBe("2026-05-15");
  });
});

describe("data-b03-M04 일동제약 — 1941년 창립(2026년 85년째), 70년 역사 아님", () => {
  it("장점 첫 줄 80년 역사, 안정적인 -> 안정된 으로 숫자 폭 증가를 상쇄해 종전보다 좁다", () => {
    const c = company("il-dong-pharma");
    expect(c.culture.pros[0]).toBe("80년 역사의 안정된 브랜드와 매출 기반");
    expect(JSON.stringify(c.culture)).not.toContain("70년 역사");
    expect(notWider(c.culture.pros[0], "70년 역사의 안정적인 브랜드와 매출 기반")).toBe(true);
    expect(outsideFont(c.culture.pros[0])).toEqual([]);
    expect(rawRecord("il-dong-pharma").lastUpdated).toBe("2026-05-15");
  });
});

describe("data-b03-F02 보령제약(중복 기록) — 삼진제약 계열 아님, 현재 사명은 보령", () => {
  it("히어로 꼬리를 현재 사명 안내로 — 종전보다 좁다, canonical·별칭·redirect 는 그대로(2월 308 병합 몫)", () => {
    const c = company("boryung-pharmaceutical");
    expect(c.description).toBe("카나브(고혈압치료제) 글로벌 기술수출 성공 제약사. 현재 사명은 보령.");
    expect(JSON.stringify(c)).not.toContain("삼진제약");
    expect(notWider(c.description, "카나브(고혈압치료제) 글로벌 기술수출 성공 제약사. 삼진제약·보령바이오파마 계열.")).toBe(true);
    expect(c.name.ko).toBe("보령제약");
    expect(outsideFont(c.description)).toEqual([]);
    expect(rawRecord("boryung-pharmaceutical").lastUpdated).toBe("2026-05-15");
  });
});

describe("data-b03-F05 병원 3곳 — 운영 재단·역사·부속병원 수", () => {
  it("서울아산병원은 아산사회복지재단(약칭 아산재단) 운영 — 현대아산재단 아님", () => {
    const c = company("asan-medical-center");
    expect(c.description.startsWith("아산재단 운영, 국내 최대 규모·최다 진료 사립병원.")).toBe(true);
    expect(JSON.stringify(c)).not.toContain("현대아산재단");
    expect(notWider(c.description, c.description.replace("아산재단 운영,", "현대아산재단 운영,"))).toBe(true);
    expect(rawRecord("asan-medical-center").lastUpdated).toBe("2026-05-15");
  });

  it("세브란스는 1885년 광혜원부터 — 140년 역사, 병원으로 -> 병원, 으로 숫자 폭 증가를 상쇄", () => {
    const c = company("severance-hospital");
    expect(c.description).toContain("국내 최초 현대식 병원, 140년 역사.");
    expect(c.description).not.toContain("130년 역사");
    expect(notWider(c.description, c.description.replace("병원, 140년 역사.", "병원으로 130년 역사."))).toBe(true);
    expect(rawRecord("severance-hospital").lastUpdated).toBe("2026-05-15");
  });

  it("가톨릭중앙의료원 부속병원은 8곳 — 7개 아님, 숫자 폭 증가는 낱말을 덜어 상쇄", () => {
    const c = company("catholic-medical-center");
    expect(c.description.startsWith("가톨릭대학교 운영 8개 병원 네트워크(서울성모병원·여의도성모병원 등).")).toBe(true);
    expect(c.culture.keywords).toEqual(["가톨릭병원", "서울성모병원", "8개병원"]);
    expect(c.culture.pros[0]).toBe("8개 병원 네트워크 근무 유연성");
    expect(JSON.stringify(c)).not.toMatch(/7개 ?(부속)?병원/);
    expect(notWider(c.description, c.description.replace("운영 8개 병원 네트워크", "운영 7개 부속병원 네트워크"))).toBe(true);
    expect(notWider("8개병원", "7개병원네트워크")).toBe(true);
    expect(notWider(c.culture.pros[0], "전국 7개 병원 네트워크 근무 유연성")).toBe(true);
    expect(rawRecord("catholic-medical-center").lastUpdated).toBe("2026-05-15");
  });

  it("서브셋 밖 글자 0", () => {
    for (const id of ["asan-medical-center", "severance-hospital", "catholic-medical-center"]) {
      const c = company(id);
      expect(outsideFont(c.description + c.culture.keywords.join("") + c.culture.pros.join(""))).toEqual([]);
    }
  });
});

describe("data-b04-M01 SK이노베이션 공시 카드 note — 바로 아래 DART 배지(+20.3%)와 반대로 읽히던 근거 없는 2024년 문장 삭제", () => {
  it("note 에서 2024년(1억6,800만원) 대비 하락 문장만 빠지고 나머지·헤드라인·출처는 그대로", () => {
    const d = company("sk-innovation").disclosed!;
    expect(d.note).toBe("직원 2,064명(SK E&S CIC 포함, 2024-11 합병 반영). 지주부문 소수 정예 구조라 평균이 높은 편.");
    expect(d.note).not.toContain("1억6,800");
    expect(d.note).not.toContain("대비 하락");
    expect(d.avgSalaryManwon).toBe(14600);
    expect(d.sourceUrl).toBe("https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260316000827");
    expect(rawRecord("sk-innovation").lastUpdated).toBe("2025-11-23");
  });

  it("companyMetaDescription A4' 고정본 대조에서 note 를 고친 다섯 카드만 빠진다(고정본 재생성 없음)", () => {
    const src = readFileSync("src/lib/__tests__/companyMetaDescription.test.ts", "utf8");
    expect(src).toMatch(/CARD_NOTE_CHANGED_AFTER_FIXTURE: readonly string\[\] = \["korea-investment", "sk-innovation", "hyundai", "kepco", "lgensol"\]/);
  });
});

describe("data-b02-F08 SKC 히어로 — 지금은 없는 사명 SKC솔믹스 괄호 삭제", () => {
  it("반도체 소재(SKC솔믹스) -> 반도체 소재, 나머지 문장(신입 영끌 약 6,600만원 포함)은 그대로", () => {
    const c = company("skc");
    expect(c.description).toBe(
      "SK그룹 소재 사업의 핵심 축. 2차전지 동박(SK넥실리스), 반도체 소재, 친환경 화학 사업까지 운영하는 글로벌 첨단소재 기업. 신입 영끌 약 6,600만원 수준."
    );
    expect(c.description).not.toContain("SKC솔믹스");
    expect(rawRecord("skc").lastUpdated).toBe("2026-05-15");
  });
});

describe("data-b03-F01 LS아이앤디 — LS ELECTRIC 사업(산업자동화·PLC)이 적혀 있던 쪽을 슈페리어에식스 투자사로 (N2-data-08 1단계)", () => {
  const OLD = {
    description: "LS그룹 계열 산업자동화·에너지 솔루션 기업. 전력기기·자동화 시스템·스마트팩토리 통합 공급.",
    benefit: "산업자동화·PLC 전문 교육 지원",
    keywords: ["자동화", "에너지", "산업"],
    pros: ["스마트팩토리 성장 수혜", "LS그룹 안정성", "전력·자동화 기술 전문성"],
    cons: ["제조업 보수적 문화", "현장 설치·유지보수 출장 多", "LS그룹 내 계열사 간 경쟁"],
  };

  it("소개문·복지·키워드·장단점이 LS아이앤디 사업(슈페리어에식스 투자)과 맞고 자동화·PLC·多 가 없다", () => {
    const c = company("ls-i-s");
    expect(c.description).toBe("LS그룹 계열 해외투자사. 미국 전선기업 슈페리어에식스 보유.");
    expect(c.benefits.find((b) => b.title === "교육 지원")?.description).toBe("전선·소재 직무 교육 지원");
    expect(c.culture.keywords).toEqual(["전선", "투자사", "북미"]);
    expect(c.culture.pros).toEqual(["북미 전력망 투자 수혜", "LS그룹 안정성", "전선·케이블 기술 전문성"]);
    expect(c.culture.cons).toEqual(["제조업 보수적 문화", "해외 법인 관리 업무 많음", "LS그룹 내 계열사 간 경쟁"]);
    const all = JSON.stringify({ d: c.description, b: c.benefits, k: c.culture });
    for (const gone of ["자동화", "PLC", "多", "스마트팩토리"]) expect(all, gone).not.toContain(gone);
  });

  it("광고 위 글자는 모두 종전 폭 이하 — 키워드 칩은 칩마다 음절 수 이하(flex-wrap 항목)", () => {
    const c = company("ls-i-s");
    expect(notWider(c.description, OLD.description)).toBe(true);
    expect(notWider(c.benefits.find((b) => b.title === "교육 지원")!.description!, OLD.benefit)).toBe(true);
    c.culture.keywords.forEach((k, i) => expect(notWider(k, OLD.keywords[i]), k).toBe(true));
    c.culture.pros.forEach((p, i) => expect(notWider(p, OLD.pros[i]), p).toBe(true));
    // 多 는 서브셋 밖(대체 글꼴) 글자 — 폭을 0 으로 쳐도 새 단점 줄이 좁다
    c.culture.cons.forEach((p, i) => expect(notWider(p, OLD.cons[i]), p).toBe(true));
  });

  it("id·이름·업종·tier·연봉·lastUpdated 불변, 서브셋 밖 글자 0", () => {
    const c = company("ls-i-s");
    expect(c.name).toEqual({ ko: "LS아이앤디", en: "LS I&D" });
    expect(c.industry).toBe("Industrial Systems");
    expect(c.tier).toBe("conglomerate");
    expect(c.salary.entry.base).toBe(50000000);
    expect(rawRecord("ls-i-s").lastUpdated).toBe("2026-05-15");
    expect(
      outsideFont(c.description + c.benefits.map((b) => b.description ?? "").join("") + c.culture.keywords.join("") + c.culture.pros.join("") + c.culture.cons.join(""))
    ).toEqual([]);
  });
});
