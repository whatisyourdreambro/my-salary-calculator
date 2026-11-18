// R5 JOBS (2026-11-18) — /job/civil-servant-5 사무관 신입 밴드·FAQ (N2-data-04 3단계, 감사 data-b02-M01).
//
// 5급 1~3호봉(1~3년 차) 연 보수 = 봉급표 별표 3(2,896,400·3,013,400·3,135,000원, mpm.go.kr 2026-11-18 확인) + 공통수당
// + 시간외 정액분 10시간 — 인사처 9급 초임 3,428만원을 원 단위까지 재현하는 계산기 엔진과 같은 산식: 4,602·4,759·4,984만원.
// 종전 4,000~5,000만원·평균 4,400 은 하한이 1호봉 법정 보수보다 낮았다. 평균은 세 해 평균 4,782 를 사이트맵 격자 4,800 으로
// 두어 새 /salary URL 이 없다(/salary/48000000 은 격자·정적 페이지).
// GuideMidAd 위 FAQ: 숫자 0→6 이 넓어지는 만큼 같은 낱말의 쉼표를 뺐다(이며, → 이며) — 낱말 폭 -3.2px.
import { describe, expect, it } from "vitest";
import { getJobById } from "@/data/jobsData";
import { CIVIL_DEFAULT_INPUT, computeCivilNetPay } from "@/lib/civilServantNetPay";
import { isStaticSalaryAmount, jobSalaryHref, sitemapGridAmounts } from "@/lib/salaryStaticParams";
import { generateMetadata } from "@/app/job/[slug]/page";

const years = [0, 1, 2].map(
  (y) =>
    computeCivilNetPay({ ...CIVIL_DEFAULT_INPUT, kind: "general", rank: 4, hobong: 1 + y, yearsOfService: y, overtimeHours: 10 })
      .annual.annualGross / 10000,
);

describe("R5 JOBS — 5급 사무관 신입", () => {
  it("엔진 1~3년 차 = 4,602·4,759·4,984만원, 밴드는 그 범위를 덮고 평균은 격자 4,800", () => {
    expect(years.map(Math.round)).toEqual([4602, 4759, 4984]);
    const s = getJobById("civil-servant-5")!.salary;
    expect(s.entry).toEqual({ min: 4600, max: 5000, avg: 4800 });
    expect(s.entry.min).toBeLessThanOrEqual(Math.round(years[0]));
    expect(s.entry.max).toBeGreaterThanOrEqual(Math.round(years[2]));
    const mean = (years[0] + years[1] + years[2]) / 3;
    expect(Math.abs(s.entry.avg - mean)).toBeLessThan(25);
    expect(sitemapGridAmounts()).toContain(s.entry.avg * 10000);
    expect(isStaticSalaryAmount(s.entry.avg * 10000)).toBe(true);
    expect(jobSalaryHref(s.entry.avg)).toBe("/salary/48000000");
    expect(s.entry.avg).toBeLessThan(s.junior.avg);
  });

  it("FAQ 초봉 범위 4,600~5,000만원(쉼표 하나 뺀 같은 뜻)", () => {
    const a = getJobById("civil-servant-5")!.faqs[0].a;
    expect(a).toContain("5급 사무관 초봉은 연 4,600~5,000만원이며 10년 경력 과장급은 6,500~8,000만원 수준입니다.");
    expect(a).not.toContain("4,000~5,000");
  });

  it("메타 설명 신입 금액은 4,800만원(템플릿)", async () => {
    const meta = await generateMetadata({ params: Promise.resolve({ slug: "civil-servant-5" }) });
    expect(String(meta.description)).toContain("신입 4,800만원");
  });
});
