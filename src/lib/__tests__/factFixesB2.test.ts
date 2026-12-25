// YMYL 사실 정정 회귀 가드 (2026-09-27 B2 facts)
//
// 1) (2026-12-25: 11/26 인상으로 3.25% 문구로 교체 — 아래 폭 맞춤 기록은 9월 문구의 것이다)
//    /savings-interest-2026 기준금리: 한국은행 경제통계시스템 ECOS 722Y001(한국은행 기준금리) 일별 값으로 확인 —
//    2026-07-15 2.50 → 07-16 2.75, 2026-08-26 2.75 → 08-27 3.00, 이후 9월 말까지 3.00.
//    광고(HomeTopAd) 위 안내 박스라 줄 수 불변이 조건이다.
//    - 제목: 옛 제목(259.44px, 14px 900)과 같은 1px 구간의 폭(259.67px) — 한 줄/두 줄 전환 폭이 같다.
//    - 본문: 두 번째 문장의 한글 단어만 같은 음절 수로 교체(띄어쓰기 위치·단어 폭 동일, 숫자 단어는 그대로).
//    - 날짜·수치 원문은 접힌 FAQ 답변에 둔다(접힌 details 는 높이 0).
//    측정: 320~1440px 1px 간격 + 1536·1920, 광고 top 차이 0(main 빌드에서 문구만 바꿔 비교).
// 2) SK하이닉스 2022년 실적분 PS 820%: 회사 사내 공지를 인용한 이투데이 2023-02-01 보도
//    (https://www.etoday.co.kr/news/view/2217429 — 월 기본급의 820%·연봉의 41%, 2023-02-03 지급). 보도 기준.
//    영업이익 6.8조원은 DART 사업보고서(감사 후 연결, rcpNo 20230321001209) — 잠정 공시 7조66억원과 다르다.
//    /insights 표 출처 문구는 옛 문구와 같은 음절 수("공개 보도 수치"→"회사 인용 보도").
// 3) /savings-interest-2026 접힌 FAQ: 예금자보호 한도 1억원(2025-09-01~, 예금보험공사)·원천징수 지방소득세 1.4%.
// 4) 반도체 심층 가이드 sk-hynix-wage-2026: 2025년 행 psData 값, 2026년 전망 행 취소선 철회, 합의선 추정→당시의 추정(아래 describe).
// 5) 같은 가이드의 확정 사실(9/16 가결 등)은 레이아웃 푸터 광고 아래 보강 섹션(supplements.ts)에만 — psData 값에서 끼워 넣는다.
// 이 문자열들을 다시 바꿀 때는 같은 방식으로 폭을 맞추고 전 폭 광고 위치를 다시 잴 것.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { BONUS_PROFILES } from "@/data/bonusData";
import { AGREEMENT_2026, H1_2026_PROFIT_TRIL, Q1_Q3_2026_PROFIT_TRIL, PS_HISTORY } from "@/app/calc/sk-hynix-bonus/psData";
import { koGuides } from "@/lib/guidesContent";
import { guideSupplements } from "@/lib/guides/supplements";

const readSrc = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");
const flat = (s: string) => s.replace(/\s+/g, " ");
const savingsSrc = flat(readSrc("src/app/savings-interest-2026/page.tsx"));
/** 한글 음절 수 목록(띄어쓰기 단위) — 단어별 폭 고정 확인용 */
const syllables = (s: string) => s.split(" ").map((w) => [...w].length);

describe("/savings-interest-2026 기준금리 3.25%(2026-11-26)", () => {
  it("광고 위 박스 제목·본문이 3.25% 반영 문구이고 옛 3%·2.75% 제목이 없다", () => {
    expect(savingsSrc).toContain("11월 기준금리 3.25%, 예·적금 금리 상승기");
    expect(savingsSrc).not.toContain("8월 기준금리 3%로 재인상");
    expect(savingsSrc).not.toContain("기준금리 2.75% 인상 — 예·적금 금리 상승 국면");
    expect(savingsSrc).toContain(
      "한국은행이 2026년 11월 26일 기준금리를 연 3.00%에서 3.25%로 0.25%p 인상했습니다. 7월과 8월에 이은 세 번째 인상이고, 기준금리 인상이 시차를 두고 시중은행",
    );
    expect(savingsSrc).not.toContain("가능성까지 시사해");
  });

  it("접힌 FAQ 에 날짜·수치 원문(7/16·8/27·11/26)이 있고 메타 키워드도 3.25%", () => {
    expect(savingsSrc).toContain("2026년 7월 16일(2.50%→2.75%), 8월 27일(2.75%→3.00%), 11월 26일(3.00%→3.25%) 세 차례 인상됐습니다");
    expect(savingsSrc).toContain('"기준금리 3.25%"');
    expect(savingsSrc).not.toContain('"기준금리 3.00%"');
  });

  // 3) 같은 페이지 접힌 FAQ(InArticleAd 아래 닫힌 details — 높이 0, FAQPage JSON-LD 로도 나간다) 2026-09-27 정정:
  //    예금자보호 한도는 2025-09-01부터 금융회사(저축은행 포함)별 1인당 원리금 합산 1억원(예금보험공사),
  //    이자소득 원천징수 15.4% = 소득세 14% + 지방소득세 1.4%.
  it("접힌 FAQ: 예금자보호 1억원(2025-09-01~)·지방소득세 1.4%", () => {
    expect(savingsSrc).toContain(
      "단 예금자보호 한도는 2025년 9월 1일부터 금융회사(저축은행 포함)별 1인당 원리금 합산 1억원(예금보험공사).",
    );
    expect(savingsSrc).not.toContain("5천만원까지 예금자보호");
    expect(savingsSrc).toContain("14% 이자소득세 + 1.4% 지방소득세 = 총 15.4%");
    expect(savingsSrc).not.toContain("1.4% 농어촌특별세");
  });
});

