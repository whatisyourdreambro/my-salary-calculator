// N2-app-pages-11 (app-pages-b04-F02, 2026-11-15): /new-employee-salary-2026 대졸 초임 평균의 출처 정정 고정.
// 종전 '통계청 발표(2025) 기준 … 약 4,200만원'은 통계청 발표에 없는 수치였다. 경총 2025-01-12 분석(2023년 기준)
// 대졸 정규직 초임 평균 3,675만원 — 한국경제 https://www.hankyung.com/article/202501120596Y
// 2026-12-26: 첫 광고 위의 소개 세 문단을 상위 열두 곳 표로 바꾸면서 이 평균은 접힌 질문 '대기업 신입 초봉 평균은 얼마인가요?'로 옮겼다
// (같은 분석의 300인 이상 5,001만원과 조건도 함께 적는다). 문단이 없어져 글자 폭 비교는 뺐고, 광고 위 높이는 브라우저로 쟀다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const raw = readFileSync(resolve(process.cwd(), "src/app/new-employee-salary-2026/page.tsx"), "utf8");
/** 렌더되는 소스만 본다 — 정정 경위를 적은 // 주석 줄은 뺀다 */
const src = raw.split(/\r?\n/).filter((line) => !/^\s*\/\//.test(line)).join("\n");

describe("신입 초봉 — 경총 2023년 기준 대졸 정규직 초임", () => {
  it("평균을 묻는 질문의 답이 경총 분석의 두 금액과 조건을 쓰고, 통계청 4,200만원은 없다", () => {
    const answer = src.slice(src.indexOf("대기업 신입 초봉 평균은 얼마인가요?"));
    expect(answer).toContain(
      "경총 분석에서는 300인 이상 사업체의 대졸 정규직 초임이 평균 5,001만원, 전체 평균이 3,675만원이었습니다(2023년 기준, 상여 포함·초과근무수당 제외).",
    );
    expect(src).not.toContain("통계청");
    expect(src).not.toContain("4,200만원");
    expect(src).not.toMatch(/1\.5~2배|약 2배/);
  });

  it("쪽 날짜는 마지막으로 내용을 바꾼 날(2026-12-26)", () => {
    expect(src).toContain('<PublishedMeta publishedDate="2026-05-22" updatedDate="2026-12-26" className="mb-2" />');
    expect(src).toContain('modifiedTime: "2026-12-26"');
    expect(src).toContain('modifiedDate: "2026-12-26"');
  });
});
