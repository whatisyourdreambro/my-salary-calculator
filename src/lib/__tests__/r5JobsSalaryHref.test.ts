// R5 JOBS (2026-11-18) — 직업 쪽 /salary 링크 가드 (10월 28fce9657 재착지 + 직업 한정 격자 대안, 계획 S6:T15a).
//
// 1) 정적 생성 집합: 직업 금액은 더는 /salary 정적 집합을 만들지 않는다(격자 밖 레거시 3개만 고정).
//    공식 산식으로 고친 직업 평균(3,464만원 등)이 새 /salary URL 을 만들면 동결기 새 URL 0 규칙 위반이다.
//    → getStaticSalaryAmounts() = SALARY_STATIC_AMOUNTS(생성 파일) — gen-salary-amounts --check 와 같은 뜻.
// 2) jobSalaryHref: 정적 페이지가 있는 금액은 지금 href 그대로, 없는 금액은 사이트맵 격자의 가장 가까운 금액.
//    BASE 는 기준 커밋 c8e9ae9b0 의 직업 62종 금액 [전체 평균, 신입·주니어·시니어 평균] — 값이 그대로인 직업·칸은
//    href 가 바이트 단위로 같다는 증명이다(고친 칸만 새 목적지).
// 3) 페이지 소스의 /salary 링크는 전부 이 함수를 거친다(원시 템플릿 금지).
// 12/1 구글 판정 뒤 GRID 묶음(RL-41)이 사이트 전체 격자 스냅으로 바꾸면 이 파일도 함께 바꾼다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { jobsData } from "@/data/jobsData";
import {
  getStaticSalaryAmounts,
  isStaticSalaryAmount,
  jobSalaryHref,
  nearestSitemapGridAmount,
  sitemapGridAmounts,
} from "@/lib/salaryStaticParams";
import { SALARY_STATIC_AMOUNTS } from "@/lib/salaryStaticAmounts.generated";

/** 기준 커밋 c8e9ae9b0 의 jobsData — [overall, entry.avg, junior.avg, senior.avg] (만원) */
const BASE: Readonly<Record<string, readonly [number, number, number, number]>> = {
  nurse: [4500, 3700, 4500, 5800], doctor: [18000, 4800, 13000, 22000], dentist: [14000, 4500, 9000, 18000],
  pharmacist: [5200, 4000, 5000, 6500], "oriental-medicine-doctor": [7500, 3800, 5800, 11000],
  "physical-therapist": [3500, 3000, 3600, 4400], radiographer: [3900, 3300, 3900, 4700],
  veterinarian: [6000, 3600, 5000, 9000], "care-worker": [2750, 2550, 2850, 3300],
  "civil-servant-9": [3600, 2900, 3500, 4600], "civil-servant-7": [4100, 3200, 4000, 5400],
  "civil-servant-5": [5700, 4400, 5700, 7500], firefighter: [4200, 3300, 4200, 5500],
  "police-officer": [3900, 3100, 3900, 5200], soldier: [4300, 3200, 4500, 6000],
  "military-civilian": [3900, 3200, 3800, 5200], prosecutor: [8800, 7000, 8500, 11000],
  judge: [10500, 8000, 10000, 13500], "elementary-teacher": [4200, 3200, 4000, 5400],
  "secondary-teacher": [4300, 3200, 4100, 5500], "kindergarten-teacher": [3100, 2700, 3200, 4000],
  "childcare-teacher": [2900, 2500, 2900, 3400], professor: [8500, 6500, 8000, 11000],
  "software-engineer": [7500, 4700, 7200, 11000], "frontend-developer": [6800, 4400, 6800, 10000],
  "backend-developer": [7500, 4700, 7200, 11000], "data-scientist": [8500, 5300, 8000, 12500],
  "ai-engineer": [11000, 6000, 10000, 17000], "devops-engineer": [7500, 4800, 7200, 11000],
  "ux-ui-designer": [5500, 3800, 5600, 8000], "game-developer": [7000, 4500, 6800, 10000],
  "investment-banker": [18000, 8500, 15000, 30000], "fund-manager": [14000, 6000, 11000, 25000],
  cpa: [9500, 5800, 8500, 14000], "tax-accountant": [7500, 4000, 6200, 12000], banker: [6300, 4700, 6500, 8200],
  actuary: [9000, 5800, 8500, 13000], lawyer: [14000, 6500, 12000, 25000],
  "patent-attorney": [9500, 5500, 8000, 15000], "real-estate-agent": [5500, 3000, 4500, 9000],
  "semiconductor-engineer": [9000, 5800, 8200, 13000], "mechanical-engineer": [5500, 4000, 5600, 7200],
  "electrical-engineer": [6000, 4400, 5900, 8000], "civil-engineer": [5100, 3600, 5000, 7000],
  "chemical-engineer": [6000, 4400, 6000, 8500], "automotive-engineer": [7000, 5000, 7000, 10000],
  architect: [5500, 3700, 5300, 8000], "safety-engineer": [6800, 4500, 5800, 7800], marketer: [5300, 3500, 5200, 7800],
  "management-consultant": [13000, 7000, 11000, 22000], "flight-attendant": [4600, 3600, 4700, 6000],
  pilot: [12000, 7000, 11000, 16000], "hr-specialist": [5200, 3500, 5000, 7500], journalist: [5700, 4000, 5500, 7500],
  "producer-director": [6500, 4500, 6000, 9000], "game-designer": [6600, 4200, 6200, 9500],
  "biotech-researcher": [7000, 4800, 6700, 10500], "clinical-researcher": [6100, 4000, 6000, 8500],
  "nutritionist-dietitian": [3400, 2800, 3400, 4200], "social-worker": [3300, 2700, 3300, 4100],
  counselor: [4000, 2900, 3700, 5500], "logistics-manager": [5200, 3500, 5000, 7200],
};

