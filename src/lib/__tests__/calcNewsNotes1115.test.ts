// 계산기 '마지막 광고 아래' 보도 요약 상자 — 2026-11-15 SEASONA 로 더한 경로 고정 (감사 calc ideas[4]) + 모든 항목 공통 규칙
// - 공개 출처만: 문장 안에 매체·날짜('… 보도에 따르면')를 적고 URL 은 CalcNewsNote.tsx 주석에 둔다(운영자 규칙 2026-10-08).
// - 시즌 문장은 날짜를 박는다('2026년 11월 15일 기준'). 결과 예측·약속 문장 금지.
// - 상자는 calc/layout 맨 끝(모든 광고 아래)에만 렌더된다 — 위치는 samsungDsNews1009.test.ts 가 이미 고정한다.
import { describe, expect, it } from "vitest";
import { CALC_NEWS_NOTES, calcNewsNoteFor } from "@/components/calc-after/all";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";

const INTERNAL = /회의록|사내 ?공지|노조 ?공지|합의서 원문|블라인드/;
const PROMISE = /반영할 예정|반영합니다|즉시 반영|될 것입니다|전망됩니다|예상됩니다/;
const text = (route: string) => {
  const item = CALC_NEWS_NOTES[route];
  return [item.title, ...item.points, item.label, item.source].join(" ");
};

describe("S-OIL 보도 요약 (SBS Biz 2026-11-02 · 아주경제 2026-12-02)", () => {
  const route = "/calc/s-oil-bonus";
  it("3분기 실적은 매체·날짜를 붙인 보도 문장이고 숫자는 보도값 그대로", () => {
    const item = calcNewsNoteFor(`${route}/`)!;
    expect(item).not.toBeNull();
    expect(item.points[0]).toMatch(/^SBS Biz 2026년 11월 2일 보도에 따르면/);
    expect(item.points[0]).toContain("영업이익은 1조 4,067억원(잠정)");
    expect(item.points[0]).toContain("513.7% 늘었습니다");
    expect(item.points[0]).toContain("11조 9,687억원(42.2% 증가)");
    expect(item.title).toContain("2026년 12월 2일까지 언론 보도 기준");
  });

  it("2026년 실적분 지급률은 날짜를 박아 '보도 없음'으로만 쓰고, 시나리오가 전망치가 아님을 밝힌다", () => {
    expect(text(route)).toContain("2026년 12월 25일까지 지급률 보도는 확인되지 않았습니다");
    expect(text(route)).toContain("2026년 실적분 전망치가 아닙니다");
    // 2026-11-15 리뷰: 2025 실적분 지급률이 보도 미확인이라 세 값을 '최근 3개 연도'라 하지 않고 실적 연도를 적는다
    expect(text(route)).toContain("2024·2023·2022년 실적분 지급률 보도값");
    expect(text(route)).not.toMatch(/최근 ?3개/);
    expect(text(route)).not.toMatch(PROMISE);
  });
});

// 2027-01-02: 2026년 임단협이 12월 30일 가결돼 교섭·부분파업 요약을 타결 요약으로 바꿨다(뉴시스·연합뉴스 2026-12-30, 재경일보 2026-12-31).
describe("삼성바이오로직스 보도 요약 (2026년 임단협 가결)", () => {
  const route = "/calc/samsung-biologics-bonus";
  it("투표 결과·인상률·타결금·협의체는 매체·날짜를 붙인 보도 문장", () => {
    const item = calcNewsNoteFor(route)!;
    expect(item.title).toBe("2026년 임금·단체협약 가결 — 2026년 12월 31일까지 언론 보도 기준");
    expect(item.points[0]).toMatch(/^뉴시스 2026년 12월 30일 보도에 따르면/);
    for (const s of ["찬성 80.61%(2,883명 가운데 2,324명)로 가결", "평균 6.2%(기본 4.1%, 성과 평균 2.1%)", "상여기초의 200%"]) {
      expect(item.points[0]).toContain(s);
    }
    expect((2324 / 2883 * 100).toFixed(2)).toBe("80.61");
    expect(item.points[1]).toMatch(/^재경일보 2026년 12월 31일 보도에 따르면/);
    for (const s of ["OPI는 종전 방식을 그대로", "협의체를 두고", "구속력"]) expect(item.points[1]).toContain(s);
    // 끝난 교섭을 아직 진행 중인 것처럼 적지 않는다
    expect(text(route)).not.toMatch(/받아들이지 않겠다는|부분파업|타결 보도는/);
  });

  it("2026년분 지급률은 날짜를 박아 쓰고 예측하지 않는다 — 오른 연봉으로 셈한다는 말은 '관측'으로", () => {
    expect(text(route)).toContain("지급률은 2027년 1월 2일까지 보도되지 않아");
    expect(text(route)).toContain("오른 연봉으로 셈할 것으로 관측된다고");
    expect(text(route)).not.toMatch(PROMISE);
  });
});

// SK하이닉스의 보도 요약은 2026-12-26 부터 계산기 글(calc-articles/sk-hynix-bonus)이 대신한다 — y27SeasonBonusArticles.test.ts
describe("모든 항목 공통", () => {
  it.each(Object.keys(CALC_NEWS_NOTES))("%s: 사내 자료 표현이 없고, 출처가 공개 자료이며, 링크가 실제 페이지다", async (route) => {
    const item = CALC_NEWS_NOTES[route];
    expect(text(route)).not.toMatch(INTERNAL);
    expect(item.points.length).toBeGreaterThan(0);
    expect(item.source).toMatch(/^출처: .*20\d\d년 \d{1,2}월.*(?:보도|공시|발표)\. (?:회사 공식 발표 자료가|노사 합의 원문이) 아닙니다\.$/);
    const [, kind, id] = /^\/(salary-db|guides)\/([a-z0-9-]+)$/.exec(item.href) ?? [];
    expect(id, item.href).toBeTruthy();
    if (kind === "salary-db") expect(companyRepository.getById(id), id).toBeDefined();
    else {
      const { guideCards } = await import("@/lib/guidesMeta.generated");
      expect(guideCards.some((g) => g.slug === id), id).toBe(true);
    }
  });
});

describe("2026-11-15 에 더한 두 항목", () => {
  const added = ["/calc/s-oil-bonus", "/calc/samsung-biologics-bonus"];
  it.each(added)("%s: 공개 출처 표현, 회사 공식 발표가 아님을 밝히고, 링크는 실제 회사 연봉 페이지", (route) => {
    const item = CALC_NEWS_NOTES[route];
    expect(text(route)).not.toMatch(INTERNAL);
    expect(item.source).toMatch(/^출처: .+ 2026년 1[12]월 \d{1,2}일 보도\. 회사 공식 발표 자료가 아닙니다\.$/);
    expect(item.points.join(" ")).toContain("보도에 따르면");
    const id = /^\/salary-db\/([a-z0-9-]+)$/.exec(item.href)?.[1];
    expect(id, item.href).toBeTruthy();
    expect(companyRepository.getById(id!), id).toBeDefined();
  });

  it("맵에 없는 계산기 경로는 여전히 null — 다른 /calc 페이지의 DOM 은 그대로", () => {
    expect(calcNewsNoteFor("/calc/kia-bonus")).toBeNull();
    expect(calcNewsNoteFor("/calc")).toBeNull();
    expect(calcNewsNoteFor(null)).toBeNull();
  });
});
