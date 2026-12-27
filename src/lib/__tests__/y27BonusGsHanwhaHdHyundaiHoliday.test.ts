// bonus-02 (2026-12-25) — GS칼텍스·한화에어로·HD현대중공업·현대차·명절 상여 계산기 문구와 입력 가드.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { metadata as holidayMeta } from "@/app/calc/holiday-bonus/page";
import { calcBonusNet } from "@/lib/bonusTaxCalc";

const read = (slug: string, file: string) =>
  readFileSync(`src/app/calc/${slug}/${file}`, "utf-8").replace(/\r\n/g, "\n");
const SLUGS = ["gs-caltex-bonus", "hanwha-aerospace-bonus", "hd-hyundai-bonus", "hyundai-bonus"] as const;

describe("해가 바뀌어도 맞는 말", () => {
  it("올해·내년·작년을 쓰지 않는다", () => {
    for (const slug of [...SLUGS, "holiday-bonus"]) {
      expect(read(slug, "page.tsx") + read(slug, "Client.tsx"), slug).not.toMatch(/올해|내년|작년/);
    }
  });
});

describe("HD현대중공업", () => {
  const page = read("hd-hyundai-bonus", "page.tsx");
  it("머리 문장·설명·표는 요구안이 아니라 10/27 타결을 적는다", () => {
    const visible = page.slice(page.indexOf("<header"), page.indexOf("<GuideMidAd"));
    expect(visible).not.toMatch(/노조|~1,400%/);
    expect(visible).toContain("+ 1,150만원 (10월 27일 투표 가결)");
    // 200%는 성과급이 아니라 일시금(격려금)이다 — 성과급은 따로 지급된다(뉴스투데이 2026-10-27).
    expect(visible).toContain(">2026 격려금</td>");
    expect(page.slice(page.indexOf("const PAGE_DESC"), page.indexOf("const FAQ_ITEMS"))).not.toContain("요구안");
  });
  it("2조원은 2025년 영업이익이고 근거 없는 ±10% 오차는 없다", () => {
    expect(page).toContain("2025년 영업이익은 2조 375억원");
    expect(page).not.toMatch(/2024년 2조원|±10%/);
  });
});

describe("현대차 주가 예시", () => {
  it("기본 주가와 안내 문장·FAQ 계산이 서로 맞다", () => {
    const client = read("hyundai-bonus", "Client.tsx");
    const page = read("hyundai-bonus", "page.tsx");
    const price = Number(/DEFAULT_HYUNDAI_STOCK = ([\d_]+)/.exec(client)![1].replace(/_/g, ""));
    const man = price / 10_000;
    expect(client).toContain(`기본값 ${man}만원은 계산용 예시입니다.`);
    expect(client.match(/chips=\{\[([\d_, ]+)\]\} chipText=\{\(p\)/)![1].replace(/_/g, "").split(", ").map(Number)).toContain(price);
    expect(page).toContain(`기본 입력값 ${man}만원은 2026년분 주식이 지급된 2026년 11월 20일 종가 25만 5,000원(DART`);
    const shares = 15 * man;
    expect(page).toContain(`15주는 ${shares}만원입니다.`);
    expect(page).toContain(`합산 가치는 ${(2_000 + 1_270 + shares + 50).toLocaleString("en-US")}만원입니다.`);
  });
});

describe("입력과 화면 읽기", () => {
  it("음수를 막고 선택 상태를 알리며, 4대보험이 든 비율을 세율이라 부르지 않는다", () => {
    for (const slug of SLUGS) {
      const src = read(slug, "Client.tsx");
      const inputs = src.match(/<NumberInput\b/g)?.length ?? 0;
      expect(src.match(/allowNegative=\{false\}/g)?.length ?? 0, slug).toBe(inputs);
      expect(inputs + src.match(/<AmountField\b/g)!.length, slug).toBeGreaterThan(1);
      expect(src, slug).toContain("aria-pressed={scenarioId === s.id && !customMode}");
      expect(src, slug).toContain("aria-pressed={customMode}");
      expect(src, slug).toContain("<TaxAssumptions open={showAdvanced}"); // 펼침 상태·막대 이름은 공용 칸(calcParts.test.ts)
      expect(src, slug).not.toContain("실효세율");
    }
    expect(read("holiday-bonus", "Client.tsx")).not.toContain("세금 -{fmt(");
  });
});

describe("명절 상여금", () => {
  it("제목은 '2027 설 상여금'으로 시작하고, 설명은 표의 범위와 연휴 날짜를 적는다", () => {
    expect(JSON.stringify(holidayMeta.title)).toContain("2027 설 상여금 세후 금액표");
    expect(String(holidayMeta.description)).toMatch(/^설 상여금 30만~200만원을 연봉 3,000만~6,000만원에서/);
    expect(String(holidayMeta.description)).toContain("2027년 2월 6~9일");
    expect(new Date(Date.UTC(2027, 1, 7)).getUTCDay()).toBe(0); // 설날은 일요일 — 9일이 대체공휴일
  });
  it("빈 값·0 은 0원이다", () => {
    expect(calcBonusNet(0, 0).net).toBe(0);
    expect(calcBonusNet(48_000_000, 0).totalDeductions).toBe(0);
  });
});
