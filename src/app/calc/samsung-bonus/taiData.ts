// 삼성전자 TAI(목표달성장려금) 지급률 데이터 — 서버(page.tsx 표)와
// 클라이언트(TaiCalculator)가 공유하는 순수 데이터 모듈.
//
// 2026년 상반기 지급률: 2026-07-06 언론 보도, 7월 8일 지급
// (뉴스핌 https://www.newspim.com/news/view/20260706000905 · 지디넷코리아 https://zdnet.co.kr/view/?no=20260706154914 등).
// 2026년 하반기 지급률: 2026-12-22 언론 보도, 12월 24일 지급
// (지디넷코리아 https://zdnet.co.kr/view?no=20261222150706 · 이투데이 https://www.etoday.co.kr/news/view/2664124 ·
//  딜사이트경제TV https://news.dealsitetv.com/articles/180394 · 세계일보 https://www.segye.com/newsView/20261222518647).
// TAI는 월 기본급 대비 %로 상·하반기 연 2회 (통상 7월·12월) 지급된다.
//
// 새 반기는 지급률·발표일·지급일을 한 번에 채운다(하나라도 비면 null 유지 — 추정 기입 금지).
// 본문 라벨은 TAI_LATEST 에서 파생되므로 page.tsx·TaiCalculator 의 문자열은 손대지 않는다.
// 표와 버튼은 광고 위라 행은 11개 이하로 두고, 행 이름을 바꾸면 폭별 높이를 다시 잰다.

export type TaiRate = {
  id: string;
  division: string;
  /** 소속 부문 표기 */
  group: "DS" | "DX" | "기타";
  /** 월 기본급 대비 % */
  rate: number;
};

/** 2026년 상반기 TAI 지급률 (월 기본급 대비, 2026-07-06 발표) */
export const TAI_RATES_2026_H1: TaiRate[] = [
  { id: "memory", division: "메모리", group: "DS", rate: 100 },
  { id: "lab", division: "반도체연구소·SAIT·DS공통", group: "DS", rate: 100 },
  // CSS 100%는 지급일(7/8) 전후 보도로 추가 확인 (뉴시스·파이낸셜뉴스 2026-07-06)
  { id: "css", division: "CSS (화합물반도체솔루션)", group: "DS", rate: 100 },
  { id: "lsi", division: "시스템LSI", group: "DS", rate: 75 },
  { id: "foundry", division: "파운드리", group: "DS", rate: 75 },
  { id: "mx", division: "MX (스마트폰)", group: "DX", rate: 50 },
  { id: "vd", division: "VD (영상디스플레이)", group: "DX", rate: 50 },
  { id: "network", division: "네트워크", group: "DX", rate: 50 },
  // 보도 원문 표기는 "SR·경영지원·기타" (지급률 50%로 동일)
  { id: "biz", division: "SR·경영지원·기타", group: "DX", rate: 50 },
  { id: "medical", division: "의료기기·한국총괄", group: "DX", rate: 75 },
  { id: "da", division: "생활가전 (DA)", group: "DX", rate: 25 },
];

export const TAI_ANNOUNCED_DATE = "2026년 7월 6일";
export const TAI_PAY_DATE = "2026년 7월 8일";

/** 2026년 하반기 TAI 지급률 (월 기본급 대비, 2026-12-22 보도). 'DS공통'에는 TSP·글로벌 제조&인프라총괄 등이,
 *  'SR·경영지원·기타'에는 생산기술연구소가 들어간다(이투데이 2026-12-22). */
export const TAI_RATES_2026_H2: TaiRate[] | null = [
  { id: "memory", division: "메모리", group: "DS", rate: 100 },
  { id: "lab", division: "반도체연구소·SAIT·DS공통", group: "DS", rate: 100 },
  { id: "css", division: "CSS (화합물반도체)", group: "DS", rate: 100 },
  { id: "lsi", division: "시스템LSI", group: "DS", rate: 75 },
  { id: "foundry", division: "파운드리", group: "DS", rate: 75 },
  { id: "network", division: "네트워크·의료기기", group: "DX", rate: 62.5 },
  { id: "korea", division: "한국총괄", group: "DX", rate: 37.5 },
  { id: "mx", division: "MX (스마트폰)", group: "DX", rate: 25 },
  { id: "vd", division: "VD (TV)", group: "DX", rate: 25 },
  { id: "biz", division: "SR·경영지원·기타", group: "DX", rate: 25 },
  { id: "da", division: "생활가전 (DA)", group: "DX", rate: 12.5 },
];
export const TAI_H2_ANNOUNCED_DATE: string | null = "2026년 12월 22일";
export const TAI_H2_PAY_DATE: string | null = "2026년 12월 24일";

