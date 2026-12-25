// 2026-12-25 — 직업 데이터 사실 정정 가드 (y27 job-02).
// 근거: 공소청법 제4조(2026-10-02 시행, 검사 직무는 공소 제기·유지), 법원조직법 제42조 제2항(판사 5년 이상 경력),
// 세무사법 제12조의6(실무교육 6개월), 대한항공·아시아나항공 통합, 한국고용정보원 2025년 재직자 조사.
import { describe, expect, it } from "vitest";
import { getJobById, jobsData } from "@/data/jobsData";

const visible = (id: string) => {
  const j = getJobById(id)!;
  return [j.description, ...j.requirements, ...j.faqs.flatMap((f) => [f.q, f.a]), j.officialStats?.note ?? ""].join("\n");
};

describe("직업 데이터 사실", () => {
  it("검사 소개에 수사 직무와 폐지된 사법시험이 없다", () => {
    expect(visible("prosecutor")).not.toMatch(/사법시험|수사하/);
    expect(visible("prosecutor")).toContain("공소를 제기하는 특정직 공무원");
  });

  it("판사 임용 경력은 5년, 세무사 실무교육은 6개월이다", () => {
    expect(visible("judge")).toContain("5년 법조 경력");
    expect(visible("tax-accountant")).toContain("6개월");
  });

  it("없어진 회사 이름(아시아나항공·SK E&S)을 채용처로 적지 않는다", () => {
    for (const id of ["flight-attendant", "pilot", "electrical-engineer"]) expect(visible(id), id).not.toMatch(/아시아나|SK E&S/);
  });

  it("방문자에게 보이는 글에 작업 메모·조사 코드·주소 조각이 없다", () => {
    for (const j of jobsData) {
      expect(visible(j.id), j.id).not.toMatch(/adiga|K0\d{8}|페이지 보강|병기 권장|혼동 주의|대표값으로 채택|\(\/[a-z]/);
    }
  });

  it("재직자 조사 값은 모두 2025년 기준이다(별도 조사·봉급표 제외)", () => {
    const old = jobsData
      .filter((j) => j.officialStats && !j.officialStats.statisticKind && j.officialStats.source.includes("한국고용정보원") && j.officialStats.year !== "2025")
      .map((j) => j.id);
    expect(old).toEqual([]);
  });

  it("사분위가 있으면 하위 ≤ 중위 ≤ 상위다", () => {
    for (const j of jobsData) {
      const s = j.officialStats;
      if (!s || s.lowerQuartileManwon === undefined || s.upperQuartileManwon === undefined) continue;
      expect(s.lowerQuartileManwon, j.id).toBeLessThanOrEqual(s.medianAnnualManwon);
      expect(s.medianAnnualManwon, j.id).toBeLessThanOrEqual(s.upperQuartileManwon);
    }
  });
});
