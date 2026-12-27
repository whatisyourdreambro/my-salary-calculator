// 헤더 검색이 자연스러운 말을 알아듣는지 고정한다(2026-12-25).
// 종전에는 친 글 전체가 제목에 그대로 있어야 해서 "삼성전자 연봉"·"퇴직금계산기"·"5000만원"이 0건이었다.
import { describe, expect, it } from "vitest";
import { industriesData } from "@/data/industriesData";
import { jobsData } from "@/data/jobsData";
import { regionsData } from "@/data/regionsData";
import { getStaticMonthlyAmounts } from "@/lib/monthlyStaticParams";
import { getStaticSalaryAmounts } from "@/lib/salaryStaticParams";
import { searchEntries, searchIndex } from "@/lib/searchIndex";
import { matchesSearch, parseSearchAmount, searchTokens } from "@/lib/searchMatch";
import { SEARCH_INDUSTRIES, SEARCH_JOBS, SEARCH_REGIONS } from "@/lib/searchTopics";

const first = (q: string) => searchEntries(q, 5)[0]?.href;

describe("사이트 검색 — 자연스러운 말", () => {
  it.each([
    ["삼성전자 연봉", "/salary-db/samsung-electronics"],
    ["삼성전자연봉", "/salary-db/samsung-electronics"],
    ["DL이앤씨 연봉", "/salary-db/dl-enc"],
    ["현대차 초봉", "/salary-db/hyundai"],
    ["네이버 신입 연봉", "/salary-db/naver"],
    ["LG전자 연봉 순위", "/salary-db/lgelectronics"],
    ["대기업 연봉 순위", "/salary-db/ranking"],
    ["하이닉스 성과급", "/calc/sk-hynix-bonus"],
    ["삼전 성과급", "/calc/samsung-bonus"],
    ["연말정산계산기", "/year-end-tax"],
    ["월급 계산기", "/"],
    ["4대보험 계산기", "/"],
    ["최저임금 2027", "/minimum-wage-2027"],
    ["공무원 봉급표 2027", "/civil-servant-pay-2027"],
    ["2027 교사 봉급", "/teacher-pay-2027"],
    ["9급 월급", "/job/civil-servant-9"],
    ["사회복지사 월급", "/job/social-worker"],
    ["간호사 연봉", "/job/nurse"],
    ["서울 평균 연봉", "/region/seoul"],
    ["월세 공제", "/rent-tax-credit-2026"],
    ["프리랜서 세금", "/tools/finance/freelance-tax"],
    ["육아휴직급여", "/parental-leave"],
    ["2027 연봉", "/table/2027/annual"],
  ])("'%s' → %s 가 첫 결과", (q, href) => {
    expect(first(q)).toBe(href);
  });

  it.each(["퇴직금계산기", "의료비 공제 한도", "isa 연금저축", "전세 대출 이자", "실업급여 조건", "중소기업 연봉", "samsung"])(
    "'%s' 는 결과가 세 건 이상",
    (q) => expect(searchEntries(q, 8).length).toBeGreaterThanOrEqual(3),
  );

  it.each([
    ["TAI", "/calc/samsung-bonus"],
    ["OPI", "/calc/samsung-bonus"],
    ["PS", "/calc/sk-hynix-bonus"],
    ["로또", "/lotto"],
    ["신년운세", "/fun/fortune"],
    ["설 상여금", "/calc/holiday-bonus"],
  ])("짧은 말 '%s' → %s 가 첫 결과", (q, href) => {
    expect(first(q)).toBe(href);
  });

  // 2026-12-28: 계산기 열 곳의 이름을 새로 지으면서 옛 이름과 다른 이름("시간외수당"·"일급"·"휴일근로수당")으로는 0건이 되었다
  it.each([
    ["3.3", "/calc/freelancer-yearly-quick"], ["2.2%", "/calc/freelancer-yearly-quick"], ["알바 세금", "/calc/freelancer-yearly-quick"], ["원천징수 계산기", "/calc/freelancer-yearly-quick"], ["사업소득세", "/calc/freelancer-yearly-quick"],
    ["알바 월급", "/calc/hourly-to-yearly"], ["시급 연봉", "/calc/hourly-to-yearly"], ["월급 일할계산", "/calc/unpaid-leave-budget"], ["무급휴가", "/calc/unpaid-leave-budget"],
    ["야간근로수당", "/calc/night-shift-pay-quick"], ["시간외수당", "/calc/overtime-pay-quick"], ["연장근로수당", "/calc/overtime-pay-quick"], ["초과근무수당", "/calc/overtime-pay-quick"],
    ["휴일근로수당", "/calc/weekend-pay-quick"], ["주말수당", "/calc/weekend-pay-quick"], ["일급", "/calc/daily-pay"], ["일용직", "/calc/daily-pay"], ["직원 비용", "/calc/employee-cost-quick"], ["갑근세", "/calc/earned-income-tax-quick"],
  ])("새로 지은 이름에 없는 말 '%s' → %s 가 첫 결과", (q, href) => {
    expect(first(q)).toBe(href);
  });

  it("짧은 영문은 다른 낱말의 가운데에 걸리지 않는다", () => {
    const hrefs = (q: string) => searchEntries(q, 10).map((e) => e.href);
    expect(hrefs("TAI")).not.toContain("/salary-db/kt-research");
    expect(hrefs("PS")).not.toContain("/salary-db/wonik-ips");
    expect(hrefs("설 상여금")).not.toContain("/salary-db/hyundai-enc");
    expect(first("KT")).toBe("/salary-db/kt");
    expect(first("HMM")).toBe("/salary-db/hmm");
  });

  it("뜻이 없는 글이면 결과도 없다", () => {
    for (const q of ["", "   ", "ㅁㄴㅇㄹ", "쀍쀍쀍", "%%%"]) expect(searchEntries(q), q).toEqual([]);
  });

  it("같은 주소가 두 번 나오지 않고, limit 을 넘지 않는다", () => {
    for (const q of ["연봉", "성과급", "삼성", "세금", "2027"]) {
      const hrefs = searchEntries(q, 10).map((e) => e.href);
      expect(new Set(hrefs).size, q).toBe(hrefs.length);
      expect(hrefs.length).toBeLessThanOrEqual(10);
    }
  });
});

