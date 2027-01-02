// src/config/siteDates.ts
//
// 사이트 신선도(freshness) 기준일 단일 소스 — sitemap lastmod · 회사 lastUpdated 파생 규칙이
// 전부 여기서 파생된다.
//
// 유지보수 규칙 (L18' 위생 조건 "dateModified 는 실제 갱신 커밋일만"):
//  - 매 배포마다 new Date() 로 today 를 찍으면 Google freshness 신호가 무의미해져
//    순위 변동성이 커진다. 마지막 "실질 콘텐츠 갱신" 날짜를 고정해 두고 진짜 갱신
//    배포 때만 손으로 올린다.
//  - 정적 페이지의 JSON-LD dateModified(홈 WebApplication·계산기 SoftwareApplication)는
//    src/app/sitemap.ts staticRouteLastModified() 가 그 페이지 lastmod 와 같은 값을 준다
//    (G3, 2026-11-01 — 종전 홈 JSON-LD 는 이 파일 STATIC_LAST_MODIFIED 7/16 이라 홈 lastmod 10/19 와 어긋났다).
//
// ⚠️ 이 모듈은 클라이언트 번들에도 실릴 수 있다(structuredData 경유) — 상수만 두고
//    회사 데이터·DART 배열 import 금지.

/**
 * 정적 라우트 + 공식/데이터 기반 동적 URL(연봉·직업·산업·지역·용어·Q&A·환산표·
 * 비교·계산기) 공통 lastModified 기준일. 회사 페이지는 company.lastUpdated 우선,
 * 값이 없을 때만 이 기준일로 폴백.
 * 2026-07-16: 2027 최저임금·세법개정안 신설 + 재산세·국민연금·대출 페이지 시즌 갱신
 */
export const STATIC_LAST_MODIFIED = new Date("2026-07-16");

/** A shared engine/baseline review must never replace a later page revision. */
export function latestContentDate(...dates: Array<Date | undefined>): Date {
  const times = dates.filter((date): date is Date => date !== undefined).map((date) => date.getTime());
  if (!times.length || times.some((time) => !Number.isFinite(time))) throw new Error('Invalid content date');
  return new Date(Math.max(...times));
}

/** STATIC_LAST_MODIFIED 의 ISO 날짜(YYYY-MM-DD) — 값 고정 스냅샷 테스트용 (JSON-LD 는 staticRouteLastModified 를 쓴다) */
export const STATIC_LAST_MODIFIED_ISO = STATIC_LAST_MODIFIED.toISOString().slice(0, 10);

/**
 * JSON-LD 날짜 표기 — 같은 순간을 한국 시각(+09:00) ISO 8601 로 쓴다 (G3, 2026-11-01).
 * sitemap <lastmod> 는 Next 가 UTC(toISOString)로 쓰지만 가리키는 순간은 같다. 한국 자정 기준 날짜가
 * '전날 15:00Z' 로 읽히지 않아 화면에 보이는 수정일과 같은 날로 읽힌다. 예: 2026-11-01T00:00:00+09:00.
 */
export function toKstIsoDateTime(date: Date): string {
  const time = date.getTime();
  if (!Number.isFinite(time)) throw new Error('Invalid content date');
  return `${new Date(time + 9 * 60 * 60 * 1000).toISOString().slice(0, 19)}+09:00`;
}

/**
 * 회사 상세(/salary-db/[id]) FAQ 본문을 실제로 고친 날 — 회사 페이지 수정일
 * (src/lib/pageModified.ts companyPageModified)의 하한. sitemap lastmod 와
 * rss-companies.xml pubDate 가 같은 값을 쓴다.
 * 2026-09-10: 연봉 상세 계산 방법·회사 FAQ 문구 실질 수정 (sitemap.ts 에서 이동, 2026-09-25 B7).
 * 2026-12-25: 회사 소개·FAQ·연봉표·공시 평균 문장을 전 회사에서 고치고 남녀·부문별 급여 표를 넣었다(전체 점검).
 * 2026-12-26: 회사 쪽 첫 칸에 신입 세후 월급 링크를 넣고 성과급·임원 공시·실수령 비율 문장을 고쳤다.
 * 다음 갱신: 회사 페이지 본문·메타를 실제로 바꾸는 커밋과 같은 커밋에서만 올린다(일반 배포 자동 갱신 금지).
 */