const linkAmounts = (j: (typeof jobsData)[number]) =>
  [j.salary.overall, j.salary.entry.avg, j.salary.junior.avg, j.salary.senior.avg] as const;

describe("R5 JOBS — 직업 금액은 /salary 정적 집합을 늘리지 않는다", () => {
  it("정적 집합 = 생성 파일(드리프트 없음), 격자 밖 직업 레거시 3개는 그대로 남는다", () => {
    expect(getStaticSalaryAmounts()).toEqual([...SALARY_STATIC_AMOUNTS]);
    for (const a of [220_000_000, 250_000_000, 300_000_000]) expect(isStaticSalaryAmount(a), String(a)).toBe(true);
  });

  it("salaryStaticParams 는 jobsData 를 import 하지 않는다", () => {
    const src = readFileSync(resolve(process.cwd(), "src/lib/salaryStaticParams.ts"), "utf8");
    expect(src).not.toMatch(/from "@\/data\/jobsData"/);
    expect(src).toContain("JOB_LEGACY_OFF_GRID_AMOUNTS");
  });
});

describe("R5 JOBS — jobSalaryHref", () => {
  it("기준 직업 목록과 같은 62종이다", () => {
    expect(jobsData.map((j) => j.id).sort()).toEqual(Object.keys(BASE).sort());
  });

  it("값이 그대로인 칸은 href 가 기준과 바이트 단위로 같다(전 직업)", () => {
    let unchanged = 0;
    for (const job of jobsData) {
      const base = BASE[job.id];
      linkAmounts(job).forEach((v, i) => {
        if (v !== base[i]) return;
        unchanged++;
        expect(jobSalaryHref(v), `${job.id}[${i}]`).toBe(`/salary/${base[i] * 10000}`);
      });
    }
    // 2026-12-25 실측 248칸 가운데 234칸 — 비교한 칸이 크게 줄면 이 검사는 빈 검사가 된다
    expect(unchanged).toBeGreaterThan(200);
  });

  it("모든 직업 링크는 실재하는 정적 /salary 페이지를 가리키고, 정적 페이지가 없는 금액만 격자의 가장 가까운 값으로 간다", () => {
    const grid = new Set(sitemapGridAmounts());
    for (const job of jobsData) {
      for (const v of linkAmounts(job)) {
        const href = jobSalaryHref(v);
        const target = Number(href.slice("/salary/".length));
        expect(isStaticSalaryAmount(target), `${job.id} ${v} → ${href}`).toBe(true);
        if (isStaticSalaryAmount(v * 10000)) expect(target).toBe(v * 10000);
        else {
          expect(grid.has(target), `${job.id} ${v}`).toBe(true);
          expect(target).toBe(nearestSitemapGridAmount(v * 10000));
        }
      }
    }
  });

  it("가장 가까운 격자 금액 — 50만원 간격, 동률이면 작은 쪽", () => {
    expect(nearestSitemapGridAmount(34_640_000)).toBe(34_500_000);
    expect(nearestSitemapGridAmount(34_790_000)).toBe(35_000_000);
    expect(nearestSitemapGridAmount(34_750_000)).toBe(34_500_000);
    expect(nearestSitemapGridAmount(41_800_000)).toBe(42_000_000);
  });

  it("직업 페이지 소스의 /salary 링크는 전부 jobSalaryHref 를 거친다", () => {
    const src = readFileSync(resolve(process.cwd(), "src/app/job/[slug]/page.tsx"), "utf8");
    expect(src).not.toMatch(/`\/salary\/\$\{/);
    // 2026-12-27: 머리의 단추 하나는 바로 부르고, 경력 계단(CareerSteps)과 막대(PaySlide)에는 함수를 넘긴다 — 두 그림의 주소는 statsPictures.test.ts 가 본다
    expect(src.match(/jobSalaryHref\(/g)).toHaveLength(1);
    expect(src.match(/href=\{jobSalaryHref\}/g)).toHaveLength(2);
  });
});
