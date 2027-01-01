// 방문이 많은 쪽(SK하이닉스 성과급 계산기, SK하이닉스·SK AX·원익IPS·KT·SK텔레콤·LG전자·LG에너지솔루션)의 문장별 사실 재확인 — 2026-12-25.
// 값을 바꿀 때는 데이터 옆 주석의 출처를 다시 열어 본다. 재택·선택근무 인원과 육아휴직 사용률은 사업보고서 '직원 등의 현황'이다.
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

const { stub } = vi.hoisted(() => ({ stub: () => null }));
vi.mock("@/components/AdPlacement", () => ({
  HomeTopAd: stub, CalcResultAd: stub, GuideMidAd: stub, SidebarAd: stub, InArticleAd: stub, MultiplexAd: stub, Display2Ad: stub, ResultAd: stub,
}));
vi.mock("next/dynamic", () => ({ default: () => stub }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/salary-db",
  useRouter: () => ({ push() {}, replace() {}, prefetch() {} }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));

import CompanyDetailClient from "@/app/salary-db/[id]/CompanyDetailClient";
import { bodyNumbers } from "@/app/salary-db/[id]/companyBody";
import { DEFAULT_PROFIT_TRILLION, EMPLOYEES } from "@/app/calc/sk-hynix-bonus/psData";
import CompanyDisclosedSalary from "@/components/CompanyDisclosedSalary";
import { companyPayNotes } from "@/data/companyPay";
import { companyMetadataInput, companyPageTitleAndDescription } from "@/lib/companyPageMetadata";
import { buildCompanyMetadata } from "@/lib/seo";
import { corpCodeMap } from "@/data/dart/corpCodeMap";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { CARD_YOY_CONFLICT_CORPS } from "@/lib/salary-data/dartHistoryGuards";
import { dartCompanyStatsById } from "@/lib/salary-data/dartReport";

const get = (id: string) => companyRepository.getById(id)!;
const all = (id: string) => JSON.stringify([get(id).description, get(id).benefits, get(id).culture, get(id).workLife, get(id).careerLevels ?? [], get(id).incentiveCard ?? null]);
const notes = (id: string) => companyPayNotes.get(id)!.points.map((p) => `${p.title} ${p.text}`).join(" ");
const SEVEN = ["sk-hynix", "sk-cc", "wonik-ips", "kt", "skt", "lgelectronics", "lgensol"];

describe("SK하이닉스 성과급 계산기", () => {
  it("기본 전망은 11월 보도의 284조원이고, 1인 평균은 보도처럼 약 8억원이 된다", () => {
    expect(Math.round((DEFAULT_PROFIT_TRILLION * 1e12 * 0.1) / EMPLOYEES / 1e8)).toBe(8);
    expect(readFileSync("src/app/calc/sk-hynix-bonus/StockScenarioSimulator.tsx", "utf8")).toContain("useState(8); // 내 PS 산정액 (억원)");
  });

  it("답변: 주주총회 승인 조건, 첫 합의안의 현금 선택, 2025년분과 견준 오차, 삼성 특별경영성과급을 함께 적는다", () => {
    const page = readFileSync("src/app/calc/sk-hynix-bonus/page.tsx", "utf8");
    for (const s of ["개정 상법에 따라 주주총회 승인도", "9월 수정안을 전한 보도에는 이 예외가 남았는지 나오지 않습니다", "1억 4,820만원보다 8%쯤 적습니다", "DS 영업이익의 10.5%를 재원으로 세금을 뗀 뒤 자사주로"])
      expect(page).toContain(s);
    // 47.2조 × 10% ÷ 34,549명 = 약 1억 3,700만원 (연봉 1억원 기준)
    const model = (47.2e12 * 0.1) / EMPLOYEES;
    expect(Math.round(model / 1e6)).toBe(137);
    expect(Math.round((1 - model / 148_200_000) * 100)).toBe(8);
    // 2026년 6월 말 직원 3만6,150명(DART 반기보고서 rcpNo=20260814003509)으로 나누면 약 4% 적다
    expect(Math.round((1 - EMPLOYEES / 36_150) * 100)).toBe(4);
    expect(page).toContain("3만 6,150명(반기보고서)으로 바꾸면 1인당 평균은 약 4% 줄어듭니다");
  });
});

describe("회사 자료", () => {
  it.each<[string, string[], string[]]>([
    ["sk-hynix", ["선택근무 20,923명", "상한 없음", "회당 50만원"], ["수평적 지향", "자유로운 연차", "5~6년차", "사업부 핵심 인력"]],
    ["sk-cc", ["SK㈜의 AI·IT서비스 사업부문", "4,419명 중 4,131명", "여성 87.7%·남성 15.1%"], ["SK클라우드존", "BPO", "대전", "주 2일 재택", "복지포인트", "워라밸", "화재"]],
    ["wonik-ips", ["코스닥 상장사", "하루 세 끼 무상", "선택근무 1,012명"], ["장비 1위", "연 120만원", "잦은 야근", "싸이클"]],
    ["kt", ["재택 7,785명·선택근무 9,854명", "약 75%(2018년 합의)", "월 최대 16만원", "영업이익 1조원"], ["공기업", "정치", "낙하산", "전액", "낮은 업무 강도"]],
    ["skt", ["재택 4,674명·선택근무 4,803명", "5억7,900만원(113명)", "연 39일"], ["54일", "5억1,800만원", "2019년 8월 직급체계", "Sphere", "신의직장", "연 300만원"]],
    ["lgelectronics", ["선택근무 25,500명", "휴직 최장 6개월", "여성 98.1%·남성 15.2%"], ["팀바팀", "임직원몰", "연 100만원", "무난한 분위기", "활력 저하"]],
    ["lgensol", ["재택 5,448명·선택근무 9,836명", "본인·배우자·자녀·부모", "870%→50%"], ["원격 근무 활성화", "연 200만원", "성장통", "코스피 상위주", "파견 기회"]],
  ])("%s: 확인한 사실이 있고 근거 없던 문구는 없다", (id, now, before) => {
    for (const s of now) expect(all(id), s).toContain(s);
    for (const s of before) expect(all(id), s).not.toContain(s);
  });

  it("복지에 붙은 금액은 실제 지급률로 계산한 성과급 두 곳뿐이다", () => {
    const valued = SEVEN.flatMap((id) => get(id).benefits.filter((b) => (b.value ?? 0) > 0).map((b) => `${id} ${b.title}`));
    expect(valued).toEqual(["sk-hynix PS (초과이익분배금)", "lgensol 성과급 PS"]);
  });

  it("재택을 거의 쓰지 않는 회사는 '출근', 나머지는 '혼합형' — 연차는 법정 15일", () => {
    const policy = Object.fromEntries(SEVEN.map((id) => [id, get(id).workLife.remoteWork.policy]));
    expect(policy).toEqual({ "sk-hynix": "office", "sk-cc": "office", "wonik-ips": "office", lgelectronics: "office", kt: "hybrid", skt: "hybrid", lgensol: "hybrid" });
    for (const id of SEVEN) expect(get(id).workLife.vacation.days, id).toBe(15);
    // 다른 회사의 연차 일수는 출처 없는 입력값이라 비교 쪽에서는 일수를 견주지 않는다
    const compare = readFileSync("src/app/salary-db/compare/[slug]/page.tsx", "utf8");
    expect(compare).not.toContain("vacation.days");
    expect(compare).not.toContain("연차는 각각");
  });

  it("인센티브 칸: 상한이 없거나 보도된 최고 지급률은 그대로, 근거가 없는 회사는 '추정'이라고 적는다", () => {
    const card = (id: string) => renderToStaticMarkup(createElement(CompanyDetailClient, { company: get(id), numbers: bodyNumbers(get(id)) })).replace(/<[^>]+>/g, "|");
    expect(card("sk-hynix")).toMatch(/인센티브 범위\|+상한 없음\|+2025년분 연봉의 148%/);
    expect(card("lgensol")).toMatch(/인센티브 범위\|+최대 45%\|+2022년분 지급 기준/); // 기본급의 900% ÷ 20
    // 제목에 '성과급'이 든 회사(2027-01-01)는 추정 상한 대신 마지막으로 준 성과급을 적는다 — y27CompanyBonusTitles.test.ts
    expect(card("lgelectronics")).toMatch(/최근 성과급\|+47~539%\|+2026년 2월, 기본급/);
    expect(card("kt")).toMatch(/최근 성과급\|+841만원\|+2026년 11월, 1인당/);
    for (const id of ["sk-cc", "wonik-ips", "skt"]) expect(card(id), id).toMatch(/인센티브 범위\|+최대 \d+%\|+연봉 대비 추정/);
    expect(card("naver")).toContain("연봉 대비 비율");
  });

  it("KT 는 신입 기본급이 합의된 초봉 6,000만원이고 성과급이 직급마다 같으며, 원익IPS 6~10년차는 공시 평균과 같다", () => {
    expect(notes("kt")).toContain("영업이익의 10%를 직급·보직·평가와 관계없이 전 직원에게 똑같이");
    expect(notes("kt")).toContain("2024년까지 6,000만원 수준");
    expect(get("kt").salary.entry.base).toBe(60_000_000);
    for (const k of ["entry", "junior", "senior", "lead"] as const) expect(get("kt").salary[k].incentive.avgAmount, k).toBe(10_000_000);
    const s = get("wonik-ips").salary.senior;
    expect(Math.abs((s.base + (s.incentive.avgAmount ?? 0)) / 85_540_000 - 1)).toBeLessThan(0.02);
    expect(notes("wonik-ips")).toContain("6~10년차를 공시 평균 8,554만원(평균 근속 7.6년)에 맞추고");
  });

  it("SK하이닉스 본문: 이연분은 9월 22일에 이미 주었고, 2026년분은 보도된 전망이라고 적는다", () => {
    expect(notes("sk-hynix")).toContain("20%도 9월 22일에 앞당겨 주었습니다");
    expect(notes("sk-hynix")).toContain("영업이익이 약 284조원일 때의 세전 금액으로 11월에 보도됐습니다");
  });
});

describe("공시 평균 카드", () => {
  it("전년 대비가 회사가 적은 평균과 거꾸로 가던 KT·LG전자·삼성SDI 는 배지와 이력 표가 없다", () => {
    const ids = ["kt", "lgelectronics", "samsung-sdi"];
    expect([...CARD_YOY_CONFLICT_CORPS].sort()).toEqual(ids.map((id) => corpCodeMap[id].corpCode).sort());
    for (const id of ids) {
      const stats = dartCompanyStatsById.get(id)!;
      expect([stats.yoyPct, stats.prevSalaryManwon, stats.history], id).toEqual([null, null, undefined]);
      expect(renderToStaticMarkup(createElement(CompanyDisclosedSalary, { company: get(id), dartStats: stats })), id).not.toMatch(/전년 대비 [+-]?\d+(\.\d+)?%(<|\s*\()/);
    }
    expect(get("kt").disclosed!.note).toContain("전년 대비 +7.27%");
  });

  it("TOP 100 순위가 있는 카드에는 모수가 다른 두 번째 순위를 붙이지 않는다", () => {
    const stats = dartCompanyStatsById.get("sk-hynix")!;
    const html = (dartRank: Parameters<typeof CompanyDisclosedSalary>[0]["dartRank"]) =>
      renderToStaticMarkup(createElement(CompanyDisclosedSalary, { company: get("sk-hynix"), dartStats: stats, dartRank }));
    expect(html({ rank: 18, companyCount: 2353, rankYear: "2025", salaryManwon: 17795 })).not.toContain("DART 산정 기준");
    expect(html(null)).toContain("DART 산정 기준");
  });
});

it("검색 설명: 직급(CL)은 삼성전자·SK하이닉스에만 쓴다", () => {
  // 성과급을 확인한 회사는 2026-12-26 부터 그 사실이 끝 문장이다 — 같은 자료에서 그 한 줄을 빼고 본다
  const plain = (id: string) => buildCompanyMetadata({ ...companyMetadataInput(get(id)), bonusLine: undefined }).description;
  for (const id of ["samsung-electronics", "sk-hynix"]) expect(plain(id), id).toContain("직급(CL)별");
  for (const id of ["skt", "lgelectronics", "naver", "kb-bank"]) {
    expect(plain(id), id).toContain("직급별 추정 연봉표");
    expect(companyPageTitleAndDescription(get(id)).description, id).not.toContain("(CL)");
  }
});