export const COMPANY_FAQ_REVIEW_DATE = new Date("2026-12-26");

/**
 * 회사 84곳의 마지막 광고 아래에 급여 사실(src/data/companyPay/below.ts)을 실은 날(KST).
 * 이 쪽들만의 수정일이다 — companyPageModified 가 belowIds.ts 에 있는 회사에만 쓴다(사이트맵 lastmod·RSS pubDate).
 * ★ 게시일이 다르면 게시 커밋에서 이 한 줄만 그날로 고친다. 그 뒤에는 글이나 제목을 실제로 고친 커밋에서만 올린다.
 * Dataset·배지의 lastUpdated(직급별 연봉 자료의 날짜)는 그대로다.
 */
export const COMPANY_PAY_FACTS_DATE = new Date("2026-12-27T00:00:00+09:00");

/**
 * 회사 23곳의 제목에 '성과급'을 넣은 날(KST, 운영자 허락 2027-01-01 — src/config/companyBonusTitles.ts). 그 23쪽만의 수정일이다.
 * 정오로 적은 까닭: 같은 날 먼저 게시한 새해 판의 회사 날짜(TAX_TABLE_EFFECTIVE_DATE, 09:00 KST)보다 늦어야 게시 뒤 IndexNow 와
 * 회사 RSS 가 제목이 바뀐 쪽만 새로 알린다(같은 시각이면 바뀐 것이 없는 것으로 본다). 사이트맵은 미래 시각을 받지 않는다.
 * ★ 게시일이 1월 1일이 아니면 게시 커밋에서 이 한 줄만 그날 0시(T00:00:00+09:00)로 고친다. 그 뒤에는 제목을 실제로 고친 커밋에서만 올린다.
 */
export const COMPANY_BONUS_TITLE_DATE = new Date("2027-01-01T12:00:00+09:00");

/**
 * L10'(승인⑧) 회사 meta description 개편 적용일 — KST 날짜(YYYY-MM-DD). 같은 값이 두 가지로 쓰인다.
 *  1) 켜짐 스위치: 이 날짜 KST 자정 이후 빌드에서만 아래가 나간다 — 새 description(공시 평균연봉 후미·
 *     '로그인 없이'·'N월 업데이트' 삭제), A4' 공시 카드 출처 줄 라벨('출처(공시 원문):'/'원문:'/'보도:'),
 *     DART 주입 출처 문구 꼬리(' — OpenDART 수집') 생략(카드 출처 줄·FAQ '공시 인용 출처'·FAQPage JSON-LD).
 *     그 전 빌드는 전부 종전 출력과 바이트 동일하다 — 9/26 시즌 푸시처럼 이 브랜치가 먼저 main 에
 *     합쳐져 배포돼도 조기 노출·미래 lastmod 가 생기지 않는다
 *     (src/lib/companyMetaGate.ts isCompanyMetaDisclosedLive, propertyTaxPeriod.ts 와 같은 빌드 시점 게이트).
 *  2) 대상 회사(공시 평균연봉을 description 에 싣는 약 160곳)의 페이지 수정일(sitemap lastmod·
 *     rss-companies.xml pubDate) — src/lib/pageModified.ts companyPageModified 가 max() 에 넣는다.
 *     데이터 lastUpdated(배지·Dataset dateModified)는 그대로 둔다 — 바뀐 것은 데이터가 아니라 메타 문구다.
 * 2026-10-01 = 운영자 승인 적용일(10/1 예약 재빌드, 보유세 납부기간 재빌드와 같은 빌드). 수정일은 다른 날짜
 * 상수처럼 UTC 자정(2026-10-01T00:00Z = 10/1 09:00 KST)으로 나가므로, 켜는 빌드는 10/1 09:00 KST 이후에
 * 돌린다 — 그 전(00:00~09:00 KST)에 돌면 lastmod 가 최대 9시간 미래가 되고, 자정을 가로지르는 빌드는
 * 일부 페이지만 켜질 수 있다.
 * 배포: 10/1 09:00 KST 이후 첫 빌드(아무 main 푸시 또는 CF 'Retry deployment') → 운영자 Purge.
 * 첫 빌드가 10/5(RSS 제출) 뒤로 밀리면 이 값을 실제 배포일로 바꾼 뒤 배포한다 — 수정일은 실제 변경일에 가깝게.
 */