describe("SK하이닉스 2022년 실적분 PS 820%(회사 인용 보도 기준)", () => {
  it("계산기 psData 와 bonusData 가 같은 820% 이다", () => {
    expect(PS_HISTORY.find((r) => r.year === 2022)).toMatchObject({ psRatePct: 820, opTril: 6.8 });
    const sk = BONUS_PROFILES.find((p) => p.calcSlug === "sk-hynix-bonus")!;
    const pay2023 = sk.payouts.find((p) => p.year === 2023 && p.scheme === "PS")!;
    expect(pay2023.percentOfBase).toBe(820);
    expect(pay2023.source).toBe("회사 인용 보도");
    // /insights 표(광고 위) 줄 수 불변 — 옛 출처 문구와 같은 음절 구조
    expect(syllables("회사 인용 보도")).toEqual(syllables("공개 보도 수치"));
  });

  it("반도체 심층 가이드(sk-hynix-wage-2026) 2022년 행은 820%·영업이익 6.8조원", () => {
    const g = koGuides.find((x) => x.slug === "sk-hynix-wage-2026")!;
    const c = flat(g.content);
    expect(c).toContain('<td class="p-3">2022</td> <td class="p-3">6.8조원</td> <td class="p-3">820%</td>');
    expect(c).not.toContain('<td class="p-3">7조원</td>');
  });
});

// 4) 반도체 심층 가이드 sk-hynix-wage-2026 — 2026-12-25 타결 결과 기준으로 다시 썼다. 근거 없는 2026년 전망 행(취소선)·'당시의 추정'·
//    노조 요구 문단을 빼고, 2026년 행은 1~3분기 누적 영업이익만 적는다. 320~1441px 측정에서 광고는 내려가지 않는다.
describe("sk-hynix-wage-2026 PS 추이 표 2025·2026년 행과 합의 결과", () => {
  const g = koGuides.find((x) => x.slug === "sk-hynix-wage-2026")!;
  const c = flat(g.content);

  it("2025년 행은 psData PS_HISTORY 값(영업이익·PS %)이고 옛 30조원+·1,500% 안팎이 없다", () => {
    const r = PS_HISTORY.find((x) => x.year === 2025)!;
    expect(r).toMatchObject({ psRatePct: 2964, opTril: 47.2 });
    expect(c).toContain(
      `<td class="p-3 font-bold">2025</td> <td class="p-3 font-bold">${r.opTril}조원</td> <td class="p-3 font-bold text-primary">${r.psRatePct!.toLocaleString("en-US")}% 지급</td>`,
    );
    expect(c).not.toContain("30조원+");
    expect(c).not.toContain("1,500% 안팎");
    expect(syllables("2,964% 지급")).toEqual(syllables("1,500% 안팎"));
  });

  it("2026년 행은 전망이 아니라 1~3분기 누적 영업이익이고 PS 는 아직 정해지지 않았다", () => {
    expect(c).toContain(
      `<td class="p-3 font-bold">2026</td> <td class="p-3">${Q1_Q3_2026_PROFIT_TRIL}조원</td> <td class="p-3">2027년 확정</td> <td class="p-3">1~3분기 누적</td>`,
    );
    expect(c).not.toMatch(/<s>|30~35조원|1,000~1,500%|\(정정\)/);
  });

  it("표의 영업이익·PS 는 psData 값이다", () => {
    for (const r of PS_HISTORY) {
      expect(c, String(r.year)).toContain(`${r.opTril}조원`);
      if (r.psRatePct) expect(c, String(r.year)).toContain(`${r.psRatePct.toLocaleString("en-US")}%`);
    }
  });

  it("합의 결과만 있고 교섭 때의 추정·노조 요구가 없다", () => {
    expect(c).toContain("2026년 인상률은 <strong>6.3%</strong>입니다");
    expect(c).not.toMatch(/당시의 추정|노조는|노조 요구|노조의|통상임금|S\/A\/B\/C\/D/);
  });

  // 5) 확정 사실(9/16 가결·6.3%·PS 새 방식·2025 PS·상반기 98.2조)은 레이아웃 푸터 광고 아래 보강 섹션(supplements.ts)에만 둔다.
  it("보강 섹션이 psData 값과 가결 날짜를 담고, 본문에는 새 문장이 들어가지 않았다", () => {
    const s = flat(guideSupplements["sk-hynix-wage-2026"] ?? "");
    expect(AGREEMENT_2026.status).toBe("ratified");
    expect(s).toContain("2026년 9월 16일 조합원 총투표에서 수정 잠정합의안이 가결됐습니다");
    expect(s).toContain(`기본급 인상률은 ${AGREEMENT_2026.wageIncreasePct}%`);
    const sp = AGREEMENT_2026.newSplit;
    expect(s).toContain(`당해 ${sp.cashNowPct + sp.stockNowPct}%(현금 ${sp.cashNowPct}% + 자사주 ${sp.stockNowPct}%)`);
    expect(s).toContain("기본급 대비 2,964%(2026년 2월 5일 지급, 보도 기준)");
    expect(s).toContain("47.2조원(DART 사업보고서)");
    expect(s).toContain(`상반기 영업이익 약 ${H1_2026_PROFIT_TRIL}조원(회사 실적 발표)`);
    expect(s).toContain("시나리오이며 전망이 아닙니다");
    expect(c).not.toContain("9월 16일");
  });
});
