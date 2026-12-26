// /calc/january-bonus 본문 사실 정정 회귀 가드 (2026-11-01 PKG-20 — NEW-v05-calc-engines-3, YE-04 b)
//
// 6aeadf49b(2라운드 WP-03, SE-03 잔여)의 고정 테스트를 현재 main 문구에 맞춰 옮겼다.
// 1)·2) '환급 극대화 5단계'와 접힌 답의 공제 항목 설명은 2026-12-26 에 뺐다. 항목별 한도는 /guides/year-end-tax-2026 한 곳이 맡는다.
//    그때 고쳤던 오류(10만원까지 100%를 모든 기부금에 적용, 의료비 한도 600만원)가 이 쪽에도 그 글에도 돌아오지 않는지 본다.
//    근거: 조세특례제한법 제76조(정치자금 10만원 이하 100/110)·제58조(고향사랑 10만원 이하 100/110),
//    소득세법 제59조의4 제4항(기부금 15%, 1천만원 초과분 30%), taxConstants2026 MEDICAL_CREDIT_2026.DEPENDENT_CAP 연 700만원.
// 3) 광고 사이 H2 연말정산 일정표 연도 2026년 -> 2027년(2026년 귀속 정산이 2027년 1~3월에 열린다).
// 4) 면책 문단 링크 목적지 /year-end-tax-2026 -> /year-end-tax-2027(2026년 귀속 연말정산 허브). 라벨도 2026-12-25 에 목적지와 같은 '2027 가이드'로.
// 계산값은 이 파일이 아니라 januaryBonus2026.test.ts 가 고정한다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { html as article } from "@/components/calc-articles/january-bonus";
import { koGuides } from "@/lib/guidesContent";
import { MEDICAL_CREDIT_2026 } from "@/lib/taxConstants2026";

const src = readFileSync(resolve(process.cwd(), "src/app/calc/january-bonus/page.tsx"), "utf8");
/** JSX 텍스트처럼 줄바꿈+들여쓰기를 공백 하나로 접는다 */
const flat = src.replace(/\s*\r?\n\s*/g, " ");

describe("january-bonus 본문 사실 정정 (NEW-v05-calc-engines-3, YE-04 b)", () => {
  it("공제 항목별 한도는 공제 한도표 글로 넘기고, 그 글의 기부금·의료비 한도가 맞다", () => {
    expect(article).toContain('<a href="/guides/year-end-tax-2026">2026년 귀속 공제 한도표</a>');
    const guide = koGuides.find((g) => g.slug === "year-end-tax-2026")!.content;
    expect(MEDICAL_CREDIT_2026.DEPENDENT_CAP).toBe(7_000_000);
    expect(guide).toContain("<td><strong>의료비</strong></td><td>700만원, 본인은 한도 없음</td>");
    expect(guide).toContain("<td><strong>고향사랑기부금</strong></td><td>2,000만원</td><td>세액공제, 10만원까지 전액</td>");
    for (const text of [flat, article, guide]) {
      expect(text).not.toContain("기부금 10만원까지 100% 세액공제");
      expect(text).not.toContain("기부금(10만원까지 100% 세액공제)");
      expect(text).not.toContain("종교단체·정당· 인증 비영리단체 모두 가능");
      expect(text).not.toContain("의료비 600만원");
    }
  });

  it("1월에 보는 사람에게 12월 31일까지 더 내라고 하지 않는다", () => {
    expect(flat).not.toMatch(/환급 극대화|12월\s*31일까지 낸|환급액을 늘리는 방법/);
  });

  it("일정표 제목은 2027년(2026년 귀속 정산)", () => {
    expect(flat).toContain("연말정산 일정표 (2027년)");
    expect(flat).not.toContain("연말정산 일정표 (2026년)");
  });

  it("면책 문단 링크는 2026년 귀속 허브 /year-end-tax-2027 로", () => {
    expect(src).toContain('<Link href="/year-end-tax-2027" className="text-electric font-bold underline">2027 가이드</Link>');
    expect(src).not.toContain('href="/year-end-tax-2026"');
  });
});
