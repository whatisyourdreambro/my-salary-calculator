// 2026-12-25 bonus-09 — SK하이닉스 지급일 안내, 삼성SDI 하반기 TAI, SK이노베이션 3분기 실적, 연차수당 일수·적용 범위
// 출처: 뉴시스 NISX20260204_0003502924, MTN 2026091609515468850, 딜사이트경제TV 180394, 지디넷코리아 20261211152502
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { statutoryLeaveDays } from "@/lib/annualLeave";

const read = (p: string) => readFileSync(p, "utf8").replace(/\s*\r?\n\s*/g, " ");
const calc = (p: string) => read(`src/app/calc/${p}`);

describe("SK하이닉스", () => {
  const page = calc("sk-hynix-bonus/page.tsx");
  const box = page.slice(page.indexOf("<aside"), page.indexOf("</aside>"));
  it("광고 위 안내 상자는 지급일로 시작하고 투표율·옛 안 설명이 없다", () => {
    expect(box).toContain('PI가 <strong>1월 30일</strong>, PS가{" "} <strong>2월 5일</strong>에 지급됐습니다.');
    expect(box).not.toMatch(/57\.08|95\.37|8월 20일 안/);
  });
  it("지급일 질문과 1,000% 미만 전액 현금 조건이 접힌 답에 있다", () => {
    expect(page).toContain('question: "하반기 PI와 2026년분 PS는 언제 나오나요?"');
    expect(page).toContain("1,000% 미만이면 주식 없이 전액 현금으로 지급하기로 했다고 보도됐습니다(MTN 2026-09-16)");
  });
});

describe("삼성SDI·SK이노베이션", () => {
  it("하반기 TAI 는 가정이 아니라 보도값, 지급월은 7·12월", () => {
    const page = calc("samsung-sdi-bonus/page.tsx");
    expect(page).toContain("2026년 하반기 TAI는 소형전지 사업부 75%, 나머지 사업부 100%로 보도됐습니다(딜사이트경제TV 2026-12-22).");
    expect(page).not.toMatch(/하반기 (가정 )?100% 가정|6·12월\)<|±20%/);
  });
  it("본문은 3분기 영업이익, 울산CLX PS 는 두 번 낮아졌다", () => {
    const page = calc("sk-innovation-bonus/page.tsx");
    expect(page).toContain("2026년 3분기 영업이익은 3조 7,043억원으로 보도됐습니다");
    expect(page).not.toMatch(/3조 4,873|CBC뉴스|3년 연속/);
  });
});

describe("금액 칸은 음수를 받지 않는다", () => {
  for (const f of ["samsung-sdi-bonus/Client.tsx", "sk-innovation-bonus/Client.tsx", "sk-hynix-bonus/Client.tsx", "sk-hynix-bonus/StockScenarioSimulator.tsx"]) {
    it(f, () => {
      const src = calc(f);
      expect(src.match(/<NumberInput allowNegative=\{false\}/g)?.length).toBe(src.match(/<NumberInput /g)?.length);
    });
  }
});

describe("연차수당", () => {
  it("가산은 만 3년부터, 상한은 만 21년부터 — 연차 개수 엔진과 같다", () => {
    expect([1, 2, 3, 5, 20, 21].map(statutoryLeaveDays)).toEqual([15, 15, 16, 17, 24, 25]);
    const page = calc("vacation-pay/page.tsx");
    expect(page).toContain("<li>3년부터 매 2년마다 1일 가산</li>");
    expect(page).toContain("(21년 이후)");
    expect(page).toContain("상시 근로자 5명 미만 사업장에는 근로기준법의 연차 규정이 적용되지 않습니다.");
  });
});