export const COMPANY_META_DISCLOSED_DATE = "2026-10-01";

/**
 * 회사 페이지 실수령액 표(CompanySalaryTable.estimateNetSalary)가 마지막으로 실제
 * 재계산된 날 — CompanyRepository.enrich 가 lastUpdated = max(데이터일, DART 주입일,
 * 이 값) 으로 파생할 때 쓰는 하한.
 *
 * 법정 적용일은 2026-07-01(국민연금 기준소득월액 상한 637만→659만·하한 41만) 이지만
 * 코드에 날짜 게이트가 없어 사이트 값이 실제로 바뀐 날은 반영 커밋 e0604ae(2026-07-06).
 * "실제 갱신 커밋일만" 원칙에 따라 커밋일을 쓴다. 다음 갱신 체크포인트: 매년 7월
 * 연금 상한 개정 반영 커밋 시 이 값을 그 커밋일로 올린다(자의적 상향 금지 —
 * 실수령액 열에 영향 없는 배포는 포함 금지).
 * 2026-09-25: A17(c95c183e) — TaxLogic.calculateSalary2026 월 소득세를 근로소득 간이세액표
 *   원천징수액으로 전환해 전 회사 실수령액 열(CompanySalaryTable·CompanyNarrative)이 다시 계산됐다.
 * 2027-01-01: 현행 요율을 2027년으로 전환(국민연금 5.0%·장기요양 13.90%)해 전 회사 실수령액 열이 다시 계산됐다.
 *   날짜 문자열이라 UTC 자정(09:00 KST)으로 읽힌다 — 이 커밋의 CI 는 2027-01-01 09:00 KST 뒤에 시작한다.
 *   게시일이 다르면 이 값과 sitemap.ts 의 2027-01-01 세 곳을 실제 전환 게시일로 함께 바꾼다.
 */
export const TAX_TABLE_EFFECTIVE_DATE = "2027-01-01";

/**
 * 2027 교사·경찰·소방 봉급표 3쪽(/teacher-pay-2027·/police-pay-2027·/firefighter-pay-2027)의 첫 공개일(KST).
 * 세 쪽의 발행일(메타·Article·화면)과 사이트맵 날짜가 이 값을 쓴다. 확정 봉급표를 넣은 뒤의 수정일은
 * payTablesFull2027.ts PAY_2027_PAGES_MODIFIED 가 원문 대조일로 바꾼다.
 * ★ 실제 게시일이 다르면 게시 커밋에서 이 한 줄만 그날로 고친다(docs/pay-2027-dday-runbook.md 0단계).
 */
export const PAY_2027_PAGES_PUBLISHED = "2026-12-26";

/**
 * 12월 말에 만들어 2027년 1월에 처음 내는 새 쪽들의 첫 공개일(KST) — 기관별 연봉 164쪽, 정부 조사로 만든 직업 111쪽, 계급별 월급 29쪽,
 * 성과급 퇴직연금(DC) 계산기. 사이트맵 날짜가 이 값을 쓴다.
 * ★ 실제 게시일이 다르면 게시 커밋에서 이 한 줄만 그날로 고친다.
 */
export const NEW_PAGES_PUBLISHED = "2027-01-02";
