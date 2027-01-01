// 방문이 많은 쪽(DL이앤씨·현대자동차·기아·HD현대중공업·현대건설·한국항공우주산업·삼성서울병원, HD현대중공업 성과급 계산기)의 문장별 사실 재확인 — 2026-12-25.
// 값을 바꿀 때는 데이터 옆 주석의 출처를 다시 열어 본다. 임원 금액은 2025년 사업보고서의 미등기임원 1인평균이다.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { html as hdArticle } from "@/components/calc-articles/hd-hyundai-bonus";
import { ANNUAL_PER_BASIC } from "@/app/calc/hd-hyundai-bonus/data";
import { BONUS_PROFILES } from "@/data/bonusData";
import { companyPayNotes } from "@/data/companyPay";
import { dartStaff } from "@/data/dart/dartStaff";
import { corpCodeMap } from "@/data/dart/corpCodeMap";
import { buildCompanyFaq } from "@/lib/companyFaqItems";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";

const IDS = ["dl-enc", "hyundai", "kia", "hd-hyundai-heavy", "hyundai-enc", "kai", "samsung-seoul-hospital"] as const;
const get = (id: string) => companyRepository.getById(id)!;
const all = (id: string) => JSON.stringify([get(id).description, get(id).benefits, get(id).culture, get(id).workLife, get(id).careerLevels ?? [], get(id).disclosed ?? null]);
const notes = (id: string) => companyPayNotes.get(id)!.points.map((p) => `${p.title} ${p.text}`).join(" ");
const total = (id: string, k: "entry" | "junior" | "senior" | "lead" | "executive") =>
  (get(id).salary[k].base + (get(id).salary[k].incentive.avgAmount ?? 0)) / 10_000;

