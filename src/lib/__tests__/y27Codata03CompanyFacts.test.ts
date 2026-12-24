// 회사 데이터 사실 정정(2026-12-25, codata-03: COMPANY-02·A1) — 틀린 옛 문구가 되돌아오지 않게 막는다.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";

const textOf = (id: string) => {
  const c = companyRepository.getById(id)!;
  expect(c, id).toBeDefined();
  return JSON.stringify([c.description, c.benefits, c.culture, c.workLife.remoteWork]);
};

/** [회사, 있어야 할 문구, 있으면 안 되는 옛 문구] */
const FACTS: [string, string, string][] = [
  ["dgb-financial", "iM금융지주로 사명 변경", "대구은행"],
  ["im-securities", "iM금융그룹 계열", "DGB"],
  // 등록 본점은 부산, 영업 중심은 여의도 — https://www.ceoscoredaily.com/page/view/2025062711154958724
  ["im-securities", "여의도 중심", "본점"],
  ["sk-securities", "SK 계열 분리", "SK그룹"],
  ["lotte-insurance", "롯데그룹 계열 분리됨", "롯데카드"],
  ["lotte-insurance", "서울 본사", "잠실"],
  ["depic", "1억원 한도", "5,000만원"],
  ["depic", "서울 본사", "여의도"],
  ["cheil-worldwide", "한남동 사옥", "수송동"],
  ["innocean", "역삼동 사옥", "광화문"],
  ["visang-education", "과천 사옥", "상암"],
  ["etoos", "이투스247학원 운영", "강남구청"],
  ["samsung-research", "서초 센터", "DX센터"],
  ["kt-research", "통신 대기업", "공기업"],
  ["daishin-securities", "명동 본사", "여의도 본사"],
  ["fnh", "여의도 사무소", "종로"],
  ["asan-medical-center", "아산재단", "현대재단"],
  ["catholic-medical-center", "8개 병원 네트워크", "수도권 최대"],
  ["donga-pharmaceutical", "판피린", "오라메디"],
  ["korea-pharma", "세종 공장", "청주"],
  ["jtbc", "회생 절차 개시", "시즌"],
  ["yg-entertainment", "TREASURE·BABYMONSTER 소속", "BLACKPINK"],
  ["jyp-entertainment", "강동 사옥", "마포"],
  ["ssg-dot-com", "서울 사옥", "성수"],
  ["11st", "광명 사옥", "아마존"],
  ["lotte-construction", "잠원 본사", "잠실"],
  ["pwc-korea", "전 세계 오피스 네트워크", "157개국"],
  ["bae-kim-lee", "국내 대형 로펌", "최대"],
  ["lee-international", "국내 주요 대형 로펌", "700명"],
  ["ebs-korea", "공영 교육방송 공사", "교육부"],
  ["riiid", "새이름소크라AI", "에듀테크유니콘"],
  ["starbucks-korea", "전국 2천여 매장", "1,900개"],
  ["zigbang", "전면 풀 리모트", "국내 최초"],
  ["skiet", "흡수 합병 결의", "증설 투자"],
  ["nepes", "패키징·테스트 기술", "FOPLP"],
];

describe("회사 데이터 사실 정정 (codata-03)", () => {
  it.each(FACTS)("%s: 새 문구 '%s' 가 있고 '%s' 는 없다", (id, now, before) => {
    expect(textOf(id)).toContain(now);
    expect(textOf(id)).not.toContain(before);
  });

  it("SK증권·롯데손해보험: 떠난 그룹의 계열 할인을 복지로 적지 않는다", () => {
    for (const id of ["sk-securities", "lotte-insurance"]) {
      const benefits = companyRepository.getById(id)!.benefits;
      expect(benefits.length, id).toBeGreaterThan(0);
      expect(JSON.stringify(benefits), id).not.toMatch(/SK|롯데/);
    }
  });

  it("바뀐 회사 소개문은 사이트 글꼴 서브셋 안의 글자만 쓴다", () => {
    const source = readFileSync("src/app/fonts/siteFonts.generated.ts", "utf8");
    const font = new Set<number>();
    for (const range of source.matchAll(/prop: "unicode-range", value: "([^"]+)"/g)) {
      for (const part of range[1].split(",")) {
        const [first, last = first] = part.trim().slice(2).split("-").map((v) => parseInt(v, 16));
        for (let code = first; code <= last; code++) font.add(code);
      }
    }
    expect(font.size).toBeGreaterThan(1000);
    for (const id of new Set(FACTS.map(([id]) => id))) {
      const missing = [...textOf(id)].filter((ch) => ch.codePointAt(0)! > 127 && !font.has(ch.codePointAt(0)!));
      expect([...new Set(missing)], id).toEqual([]);
    }
  });
});
