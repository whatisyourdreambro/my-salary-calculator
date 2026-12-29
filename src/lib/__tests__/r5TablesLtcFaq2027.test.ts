// R5 TABLES — 2027 시급·주급 표 공제 요율 안내의 장기요양 13.90% (N2-app-data-pages-10, 2026-11-18)
//
//  - FAQ 2곳·확정 변경 목록 1곳 — 광고 위라 종전보다 좁고 끊을 자리가 있는 문구.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

describe("2027 시급·주급 표 — 공제 요율 FAQ·확정 변경 목록에 장기요양 13.90% (app-data-pages-b04-F04 2단계)", () => {
  // 광고 위 글이라 종전보다 좁고, 줄바꿈 공백(keep-all)이 끊기지 않는 문구로 — 시뮬레이션 200~900px 에서 줄 수 증가 0
  it("시급 표 FAQ: 공제 항목에 장기요양 13.90% 를 넣고 '(이 표 적용 요율)' 은 뺀다", () => {
    const src = read("src/app/table/2027/hourly/page.tsx");
    expect(src).toContain("세전 월급으로 환산해 2027년 국민연금 5.0%·건강보험 3.595%, 장기요양 13.90%·고용보험 1.0%와 소득세(2026 기준 준용)를 공제한 참고치입니다.");
    expect(src).not.toContain("(이 표 적용 요율)");
  });
  it("주급 표 FAQ·확정 변경 목록", () => {
    const src = read("src/app/table/2027/weekly/page.tsx");
    expect(src).toContain("표는 환산 월급에서 2027년 국민연금 5.0%·건강보험 3.595%, 장기요양 13.90%·고용보험 1.0%와 소득세(2026 기준 준용)를 공제한 참고치입니다.");
    expect(src).not.toContain("(이 표 적용 요율)");
    expect(src).toContain("<li>- 국민연금 5.0%, 장기요양 13.90%</li>");
    expect(src).not.toContain("법정 인상 일정 적용");
  });
});
