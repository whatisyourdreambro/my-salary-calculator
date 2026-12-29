// 2026-12-25 bonus-03 — 카카오 8/7 타결값, 현대로템 2026 임단협 상태, 13월의 월급 FAQ 일정, 광고 위 줄 길이.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import KakaoClient from "@/app/calc/kakao-bonus/Client";
import { BONUS_CALCS } from "@/data/bonusCalcHub";
import { BONUS_SEASON_ROWS } from "@/data/bonusSeason2027";
import { companyPayBelowNotes } from "@/data/companyPay/below";
import { koGuides } from "@/lib/guidesContent";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8").replace(/\s+/g, " ");

describe("카카오 성과급 계산기 — 2026 임금협약 8/7 타결(연봉총액 재원 6.3%·특별격려금 300만원)", () => {
  it("기본 합계는 PI 1,800만 + RSU 675만 + 격려금 300만 = 2,775만원, 세금은 854만원", () => {
    const text = renderToStaticMarkup(createElement(KakaoClient)).replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
    // 2027 요율 손 계산: 소득세 6,466,611 + 지방소득세 646,661 + 건강·장기요양 1,136,281 + 고용 277,500 = 8,527,053원
    expect(text).toContain("격려금2026 노사합의300만원");
    expect(text).toContain("총 보상 (세전)2,775만원");
    // 세후·공제·공제율이 저마다 한 줄에 선다(공용 결과 칸 — 금액이 길어져도 줄이 늘지 않는다)
    expect(text).toContain("세금·보험 −853만원공제율 30.7%");
    expect(text).not.toContain("실효세율");
  });
  it("제시안 상태 문구가 남지 않고 100만원은 '5월 제시안'으로만 나온다", () => {
    const page = read("src/app/calc/kakao-bonus/page.tsx");
    const client = read("src/app/calc/kakao-bonus/Client.tsx");
    for (const s of ["노사 합의 진행 중", "합의 가능성 높음", "6.8% 인상안"]) expect(page).not.toContain(s);
    for (const s of ["사측 제안", "6.8%", "격려금 100만원"]) expect(client).not.toContain(s);
    expect(page.match(/격려금 100만원/g)).toHaveLength(1);
    expect(page).toContain("회사 제시안(6.8% 인상 + 격려금 100만원)과는 다른 최종 내용");
  });
});

describe("현대로템 — 2026 임단협은 공시로 타결이 확인됐고, 계산은 아직 2025년 타결안이다", () => {
  it("'미확인'이 남지 않고, 무엇으로 확인했는지와 반영하지 않은 것을 함께 적는다", () => {
    const page = read("src/app/calc/hyundai-rotem-bonus/page.tsx");
    for (const s of ["논의 진행 중", "2026-09-26 기준 찬반투표", "즉시 이 페이지에 반영", "결과 미확인", "확인하지 못"]) expect(page).not.toContain(s);
    // DART 2026-11-25 자기주식 처분 결정 — 처분목적 '2026년 임금협상 결과에 따른주식지급', 직원 4,666명, 12월 30일
    expect(page).toContain("⏰ 2026 임단협 타결 확인 — 11/25 공시");
    expect(page).toContain("'2026년 임금협상 결과에 따른' 주식을 12월 30일에 직원 4,666명에게 준다고 공시했습니다");
    expect(page).toContain("2026 임단협 타결 미반영");
    const facts = companyPayBelowNotes.get("hyundai-rotem")!.points.map((point) => point.text).join(" ");
    expect(facts).toContain("직원 4,666명에게");
    expect(facts).toContain("12월 30일에 준다고 공시했습니다");
  });
});

