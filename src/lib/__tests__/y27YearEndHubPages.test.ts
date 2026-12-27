// 2026-12-25 연말정산 쪽 새해 준비 — 국세청 2026-12-16 일정(간소화 1/15 등)과 공포된 세법(2026-12-22) 문구 가드.
// 1) 여섯 쪽·허브 자료에 해가 바뀌면 틀리는 말(올해·작년·예년 기준)과 통과 전 표현이 남지 않는다.
// 2) 새 날짜 FAQ·공제 종료 안내는 마지막 광고 태그보다 아래에만 있다.
// 광고 위 문구의 폭·줄 수는 여기서 검사하지 않는다(커밋 때 글꼴 폭 계산으로 확인).
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { YEAR_END_CALENDAR, YEAR_END_REFORM_2027, YEAR_END_STEPS } from "@/data/yearEndTaxHub";

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8").replace(/\r\n/g, "\n");
/** 주석을 뺀 소스 */
const code = (rel: string) => read(rel).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const PAGES = [
  "src/app/year-end-tax-2027/page.tsx",
  "src/app/year-end-tax-checklist/page.tsx",
  "src/app/year-end-tax-preview/page.tsx",
  "src/app/year-end-tax-settlement-2026/page.tsx",
  "src/app/year-end-tax-settlement-2026/ResultMore.tsx",
  "src/app/year-end-tax/page.tsx",
  "src/app/year-end-tax-mid-resign/page.tsx",
  "src/data/yearEndTaxHub.ts",
];
const AD_TAG = /<(HomeTopAd|InArticleAd|CalcResultAd|GuideMidAd|MultiplexAd|CoupangBanner|OfferSlot)\b/g;

describe("연말정산 쪽 — 새해 앞뒤 모두 맞는 문구", () => {
  it.each(PAGES)("%s: 상대 연도·통과 전 표현 없음", (file) => {
    const src = code(file);
    for (const stale of ["올해", "작년", "내년", "예년 기준", "이번 정산", "정부안", "국회 통과 시", "국회 통과 필요", "세제개편안", "1,200만원"]) {
      expect(src, stale).not.toContain(stale);
    }
  });

  it("허브 캘린더 7행 고정, 간소화 1월 15일(금)·환급일은 회사 공지", () => {
    expect(YEAR_END_CALENDAR).toHaveLength(7);
    expect(YEAR_END_CALENDAR[2]).toMatchObject({ period: "1월 15일(금)", event: "간소화 서비스 개통" });
    // 4월 9일은 국세청이 회사에 환급금을 주는 기한이라 근로자가 받는 날처럼 적지 않는다
    expect(YEAR_END_CALENDAR[4].note).toContain("환급일은 회사 공지");
    expect(YEAR_END_STEPS.find((s) => s.id === "preview")?.desc).toContain("12월 18일에 끝났습니다");
  });

  it("개정 표: 청년 월세 17%의 총급여 조건과 주담대 실거주 예외를 빼지 않는다", () => {
    const after = (item: string) => YEAR_END_REFORM_2027.rows.find((r) => r.item === item)?.after ?? "";
    expect(after("월세 세액공제")).toContain("총급여 8,000만원 이하 청년은 2029년 지급분까지 17%");
    expect(after("주택담보대출 이자 소득공제")).toContain("취학·질병 요양·근무 사정은 예외");
  });
});

describe("새 블록은 마지막 광고 아래", () => {
  it.each([
    ["src/app/year-end-tax/page.tsx", "<YearEndDatedFaq"],
    ["src/app/year-end-tax-mid-resign/page.tsx", "<YearEndDatedFaq"],
  ])("%s", (file, tag) => {
    const src = read(file);
    const last = Math.max(...[...src.matchAll(AD_TAG)].map((m) => m.index ?? -1));
    expect(src.indexOf(tag)).toBeGreaterThan(last);
    expect(src).toContain("...SEASON_FAQS]");
  });

  it("체크리스트: 출산·혼인 공제 종료 안내는 본문 마지막 광고(MultiplexAd) 뒤, 대체 지원은 적지 않는다", () => {
    const src = read("src/app/year-end-tax-checklist/page.tsx");
    const at = src.indexOf('id="ending-credits"');
    expect(at).toBeGreaterThan(src.lastIndexOf("<MultiplexAd />"));
    expect(src).toContain("2027년 1월 1일 이후 출산·입양과 혼인신고에는 이 세액공제가 없습니다.");
    expect(code("src/app/year-end-tax-checklist/page.tsx")).not.toContain("재정지원");
  });
});