describe("회사 자료", () => {
  it.each<[string, string[], string[]]>([
    ["dl-enc", ["2021년 분할된 건설사", "부채비율 79%", "직원 22% 감소", "교육비와 지정 자격증 수당"], ["해외수당", "1억 클럽", "오너 일가", "건설의 명가", "강자", "인도네시아", "안정성"]],
    ["hyundai", ["세계 판매 3위 현대차그룹의", "이직률 0.42%", "원격근무 18,168명", "15.8", "59세 동결"], ["Top 3", "삼시세끼", "재택 권장", "9,451", "10,400", "14,046", "부인한 참고치", "5.6%"]],
    ["kia", ["근속연수에 따라 최대 30%", "무주택자 연 1%", "0.39%", "원격근무 1,840명"], ["Movement", "주 1~2회", "고용 안정성", "디자인 중심", "보수성"]],
    ["hd-hyundai-heavy", ["세계 최대 단일 조선소", "고등학교·대학교 등록금", "95%가 남성", "2019년 6월 분할 설립"], ["세계 1위 조선소", "대학원", "노조 진료비", "자격증", "급등", "재산정", "남초"]],
    ["hyundai-enc", ["2026년 시공능력평가 2위", "현대차·기아 13~30%", "본인·배우자", "격주 금요일"], ["We Build", "해외수당", "목돈", "회식", "거친", "위계", "현장 근무 필수"]],
    ["kai", ["국내 유일 완제기 제조사", "1인 1실 기숙사", "선택근무 4,792명", "첫째·둘째 1,000만원"], ["사원 아파트", "공기업", "정시 퇴근", "느린 의사결정"]],
    ["samsung-seoul-hospital", ["삼성생명공익재단이 운영하는", "7,247명", "본인과 직계가족의 본원 진료", "출근 37개 노선"], ["삼성그룹 운영", "복지카드", "계열사 할인", "성과 압박", "생활비"]],
  ])("%s: 확인한 사실이 있고 근거 없던 문구는 없다", (id, now, before) => {
    for (const s of now) expect(all(id), s).toContain(s);
    for (const s of before) expect(all(id), s).not.toContain(s);
  });

  it("복지에 출처 없는 금액이 없고, 인센티브 상한은 추정이라고 적으며, 연차는 법정 15일이다", () => {
    for (const id of IDS) {
      expect(get(id).benefits.filter((b) => (b.value ?? 0) > 0), id).toEqual([]);
      expect(get(id).incentiveCard, id).toEqual({ sub: "연봉 대비 추정" });
      expect(get(id).workLife.vacation.days, id).toBe(15);
      expect((get(id).lastUpdated ?? "") >= "2026-12-25", id).toBe(true); // 새해 요율로 다시 계산된 회사는 2027-01-01
    }
    // 원격근무를 쓰는 직원이 넷 중 하나인 현대차만 혼합형
    expect(IDS.filter((id) => get(id).workLife.remoteWork.policy !== "office")).toEqual(["hyundai"]);
  });

  it("임원 총액은 2025년 사업보고서의 미등기임원 1인평균이다", () => {
    expect(Object.fromEntries(IDS.slice(0, 6).map((id) => [id, total(id, "executive")]))).toEqual({
      "dl-enc": 32500, hyundai: 56300, kia: 44600, "hd-hyundai-heavy": 42341, "hyundai-enc": 34800, kai: 32500,
    });
  });

  it("리드(11~15년차)는 회사가 밝힌 관리직·책임급 남녀 평균 사이다", () => {
    const range: [string, number, number][] = [["hyundai", 14252, 16255], ["kia", 14318, 16781], ["hd-hyundai-heavy", 12400, 13900], ["hyundai-enc", 10766, 12922]];
    for (const [id, low, high] of range) {
      expect(total(id, "lead"), id).toBeGreaterThanOrEqual(low);
      expect(total(id, "lead"), id).toBeLessThanOrEqual(high);
    }
    expect(get("hyundai").salary.lead.base / 10_000).toBeLessThanOrEqual(10_428); // 책임급 남성 평균 기본급
  });

  it("KAI: 신입은 교육부가 밝힌 약 7,000만원, 3~15년차는 사무직 남성 공시 평균(12.2년)까지 이은 선 위에 있다", () => {
    const [, , ...segments] = dartStaff[(corpCodeMap as Record<string, { corpCode: string }>).kai.corpCode];
    const [, tenure, pay] = segments.find((s) => s[0] === "사무직")![1]!;
    const avg = pay!;
    expect([tenure, avg]).toEqual([12.2, 12300]);
    expect(total("kai", "entry")).toBe(7000);
    const at = (years: number) => 7000 + ((avg - 7000) * (years - 1.5)) / (tenure! - 1.5);
    for (const [k, years] of [["junior", 4], ["senior", 8], ["lead", 13]] as const) expect(Math.abs(total("kai", k) - at(years)), k).toBeLessThan(30);
  });

  it("기아 신입 기본급은 '최저임금의 223.9%'(2025년 월 209만6,270원)와 100만원 안에서 맞는다", () => {
    expect(Math.abs((2_096_270 * 12 * 2.239) / 10_000 - get("kia").salary.entry.base / 10_000)).toBeLessThan(100);
  });
});

describe("닫힌 답: 신입 초봉 보도를 함께 적는다", () => {
  it.each<[string, string[]]>([
    ["dl-enc", ["한국금융신문", "5,000만~5,800만원"]],
    ["hyundai", ["중앙일보", "9,400여만원", "기본급 5,000만원 중반"]],
    ["kia", ["223.9%", "약 5,630만원"]],
    ["hd-hyundai-heavy", ["시사브리핑", "7,000만~8,000만원"]],
    ["hyundai-enc", ["한국금융신문", "5,000만~5,800만원"]],
    ["kai", ["교육부 관계자", "약 7,000만원"]],
    ["samsung-seoul-hospital", ["뉴스투데이는 2017년 5월", "4,000만~4,400만원"]],
  ])("%s", (id, words) => {
    const answer = buildCompanyFaq(get(id)).find((x) => x.question.includes("신입 초봉"))!.answer;
    for (const w of words) expect(answer, w).toContain(w);
    expect(answer).not.toMatch(/올해|내년|작년/);
  });
});

