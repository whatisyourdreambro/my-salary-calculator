// 회사 데이터 사실 정정(2026-12-25, codata-02: COMPANY-02·16·27·A4) — 틀린 옛 문구가 되돌아오지 않게 막는다.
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
  ["samsung-medison", "세계 4위", "세계 1위"],
  ["samsung-medison", "강동 본사", "기흥"],
  ["sk-on", "서산", "충주"],
  ["sk-networks", "SK인텔릭스", "SK매직"],
  ["sk-ecoplant", "반도체·AI 기반시설", "친환경"],
  ["sk-bioscience", "송도 본사", "판교"],
  ["sk-rent", "국내 2위 렌터카", "SK그룹 안정성"],
  ["sk-planet", "OK캐쉬백·11번가", "T멤버십"],
  ["lg-hnh", "서울 본사", "여의도"],
  ["lx-semicon", "대전 본사", "판교"],
  ["lg-hellovision", "고양 삼송", "상암"],
  // 2025년 사업보고서의 본사 주소는 서울 강남구 테헤란로 440 포스코센터다(dart.fss.or.kr rcpNo=20260318001494).
  ["posco-international", "서울 본사", "송도 본사"],
  // 구미 양극재 공장은 2025년 6월 매각됐다(2025년 사업보고서, dart.fss.or.kr rcpNo=20260312000826).
  ["posco-future-m", "포항·광양 공장", "구미"],
  // 2026-10-30 최대주주가 TPG 쪽으로 바뀌었다(https://biz.sbs.co.kr/amp/article/20000343360).
  ["lotte-rental", "국내 1위 렌터카", "롯데그룹"],
  ["hd-hyundai", "판교 본사", "종로"],
  ["hd-hyundai-oilbank", "국내 4위 정유사", "독립계"],
  ["hd-ksoe", "HD현대삼호", "현대삼호조선"],
  ["hd-hyundai-mipo", "HD현대중공업에 흡수합병", "조선 3사"],
  ["hanwha-systems", "우주 시대", "원우주"],
  ["gs-retail", "1만8천여 점", "1만7천"],
  ["lotte-hotel", "국내 최대 호텔", "20개국"],
  ["lotte-data-comm", "현 롯데이노베이트", "직접 수혜"],
  ["lotte-card", "롯데그룹에서 분리", "롯데 계열"],
  ["hyundai-wia", "열관리", "공작기계"],
  ["oci", "OCI홀딩스와 분할", "태양광"],
  ["hanjin", "항만하역", "HMM"],
  ["kolmar", "HK이노엔 보유", "콜마파마"],
  ["hkinon", "국산 30호 신약", "독립 경영"],
  ["medytox", "대웅제약과 균주 분쟁", "이코어"],
  ["jwpharm", "통풍 신약", "류마티스"],
  ["il-dong-pharma", "아로나민", "원비디"],
  ["hancom", "'한컴'으로 사명 변경", "독점 소프트웨어"],
  ["kakao-style", "약 2조원", "1조원"],
  ["kakao-enterprise", "카카오클라우드", "카카오워크"],
  ["coupang-pay", "쿠팡 회원 결제", "1억 회원"],
  ["ncsoft", "현 엔씨", "기술력 중심의"],
  ["woowabros", "재택 병행", "전면 재택"],
  ["yanolja", "일부 원격 근무", "완전 원격"],
  ["shinhan-financial", "강한 위계질서", "군대"],
  ["amorepacific", "뷰티", "여초"],
  ["lf", "헤지스·닥스", "라푸마"],
  ["bgf-retail", "1만 8천여 점포", "1만 7천"],
  ["shinsegae-intl", "스튜디오 톰보이", "자주"],
  ["semes", "삼성전자 자회사", "100%"],
  ["jusung-engineering", "SK하이닉스", "TSMC"],
  ["seah-steel", "강관(철강 파이프) 전문", "2위"],
  ["hanwha-qcells", "진천 공장", "음성"],
  ["hyundai-lifeway", "HD현대 계열", "현대중공업그룹"],
];

describe("회사 데이터 사실 정정 (codata-02)", () => {
  it.each(FACTS)("%s: 새 문구 '%s' 가 있고 '%s' 는 없다", (id, now, before) => {
    expect(textOf(id)).toContain(now);
    expect(textOf(id)).not.toContain(before);
  });

  it("우아한형제들·야놀자: 전면 재택이 끝나 '혼합형'으로 표시한다", () => {
    for (const id of ["woowabros", "yanolja"]) {
      expect(companyRepository.getById(id)!.workLife.remoteWork.policy, id).toBe("hybrid");
    }
  });

  it("SK텔레콤 임원 행: 2025년 사업보고서의 미등기임원 평균과 표의 금액이 같다", () => {
    const steps = companyRepository.getById("skt")!.careerLevels!.flatMap((group) => group.steps);
    const executive = steps.find((step) => step.label.startsWith("임원"))!;
    expect(executive.totalManwon).toBe(62900);
    expect(executive.description).toContain("2025년 사업보고서 기준 미등기임원 1인 평균 6억2,900만원");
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
