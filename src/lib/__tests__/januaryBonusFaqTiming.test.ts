// /calc/january-bonus 환급 시기 (2026-11-15 N2-calc-06 calc-02-F11 FAQ 부분, 2026-12-26 문장을 새로 씀)
//
// '보통 1월~3월 사이 월급에'·'1월 월급이 평소보다' 라던 옛 답이 돌아오지 않게 한다. 소득세법 제137조(다음 연도 2월분 근로소득 지급 때
// 연말정산)에 맞춰 머리글·본문·접힌 답이 모두 2월이나 3월 월급이라고 말한다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const page = readFileSync(resolve(process.cwd(), "src/app/calc/january-bonus/page.tsx"), "utf8");

describe("january-bonus 환급 시기 (calc-02-F11)", () => {
  it("머리글, 본문 첫 문장, 접힌 답이 모두 2월이나 3월 월급", () => {
    expect(page).toContain("보통 2~3월 월급에 함께 들어옵니다");
    expect(page).toContain("2026년 귀속 연말정산 환급금은 보통 <strong>2027년 2월이나 3월 월급</strong>에 함께 들어옵니다.");
    expect(page).toContain("보통 2월 또는 3월 급여에 합쳐 들어옵니다.");
    expect(page).not.toContain("1월~3월 사이 월급에");
    expect(page).not.toContain("1월 월급이 평소보다");
  });
});