export type TaiPeriod = {
  half: "H1" | "H2";
  /** "2026년 상반기" — 문장용 */
  periodLabel: string;
  /** "2026 상반기" — 짧은 라벨(버튼·캡션) */
  shortLabel: string;
  rates: TaiRate[];
  announcedDate: string;
  payDate: string;
  /** 보도 매체 — 접힌 FAQ 표기용 */
  sources: string;
  /** 지급률 표 아래 각주 첫 문장 — 광고 위라 상반기 문구보다 길게 쓰지 않는다 */
  footnote: string;
};

const PERIOD_2026_H1: TaiPeriod = {
  half: "H1",
  periodLabel: "2026년 상반기",
  shortLabel: "2026 상반기",
  rates: TAI_RATES_2026_H1,
  announcedDate: TAI_ANNOUNCED_DATE,
  payDate: TAI_PAY_DATE,
  sources: "뉴스핌·아주경제·지디넷코리아",
  footnote: "하반기 TAI는 통상 12월 말 발표되며 사업부 실적에 따라 상반기와 다를 수 있습니다.",
};

function pickLatest(): TaiPeriod {
  if (TAI_RATES_2026_H2 && TAI_H2_ANNOUNCED_DATE && TAI_H2_PAY_DATE) {
    return {
      half: "H2",
      periodLabel: "2026년 하반기",
      shortLabel: "2026 하반기",
      rates: TAI_RATES_2026_H2,
      announcedDate: TAI_H2_ANNOUNCED_DATE,
      payDate: TAI_H2_PAY_DATE,
      sources: "지디넷코리아·이투데이·세계일보",
      footnote: "의료기기는 TAI와 별도로 격려금 200만원이 보도됐습니다.",
    };
  }
  return PERIOD_2026_H1;
}

/** 가장 최근 발표 반기 — page.tsx·TaiCalculator 라벨·프리셋은 여기서만 파생 */
export const TAI_LATEST: TaiPeriod = pickLatest();

/** 바로 앞 반기 — 접힌 FAQ 의 비교 문장용. 상반기가 최신이면 null */
export const TAI_PREVIOUS: TaiPeriod | null = TAI_LATEST === PERIOD_2026_H1 ? null : PERIOD_2026_H1;

/** 지급률 직접 입력 상한(%) — 제도상 최대 100% 이지만 2024년 하반기 메모리사업부는 200% 였다
 *  (뉴시스 2024-12-24 https://mobile.newsis.com/view/NISX20241224_0003008574) */
export const TAI_MAX_INPUT_RATE = 200;

/** 지급률 입력 정리 — 숫자가 아니면 0, 소수 첫째 자리까지, 0~상한 */
export function normalizeTaiRate(raw: string): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return 0;
  return Math.min(TAI_MAX_INPUT_RATE, Math.max(0, Math.round(n * 10) / 10));
}

/** 최신 반기 최고 지급률 행 (메타 설명·FAQ "메모리 100%" 파생용) */
export const TAI_LATEST_TOP: TaiRate = TAI_LATEST.rates.reduce((best, r) =>
  r.rate > best.rate ? r : best
);

/** 첫 화면 한 줄 "메모리 100%, 파운드리 75%, MX 25%로 12월 24일" — 광고 위라 세 사업부와 날짜만 */
export function taiHeadline(period: TaiPeriod = TAI_LATEST): string {
  const rates = (["memory", "foundry", "mx"] as const).map((id) => {
    const row = period.rates.find((r) => r.id === id)!;
    return `${row.division.replace(/\s*\(.*?\)/g, "")} ${row.rate}%`;
  });
  return `${rates.join(", ")}로 ${period.payDate.replace(/^\d{4}년 /, "")}`;
}

/** FAQ 요약용 "메모리·반도체연구소 100%, 시스템LSI 75%, …" (지급률 내림차순 그룹) */
export function taiRateSummary(period: TaiPeriod = TAI_LATEST): string {
  const byRate = new Map<number, string[]>();
  for (const r of period.rates) {
    const list = byRate.get(r.rate) ?? [];
    list.push(r.division);
    byRate.set(r.rate, list);
  }
  return [...byRate.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([rate, names]) => `${names.join("·")} ${rate}%`)
    .join(", ");
}
