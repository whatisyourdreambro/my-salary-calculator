import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  permanentRedirect: () => { throw new Error("redirect"); },
}));
vi.mock("@/components/AppLink", () => ({ default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children) }));
vi.mock("@/components/AdPlacement", () => ({ CalcResultAd: () => null, GuideMidAd: () => null, HomeTopAd: () => null, InArticleAd: () => null, MultiplexAd: () => createElement("i", { "data-last-ad": "" }) }));
vi.mock("@/components/CoupangBanner", () => ({ default: () => null }));
vi.mock("@/components/ShareSection", () => ({ default: () => null }));

import JobOfficialStats from "@/components/JobOfficialStats";
import JobPage from "@/app/job/[slug]/page";
import { getJobById, jobsData } from "@/data/jobsData";
import { CIVIL_DEFAULT_INPUT, computeCivilNetPay } from "@/lib/civilServantNetPay";
import { getRegionById } from "@/data/regionsData";
import { regionAverage } from "@/lib/regionAverage";

function schemas(html: string): Array<Record<string, unknown>> {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
}

describe("공식 연봉 자료의 통계 종류", () => {
  it("9급 초임 연 보수를 중위 연봉이나 경력자 평균과의 퍼센트 비교로 표시하지 않는다", () => {
    const job = getJobById("civil-servant-9")!;
    const html = renderToStaticMarkup(createElement(JobOfficialStats, { jobName: job.name, dbOverallManwon: job.salary.overall, stats: job.officialStats! }));
    expect(job.officialStats!.medianAnnualManwon).toBe(3428);
    expect(html).toContain("초임(1호봉) 연 보수");
    expect(html).toContain("3,428만원");
    expect(html).toContain("전체 경력자의 중위 연봉이 아닙니다");
    expect(html).not.toContain("중위 연봉 (상위 50%)");
    expect(html).not.toMatch(/약 \d+% (높은|낮은) 수준/);
  });

  it("9급 페이지의 초임 보수를 Occupation의 median으로 방출하지 않는다", async () => {
    const html = renderToStaticMarkup(await JobPage({ params: Promise.resolve({ slug: "civil-servant-9" }) }));
    expect(html).toContain("3,428만원");
    expect(schemas(html).some((schema) => schema["@type"] === "Occupation")).toBe(false);
    expect(schemas(html).some((schema) => schema["@type"] === "FAQPage")).toBe(true);
  });

  it("실제 중위 조사 자료의 카드와 Occupation 중위 금액은 유지한다", async () => {
    const html = renderToStaticMarkup(await JobPage({ params: Promise.resolve({ slug: "nurse" }) }));
    expect(html).toContain("중위 연봉 (상위 50%)");
    const occupation = schemas(html).find((schema) => schema["@type"] === "Occupation");
    expect(occupation).toBeDefined();
    const salary = occupation!.estimatedSalary as Array<{ median: number }>;
    expect(salary[0].median).toBe(45500000);
  });

  // 2026-12-25: 공식 통계가 없던 8개 직업 중 공식 자료를 직접 확인한 직업에 넣었다. 5급은 연봉제라
  // 1호봉으로 계산한 초임이 실제 보수와 달라 넣지 않는다(공무원보수규정 제36조제2항, 급여 안내에 연봉 하한액을 적음).
  // 상자는 마지막 광고(MultiplexAd) 아래에만 그린다 — 광고 위 자리는 바뀌지 않는다.
  const AFTER_ADS = ["doctor", "civil-servant-7", "soldier", "military-civilian", "childcare-teacher"];

  it("새 직업 5개만 마지막 광고 아래에 그리고, 공식 값이 없는 3개는 비워 둔다", () => {
    expect(jobsData.filter((j) => j.officialStatsAfterAds).map((j) => j.id).sort()).toEqual([...AFTER_ADS].sort());
    expect(jobsData.filter((j) => !j.officialStats).map((j) => j.id).sort()).toEqual(["civil-servant-5", "clinical-researcher", "game-designer"]);
    for (const j of jobsData) if (j.officialStats) expect(j.officialStats.sourceUrl, j.id).toMatch(/^https:\/\/[\w.]+\.(go|re|or)\.kr\/|^https:\/\/www\.(adiga|work24|career)/);
  });

  it.each(AFTER_ADS)("%s: 상자는 한 번, 마지막 광고 아래에만 나온다", async (slug) => {
    const html = renderToStaticMarkup(await JobPage({ params: Promise.resolve({ slug }) }));
    expect(html.split("출처 원문 보기").length - 1).toBe(1);
    const lastAd = html.lastIndexOf("data-last-ad");
    expect(lastAd).toBeGreaterThan(0);
    expect(html.indexOf("출처 원문 보기")).toBeGreaterThan(lastAd);
    expect(html.search(/(공식 봉급표로|정부 공식 통계로) 보는/)).toBeGreaterThan(lastAd);
  });

  it("전부터 있던 직업의 상자는 제자리(마지막 광고 위)에 그대로다", async () => {
    const html = renderToStaticMarkup(await JobPage({ params: Promise.resolve({ slug: "nurse" }) }));
    expect(html.indexOf("출처 원문 보기")).toBeGreaterThan(-1);
    expect(html.indexOf("출처 원문 보기")).toBeLessThan(html.indexOf("data-last-ad"));
  });

  it("봉급표로 계산한 초임(9·7급 1호봉)은 공무원 실수령 계산기 엔진 값과 같다", () => {
    const first = (rank: number) =>
      Math.round(computeCivilNetPay({ ...CIVIL_DEFAULT_INPUT, kind: "general", rank, hobong: 1, yearsOfService: 0, overtimeHours: 10 }).annual.annualGross / 10000);
    for (const [id, rank] of [["civil-servant-7", 2], ["military-civilian", 0]] as const) {
      const s = getJobById(id)!.officialStats!;
      expect(s.statisticKind, id).toBe("starting-compensation");
      expect(s.computed, id).toBe(true);
      expect(s.medianAnnualManwon, id).toBe(first(rank));
    }
    expect(getJobById("military-civilian")!.officialStats!.note).toContain(`연 ${first(2).toLocaleString("ko-KR")}만원`);
  });

  it("의사 평균은 중위로 표시하지 않고 Occupation 에도 넣지 않는다", async () => {
    const html = renderToStaticMarkup(await JobPage({ params: Promise.resolve({ slug: "doctor" }) }));
    expect(html).toContain("평균 연봉");
    expect(html).toContain("2억 8,518만원");
    expect(html).toContain("중위 연봉이 아닙니다");
    expect(html).not.toContain("중위 연봉 (상위 50%)");
    expect(schemas(html).some((schema) => schema["@type"] === "Occupation")).toBe(false);
  });

  it("충남 FAQ는 세종이 더 높은 통계에서 충청권 최고라고 단정하지 않고 국세청 평균으로 답한다", () => {
    const [chungnam, sejong] = ["chungnam", "sejong"].map((id) => getRegionById(id)!);
    expect(regionAverage(sejong).manwon).toBeGreaterThan(regionAverage(chungnam).manwon);
    expect(chungnam.faqs[0].a).not.toContain("충청권 중 가장 높");
    expect(chungnam.faqs[0].a).toContain("국세청 2025년 귀속 통계로 4,516만원입니다.");
  });
});
