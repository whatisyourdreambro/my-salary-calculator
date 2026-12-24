// 회사 데이터 사실 정정(2026-12-25, COMPANY-01·02·13·14·27) — 틀린 옛 문구가 되돌아오지 않게 막는다.
import { describe, expect, it } from "vitest";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";

const textOf = (id: string) => {
  const c = companyRepository.getById(id)!;
  expect(c, id).toBeDefined();
  return JSON.stringify([c.description, c.benefits, c.culture, c.workLife.remoteWork]);
};

/** [회사, 있어야 할 문구, 있으면 안 되는 옛 문구] */
const FACTS: [string, string, string][] = [
  ["asiana", "2026년 12월 대한항공에 흡수합병.", "대표 풀서비스 항공사"],
  ["kakao-games", "오딘, 우마무스메의 게임 퍼블리셔.", "카카오 계열"],
  ["kurly", "낮은 이익률과 비용 통제", "흑자 전환 압박"],
  ["ohou", "콘텐츠+커머스+시공 연결.", "1,000만 사용자"],
  ["chong-kun-dang", "1941년 세운 제약사", "100년 전통"],
  ["korail", "2026년 SR 통합", "전 노선 무료"],
  ["korea-highway", "4,400km 이상", "5,000km"],
  ["korea-env-corp", "정부 산하 공기업", "환경부 산하"],
  ["kotra", "130개 해외 무역관", "130개국"],
  ["nps", "1,600조원대의 기금", "1,000조원"],
  ["kaia-space", "국내 대표 종합 연구기관", "유일"],
  ["keti", "성남 본원", "구미"],
];

describe("회사 데이터 사실 정정", () => {
  it.each(FACTS)("%s: 새 문구가 있고 옛 문구가 없다", (id, now, before) => {
    expect(textOf(id)).toContain(now);
    expect(textOf(id)).not.toContain(before);
  });

  it("LH: 직원에게 공공분양 우선권이 있다는 말이 없다 (2022년 3월부터 LH 공급 주택·토지 취득 제한)", () => {
    const text = textOf("lh");
    expect(text).not.toContain("공공분양");
    expect(text).not.toContain("특별공급");
    expect(companyRepository.getById("lh")!.benefits.length).toBeGreaterThan(0);
  });
});
