// 2026-10-09 삼성 DS 특별성과급 세부안(10/7 언론 보도) 묶음 회귀 가드 — 운영자 답 5(2026-10-08).
// ① 새 소식 글: 등록·공개 보류(기존 쪽 자동 목록 제외)·공개 출처 표현.
// ② 가이드 4편 보강: 광고 아래 보강 맵에만 있고 새 글로 링크.
// ③④ /calc/samsung-bonus: 지급 시기·재원(DS부문)·원천징수 안내, 내부 자료처럼 보이는 표현('회의록'·'사내 공지'·'보도값 791%') 없음.
//     계산기 보도 요약 상자는 calc/layout 의 맨 끝(모든 광고 아래)에만 있다.
// 숫자: 노조 가정 추정과 비교하는 사이트 계산기 값(370조원·연봉 8천만원·OPI 50%)은 model.ts 산출값과 같아야 한다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { koGuides } from "@/lib/guidesContent";
import { guideSupplements } from "@/lib/guides/supplements";
import { guideSupplementsSamsungDs202610 } from "@/lib/guides/supplements-samsung-ds-2026-10";
import { GUIDE_SITEMAP_ONLY_REVISED } from "@/lib/guideSitemapDates";
import { SAMSUNG_DS_NEWS_SLUG, semiconductorBonusNews202610Guides } from "@/lib/guides/semiconductor-bonus-news-2026-10";
import { isReleaseHeldBack } from "@/lib/guideReleaseHoldback";
import { getGuideRelatedCalcs } from "@/lib/crossLink";
import { CALC_NEWS_NOTES, calcNewsNoteFor } from "@/components/CalcNewsNote";
import { computeDivisionPool, defaultDivisionCounts, defaultDivisionRatios, FIXED_OPI1_RATE, REFERENCE_SALARY } from "@/app/calc/samsung-bonus/model";

const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");
/** 주석을 뺀 소스(화면·데이터 문자열만 남긴다) — // 줄 주석과 JSX {/* *\/} 주석 제거 */
const code = (p: string) => read(p).replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
const INTERNAL = /회의록|사내 공지|합의서 원문|블라인드|보도값 ?791|791%\/553%\/252%/;

describe("① 새 소식 글", () => {
  const guide = koGuides.find((g) => g.slug === SAMSUNG_DS_NEWS_SLUG);

  it("guidesContent 정본에 1편 등록, 발행일 2026-10-09, 연봉 카테고리", () => {
    expect(semiconductorBonusNews202610Guides).toHaveLength(1);
    expect(guide).toBeDefined();
    expect(guide!.publishedDate).toBe("2026-10-09");
    expect(guide!.category).toBe("연봉");
  });

  it("기존 쪽 자동 목록에서는 공개 보류(광고 위 높이 불변), 삼성 계산기 카드는 새 글 아래에 붙는다", () => {
    expect(isReleaseHeldBack(SAMSUNG_DS_NEWS_SLUG)).toBe(true);
    expect(getGuideRelatedCalcs(SAMSUNG_DS_NEWS_SLUG)).toContain("samsung-bonus");
  });

  it("공개 출처 표현만 — 사내 공지·회의록·커뮤니티 출처 없음, '10월 7일 언론 보도' 기준과 기사 URL", () => {
    const text = guide!.title + guide!.description + guide!.content;
    expect(text).not.toMatch(INTERNAL);
    expect(guide!.content).toContain("2026년 10월 7일 언론 보도");
    for (const url of [
      "https://www.hankyung.com/article/2026100792131",
      "https://www.ebn.co.kr/news/articleView.html?idxno=1727056",
      "https://www.etoday.co.kr/news/view/2633534",
      "https://m.inews24.com/v/2012739",
    ]) expect(guide!.content).toContain(url);
  });

  it("지급 시기는 주총 승인 전제, 1.6억원은 부문 공통분(40%)·2026년분부터(60% 보장만 2027년분부터) — 원래 세션 대조 A1·B2", () => {
    expect(guide!.content).toContain("3월 정기 주주총회에서 지급 안건이 승인되면");
    expect(CALC_NEWS_NOTES["/calc/samsung-bonus"].points[0]).toContain("3월 정기 주총에서 지급 안건이 승인되면");
    expect(guide!.content).toContain("사업부 몫(60%) 없이 부문 공통분(40%)만");
    for (const p of ["src/app/calc/samsung-bonus/page.tsx", "src/lib/guides/semiconductor-bonus-news-2026-09.ts"]) {
      expect(code(p), p).not.toContain("1억 6,000만원(2027년분부터)");
    }
  });

  it("노조 추산은 '가정 추정'으로 밝히고, 보도마다 다른 제외 기준은 단정하지 않는다", () => {
    expect(guide!.content).toContain("노조 가정 추정");
    expect(guide!.content).not.toMatch(/1개월 (이하|미만)|10월 1일 이후 입사/);
  });

  it("FAQ 패턴(자주 묻는 질문 H2 + Q. 항목)", () => {
    expect(guide!.content).toMatch(/<h2>자주 묻는 질문<\/h2>\s*<ul>\s*<li><strong>Q\. /);
  });
});