describe("회사 쪽에 새로 실은 사실과 계산기가 서로 다르게 말하지 않는다(2026-12-27)", () => {
  const facts = (id: string) => companyPayBelowNotes.get(id)!.points.map((point) => `${point.title} ${point.text}`).join(" ");
  it("카카오 RSU: 모두 같은 수이고 조건은 지급일 재직이다 (DART 2026-11-30)", () => {
    const page = read("src/app/calc/kakao-bonus/page.tsx");
    for (const s of ["1년 근속", "RSU 부여는 직급", "실제 RSU·PI"]) expect(page).not.toContain(s);
    for (const s of ["135주씩 약속한 몫", "101주씩 약속했고", "3,626명에게 36만 6,226주", "주식 지급일까지 재직"]) expect(page).toContain(s);
    expect(facts("kakao")).toMatch(/3,775명에게 135주씩.*3,743명에게 101주씩/);
  });
  it("포스코 PI: 2025년 실적분 1인 평균 약 70만원 (시사저널 2026-02-05)", () => {
    const page = read("src/app/calc/posco-bonus/page.tsx");
    expect(page).not.toMatch(/산식과 지급률은 공개된 보도를 찾지 못/);
    expect(page).not.toContain("산식·지급률 보도 없음");
    expect(page).toContain("1인당 평균 70만원 수준으로 보도됐습니다(시사저널 2026-02-05)");
    expect(facts("posco")).toContain("1인당 평균 지급액이 70만원 수준");
    expect(BONUS_SEASON_ROWS.find((row) => row.companies[0][0] === "posco" && row.scheme === "PI")!.rate).toBe("1인 평균 약 70만원");
  });
  it("GS칼텍스: 11월 격려금 400%는 기본연봉의 20%와 같은 돈이고, 평균 급여는 가장 새 사업보고서 값이다", () => {
    const page = read("src/app/calc/gs-caltex-bonus/page.tsx");
    const client = read("src/app/calc/gs-caltex-bonus/Client.tsx");
    expect(page).not.toContain("기준 금액은 기사에 없어");
    expect(page).toContain("이데일리(2026-11-26)는 같은 돈을 기본연봉의 20%로 적었고");
    expect(facts("gs-caltex")).toContain("11월 특별격려금 연봉의 20%");
    // DART 2025 사업보고서(20260331004120) 직원 현황 합계 행 127,516천원 — 회사 쪽 공시 카드는 백만원 단위 1억 2,800만원
    for (const src of [page, client]) expect(src).toContain("1억 2,752만원");
    expect(client).not.toContain("6,575만원");
    expect(companyRepository.getById("gs-caltex")!.disclosed!.avgSalaryManwon).toBe(12_800);
  });
  it("두산에너빌리티 성과급은 연초가 아니라 3월 주주총회 뒤에 나온다 (경남도민일보 2026-02-12)", () => {
    expect(BONUS_CALCS.find((calc) => calc.companyId === "doosan-enerbility")!.seasonLabel).toBe("3월 지급");
    expect(facts("doosan-enerbility")).toContain("성과급은 3월 주총 직후");
  });
});

describe("13월의 월급 — 새해 앞뒤 모두 맞는 답", () => {
  const page = read("src/app/calc/january-bonus/page.tsx");
  it("회사 지급 법정 기한과 2026년 조기 지급일은 회사가 받는 날이라고 밝힌다", () => {
    expect(page).toContain("국세청이 회사에 환급금을 지급하는 법정 기한은 2027년 4월 9일");
    expect(page).toContain("이 날짜는 회사가 받는 날이지 직원이 받는 날이 아닙니다");
    expect(page).not.toMatch(/2027년에는? 3월 18일/); // 2027년 조기 지급일은 발표 전이다
    expect(page).not.toContain("12월 31일 이전에 다음 항목을 챙기면");
    expect(page).not.toContain("5월에 환급받습니다");
  });
  it("간소화 개통일과 월세 한도 구분은 공제 한도표 글이 맡는다(2026-12-26)", () => {
    const guide = koGuides.find((g) => g.slug === "year-end-tax-2026")!.content;
    expect(guide).toContain("2027년 1월 15일(금)");
    expect(guide).toContain("월세 한도 1,400만원과 부양가족 소득 300만원은 2027년 귀속부터입니다. 2027년 1~2월 정산은 1,000만원과 100만원으로 합니다");
  });
});