describe("회사가 밝힌 직급별 평균을 본문에 적는다", () => {
  it.each<[string, string[]]>([
    ["dl-enc", ["남 1억2,200만·여 1억500만원", "남 6,700만·여 6,300만원"]],
    ["hyundai", ["2023년 0.81%, 2024년 0.39%, 2025년 0.42%"]],
    ["kia", ["남 1억6,781만·여 1억4,318만원", "남 8,367만·여 6,650만원"]],
    ["hd-hyundai-heavy", ["남 1억2,400만·여 1억3,900만원", "2026년분 성과급 763%"]], // 디지털데일리 2026-12-30 — '700% 안팎' 전망 자리
    ["hyundai-enc", ["남 1억2,922만·여 1억766만원"]],
    ["kai", ["교육부가 2026년 8월 31일 밝힌 수준"]],
  ])("%s", (id, words) => {
    for (const w of words) expect(notes(id), w).toContain(w);
  });

  it("현대차 직급표의 사무·연구직은 회사 보고서의 2025년 평균이다", () => {
    const [office] = get("hyundai").careerLevels!;
    expect(office.steps.map((s) => [s.label, s.baseManwon, s.totalManwon])).toEqual([
      ["매니저 남성", 6135, undefined], ["매니저 여성", 6409, undefined], ["책임매니저 남성", 10428, 16255], ["책임매니저 여성", 9597, 14252],
    ]);
  });
});

describe("HD현대중공업 성과급 계산기", () => {
  const page = readFileSync("src/app/calc/hd-hyundai-bonus/page.tsx", "utf8");
  const client = readFileSync("src/app/calc/hd-hyundai-bonus/Client.tsx", "utf8");

  it("보도된 지급률 추이와 지급 조건을 적고, 근거 없던 400%·1,400%·통상임금은 없다", () => {
    for (const s of ["2023년 251%, 2024년 377%(해사신문), 2025년 638%", "763%", "영업이익이 일정 수준에 이르면", "별도 법인"]) expect(page).toContain(s);
    expect(page + client).not.toMatch(/평년|1,400%|통상임금\)|아주경제|쏘아 올린|사업부별 영업이익 차등/);
    for (const s of ["763%", "638%", "377%", "2023년분은 251%"]) expect(hdArticle).toContain(s);
    expect(hdArticle).not.toMatch(/이 계산기의 600%|700% 안팎/);
  });

  it("추정 연봉 배수는 화면·답변·회사 표가 같은 28배다", () => {
    expect(ANNUAL_PER_BASIC).toBe(28);
    expect(page).toContain("월 기본급의 28배로 가정합니다");
    expect(client).toContain("기본급 × {ANNUAL_PER_BASIC}");
  });

  it("리포트의 2026년분은 763%, 2025년분은 합병 전 소속 638%이고 출처가 보도 이름과 날짜다", () => {
    const [latest, hhi, samho] = BONUS_PROFILES.find((p) => p.calcSlug === "hd-hyundai-bonus")!.payouts;
    expect([latest.percentOfBase, hhi.percentOfBase, samho.percentOfBase]).toEqual([763, 638, 837]);
    expect(latest.source).toBe("아주경제 2026-12-30, 디지털데일리 2026-12-30");
    expect(hhi.note).toContain("559%");
    expect(hhi.source).toBe("파이낸셜뉴스 2025-12-30, 대한경제 2026-02-09");
  });
});

it("KAI 연봉 글은 교육부가 밝힌 고졸 초봉을 적고, '초봉 수치가 없다'고 하지 않는다", () => {
  const guide = readFileSync("src/lib/guides/job-salary-deepdive-2026.ts", "utf8");
  expect(guide).toContain("고졸 신입 초봉은 약 7,000만원");
  expect(guide).not.toContain("KAI 신입 초봉은 공시·언론 보도로 확인된 수치가 없습니다");
});
