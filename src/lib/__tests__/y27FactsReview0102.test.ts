// 2027-01-02 두 번째 검토에서 고친 사실 — 서로 다른 쪽이 같은 사실을 다르게 말하지 않는지 지킨다.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BONUS_SEASON_ROWS } from "@/data/bonusSeason2027";
import { COMPANY_BONUS_LINES } from "@/data/companyBonusLines";
import { DATED_CHANGES } from "@/lib/changes2027";
import { guideSupplements } from "@/lib/guides/supplements";
import { guides } from "@/lib/guidesContent";

const flat = (file: string) => readFileSync(file, "utf8").replace(/\s+/g, " ");

describe("2027년 달라지는 제도 표 — 시행일과 묶음", () => {
  it("청년일자리도약장려금(1월 25일 시행)은 '1월 1일부터'가 아니라 1분기 묶음에 있다 — 고용노동부 2026-12-31 보도자료 4쪽", () => {
    const at = (id: string) => DATED_CHANGES.find((group) => group.rows.some((row) => row.id === id))!.label;
    expect(at("youth-job")).toBe("1분기 중");
    const first = DATED_CHANGES.find((group) => group.label === "1월 1일부터")!;
    // 1월 1일 묶음의 줄은 다른 시행일을 적지 않는다
    for (const row of first.rows) expect(row.who, row.id).not.toMatch(/\d+월 \d+일 시행/);
  });
});

describe("삼성SDS OPI — 글과 표가 같은 값을 쓴다 (블로터 2026-12-31)", () => {
  const guide = guides.find((g) => g.slug === "samsung-opi-forecast-2027")!.content;
  const row = BONUS_SEASON_ROWS.find((r) => r.companies.some(([id]) => id === "samsung-sds"))!;
  it("2025년분 8%, 2026년분 예상 2~3%", () => {
    expect(row.rate).toBe("연봉의 8%");
    expect(row.status).toContain("2~3% 예상");
    expect(guide).toContain("삼성SDS는 8%였고");
    expect(guide).toContain("2027년 1월 2일까지 삼성SDS의 예상 2~3%만 나왔습니다");
    expect(guide).not.toMatch(/삼성SDS, 삼성증권은 2025년분 지급률을/); // 표에는 8%가 있는데 글은 찾지 못했다고 적던 모순
    expect(guideSupplements["samsung-opi-forecast-2027"]).toContain("블로터 2026년 12월 31일(삼성SDS)");
  });
});

describe("우리은행 1인당 평균은 받은 해 기준이다", () => {
  it("976만원은 2024년 실적 몫이고 2025년에 받았다 — 받은 해를 밝혀 두 문장이 어긋나지 않는다", () => {
    const line = COMPANY_BONUS_LINES["woori-bank"];
    expect(line.text).toContain("2024년 실적 몫은 월 기본급의 233.5%로, 2025년에 1인당 평균 976만원을 받았습니다. 2023년에는 평균 1,168만원, 2024년에는 738만원을 받았습니다.");
    expect(line.answer).not.toMatch(/976만원|738만원/); // 접힌 답(광고 위)은 언제 나오는지만 답한다
  });
});

describe("1월 1일에 이미 오른 요율은 지난 말로 적는다", () => {
  it("2027 요율표의 질문과 2027 연봉표", () => {
    const rates = flat("src/app/social-insurance-rates-2027/page.tsx");
    const faq = rates.slice(rates.indexOf("const FAQ_ITEMS"), rates.indexOf("const INSURANCE_RATES_2027_CARDS"));
    expect(faq).not.toMatch(/%\)?로 오릅니다|→1\.0%\) 오릅니다|"오릅니다\./);
    expect(faq.match(/올랐습니다/g)!.length).toBeGreaterThanOrEqual(5);
    const annual = flat("src/app/table/2027/annual/page.tsx");
    expect(annual).not.toMatch(/요율이 오릅니다|<\/strong>로 오릅니다/);
    expect(annual).toContain("로 올랐습니다. 2025년 연금개혁법에 정해진 인상(매년 +0.5%p, 2033년 13%)의 두 번째 해입니다.");
  });
});

describe("재산세 1세대 1주택 특례세율 — 지방세법 제111조의2(법률 제22177호, 2026-12-31 공포)", () => {
  it("보유세 계산기는 2029년분까지라고 적고, 2026년까지의 한시라고 하지 않는다", () => {
    const page = flat("src/app/property-holding-tax-2026/page.tsx");
    expect(page).toContain("0.05~0.35% 특례세율이 적용됩니다. 2026년 12월 31일 공포된 법으로 2029년분까지 이어집니다.");
    expect(page).not.toMatch(/2026년 납부분까지|한시 적용/);
  });
});
