// src/data/reportsRegistry.ts
//
// /insights 데이터 리포트 발행 목록의 단일 소스.
// sitemap·/insights 인덱스·크로스링크가 이 목록을 소비한다.
// 리포트는 분기 1회 개별 제작물(대량 자동생성 금지 원칙) — 페이지 자체는
// src/app/insights/<slug>/page.tsx 에 개별 폴더 라우트로 만들고, 여기에는
// 메타만 등재한다. 슬러그는 ASCII 필수 (한글 슬러그 프리렌더는 CF Pages 404).

import {
  entryReportCompanyCount,
  entryReportIndustryCount,
} from "@/lib/salary-data/entrySalaryReport";
import { dartReportStats } from "@/lib/salary-data/dartReport";
import { DART_INJECTION_DATE } from "@/data/dart/dartInjection";
import { BONUS_PROFILES } from "@/data/bonusData";
import { BONUS_SEASON_ROWS, BONUS_SEASON_UPDATED } from "@/data/bonusSeason2027";

// 성과급 리포트(serp 전략 2호 과제) 카운트 — bonusData 단일 소스에서 파생 (하드코딩 금지 원칙)
const bonusCompanyCount = new Set(BONUS_PROFILES.map((p) => p.calcSlug)).size;
const bonusPayoutCount = BONUS_PROFILES.reduce((s, p) => s + p.payouts.length, 0);
// 회사별 한 표(2026-12-26)의 회사 수
const bonusSeasonCount = new Set(BONUS_SEASON_ROWS.flatMap((row) => row.companies.map(([id]) => id))).size;

/** ISO YYYY-MM-DD 문자열 중 늦은 날짜 (사전순 = 시간순) */
const laterIsoDate = (a: string, b: string) => (a >= b ? a : b);

// DART TOP100 리포트는 빌드타임 집계라 DART 재수집(dartDisclosed DART_DATA_DATE 갱신)만으로
// 본문이 바뀐다 → updatedDate를 수기값과 데이터 스냅샷일의 max()로 파생해 sitemap lastmod·
// Dataset/Article dateModified·RSS pubDate 신선도 신호가 어긋나지 않게 한다 (2026-09-05).
// dartReportStats는 이미 이 파일이 import하는 dartReport(서버 전용)에서 오므로 클라 번들 노출 증가 없음.
// bonus 리포트는 bonusData에 검증일 필드가 없어 수동 유지 (필드 신설은 L13b와 함께).
// 2026-09-25: 순위 제외 기준 강화(두 집계 방식 괴리 30%→10%, 승인 A19) — 순위·회사 수가 바뀐 실질 변경
// 2026-12-25: 직원 수가 두 배로 세어지던 공시 17곳을 바로잡아 가중 평균·업종 순위 값이 바뀌었다
// 2026-12-27: HD현대중공업처럼 급여총액에 합병 전 급여가 빠진 회사를 보고서 합계 줄로 걸러 순위·회사 수가 바뀌었다
const LISTED_AVG_SALARY_MANUAL_UPDATED = "2026-12-27";

// 업종별 신입 초봉 리포트의 '공시 연봉 교차 검증' 표는 회사 disclosed(수기 + DART 주입)를 그대로
// 읽는다 → DART 주입 카드 값이 바뀌면(DART_INJECTION_DATE, COMP-13: 카드 내용 변경일) 표가 조용히
// 바뀐다. updatedDate 를 수기값과 주입 변경일의 max()로 파생 (2026-09-25 리뷰 정정 — A19 로
// 토스 9,400→11,400·HD한국조선해양 12,800→13,100만원 등 표 값이 바뀜). 수기 disclosed 를 고치면
// ENTRY_SALARY_MANUAL_UPDATED 도 함께 올린다.
// 2026-12-25: 회사 직급별 연봉표를 공시·보도로 바로잡아 업종 평균과 표의 회사가 바뀌었다
// 2026-12-27: 공시 평균을 보고서 합계 줄로 바로잡아(companyAverageCorrected.ts) 교차 검증 표의 값이 바뀌었다
const ENTRY_SALARY_MANUAL_UPDATED = "2026-12-27";

export interface ReportMeta {
  /** ASCII URL 슬러그 — /insights/<slug> */
  slug: string;
  title: string;
  description: string;
  /** ISO YYYY-MM-DD */
  publishedDate: string;
  /** ISO YYYY-MM-DD — 데이터 갱신 시 함께 갱신 (sitemap lastModified로 사용) */
  updatedDate: string;
  /**
   * ISO YYYY-MM-DD: real content-edit date for the sitemap lastmod and RSS only. On-screen PublishedMeta and JSON-LD keep
   * using updatedDate. Fold this into updatedDate at the next measured publish and delete it.
   * (화면 '최종 갱신' 칩은 광고 위라 숫자를 바꾸면 스윕이 필요하다 — 그 전까지 사이트맵·RSS 만 실제 수정일로. 2026-11-15 app-data-pages-b02-F01)
   */
  sitemapDate?: string;
  keywords: string[];
  /**
   * 검색 결과 제목 전용(메타 title·Dataset·Article JSON-LD). 없으면 title 을 쓴다.
   * /insights 카드·RSS 는 title 그대로 — 카드 제목이 길어지면 목록 광고가 내려가는 폭이 생긴다(code51-01, 2026-10-06).
   */
  seoTitle?: string;
  /** 내려받는 자료(CSV·JSON·Dataset JSON-LD)의 이름과 설명 — 쪽 제목·설명과 자료의 내용이 다를 때만 */
  datasetTitle?: string;
  datasetDescription?: string;
}

