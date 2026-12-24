// 2026-12-25 확장 생활·사업 계산기(expandedPractical.ts) 설명의 사실 정정과 잘못된 입력 안내 문구 회귀 가드.
import { describe, expect, it } from "vitest";
import { getCalculatorBySlug } from "@/lib/simpleCalculators";
import { expandedPracticalCalculators } from "@/lib/simpleCalculators/expandedPractical";
import { PRECISION_TWINS } from "@/lib/simpleCalculators/twins";

const calc = (slug: string) => getCalculatorBySlug(slug)!;
const defaults = (slug: string) => Object.fromEntries(calc(slug).fields.map((f) => [f.name, f.defaultValue]));

describe("expandedPractical 2026-12-25 정정", () => {
  it("월세 세액공제 한도는 접힌 답에서 두 해를 함께, 유의사항에는 연도 없는 옛 한도가 없다", () => {
    const c = calc("relocation-payback");
    const answer = c.faqs!.find((f) => f.q.includes("월세 세액공제"))!.a;
    expect(answer).toContain("2026년에 낸 월세가 연 1천만원, 2027년 1월 1일 이후 낸 월세가 연 1천400만원");
    // 조특법 제95조의2 제1항 제2호: 청년은 2027~2029년 지급분에 17% (총급여 5,500만원 초과~8,000만원 이하 포함)
    expect(answer).toContain("2027년부터 2029년까지 낸 월세는 총급여 8천만원 이하 청년도 17%");
    expect(c.caveats!.join(" ")).not.toContain("1천만원");
  });

  it("범위 밖·소수 입력 안내는 읽히는 한국어로, 큰 수에 쉼표를 넣는다", () => {
    const c = calc("operating-cashflow-plan");
    expect(c.compute({ ...defaults(c.slug), wages: -1 }).note).toBe("인건비 지급 칸에 0~1,000,000,000,000원 범위의 숫자를 입력하세요.");
    const meeting = calc("meeting-cost");
    expect(meeting.compute({ ...defaults(meeting.slug), people: 1.5 }).note).toContain("참석자 수 칸에는 정수를 입력하세요.");
    for (const item of expandedPracticalCalculators) {
      const notes = item.fields.map((f) => item.compute({ ...defaults(item.slug), [f.name]: NaN }).note);
      const zeros = item.fields.map((f) => item.compute({ ...defaults(item.slug), [f.name]: 0 }).note ?? "");
      expect([...notes, ...zeros].join(" ") + JSON.stringify(item), item.slug).not.toMatch(/을\(를\)|은\(는\)|유한한/);
    }
  });

  it("해마다 바뀌는 쪽으로 가는 단추 이름에 연도가 없다", () => {
    for (const slug of ["holiday-allowance-quick", "annual-leave-pay-quick", "interest-tax-quick"]) {
      expect(PRECISION_TWINS[slug].title, slug).not.toMatch(/20\d\d/);
    }
  });
});
