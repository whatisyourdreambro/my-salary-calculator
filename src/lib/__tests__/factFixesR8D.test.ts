// YMYL 사실 정정 회귀 가드 (2026-09-27 R8 fix batch D — 가이드 낡은 사실)
//
// 1) LG CNS 는 이미 유가증권시장 상장사다 — 한국거래소 KIND 회사개요(종목코드 064400): 시장구분 '유가증권 상장',
//    상장일 2025-02-05, 같은 날 상호변경 (주)엘지씨엔에스 → LG씨엔에스. 두 가이드가 아직 '상장 추진'·'상장 확정 여부 미확인'으로 적고 있었다.
//    - /guides/it-service-big3-salary-2026 (job-salary-deepdive-2026.ts): 사업 구조 목록의 LG CNS 항목, 취업·이직 정리의 AI·클라우드 항목
//    - /guides/sk-ax-salary-2026 (company-salary-deepdive-2026.ts): 실적 흐름 절의 경쟁사 문단 괄호
//    광고 사이 본문이라 같은 글자 수·같은 음절 구조(한글 자리엔 한글, 띄어쓰기·숫자·기호 위치 그대로)로 제자리 교체했다.
//    그래서 guide.content 길이(contentChars)가 그대로이고 guidesMeta.generated.ts 는 바뀌지 않는다(gen-guides-meta '변경 없음').
//    측정: 4ef59a4b 빌드에서 문구만 바꿔 320~1440px 1px 간격 + 1536·1920 에서 대상 요소 높이·광고 top 차이 0,
//    새 음절은 모두 사이트 글꼴 서브셋의 균일 한글 폭(굵은 글씨 포함).
// 2) /guides/samsung-wage-negotiation-2026 은 타결 전(5월 12일) 글이다. 확정 결과(2026-05-27 조합원 찬반투표 가결, 임금 기본 4.1% +
//    성과 평균 2.1% = 6.2%, DS부문 특별경영성과급 신설)는 레이아웃 푸터 광고 아래 보강 섹션(supplements.ts)에만 두고
//    본문·제목·설명은 건드리지 않았다(2026-12-25 y27 에서 제목·설명·본문도 타결 기준으로 고침 — 옛 문구보다 좁게). 수치는 계산기 정본(SAMSUNG_WAGE_2026·samsung-bonus model)에서 끼워 넣는다 — 보도 기준.
//    본문 첫머리의 '5월 12일 본격 교섭 돌입'은 작성 당시에도 사실이 아니었으므로(상견례 2025-12-11) 보강 머리말이 그렇게 밝히고,
//    협상 경과는 실제 일지(파이낸셜뉴스 2026-05-27 일지·서울신문 2026-05-13·헤럴드경제 2026-05-27 보도 기준)로 적는다.
// 이 문자열들을 다시 바꿀 때는 같은 방식으로 폭을 맞추고 전 폭 광고 위치를 다시 잴 것.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { FIXED_RERATE, getThreshold } from "@/app/calc/samsung-bonus/model";
import { SAMSUNG_WAGE_2026 } from "@/lib/bonusHome/compEngines";
import { extractGuideFaqs } from "@/lib/guideFaq";
import { koGuides } from "@/lib/guidesContent";
import { guideCards } from "@/lib/guidesMeta.generated";
import { guideSupplements } from "@/lib/guides/supplements";

const flat = (s: string) => s.replace(/\s+/g, " ");
/** 글자 모양 — 한글 음절은 H, 나머지는 그 글자 그대로. 두 문구의 모양이 같으면 단어 폭·줄바꿈 기회가 같다 */
const shape = (s: string) => [...s].map((c) => (/[가-힣]/.test(c) ? "H" : c)).join("");
const guide = (slug: string) => {
  const g = koGuides.find((x) => x.slug === slug);
  if (!g) throw new Error(`guide ${slug} 없음`);
  return g;
};
const card = (slug: string) => {
  const c = guideCards.find((x) => x.slug === slug);
  if (!c) throw new Error(`card ${slug} 없음`);
  return c;
};

