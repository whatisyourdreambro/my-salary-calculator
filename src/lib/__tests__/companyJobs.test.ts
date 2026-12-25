// 회사→직업 연봉 내부링크 블록(google-clusters-2) 회귀 테스트
// 1) 배치 게이트: CompanyRelatedJobs 는 salary-db/layout.tsx 의 {below}(병렬 라우트 @below) 자리 = PageFooterAds 뒤에만,
//    page.tsx 두 곳에는 부재(광고 위 UI 삽입 금지 2026-08-16 규칙)
// 2) 서버 컴포넌트: 회사 맵·DART 자료가 브라우저로 가지 않는다(2026-12-25 WP-09)
// 3) 한 쪽의 몫(직업 링크) 크기
// 4) 매핑 정합: 직업 slug 전부 jobsData 존재, 허브당 최대 4건, pathname 해석
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { buildCompanyJobsMap, resolveHub, COMPANY_JOBS_LIMIT } from "@/lib/companyJobsMap";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { listedCohort } from "@/lib/salary-data/dartLite";
import { getJobById } from "@/data/jobsData";
import { industriesData } from "@/data/industriesData";

const ROOT = path.resolve(__dirname, "../../..");
const read = (p: string) => readFileSync(path.join(ROOT, p), "utf8");

describe("CompanyRelatedJobs 배치 게이트 (광고 아래)", () => {
  it("salary-db/layout.tsx 에서 PageFooterAds 뒤에 렌더된다", () => {
    const src = read("src/app/salary-db/layout.tsx");
    const adIdx = src.indexOf("<PageFooterAds");
    const jobsIdx = src.lastIndexOf("{below}");
    expect(adIdx).toBeGreaterThan(-1);
    expect(jobsIdx).toBeGreaterThan(adIdx);
    // 광고 유닛 다음 줄들에 다른 광고가 끼어들지 않았는지(순서 유지)
    expect(src.lastIndexOf("<PageFooterAds")).toBe(adIdx);
    // {below} 에 들어가는 두 블록의 순서: 직업 링크 → 비교·성과급
    const blocks = read("src/components/CompanyBelowAdsBlocks.tsx");
    expect(blocks.match(/<CompanyRelatedJobs /g)).toHaveLength(1);
    expect(blocks.indexOf("<CompanyNextSteps ")).toBeGreaterThan(blocks.indexOf("<CompanyRelatedJobs "));
  });

  it("page.tsx 두 곳(회사·상장 lite)에는 부재", () => {
    for (const p of [
      "src/app/salary-db/[id]/page.tsx",
      "src/app/salary-db/listed/[stockCode]/page.tsx",
    ]) {
      expect(read(p)).not.toContain("CompanyRelatedJobs");
    }
  });

  it("서버 컴포넌트이고, layout 과 화면 컴포넌트는 회사 자료를 import 하지 않는다", () => {
    const comp = read("src/components/CompanyRelatedJobs.tsx");
    expect(comp).toContain('data-msy-module="job-related"');
    for (const file of ["src/components/CompanyRelatedJobs.tsx", "src/components/CompanyNextSteps.tsx", "src/components/CompanyBelowAdsBlocks.tsx"]) {
      expect(read(file), file).not.toMatch(/^["']use client["']/m);
    }
    const DATA = /from\s+["']@\/(?:lib\/salary-data|data\/dart|data\/companies|lib\/companyNextStepsMap|lib\/companyJobsMap)/;
    for (const file of ["src/components/CompanyRelatedJobs.tsx", "src/lib/companyJobsMap.ts", "src/app/salary-db/layout.tsx"]) {
      expect(read(file), file).not.toMatch(DATA);
    }
    expect(read("src/components/CompanyBelowAdsBlocks.tsx")).toMatch(/buildCompanyJobsMap\(companyRepository\.getAll\(\),\s*listedCohort\)/);
  });
});

describe("companyJobsMap", () => {
  // CompanyBelowAdsBlocks 와 같은 입력
  const map = buildCompanyJobsMap(companyRepository.getAll(), listedCohort);

  it("한 쪽에 실리는 직업 링크는 1KB 미만", () => {
    for (const { id, name, jobs } of map) {
      expect(Buffer.byteLength(JSON.stringify({ id, name, jobs }), "utf8"), id).toBeLessThan(1_000);
    }
  });

  it("허브 직업 링크는 jobsData 실재 slug, 허브당 최대 4건, 허브 id 는 industriesData", () => {
    expect(map.length).toBeGreaterThan(0);
    for (const h of map) {
      expect(industriesData.some((p) => p.id === h.id)).toBe(true);
      expect(h.jobs.length).toBeGreaterThan(0);
      expect(h.jobs.length).toBeLessThanOrEqual(COMPANY_JOBS_LIMIT);
      for (const j of h.jobs) {
        const job = getJobById(j.slug);
        expect(job).toBeDefined();
        expect(j.name).toBe(job!.name);
        expect(j.avg).toBe(job!.salary.overall);
      }
    }
  });

  it("회사 id·종목코드는 허브 간 중복 없이 1곳에만 속한다", () => {
    const seenC = new Set<string>();
    const seenL = new Set<string>();
    for (const h of map) {
      for (const c of h.companies) {
        expect(seenC.has(c)).toBe(false);
        seenC.add(c);
      }
      for (const l of h.listed) {
        expect(seenL.has(l)).toBe(false);
        seenL.add(l);
      }
    }
    // 커버리지 하한 — 회사 정본 400+·상장 lite 100+ (매핑 회귀 감지)
    expect(seenC.size).toBeGreaterThan(400);
    expect(seenL.size).toBeGreaterThan(100);
  });

  it("pathname 해석: 회사·lite 만 매칭, 인덱스·ranking·compare·submit·listed 인덱스는 null", () => {
    expect(resolveHub("/salary-db/samsung-electronics", map)?.id).toBe("semiconductor");
    expect(resolveHub("/salary-db/naver/", map)?.id).toBe("it-software");
    const anyListed = map.find((h) => h.listed.length > 0)!;
    expect(resolveHub(`/salary-db/listed/${anyListed.listed[0]}`, map)?.id).toBe(anyListed.id);
    for (const p of [
      "/salary-db",
      "/salary-db/",
      "/salary-db/ranking",
      "/salary-db/compare/samsung-electronics-vs-sk-hynix",
      "/salary-db/submit",
      "/salary-db/listed",
      "/salary-db/listed/industry/semiconductor",
      "/salary-db/listed/top-raise",
      "/job/nurse",
      null,
    ]) {
      expect(resolveHub(p, map)).toBeNull();
    }
  });

  it("한글 슬러그는 인코딩된 pathname 도 매칭하고, 잘못된 인코딩은 오류 없이 null", () => {
    // 지금 회사 id 는 모두 영문이라 실제 맵으로는 확인할 수 없다 — 한글 id 를 넣은 맵으로 본다
    const koMap = [{ ...map[0], companies: [...map[0].companies, "한글회사"] }];
    expect(resolveHub(`/salary-db/${encodeURIComponent("한글회사")}`, koMap)?.id).toBe(map[0].id);
    expect(resolveHub("/salary-db/한글회사", koMap)?.id).toBe(map[0].id);
    expect(resolveHub("/salary-db/%E0%A4%A", koMap)).toBeNull();
  });
});
