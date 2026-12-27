// 2026-11-18 R5 JOBS 재착지(10월 claude/fix-jobs-1109) — /job/police-officer 경력별 표·실수령액 버튼 금액 표기(쉼표 생략) 가드.
//
// 공식 산식 신입 값(3,430~3,547만원·평균 3,479만원)은 운영 값(2,800~3,500·3,100)보다 숫자 폭이 넓어
// 357-361·501-503px 에서 표 줄과 버튼 줄이 한 줄 늘며 결과 광고 이하가 +20~64px 내려갔다(조기 실측 ⑤).
// 값은 그대로 두고 경찰관 쪽 표·버튼만 쉼표 없이(3479만원) 써서 운영 폭 이하로 맞췄다 — 판정은 1,123폭 실측(하향 0).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getJobById, jobsData } from "@/data/jobsData";

describe("경찰관 경력별 표·버튼 금액 표기", () => {
  it("compactManwon 은 경찰관만 켜져 있다(다른 직업 쪽 화면은 그대로)", () => {
    expect(getJobById("police-officer")!.compactManwon).toBe(true);
    expect(jobsData.filter((j) => j.compactManwon).map((j) => j.id)).toEqual(["police-officer"]);
  });

  it("값은 공식 산식 그대로다(표기만 바뀜)", () => {
    expect(getJobById("police-officer")!.salary.entry).toEqual({ min: 3430, max: 3547, avg: 3479 });
  });

  it("직업 쪽 표 범위·평균·실수령액 버튼이 같은 표기 함수를 쓴다", () => {
    const src = readFileSync(join(process.cwd(), "src/app/job/[slug]/page.tsx"), "utf8");
    // 2026-12-25: 1억 이상은 억으로 적는다. 경찰관은 1억 미만이라 종전처럼 쉼표 없이 나온다
    expect(src).toContain("const manwon = (n: number) => (job.compactManwon && n < 10_000 ? `${n}만원` : formatManwonShort(n));");
    expect(src).toContain("job.compactManwon && max < 10_000 ? `${min}~${max}만원` : formatManwonShortRange(min, max);");
    // 2026-12-27: 표와 단추가 경력 계단(CareerSteps)과 막대(PaySlide)로 바뀌었다 — 둘 다 이 표기 함수를 받는다
    expect(src).toContain("<CareerSteps salary={job.salary} money={manwon} range={manwonRange} href={jobSalaryHref}");
    expect(src.match(/money=\{manwon\}/g)).toHaveLength(2);
    expect(src).not.toContain("{data.min.toLocaleString()}");
  });
});