/** [옛 문구, 새 문구] — 광고 위 제자리 교체 쌍 */
const BIG3_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ["<strong>LG CNS = DX·AX 전문, 상장 추진 스토리.</strong>", "<strong>LG CNS = DX·AX 전문, 상장 이후 스토리.</strong>"],
  // 2026-11-01(B28): 이 쌍의 뒤 구절(시가총액)은 아래 'LG CNS 공모가 기준 시가총액' 테스트가 따로 정정했다 — 여기서는 R8 교체 앞 구절만 본다.
  ["2025년 초 코스피 상장 추진이 보도됐고", "2025년 초 코스피 신규 상장을 완료했고"],
  ["상장 추진 스토리는 향후 보상 체계 변화의 변수입니다.", "상장 이후 주식시장 평가 또한 보상 체계의 변수입니다."],
];
const SKAX_PAIRS: ReadonlyArray<readonly [string, string]> = [
  [
    "(뉴스투데이 2025-01-10 — 상장 확정 여부까지는 확인되지 않은 보도 기반 내용입니다).",
    "(뉴스투데이 2025-01-10 — 이후 실제 상장까지도 완료되어 현재 정식 상장 기업입니다).",
  ],
];

describe("LG CNS 상장 완료(KRX KIND 상장일 2025-02-05) — 광고 위 제자리 교체", () => {
  for (const [slug, pairs] of [
    ["it-service-big3-salary-2026", BIG3_PAIRS],
    ["sk-ax-salary-2026", SKAX_PAIRS],
  ] as const) {
    it(`${slug}: 새 문구가 있고 옛 문구('상장 추진'·'확정 여부 미확인')가 없다`, () => {
      const c = flat(guide(slug).content);
      for (const [oldText, newText] of pairs) {
        expect(c).toContain(newText);
        expect(c).not.toContain(oldText);
      }
      expect(c).not.toContain("상장 추진 스토리");
      expect(c).not.toContain("추진 보도 기준");
      expect(c).not.toContain("상장 확정 여부까지는 확인되지 않은");
    });

    it(`${slug}: 교체 쌍은 글자 수·글자 모양이 같다(띄어쓰기·숫자·기호 자리 고정)`, () => {
      for (const [oldText, newText] of pairs) {
        expect(newText.length).toBe(oldText.length);
        expect(shape(newText)).toBe(shape(oldText));
      }
    });

    it(`${slug}: 본문 길이가 카드 메타 contentChars 와 같다(guidesMeta.generated.ts 불변)`, () => {
      expect(guide(slug).content.length).toBe(card(slug).contentChars);
    });
  }

  it("it-service-big3: LG CNS 항목이 상장 완료를 말한다", () => {
    const c = flat(guide("it-service-big3-salary-2026").content);
    expect(c).toContain("코스피 신규 상장을 완료했고");
  });

  // 2026-11-01 공개 출처 정정(B28 STR-04-B, 10/9 4b717914c 의 사실 정정 이식): 공모가(6만1,900원) 기준 시가총액은 5조 9,972억원이라
  // '6조원대'가 아니라 '약 6조원'이다(아주경제 2025-01-17 https://www.ajunews.com/view/20250117180301056
  // '공모 금액은 1조1994억원, 시가총액은 5조9972억원으로 결정됐다' — 2026-11-01 재확인). 광고 위 본문이라 더 짧은 문구만 쓴다.
  // 10/9 문구('공모가 기준 시가총액은 … (아주경제 2025-01-17 보도).')는 사이트 글꼴 폭 모델에서 320~332px 에 한 줄이 늘어
  // (같은 모델이 10/9 스윕이 잰 15조 가이드 하향 폭 322~327px 를 그대로 재현함), 앞 구절 '당시 예상'을 그대로 두고 '보도'를 뺀
  // 이 문구로 바꿨다 — 모델상 320~1440px 어디서도 줄이 늘지 않는다(줄어드는 폭 130곳). 단계 스윕에서 다시 잰다.
  it("it-service-big3: LG CNS 당시 예상 시가총액은 '약 6조원'(아주경제 2025-01-17)이고 '6조원대'가 아니다", () => {
    const c = flat(guide("it-service-big3-salary-2026").content);
    const oldText = "당시 예상 시가총액은 6조원대였습니다(뉴스투데이 2025-01 — 상장 직전 보도).";
    const newText = "당시 예상 시가총액은 약 6조원이었습니다(아주경제 2025-01-17).";
    expect(c).toContain(`코스피 신규 상장을 완료했고 ${newText}`);
    expect(c).not.toContain("6조원대");
    expect(newText.length).toBeLessThan(oldText.length);
    const hangul = (s: string) => [...s].filter((ch) => /[가-힣]/.test(ch)).length;
    expect(hangul(newText)).toBeLessThan(hangul(oldText));
  });
});