describe("② 가이드 5편 광고 아래 보강(4편 + 삼성·SK 주식 성과급 비교 글의 지급 시기)", () => {
  const SLUGS = [
    "samsung-vs-sk-hynix-stock-bonus-2026",
    "samsung-special-bonus-q3-preview-2027",
    "samsung-bonus-treasury-stock-15-trillion-2026",
    "samsung-opi-tai-complete-2026",
    "samsung-opi-forecast-2027",
  ];
  it("5편 모두 보강 맵에 있고 새 글로 링크한다(본문 정본은 그대로)", () => {
    expect(Object.keys(guideSupplementsSamsungDs202610).sort()).toEqual([...SLUGS].sort());
    for (const s of SLUGS) {
      expect(koGuides.some((g) => g.slug === s), s).toBe(true);
      // 10/13 보강과 겹치는 3편(samsung-opi-forecast-2027·samsung-bonus-treasury-stock-15-trillion-2026·samsung-vs-sk-hynix-stock-bonus-2026)은
      // 기존 보강 뒤에 이어 붙는다 — 10/9 보강이 항상 끝에 온전히 있어야 한다
      expect((guideSupplements[s] ?? "").endsWith(guideSupplementsSamsungDs202610[s]), s).toBe(true);
      expect(guideSupplements[s], s).toContain(`/guides/${SAMSUNG_DS_NEWS_SLUG}`);
      expect(guideSupplements[s], s).not.toMatch(INTERNAL);
      expect(guideSupplements[s], s).not.toMatch(/자주 묻는 질문/);
    }
  });

  // 2026-11-15 (facts-01): 10월 29일 실적 발표는 지난 일 — 미래형 문장을 발표 결과(영업이익 107조 4,405억원, 삼성전자 실적 발표)로.
  // 사이트맵 날짜는 고친 날(guideSitemapDates.ts 행). 출처: 비즈워치 2026-10-29, 삼성전자 뉴스룸 2026-10-29.
  it("OPI 전망 글 보강은 10월 29일 실적 발표를 지난 일로 적고, 사이트맵 행은 고친 날이다 (facts-01)", () => {
    const opi = guideSupplementsSamsungDs202610["samsung-opi-forecast-2027"];
    expect(opi).not.toContain("발표됩니다");
    expect(opi).toContain("10월 8일 잠정치 107조 4,000억원");
    expect(opi).toContain("10월 29일 삼성전자 실적 발표에서 107조 4,405억원으로 공시됐습니다");
    // 10월 29일 발표를 적은 절의 제목도 10월 29일 기준이다(10월 8일 기준이라고 말하지 않는다)
    expect(opi).toContain("<h2>2026년 10월 29일 기준 확인 사항</h2>");
    expect(opi).not.toContain("10월 8일 기준");
    // 2026-11-18 R4 GUIDES b01-M01 이 같은 글 본문(DS 24.9조)을 다시 고쳐 행이 그날로 늦춰졌다(하한 2026-11-15)
    expect(GUIDE_SITEMAP_ONLY_REVISED["samsung-opi-forecast-2027"]).toBe("2026-11-18");
    // 같은 맵의 다른 4편에는 10월 29일 이후를 미래형으로 적은 문장이 없다
    for (const [slug, html] of Object.entries(guideSupplementsSamsungDs202610)) {
      expect(html, slug).not.toMatch(/10월 29일[^.<]*발표됩니다/);
    }
  });
});