describe("사이트 검색 — 금액", () => {
  it.each([
    ["연봉 5000", "/salary/50000000"],
    ["5000만원", "/salary/50000000"],
    ["5,000만원", "/salary/50000000"],
    ["50000000원", "/salary/50000000"],
    ["연봉 5천만원 실수령액", "/salary/50000000"],
    ["1억", "/salary/100000000"],
    ["연봉 1억 2천", "/salary/120000000"],
    ["연봉 3230", "/salary/32500000"],
    ["월급 300만원", "/monthly/3000000"],
    ["월급 300", "/monthly/3000000"],
    ["월 250만원 세후", "/monthly/2500000"],
    ["300만원", "/monthly/3000000"],
  ])("'%s' → %s", (q, href) => {
    expect(first(q)).toBe(href);
  });

  it("연도·호봉·다른 뜻의 숫자는 금액으로 보지 않는다", () => {
    for (const q of ["2027 최저임금", "2027 연봉", "9급 월급", "3천만원 적금", "10년차 연봉", "100대 기업 연봉", "연봉 2026", "4대보험", "3.3%"]) {
      expect(parseSearchAmount(q), q).toBeNull();
    }
  });

  it("금액 결과는 늘 있는 쪽으로만 간다", () => {
    const annual = new Set(getStaticSalaryAmounts().map((a) => `/salary/${a}`));
    const monthly = new Set(getStaticMonthlyAmounts().map((a) => `/monthly/${a}`));
    for (let v = 100; v <= 21_000; v += 37) {
      for (const [q, prefix, set] of [[`연봉 ${v}만원`, "/salary/", annual], [`월급 ${v}만원`, "/monthly/", monthly]] as const) {
        const href = first(q);
        if (href?.startsWith(prefix)) expect(set.has(href), `${q} → ${href}`).toBe(true);
      }
    }
  }, 30_000); // 검색 1,100여 번 — 바쁜 CI 에서 기본 5초를 넘긴다
});

describe("목록 걸러내기(회사 목록·가이드·용어·Q&A·계산기 목록)", () => {
  const samsung = ["삼성전자", "Samsung Electronics", "Semiconductor", "반도체", "삼전"];

  it("회사 목록에서는 이름 뒤의 연봉·초봉·성과급을 따지지 않는다", () => {
    for (const q of ["삼성전자 연봉", "삼성전자연봉", "삼성 전자 초봉", "삼전 성과급", "samsung", "반도체"]) {
      expect(matchesSearch(q, samsung, true), q).toBe(true);
    }
    expect(matchesSearch("현대차 연봉", samsung, true)).toBe(false);
    expect(matchesSearch("", samsung, true)).toBe(true);
  });

  it("가이드·용어 목록은 낱말이 모두 있어야 한다", () => {
    const guide = ["연말정산 의료비 공제 정리", "실손보험금을 뺀 금액만 공제", undefined];
    expect(matchesSearch("의료비공제", guide)).toBe(true);
    expect(matchesSearch("실손 의료비", guide)).toBe(true);
    expect(matchesSearch("의료비 월세", guide)).toBe(false);
  });
});

describe("사이트 검색 — 데이터", () => {
  it("이름표가 원본과 같다(직업·지역·업계)", () => {
    const pairs = (list: readonly (readonly string[])[]) => list.map(([id, name]) => [id, name]);
    expect(pairs(SEARCH_JOBS)).toEqual(jobsData.map((j) => [j.id, j.name]));
    expect(pairs(SEARCH_REGIONS).map(([id]) => id)).toEqual(regionsData.map((r) => r.id));
    expect(pairs(SEARCH_REGIONS).map(([, name]) => name)).toEqual(regionsData.map((r) => r.nameShort));
    expect(pairs(SEARCH_INDUSTRIES)).toEqual(industriesData.map((i) => [i.id, i.name]));
  });

  it("붙여 쓴 말을 끊는다", () => {
    expect(searchTokens("삼성전자신입연봉")).toEqual(["삼성전자", "신입", "연봉"]);
    expect(searchTokens("퇴직금 계산기")).toEqual(["퇴직금", "계산기"]);
    expect(searchTokens("세금")).toEqual(["세금"]);
  });

  it("결과의 주소는 / 로 시작하고 제목이 있다", () => {
    for (const e of searchIndex) {
      expect(e.href.startsWith("/"), e.href).toBe(true);
      expect(e.title.length, e.href).toBeGreaterThan(0);
    }
  });
});
