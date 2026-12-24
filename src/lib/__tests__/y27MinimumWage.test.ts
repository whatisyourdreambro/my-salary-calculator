// 최저임금·군인·국민연금·육아휴직·경찰 쪽 2026-12-25 정비 가드 (pay-03).
// - /minimum-wage-2027 의 '약 198만원'은 제목 설명·리드에 글자로 적혀 있다 — 2027 요율 엔진 값과 어긋나면 여기서 막는다.
// - 새해 전후 모두 맞는 문장만 두기 위해 '현재 적용 중·현행·올해'가 되살아나지 않게 한다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import MinimumWage2027Page from "@/app/minimum-wage-2027/page";
import { MINIMUM_WAGE_2027 } from "@/config/minimumWage";
import { calculateNetSalary2027 } from "@/lib/generateData2027";
import NationalPensionClient from "@/app/national-pension-estimate-2026/NationalPensionClient";

const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8").replace(/\r\n/g, "\n");
const wage27 = read("src/app/minimum-wage-2027/page.tsx");
const wage26 = read("src/app/minimum-wage-2026/page.tsx");

describe("/minimum-wage-2027", () => {
  it("글자로 적은 세후 월급이 2027 요율 엔진 값과 같다", () => {
    const net = calculateNetSalary2027(MINIMUM_WAGE_2027.yearly, 0, 1, 0, {
      isSmeYouth: false,
      disabledDependents: 0,
      seniorDependents: 0,
    });
    const man = `약 ${Math.round(net.monthlyNet / 10_000)}만원`;
    expect(wage27).toContain(`세후 월급 ${man}(본인 1명 기준)`);
    expect(wage27).toContain(`세후 ${man}입니다`);
    expect(wage27).toContain(`\`${man}(\${fmt(net.monthlyNet)}원)입니다.`);
  });

  it("고용보험 라벨은 정본 요율에서 만든다", () => {
    expect(wage27).toContain("INSURANCE_RATES_2027.EMPLOYMENT_INSURANCE * 100");
    expect(wage27).not.toContain('"고용보험 (0.9%)"');
  });

  it("새해에 틀리는 말이 없다", () => {
    expect(wage27).not.toMatch(/현재 적용|현행|올해|내년/);
  });

  it("주휴수당 표는 모든 광고 아래, 작성자 상자 앞", () => {
    const at = wage27.indexOf('id="weekly-holiday-2027"');
    expect(at).toBeGreaterThan(wage27.lastIndexOf("<HomeTopAd"));
    expect(at).toBeGreaterThan(wage27.lastIndexOf("<CoupangBanner"));
    expect(at).toBeLessThan(wage27.indexOf("<EditorialTrustNote "));
    // 화면에 실제로 그려진 표의 금액(손으로 계산한 값과 대조)
    const html = renderToStaticMarkup(createElement(MinimumWage2027Page));
    const table = html.slice(html.indexOf('id="weekly-holiday-2027"'));
    const rows = [...table.matchAll(/<th scope="row"[^>]*>(\d+)시간<\/th><td[^>]*>([\d,]+)원<\/td><td[^>]*>([\d,]+)원<\/td>/g)].map((m) => m.slice(1, 4));
    expect(rows).toEqual([
      ["15", "30,960", "32,100"],
      ["20", "41,280", "42,800"],
      ["25", "51,600", "53,500"],
      ["30", "61,920", "64,200"],
      ["35", "72,240", "74,900"],
      ["40", "82,560", "85,600"],
    ]);
  });
});

describe("/minimum-wage-2026", () => {
  it("2027년 확정 시급을 함께 보여 주고 '현행'이라고 하지 않는다", () => {
    expect(wage26).toContain("hourly: MINIMUM_WAGE_2027.hourly");
    expect(wage26).not.toMatch(/현행|얼마가 될까요/);
  });
  it("노동포털 주소는 labor.moel.go.kr", () => {
    expect(wage26).toContain("노동포털(labor.moel.go.kr)");
  });
});

describe("군인 월급 — 장병내일준비적금 비과세(조세특례제한법 제91조의19)", () => {
  it("2029-12-31 가입분까지로 적는다", () => {
    const page = read("src/app/military-pay-2026/page.tsx");
    const calc = read("src/app/military-pay-2026/SavingsCalc.tsx");
    expect(page).toContain("비과세는 2029-12-31 가입분까지");
    expect(calc).toContain("비과세 혜택은 2029-12-31 가입분까지");
    expect(page + calc).not.toMatch(/2026-12-31 가입분|2026년 12월 31일 가입분/);
  });
  it("2027 예산 상자는 국회 심의 중이라고 하지 않는다", () => {
    expect(read("src/app/military-pay-2026/Budget2027Section.tsx")).not.toContain("국회 심의");
  });
});

describe("국민연금 예상수령액 계산기", () => {
  it("기본값(30년·400만원)은 월 1,290,000원 그대로, 40년에서 멈추는 식이 없다", () => {
    expect(renderToStaticMarkup(createElement(NationalPensionClient))).toContain("1,290,000원");
    const src = read("src/app/national-pension-estimate-2026/NationalPensionClient.tsx");
    expect(src).not.toContain("Math.min(1, years / 40)");
    expect(src).toContain("!(avgMonthlyIncome > 0)");
  });
});

describe("육아휴직·경찰 — 마지막 광고 아래 보강", () => {
  it("한부모 상한 안내는 GuideMidAd 아래", () => {
    const src = read("src/app/parental-leave/ParentalLeaveContent.tsx");
    expect(src.indexOf("한부모 근로자는 첫 3개월 상한이 월 300만원")).toBeGreaterThan(src.lastIndexOf("<GuideMidAd"));
  });
  it("경찰 봉급표의 2027 안내는 '내년·정부 예산안'이 아니라 연도로 적는다", () => {
    const src = read("src/app/police-pay-2026/page.tsx");
    expect(src).not.toMatch(/내년|정부 예산안/);
    expect(src.lastIndexOf('href="/civil-servant-pay-2027"')).toBeGreaterThan(src.lastIndexOf("<ShareButtons"));
  });
});
