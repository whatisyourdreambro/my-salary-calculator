// R5 JOBS (2026-11-18) — /job/civil-servant-9 첫 FAQ (MI-11, 10월 0bdb256a3·bfb9871e1 를 한 변경으로 재착지).
//
// 같은 쪽 공식 통계 카드(인사혁신처 9급 초임 연 3,428만원, korea.kr 148957301)와 FAQ·FAQPage JSON-LD 가 어긋나던 것
// (연 2,700~3,200만원)을 정정하고 근거 없는 서울·경기 지역수당 문장을 뺐다. GuideMidAd 위에 보이는 문장이라
// 원문 토큰 골격(각종 수당(…) 포함 시 연 N 수준이며, …)을 유지한 폭 맞춤 문장이다(10월 Chrome 줄바꿈 하네스:
// FAQ p 폭 223~830px 에서 원문과 줄 수 차이 0). 판정은 통합 단계 실측 스윕.
// (10월 원래 단언은 miscFacts2026-09-29.test.ts 에 있었으나 R5 규칙 1에 따라 새 파일로 옮겼다.)
import { describe, expect, it } from "vitest";
import { getJobById } from "@/data/jobsData";

describe("R5 JOBS — 9급 공무원 첫 FAQ = 공식 초임 3,428만원", () => {
  it("FAQ 가 같은 쪽 공식 통계(초임 연 보수 3,428만원)와 일치하고 지역수당 문장이 없다", () => {
    const job = getJobById("civil-servant-9")!;
    const answer = job.faqs[0].a;
    expect(answer).toContain("각종 수당(직급보조비·급식비·명절휴가비 등) 포함 시 연 3,428만원(인사처) 수준이며, 가족수당 등은 개인별로 따로 추가됩니다.");
    expect(answer).not.toMatch(/2,700~3,200|지역수당|명절상여/);
    // 3,428만원은 인사처 발표 초임 '봉급+수당' 값이고 가족수당은 부양가족에 따라 개인별로 달라 괄호 목록에 넣지 않는다
    expect(answer).not.toMatch(/\([^)]*가족수당[^)]*\)/);
    expect(job.officialStats!.medianAnnualManwon).toBe(3428);
    expect(job.officialStats!.statisticKind).toBe("starting-compensation");
  });
});
