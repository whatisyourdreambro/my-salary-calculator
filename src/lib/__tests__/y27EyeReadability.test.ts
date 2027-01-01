// 2026-12-25 화면을 눈으로 본 뒤 고친 것들 — 휴대폰에서 금액·순위가 갈라지거나, 어두운 화면에서 글자가 사라지던 자리.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (file: string) => readFileSync(resolve(process.cwd(), file), "utf8").replace(/\r\n/g, "\n");

describe("눈으로 본 화면 수리 (y27)", () => {
  it("prose-slate 는 고정 슬레이트색이 아니라 테마 색을 쓴다 — 어두운 화면에서 굵은 글자가 배경에 묻히지 않는다", () => {
    const config = read("tailwind.config.ts");
    const slate = config.slice(config.indexOf("        slate: {"));
    for (const name of ["body", "headings", "bold", "links", "counters", "quotes"]) {
      expect(slate).toMatch(new RegExp(`"--tw-prose-${name}": "hsl\\(var\\(--content-`));
    }
  });

  it("공시 평균연봉 TOP 100 링크의 글은 한 span — '37위'가 세로로 갈라지지 않는다", () => {
    const source = read("src/components/CompanyDisclosedSalary.tsx");
    expect(source).toMatch(/<span>\s*\{dartRank\.rankYear\}[\s\S]*?TOP 100 보기 →\s*<\/span>/);
  });

  it("월급·순위·최저임금 표의 금액은 한 줄로 둔다", () => {
    expect(read("src/app/monthly/[amount]/page.tsx").match(/whitespace-nowrap text-xs min-\[360px\]:text-\[13px\]/g)).toHaveLength(3);
    // 2026-12-26 대기업 순위 표가 BigCompanyTable 로 옮겨 갔다 — 금액 칸(평균연봉·신입·세후 월급)의 줄바꿈 금지는 그대로
    expect(read("src/components/BigCompanyTable.tsx")).toContain('const amount = "whitespace-nowrap py-[9px] text-right ');
    expect(read("src/components/BigCompanyTable.tsx").match(/className=\{`\$\{amount\} /g)).toHaveLength(4);
    expect(read("src/app/minimum-wage-2027/page.tsx")).toContain("whitespace-nowrap py-3 text-right text-lg font-black text-electric");
  });

  it("회사 해설 문장에 붙어 버린 낱말과 가운뎃점 뒤 빈칸이 없다", () => {
    const source = read("src/components/CompanyNarrative.tsx");
    expect(source).not.toContain("수준이 추정됩니다");
    expect(source).toContain("시니어(과장·차장,");
  });

  it("목록 점이 두 번 나오지 않는다 — 본문(prose) 목록은 글자 '•' 를 따로 적지 않는다", () => {
    for (const file of ["src/app/home-loan/page.tsx", "src/app/calc/samsung-bonus/page.tsx", "src/app/retirement-pension-2026/page.tsx", "src/app/tools/finance/irp/page.tsx"]) {
      expect(read(file), file).not.toMatch(/<li>\s*• /);
    }
  });

  it("'이어서 확인할 내용' 상자는 휴대폰에서 좌우 여백을 둔다", () => {
    // 2027-01-01: 상자의 그림이 TopicNextStepsView.tsx 로 옮겨 갔다(TopicNextSteps.tsx 는 서버에서 비교 쪽이 있는지만 본다)
    expect(read("src/components/TopicNextSteps.tsx")).toContain("<TopicNextStepsView");
    expect(read("src/components/TopicNextStepsView.tsx")).toContain("w-[calc(100%-2rem)]");
  });
});