describe("③④ /calc/samsung-bonus", () => {
  it("화면 문자열에 내부 자료처럼 보이는 표현이 없다 (page.tsx·Client.tsx, 주석 제외)", () => {
    for (const p of ["src/app/calc/samsung-bonus/page.tsx", "src/app/calc/samsung-bonus/Client.tsx"]) {
      expect(code(p), p).not.toMatch(INTERNAL);
    }
  });

  it("특별성과급 첫 지급은 2027년 3월 말~4월 초, 재원은 DS부문 영업이익 — 2027년 1월 첫 지급 문구 없음", () => {
    const page = code("src/app/calc/samsung-bonus/page.tsx");
    expect(page).not.toMatch(/2027년 1월 (첫 )?지급분부터|2027년 1월 첫 지급/);
    expect(page).toContain("2027년 3월 말~4월 초");
    expect(page).toContain("DS부문 영업이익의 10.5%");
    expect(code("src/app/calc/bonus-home-plan/page.tsx")).not.toContain("2027년 1월입니다");
  });

  it("49.5% 원천징수 → 연말정산 안내는 계산기 맨 끝(모든 광고 아래) 보도 요약 상자에 있다", () => {
    const item = calcNewsNoteFor("/calc/samsung-bonus/");
    expect(item).not.toBeNull();
    expect(item!.points.join(" ")).toMatch(/49\.5%.*원천징수.*연말정산/);
    expect(item!.href).toBe(`/guides/${SAMSUNG_DS_NEWS_SLUG}`);
    expect(item!.title + item!.points.join("") + item!.source).not.toMatch(INTERNAL);
    // 2026-11-15 SEASONA: 같은 상자에 다른 계산기의 보도 요약이 더해졌다(calcNewsNotes1115.test.ts) — 삼성 항목이 첫 키인 것만 여기서 본다
    expect(Object.keys(CALC_NEWS_NOTES)).toEqual(["/calc/samsung-bonus", "/calc/s-oil-bonus", "/calc/samsung-biologics-bonus", "/calc/sk-hynix-bonus", "/calc/hyundai-mobis-bonus", "/calc/gs-caltex-bonus", "/calc/sk-innovation-bonus", "/calc/posco-bonus", "/calc/doosan-enerbility-bonus", "/calc/hd-hyundai-bonus", "/calc/samsung-sdi-bonus"]);
    expect(calcNewsNoteFor("/calc/kia-bonus")).toBeNull();
    // 주석을 뺀 소스로 본다 — 형제 사이의 JSX 주석이 아래 '맨 끝' 판정을 흐리지 않게
    const layout = code("src/app/calc/layout.tsx");
    const at = (s: string) => layout.indexOf(s);
    // 비교할 자리가 실제로 있어야 한다 — 못 찾으면 -1 이라 아래 비교가 늘 참이 된다
    for (const tag of ["<InArticleAd />", "<CoupangBanner", "<HomeTopAd />", "<FloatingShareBar />"]) expect(at(tag), tag).toBeGreaterThan(-1);
    expect(at("<CalcNewsNote />")).toBeGreaterThan(at("<HomeTopAd />"));
    expect(at("<CalcNewsNote />")).toBeGreaterThan(at("<FloatingShareBar />"));
    // 맨 끝: CalcNewsNote 뒤에는 광고 아래 링크 상자(TopicNextSteps — B12, 2026-11-01), '만든 사람과 확인 방법' 상자
    // (EditorialTrustNoteFromPath — G4, 2026-11-01)와 닫는 fragment 만 온다 (뒤에 다른 형제를 두면 이 줄을 같이 고칠 것)
    expect(layout.slice(at("<CalcNewsNote />")).replace(/\s+/g, "")).toMatch(
      /^<CalcNewsNote\/>(?:<CalcAfterAdsLink\/>|<TopicNextSteps\/>|<EditorialTrustNoteFromPath[^>]*\/>)*<\/>/,
    );
  });

  it("보도 요약 상자의 계산기 값(370조원·연봉 8천만원·OPI 50%)은 모델 산출값과 같다", () => {
    expect(REFERENCE_SALARY).toBe(80_000_000);
    expect(FIXED_OPI1_RATE).toBe(50);
    const pool = computeDivisionPool(370, defaultDivisionCounts(), defaultDivisionRatios(), true);
    const eok = (id: string) => {
      const row = pool.perDivision.find((d) => d.id === id)!;
      const won = row.total * 10_000 + REFERENCE_SALARY * (FIXED_OPI1_RATE / 100);
      return (won / 1e8).toFixed(2);
    };
    const text = CALC_NEWS_NOTES["/calc/samsung-bonus"].points.join(" ");
    expect(text).toContain(`약 ${eok("memory")}억·${eok("common")}억·${eok("foundry")}억원`);
    const guide = koGuides.find((g) => g.slug === SAMSUNG_DS_NEWS_SLUG)!;
    expect(eok("memory")).toBe("7.66");
    expect(guide.content).toContain("메모리 약 7억 6,600만원, 공통 약 5억 3,000만원, 파운드리·시스템LSI 약 2억 6,700만원");
  });
});