export const reportsRegistry: ReportMeta[] = [
  {
    slug: "bonus-payout-history-2026",
    // 회사 수는 bonusSeason2027 에서 파생 — 하드코딩 금지
    title: `2027 대기업 성과급 지급일·지급률 — 회사 ${bonusSeasonCount}곳`,
    seoTitle: "2027년 대기업 성과급 지급일·지급률 표 — 회사별 세후",
    description: `회사 ${bonusSeasonCount}곳이 가장 최근에 성과급을 준 날과 비율, 연봉 6,000만원일 때 세후 금액을 출처 기사와 함께 한 표에 모았습니다. 삼성·SK하이닉스·LG·은행·보험·조선·자동차, 2027년 발표도 같은 줄에 적습니다.`,
    // 내려받는 자료(CSV·JSON)는 종전의 지급률 기록 세 표 — 자료 설명은 그 표에 맞춘다
    datasetTitle: `2026 대기업 성과급 지급률 기록 — ${bonusCompanyCount}개사 ${bonusPayoutCount}건`,
    datasetDescription: `삼성전자 TAI·OPI, SK하이닉스 PS, 현대차 임단협 성과급 등 국내 대기업 ${bonusCompanyCount}개사의 성과급 지급률 기록 ${bonusPayoutCount}건을 기존 보도·공시 출처에서 집계. 지급 상태는 원문 기준 분류이며 실제 지급을 재검증한 값이 아닙니다. 월 기본급 대비·연봉 대비·정액 세 기준을 분리해 왜곡 없이 비교. 출처 표기 시 자유 인용.`,
    publishedDate: "2026-08-23",
    // 회사별 한 표의 '마지막으로 바뀐 날'과 같다 — 발표가 나서 표를 고치면 그 날짜가 여기(사이트맵·RSS·화면 칩)까지 온다
    updatedDate: BONUS_SEASON_UPDATED,
    keywords: [
      "대기업 성과급",
      "성과급 지급일",
      "2027년 성과급",
      "성과급 지급률",
      "성과급 세후",
      "OPI",
      "PS",
      "공공기관 성과급",
      "삼성전자 성과급",
      "SK하이닉스 PS",
      "성과급 순위",
    ],
  },
  {
    slug: "listed-avg-salary-top100-2026",
    // 회사 수는 dartReport 집계 단일 소스에서 파생 — 하드코딩 금지
    title: `${dartReportStats.rankYear} 공시 기준 평균연봉 TOP 100 — 공시기업 ${dartReportStats.companyCount.toLocaleString("ko-KR")}곳 전수 분석`,
    description: `머니샐러리가 금융감독원 전자공시(DART) 사업보고서 '직원 등의 현황'을 전수 수집해 집계한 ${dartReportStats.rankYear}년 평균연봉 순위. 급여총액÷인원 가중 평균, 추정치 0. 출처 표기 시 자유 인용.`,
    publishedDate: "2026-08-23",
    // 수기 갱신일 vs DART 스냅샷일 max — 본문 수정 시 LISTED_AVG_SALARY_MANUAL_UPDATED 만 올리면 됨
    updatedDate: laterIsoDate(LISTED_AVG_SALARY_MANUAL_UPDATED, dartReportStats.dataDate),
    keywords: [
      "공시기업 평균연봉",
      "평균연봉 순위",
      "연봉 높은 회사",
      "대기업 평균연봉",
      "공시 연봉",
      "사업보고서 평균연봉",
      "머니샐러리 데이터 리포트",
    ],
  },
  {
    slug: "entry-salary-by-industry-2026",
    // 회사·업종 수는 집계 단일 소스에서 파생 — 하드코딩 시 본문과 불일치 사고
    title: `2026 업종별 신입 초봉 순위 — ${entryReportCompanyCount}개사 데이터 분석`,
    description: `머니샐러리가 국내 ${entryReportCompanyCount}개사 연봉 데이터를 ${entryReportIndustryCount}개 업종으로 집계한 2026 신입 초봉(기본급+평균 인센티브) 순위 리포트. 업종별 평균·중앙값·초봉 1위 기업, 공시·정부 통계 교차 검증까지 한눈에. 출처 표기 시 자유 인용.`,
    publishedDate: "2026-08-17",
    updatedDate: laterIsoDate(ENTRY_SALARY_MANUAL_UPDATED, DART_INJECTION_DATE),
    keywords: [
      "업종별 초봉",
      "업종별 연봉 순위",
      "신입 초봉 순위",
      "2026 초봉",
      "업종별 신입 연봉",
      "머니샐러리 데이터 리포트",
    ],
  },
];

export function getReportBySlug(slug: string): ReportMeta | undefined {
  return reportsRegistry.find((r) => r.slug === slug);
}