describe("samsung-wage-negotiation-2026 — 타결 결과 보강 섹션과 본문", () => {
  const slug = "samsung-wage-negotiation-2026";
  const s = flat(guideSupplements[slug] ?? "");

  it("정본 값: 2026-05-27 가결·기본 4.1% + 성과 평균 2.1% = 6.2%·재원 10.5%·임계 200조/100조", () => {
    expect(SAMSUNG_WAGE_2026.ratifiedDate).toBe("2026-05-27");
    expect([SAMSUNG_WAGE_2026.basePct, SAMSUNG_WAGE_2026.meritAvgPct, SAMSUNG_WAGE_2026.totalPct]).toEqual([4.1, 2.1, 6.2]);
    expect(FIXED_RERATE).toBe(10.5);
    expect([getThreshold(2026), getThreshold(2028), getThreshold(2029), getThreshold(2035)]).toEqual([200, 200, 100, 100]);
  });

  it("보강 섹션이 가결 날짜·투표 결과·인상률·특별경영성과급 조건을 담는다", () => {
    expect(s).toContain("5월 22~27일 조합원 찬반투표(투표율 95.5%, 찬성 73.7%) → 2026년 5월 27일 가결");
    expect(s).toContain("기본인상률 4.1% + 성과인상률 평균 2.1%, 합계 평균 6.2%입니다");
    expect(s).toContain("DS부문 영업이익의 10.5%를 재원으로 하고 지급률 상한은 두지 않습니다");
    expect(s).toContain("재원은 부문 40%·사업부 60%로 나누고, 세후 금액 전액을 자사주로 지급합니다");
    expect(s).toContain("받은 주식의 3분의 1은 즉시 팔 수 있고 나머지 3분의 1씩은 1년·2년 동안 매각이 제한됩니다");
    expect(s).toContain("지급 조건은 DS부문 연간 영업이익 200조원(2026~2028년)·100조원(2029~2035년)입니다");
    expect(s).toContain("시나리오이며 전망이 아닙니다");
    expect(s).not.toMatch(/<h2>[^<]*[\u{1F300}-\u{1FAFF}]/u); // 이모지 헤더 금지(보강 섹션 관습)
  });

  // 2026-12-25: 본문을 타결 기준으로 고쳐, 보강 머리말의 '본문은 사실과 다르다' 안내를 뺐다. 본문과 보강이 같은 경과를 말하는지 본다.
  // (교섭은 2025-12-11 상견례로 시작했고 5/11~12 는 중노위 사후조정이다 — 파이낸셜뉴스 2026-05-27 일지 등)
  it("본문에 틀린 교섭 시작일이 없고, 머리말은 본문을 타결 결과에 맞춰 고쳤다고 밝힌다", () => {
    const body = flat(guide(slug).content);
    expect(body).not.toMatch(/본격 교섭|6~8주, 5~10차 본교섭|합의 시점은 6~8월/);
    expect(s).toContain("이 글은 2026년 5월 교섭 때 처음 썼고, 타결 결과에 맞춰 본문을 고쳤습니다");
    expect(s).not.toContain("사실과 다릅니다");
    expect(s).not.toContain("임금협상이 타결되기 전에 쓴 분석입니다");
    expect(s).not.toContain("본문의 일정·인상률 전망");
  });

  it("협상 경과가 실제 일지 순서(상견례 → 결렬 → 조정 중지 → 사후조정 2회 → 장관 중재 잠정합의 → 투표 → 가결)다", () => {
    const steps = [
      "2025년 12월 11일 상견례(12월 16일 1차 본교섭)",
      "2026년 2월 19일 교섭 결렬",
      "3월 3일 중앙노동위원회 조정 중지",
      "5월 11~12일 1차 사후조정(13일 새벽 결렬)",
      "5월 18~20일 2차 사후조정(결렬)",
      "5월 20일 고용노동부 장관 중재 교섭에서 잠정합의",
      "5월 22~27일 조합원 찬반투표(투표율 95.5%, 찬성 73.7%)",
      "2026년 5월 27일 가결(파이낸셜뉴스·서울신문·헤럴드경제 보도 기준)",
    ];
    expect(s).toContain(steps.join(" → "));
  });

  // R8-B(같은 10/5 푸시)가 통합 페이지 마지막 광고 아래에 '2026 임금협약 타결 결과' 요약을 넣으므로, 링크 문장은 그 요약을
  // 가리킨다. R8-B 를 빼고 내보내면 이 문장이 거짓이 되므로 교차 단언한다. 2026-12-25: 그 페이지의 쟁점 카드·직급별 표가 타결 결과로 바뀌어
  // 협상 전 시나리오라는 설명을 뺐다(표가 다시 가정 인상률로 돌아가면 이 시험이 잡는다).
  it("통합 페이지 링크는 그 페이지의 타결 결과 요약과 2027년 교섭 상황을 가리키고, 그 페이지의 표는 타결 인상률로 계산한다", () => {
    expect(s).toContain(
      "협상 쟁점 배경과 타결 결과 요약은 <a href=\"/samsung-negotiation-2026\">삼성전자 2026 임금협상 통합 페이지</a>에 정리돼 있고, 2027년 임금교섭 진행 상황도 그곳에 이어서 적습니다.",
    );
    expect(s).not.toContain("협상 전체 흐름은");
    expect(s).not.toContain("타결 전에 만든 <a");
    const hub = readFileSync(resolve(process.cwd(), "src/app/samsung-negotiation-2026/page.tsx"), "utf8");
    expect(hub).toContain("2026 임금협약 타결 결과");
    expect(hub).toContain("2027년 임금교섭, 어디까지 왔나");
    expect(hub).toContain("const BASE_RAISE = 0.041;");
    expect(hub).toContain("const AVERAGE_RAISE = 0.062;");
    expect(hub).not.toContain("협상 전 시나리오");
  });

  // R8-D 리뷰 minor 3·4 + dedupe 13 (2026-09-30): 소급 시점·인상률 비교의 주어·재원 표현·OPI 줄의 지급 시점 추론 정정.
  it("소급은 2026년 3월 급여부터이고(본문과 같다), 지운 본문 추정을 가리키지 않는다", () => {
    expect(s).toContain("<li><strong>소급 적용</strong> — 인상분은 2026년 3월 급여부터 소급 적용됩니다(보도 기준).");
    expect(s).not.toContain("1월 1일자 소급");
    expect(s).not.toMatch(/당시 추정|시뮬레이션 표/);
    // 2026-12-25: 본문도 3월 급여부터 소급으로 고쳤다(옛 1월 1일자 가정은 없음)
    const body = flat(guide(slug).content);
    expect(body).toContain("인상분은 2026년 3월 급여부터 소급 적용");
    expect(body).not.toContain("1월 1일자");
  });

  // 2026-11-01 표현 통일(STR-04 광고 아래 보강분): 10월 7일 세부안 보도(한국경제 https://www.hankyung.com/article/2026100792131
  // '성과급 재원은 올해 DS부문 영업이익의 10.5%로 마련된다', 이투데이 https://www.etoday.co.kr/news/view/2633534
  // '2026년도 DS부문 영업이익의 10.5%')에 맞춰 'DS부문 영업이익의 10.5%'로 쓴다.
  it("재원은 'DS부문 영업이익의 10.5%'이고 '사업성과의 10.5%'·DS부문 없는 '영업이익의 10.5%'는 없다(보강 본문·FAQ 모두)", () => {
    expect(s.match(/DS부문 영업이익의 10\.5%/g)?.length).toBe(2);
    expect(s).not.toContain("사업성과의 10.5%");
    expect(s.replace(/DS부문 영업이익의 10\.5%/g, "")).not.toContain("영업이익의 10.5%");
    const faqs = extractGuideFaqs(guide(slug).content + (guideSupplements[slug] ?? ""));
    expect(faqs[1].answer).toContain("DS부문 영업이익의 10.5%");
  });

  it("OPI 줄은 지급 조건(연간 영업이익) 기준과 10/7 세부안 보도(지급 시기·지급률 공지)를 날짜·매체와 함께 적는다", () => {
    expect(s).toContain(
      "지급 조건이 DS부문 연간 영업이익 기준이라 2026년분은 연간 실적이 나온 뒤 지급 여부가 정해지며, 10월 7일 언론 보도에 따르면 2026년분은 3월 정기 주총에서 지급 안건이 승인되면 2027년 3월 말~4월 초 자사주로 지급되고, 사업부별 지급률은 2027년 2월 공지 예정입니다(한국경제·EBN 2026-10-07).",
    );
    expect(s).not.toContain("2026년 실적이 첫 적용 연도라 연간 실적이 확정된 뒤 지급되며");
  });

  it("본문은 합의 결과만 적고, 인상폭 표는 4.1%·6.2% 곱셈과 같다", () => {
    const body = flat(guide(slug).content);
    expect(body).not.toMatch(/추정: |쟁점|노조 측|신경전|복지포인트/);
    const ko = (man: number) => (man >= 10_000 ? `1억 ${(man - 10_000).toLocaleString("en-US")}만원` : `${man.toLocaleString("en-US")}만원`);
    // 마지막 행은 1.2억원 — 1.4억원은 부장급(CL4) 연봉 상한 1억 3,000만원을 넘는다(2026-12-25 검토)
    for (const pay of [5_500, 7_500, 10_000, 12_000]) {
      for (const pct of [SAMSUNG_WAGE_2026.basePct, SAMSUNG_WAGE_2026.totalPct]) {
        expect(body, `${pay} ${pct}`).toContain(`<td class="p-3">${ko(Math.round((pay * (1000 + pct * 10)) / 1000 + 1e-6))}</td>`);
      }
    }
  });

  it("보강 FAQ 3개가 FAQPage 추출 패턴에 걸린다(본문에는 FAQ 섹션이 없다)", () => {
    const g = guide(slug);
    expect(extractGuideFaqs(g.content)).toEqual([]);
    const faqs = extractGuideFaqs(g.content + (guideSupplements[slug] ?? ""));
    expect(faqs.map((f) => f.question)).toEqual([
      "삼성전자 2026년 임금 인상률은 최종 몇 %인가요?",
      "특별경영성과급은 기존 OPI와 어떻게 다른가요?",
      "특별경영성과급 자사주는 바로 팔 수 있나요?",
    ]);
    expect(faqs[0].answer).toContain("평균 6.2%");
  });

  it("본문·카드 제목은 타결 기준이고, 본문의 특별경영성과급 조건은 정본과 같다", () => {
    const g = guide(slug);
    const c = flat(g.content);
    expect(c).not.toContain("2026년 9월 27일 기준 확인 사항");
    expect(c).toContain("2026년 5월 27일</time>, 삼성전자 2026년 임금협약이 조합원 투표 가결로 타결됐습니다");
    expect(c).toContain(`평균 ${SAMSUNG_WAGE_2026.totalPct}%(기본 ${SAMSUNG_WAGE_2026.basePct}%+성과 평균 ${SAMSUNG_WAGE_2026.meritAvgPct}%)`);
    expect(c).not.toMatch(/5월 12일|결과를 기다리는/);
    expect(card(slug).title).toContain(`타결 — 평균 ${SAMSUNG_WAGE_2026.totalPct}% 인상`);
    expect(c).toContain(`DS부문 영업이익의 ${FIXED_RERATE}%를 재원으로`);
    expect(c).toContain(`영업이익이 ${getThreshold(2026)}조원 이상이어야`);
    expect(g.content.length).toBe(card(slug).contentChars);
    expect(card(slug).publishedDate).toBe("2026-05-12");
    expect(card(slug).modifiedDate).toBeUndefined();
  });
});
