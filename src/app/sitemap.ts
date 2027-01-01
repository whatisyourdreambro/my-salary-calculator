import { MetadataRoute } from 'next';

// All entries come from the finite build inventory; no request-time rendering.
export const dynamic = 'force-static';
import type { CompanyProfile } from '@/types/company';
import { koGuides, enGuides } from '@/lib/guidesContent';
import { glossaryData, toGlossarySlug } from '@/data/glossaryData';
import { qnaData, toQnaSlug } from '@/data/qnaData';
import { jobsData } from '@/data/jobsData';
import { occupationPages } from '@/data/occupations';
import { getStaticMonthlyAmounts } from '@/lib/monthlyStaticParams';
import { industriesData } from '@/data/industriesData';
import { regionsData } from '@/data/regionsData';
import { reportsRegistry } from '@/data/reportsRegistry';
import { NEW_PAGES_PUBLISHED, STATIC_LAST_MODIFIED, latestContentDate } from '@/config/siteDates';
import { PAY_2027_PAGES_MODIFIED } from '@/lib/payTablesFull2027';
import { RANK_NAV, rankPath } from '@/data/rankPay/nav';
import { rankPagesModified } from '@/lib/rankPay';
import { companyPageModified } from '@/lib/pageModified';
import { getGuideModifiedDate } from '@/lib/guideDates';
import { getGuideSitemapDate } from '@/lib/guideSitemapDates';
import { EN_INDEXABLE_STATIC_PATHS } from '@/lib/englishRoutes';
import { englishPolicyCounterpart } from '@/lib/englishSite';
import { pageContentRevision } from '@/config/pageContentRevisions';

type ChangeFrequency =
 | 'always'
 | 'hourly'
 | 'daily'
 | 'weekly'
 | 'monthly'
 | 'yearly'
 | 'never';

export type RouteOverride = {
 lastModified?: Date;
 priority?: number;
 changeFrequency?: ChangeFrequency;
};

// 라우트별 오버라이드 — 핵심 수익/시즌 페이지를 전역 기준일·priority 와 차등화.
// 유지보수 규칙: lastModified 는 "해당 라우트의 실질 콘텐츠를 손댄 배포"와
// 동시에만 갱신한다 (매 배포 자동 갱신 금지 — src/config/siteDates.ts STATIC_LAST_MODIFIED 의
// freshness 원칙과 동일). scripts/sitemap-content-reviews.json에 검토한 내용 날짜와
// 소스 해시를 남긴다. verify:sitemap은 실제 출력 날짜·소스 변경을 함께 검사한다.
// export 는 그 게이트 전용 — Next 메타데이터 라우트는 default 만 사용한다.
// 2026-08-23: SK하이닉스 임단협 잠정합의 반영 + 삼성 온페이지 개편.
// 2026-08-26: SK하이닉스 총투표 부결 반영·최저임금 2027 확정 고시 반영 +
//             8/23~25 실질 변경 라우트(임베드·시즌·구조화데이터·EN) 개별 갱신.
// 2026-09-03: 현대차·기아 2026 임협 타결안 반영(3adf9ed) + 공무원 2027 예산안
//             3.9% 예상표 전환(bbd8623).
export const ROUTE_OVERRIDES: Record<string, RouteOverride> = {
 // 2026-10-04: 10월 시행 건강보험 정산 분할납부 기준과 경과조치 본문을 공식 자료로 정정.
 '/health-insurance-2026': { lastModified: new Date('2026-10-19T00:00:00+09:00') },
 // 2026-09-25 A17: 기관별 세후 월급이 간이세액표 엔진으로 바뀜
 '/public-institutions': { lastModified: new Date('2026-10-19T00:00:00+09:00'), priority: 0.8, changeFrequency: 'monthly' },
 '/work-clock': { lastModified: new Date('2026-09-19'), priority: 0.8, changeFrequency: 'monthly' },
 '/calc': { lastModified: new Date('2026-11-18T00:00:00+09:00'), changeFrequency: 'monthly' }, // 2026-11-18 R4: 현대로템 카드 시즌 '하반기 임단협 시즌'(BONUS1 CB-07)·이직 오퍼 카드 '첫 오퍼와 차액'(CALCMISC calc-03-F14)
 '/money-check': { lastModified: new Date('2026-10-19T00:00:00+09:00'), changeFrequency: 'monthly' },
 '/': { lastModified: new Date('2027-01-01T00:00:00+09:00') }, // 2027년 요율로 전환(제목·예시 금액·요율 문장)
 '/home-loan': { lastModified: new Date('2026-09-19') },
 '/about': { lastModified: new Date('2027-01-01T00:00:00+09:00') }, // 계산 기준 설명을 2027년 요율로 갱신
 '/tools/loan': { lastModified: new Date('2026-09-10') },
 '/tools/real-estate/dsr': { lastModified: new Date('2026-10-19T00:00:00+09:00') },
 '/table/2026/annual': { lastModified: new Date('2026-10-19T00:00:00+09:00') }, // A17 간이세액표 엔진 재산출
 '/table/2026/monthly': { lastModified: new Date('2026-10-19T00:00:00+09:00') },
 // 주급·시급 표도 같은 generateData → calculateSalary2026 엔진이라 A17 로 값이 바뀌었다
 '/table/2026/weekly': { lastModified: new Date('2026-10-19T00:00:00+09:00') },
 '/table/2026/hourly': { lastModified: new Date('2026-10-19T00:00:00+09:00') },
 // 2027 표 4종·요율표: 2027 건보료율 동결 확정(건정심 2026-09-08) 문구 반영 2026-09-25
 // 2026-11-01: 2027 장기요양 13.90% 확정(2026-10-30 의결) 반영 — 표 4종 실수령액 재산출(PKG-10 DATA-01)
 '/table/2027/annual': { lastModified: new Date('2026-11-01T00:00:00+09:00') },
 '/table/2027/monthly': { lastModified: new Date('2026-11-01T00:00:00+09:00') },
 '/table/2027/weekly': { lastModified: new Date('2026-11-01T00:00:00+09:00') },
 '/table/2027/hourly': { lastModified: new Date('2026-11-01T00:00:00+09:00') },
 // 성과급 samsung·sk-hynix·hyundai·year-end·kia 2026-09-25: A18 세후 엔진 교체(연간 결정세액
 // 차이·세액공제 30% 기본 가정 제거). 나머지 A18 계산기는 sitemap() 의 BONUS_ENGINE_ROUTES 루프.
 // 2026-10-09: 삼성 DS 특별성과급 세부안(10/7 보도) — 지급 시기·재원(DS부문)·원천징수 문구, 공개 출처 표현 정리.
 // 2026-11-01: 광고 위 공개 보도 표현·재원 DS 영업이익 10.5%·CL4 하위 0.9·0.8배(B28 STR-04-B), 히어로 부제·요약 10/19 이전 줄 수(B37 P2UX-04).
 // 2026-11-18 R4 SAMSUNG: 우리사주 출연 소득공제·DS부문 조건 FAQ·평균 연봉 1.58억·SK 20% 조기지급·실효세율 20~50% 등 사실 정정(RL-18·CB-11·N2-calc-07), 화면 수정일 같은 날.
 '/calc/samsung-bonus': { lastModified: new Date('2026-11-20T00:00:00+09:00'), priority: 0.95 }, // R4 수리 11/20 접힌 조건 FAQ 참고 문장 DART 3분기보고서 DS부문 값(사실 확인 bonus-2)·주의 상자 문구, 화면 페이지 수정일과 같은 날
 '/calc/sk-hynix-bonus': { lastModified: new Date('2026-11-18T00:00:00+09:00'), priority: 0.9 }, // 3분기 실적(10/28) 시나리오·PS FAQ (B27 DATA-03), 11/18 상반기 PI 지급일 7/30·주가 시뮬레이터(BONUS1 N2-calc-10)
 '/calc/bonus-calculators': { lastModified: new Date('2026-11-18T00:00:00+09:00'), priority: 0.9 }, // 최근 소식 10/28 SK하이닉스 3분기 실적 (B27), 11/18 시즌 라벨·12월 달력·FAQ·소식 날짜(BONUS1 CB-07·N2-calc-10)
 // 2026-09-27 신설 — 시세 스냅숏이 매월(16일 이후) 갱신되므로 monthly. lastModified 는 스냅숏을 바꾼 배포에만 올린다.
 // 2026-11-01: 스냅숏과 별개로 본문 사실 정정 — 특별경영성과급 재원 DS 영업이익 10.5%(B28 STR-04-B).
 // 2026-11-15: SK하이닉스 2025년분 PS 이연 20% 이중 합산 정정(9/16 가결)·접힌 FAQ, 시세 스냅숏 R-ONE·ECOS 2026년 9월 갱신(N2-calc-14)
 // 2026-11-18: 시나리오 기준을 2026년 1~3분기 누적으로(DART 3분기보고서 11/16, 삼성 DS부문 기준) — 운영자 승인 N2-calc-21(CALCMISC)
 '/calc/bonus-home-plan': { lastModified: new Date('2026-11-18T00:00:00+09:00'), changeFrequency: 'monthly' },
 '/calc/bonus-dc-pension': { lastModified: new Date(`${NEW_PAGES_PUBLISHED}T00:00:00+09:00`) }, // 2026-12-26 에 만들어 2027년 1월에 처음 냄. 글의 숫자는 bonusDcPension.ts 가 셈한다 — 요율·비율 보도로 글이 바뀐 날에만 올린다
 // priority 0.85 는 sitemap() 내 성과급 클러스터 루프와 같은 값 — override 가 있으면
 // 루프가 건너뛰므로 명시 (누락 시 기본 0.8 로 강등됨).
 '/calc/hyundai-bonus': { lastModified: new Date('2026-09-25'), priority: 0.85 },
 '/calc/year-end-bonus': { lastModified: new Date('2026-11-15T00:00:00+09:00') }, // 2026-11-15 마지막 광고 아래 '이어서 확인할 내용' 상자·JSON-LD dateModified(SEASONA calc ideas[6]·[0]). 9/25 A18 엔진
 '/calc/kia-bonus': { lastModified: new Date('2026-09-25'), priority: 0.85 },
 // 2026-11-03: 접힌 FAQ 일용직 세금(1일 15만원 공제·2.7%·소액부징수)·비과세 근거 정정(R1 재착지 RL-05, 첫 원장 항목).
 // 화면·OG·Article 날짜 필드 없음. priority 는 기본 0.8 그대로(0.85 성과급 루프 제외 대상).
 // 2026-11-18: 본문·FAQ 1 비정기 상여도 과세 근로소득이면 4대보험 보수(CALCMISC N2-calc-17 calc-02-F13).
 '/calc/holiday-bonus': { lastModified: new Date('2026-11-18T00:00:00+09:00') },
 '/minimum-wage-2027': { lastModified: new Date('2026-11-01T00:00:00+09:00') }, // 2027 장기요양 13.90% 확정 반영 실수령 참고치·FAQ (PKG-10)
 '/minimum-wage-2026': { lastModified: new Date('2026-09-12') },
 '/new-employee-salary-2026': { lastModified: new Date('2026-12-26T00:00:00+09:00') }, // 12/26 본 표가 추정 TOP 50 에서 회사가 보고서·모집요강에 직접 적은 신입 초봉(67곳)으로 바뀜
 // 2026-11-13: 마지막 광고 아래 한도표 국민성장펀드 행·접힌 FAQ 월세 100㎡·성장펀드 문장(n1 SEASON lens-season-F08·F09) — 신뢰 노트 확인일도 같은 날
 '/year-end-tax': { lastModified: new Date('2026-11-13T00:00:00+09:00') }, // 표준세액공제 13만원 비교 엔진(PKG-10)·2027 연말정산 제목과 접힌 FAQ 사실 정정(PKG-20)·접힌 아코디언 추가 입력과 엔진 한도(B24)·마지막 광고 아래 한도표 계산기 링크와 혼인 FAQ(B30)·출산지원금 비과세·중소기업 감면 행(B43)
 '/calc/january-bonus': { lastModified: new Date('2026-11-15T00:00:00+09:00') }, // 2026-11-15 결과 카드 환급 시기 2~3월·접힌 FAQ·원천징수 입력칸 귀속연도 표기(N2-calc-06). 11/1 연말정산 정본 엔진 (B23 CALC-01)
 '/retirement-pension-2026': { lastModified: new Date('2026-10-26T00:00:00+09:00') }, // 일반 위험자산 한도·적격 TDF 예외·공제와 환급 구분 정정
 // 2026-08-23 시즌 패키지 (연말정산 허브·미리보기·시즌 사이드바)
 // 2026-11-13: 미리보기 단계 카드·시즌 캘린더 첫 행을 국세청 운영 기간 10/28~12/18 로(n1 SEASON lens-season-F03)
 '/year-end-tax-2027': { lastModified: new Date('2026-11-13T00:00:00+09:00') }, // 보육수당 비과세 소식 줄 정정(OF1 T2) — 11/1 마지막 광고 아래 세제개편안 정부안 블록·도구 링크·날짜 FAQ (B30 SEO-07-b)
 // 2026-11-13: 2026년 귀속 운영 기간·메뉴 경로(히어로·절차·개통일 표·접힌 FAQ, n1 SEASON lens-season-F01·F02) — 신뢰 노트 확인일도 같은 날
 '/year-end-tax-preview': { lastModified: new Date('2026-11-13T00:00:00+09:00') }, // 마지막 광고 아래 최근 3년 개통일 표·메뉴 경로 (B30 SEO-07-b)
 // 각 페이지의 Article·OG·표시된 수정일과 동기화. 광고/escape 편집일은 사용하지 않는다.
 // 2026-11-03: 접힌 FAQ 첫 답에 2026 경총 추석 조사(R1 재착지 RL-05) — 화면·OG·Article 수정일도 같은 날(10/19 링크 검토일 예외 해제)
 '/chuseok-bonus-2026': { lastModified: new Date('2026-11-03T00:00:00+09:00') },
 '/tax-reform-2026': { lastModified: new Date('2026-11-01T00:00:00+09:00') }, // 마지막 광고 아래 공제 폐지·재정지원 전환 항목 (B43 YE-06) — 페이지 수정일 3곳도 같은 날
 '/civil-servant-pay-2027': { lastModified: new Date('2026-10-19T00:00:00+09:00') }, // B20 리드·메타 정렬(네이버 저CTR)
 // R2 신규 8라우트 (2026-08-31)
 '/calc/dual-income-year-end': { lastModified: new Date('2026-11-01T00:00:00+09:00') }, // 표준세액공제 비교 엔진(PKG-10)·문구(PKG-11·PKG-20)·부부 상호 의료비 700만원 한도(B24)·동점 문구(B25)·입력 기준 접힌 상자(B09)
 '/calc/voluntary-retirement': { lastModified: new Date('2026-11-15T00:00:00+09:00') }, // 2026-11-15 마지막 광고 아래 '이어서 확인할 내용' 상자·JSON-LD dateModified(SEASONA calc ideas[6]·[0])
 '/calc/dependent-check': { lastModified: new Date('2026-09-05') },
 // 2026-11-15: 마지막 광고 아래 '이어서 확인할 내용' 상자·JSON-LD dateModified(SEASONA calc ideas[6]·[0])
 '/calc/smb-income-tax-break': { lastModified: new Date('2026-11-18T00:00:00+09:00') }, // 11/18 적용기한 '수차례 연장'·만 15세 미만 문구(CALCMISC calc-04-F16) — 11/2 경력단절여성 → 경력단절자(2025-03-14 조특법 개정, OF1 T3) — 11/1 4대보험료 소득공제·환산 나이 판정 반영(PKG-14)
 '/calc/offer-compare': { lastModified: new Date('2026-11-01T00:00:00+09:00') }, // 자녀 공제 나이 FAQ 정정(PKG-21) — 본문 '(설명 수정 2026-11-01)'와 일치
 '/calc/child-deduction': { lastModified: new Date('2026-11-01T00:00:00+09:00') }, // 결과 광고 위 입력 안내를 짧은 요약으로 (B09 P4-05)
 '/calc/jeonse-loan': { lastModified: new Date('2026-11-15T00:00:00+09:00') }, // 2026-11-15 접힌 FAQ 전세보증보험 보증료 HUG 연 0.097~0.211%(N2-calc-03). 11/2 결과 카드 배지 최저 금리(OF3 C3, 첫 원장 항목)
 '/tax-changes-2026': { lastModified: new Date('2026-11-13T00:00:00+09:00') }, // 접힌 FAQ 2026 귀속 변경 4가지(n1 SEASON lens-season-F10) — 페이지 수정일 2곳도 같은 날. 11/1 자녀세액공제 나이 정정(PKG-21)
 '/year-end-tax-checklist': { lastModified: new Date('2026-11-01T00:00:00+09:00') }, // 2027 연말정산 제목·자녀세액공제 나이 정정(PKG-20)
 '/weekly-holiday-allowance-2026': { lastModified: new Date('2026-09-12') },
 '/civil-servant-pay-2026': { lastModified: new Date('2026-11-15T00:00:00+09:00') }, // 2026-11-15 정근수당 10~50%·접힌 FAQ·9급~1급 전 호봉 전체표(RL-09·RL-12)
 // 공무원 월급 실수령액 계산기 (2026-09-27 신설 — 운영자 승인 동결 예외)
 '/calc/civil-servant-net-pay': { lastModified: new Date('2026-10-23T00:00:00+09:00'), priority: 0.8, changeFrequency: 'monthly' },
 '/tools/finance/compound': { lastModified: new Date('2026-10-19T00:00:00+09:00') },
 '/tools/finance/bonus': { lastModified: new Date('2026-11-15T00:00:00+09:00') }, // 2026-11-15 마지막 광고 아래 상자를 회사별 성과급 계산기로(SEASONA app-tools-fun ideas[3]). 11/1 과세표준 4대보험료 공제 반영(PKG-12)
 // 2026-11-15: 마지막 광고 아래 날짜 FAQ 에 고향사랑기부 12월 31일 문항·블록 확인일(SEASONB ideas[7])
 '/donation-tax-credit-2026': { lastModified: new Date('2026-11-15T00:00:00+09:00') }, // 11/1 산출세액 한도 미반영 정정·한도 초과 미공제분 줄 (B26 STR-02-o)·페이지 끝 날짜 FAQ (B30)
 // 2026-11-01: 연말정산 계산기 3종 — 마지막 광고(MultiplexAd) 아래 페이지 끝 날짜 FAQ 2문항 (B30 SEO-07-b, 첫 원장 항목)
 '/credit-card-deduction-2026': { lastModified: new Date('2026-11-13T00:00:00+09:00') }, // 2026-11-13 접힌 FAQ 한도 자녀 요건(n1 SEASON)
 '/medical-tax-credit-2026': { lastModified: new Date('2026-11-15T00:00:00+09:00') }, // 2026-11-15 FAQ 근거 조문 제2항 정정(N2-app-pages-02). 11/1 출처 조문 제59조의4 제2항 정정
 '/rent-tax-credit-2026': { lastModified: new Date('2026-11-13T00:00:00+09:00') }, // 2026-11-13 접힌 FAQ·HowTo 3자녀 100㎡·주말부부 요건(n1 SEASON lens-season-F09)
 '/property-holding-tax-2026': { lastModified: new Date('2026-11-01T00:00:00+09:00') }, // 종부세 농어촌특별세·1세대 1주택 세액공제·12월 상세 (R2-HOLD)
 '/health-insurance-dependent': { lastModified: new Date('2026-11-15T00:00:00+09:00') }, // 2026-11-15 마지막 광고 아래 자격 상실 안내 4가지 블록(SEASONB ideas[0]). 화면 날짜 필드 없음
 // 2026-11-01: 6대 암검진 본인부담 0~10%·수검 기한 1회 교정(운영자 승인, PKG-22 STR-06) — 10/19 링크 검토일 대신
 '/health-checkup-2026': { lastModified: new Date('2026-11-01T00:00:00+09:00') },
 '/social-insurance-rates-2027': { lastModified: new Date('2026-11-01T00:00:00+09:00') }, // 2027 장기요양 13.90% 확정(PKG-10)
 // 2026-11-02: 고용보험 회사 부담 1.15~1.75%·총 2.1~2.7%, 산재 평균 1.5% 정정(OF1 T1·C5, 첫 원장 항목) — 페이지 수정일 2곳도 같은 날
 '/social-insurance-rates-2026': { lastModified: new Date('2026-11-02T00:00:00+09:00') },
 // 2026-11-02: 중소기업 취업자 감면 기간 정정(청년 5년 90%, 60세 이상·장애인·경력단절자 3년 70% — FF-2, 첫 원장 항목). 화면·OG·JSON-LD 날짜 필드 없음
 // 2026-11-15: 기타소득 소득금액 300만원·장기보유특별공제 요건 정정(N2-app-pages-12). 화면·OG·JSON-LD 날짜 필드 없음
 '/income-tax-2026': { lastModified: new Date('2026-11-15T00:00:00+09:00') },
 // 봉급표 버티컬 4종 (2026-08-30)
 // 2026-11-15: 봉급표 5쪽 수당 사실 정정·마지막 광고 아래 전 호봉 전체표·수당 표·2027 군 초급간부 예산안 섹션(RL-09·RL-12·RL-13) — 페이지 수정일 3곳도 같은 날
 '/military-pay-2026': { lastModified: new Date('2026-11-15T00:00:00+09:00') },
 '/teacher-pay-2026': { lastModified: new Date('2026-11-15T00:00:00+09:00') }, // 2026-11-15 교직수당 목록·접힌 FAQ·수당 표(RL-09·RL-12). 11/1 1~40호봉 전체 표(접힌 상자, 마지막 본문 광고 아래 — B35)
 '/police-pay-2026': { lastModified: new Date('2026-11-15T00:00:00+09:00') },
 '/firefighter-pay-2026': { lastModified: new Date('2026-12-07T00:00:00+09:00') }, // 전 호봉표 안내·승진 호봉 예시
 // 2026-08-25 P2 백로그 (임베드 위젯 5종 확장·구조화데이터 보강·영문 메뉴)
 '/embed': { lastModified: new Date('2026-11-02T00:00:00+09:00') }, // 연말정산 위젯 안내 ·4대보험만 삭제(OF3 C4)
 '/en': { lastModified: new Date('2026-10-19T00:00:00+09:00') },
 '/en/flat-tax': { lastModified: new Date('2026-10-19T00:00:00+09:00') },
 '/en/salary-converter': { lastModified: new Date('2026-09-09') },
 '/en/help': { lastModified: new Date('2026-10-19T00:00:00+09:00') },
 '/en/guides': { lastModified: new Date('2026-11-01T00:00:00+09:00') }, // 첫 광고 위 10/19 소개 링크 문단 제거 (B12 P2UX-01)
 // 페이지가 이미 밝힌 수정일로 사이트맵 정렬(n1 CRAWL lens-crawl-F05·lens-meta-F03) — 7/16 기본값이 페이지 날짜보다 이르던 4곳.
 // 날짜는 각 페이지 OG modifiedTime·Article·PublishedMeta 와 같다(통합일·게시일 아님).
 '/samsung-negotiation-2026': { lastModified: new Date('2026-09-27T00:00:00+09:00') },
 '/savings-interest-2026': { lastModified: new Date('2026-11-15T00:00:00+09:00') }, // 2026-11-15 광고 위 비과세 상품 목록 정정(N2-app-pages-13) — OG modifiedTime 도 같은 날
 '/tax-rates-2026': { lastModified: new Date('2026-09-26T00:00:00+09:00') },
 '/year-end-tax-mid-resign': { lastModified: new Date('2026-08-15T00:00:00+09:00') }, // 발행일
 // 2026-11-13: 근로장려금 기한 후 신청 6월 2일 ~ 12월 1일·FAQ 마감 정정(n1 SEASON lens-season-F07, 첫 원장 항목). 화면 날짜 필드 없음
 // 2026-11-15: 반기·정기 신청 FAQ 답에 2026년 소득분 신청 시기 2027년 3월 1~15일·5월 1~31일(SEASONB ideas[2])
 '/earned-income-credit': { lastModified: new Date('2026-11-15T00:00:00+09:00') },
 '/global': { lastModified: new Date('2026-12-27T00:00:00+09:00') }, // 12/26 네 나라 세후 비교에서 OECD 33개국 평균 연봉 순위와 나라별 공식 통계·최저임금 쪽으로 새로 씀
 // 2026-11-13: 마지막 광고 아래 계산 기준 설명 글(n1 META lens-meta-F10, 첫 원장 항목). 화면 날짜 필드 없음
 '/mbti-salary': { lastModified: new Date('2026-11-13T00:00:00+09:00') },
 '/lotto': { lastModified: new Date('2026-11-13T00:00:00+09:00') },
 '/fortune-2026': { lastModified: new Date('2026-11-13T00:00:00+09:00') },
 '/tools/math': { lastModified: new Date('2026-11-13T00:00:00+09:00') }, // tools/layout.tsx 의 마지막 광고 아래
 '/company/simulator': { lastModified: new Date('2026-11-13T00:00:00+09:00') }, // company/layout.tsx 의 마지막 광고 아래
 // 2026-11-15 통합(claude/next-1120) 첫 원장 항목 — 날짜는 각 묶음 커밋의 실제 수정일(KST), 통합일·게시일 아님. 아래 페이지는 화면·OG·Article 날짜 필드 없음.
 // 성과급 루프 0.85 대상(-bonus)은 행이 생기면 루프가 건너뛰므로 priority 를 그대로 적는다(위 82~83줄 주석). 연말 성과급 세금은 0.8 그대로.
 '/calc/year-end-bonus-tax': { lastModified: new Date('2026-11-18T00:00:00+09:00') }, // 11/18 광고 위 목록 우리사주 공제 한도액·귀속연도 두 줄(SAMSUNG RL-18·N2-calc-01 5단계) — 접힌 FAQ·메타·JSON-LD 귀속연도 기준(N2-calc-01) — 10/4 352451886 문구 정정 이후 첫 행(N2-calc-05)
 '/calc/hd-hyundai-bonus': { lastModified: new Date('2026-11-15T00:00:00+09:00'), priority: 0.85 }, // 접힌 FAQ 10/27 임단협 가결·면책 안내 2026년분 지급률 미확정(N2-calc-09)
 '/calc/sk-innovation-bonus': { lastModified: new Date('2026-11-15T00:00:00+09:00'), priority: 0.85 }, // FY2025 실적분 2026년 초 지급 반영 본문·FAQ·메타·칩(N2-calc-09)
 '/calc/severance-vs-pension': { lastModified: new Date('2026-11-17T00:00:00+09:00') }, // 퇴직소득세 실효세율 표·문단 정정과 DC 연말 납입 계산 정정(N2-calc-08·N2-lib-09), 11-17 n2 수리로 표 세금 칸 글자 순서(0~10%대 실효세율)
 '/tools/finance/severance': { lastModified: new Date('2026-11-18T00:00:00+09:00') }, // 11/18 마지막 광고 아래 설명 글(CALCMISC 01a65d606) — 법정 퇴직금 정본 엔진·입퇴사일·상여금·연차수당 입력(RL-11 재착지, 운영자 결정 10)
 '/tips': { lastModified: new Date('2026-11-15T00:00:00+09:00') }, // 신생아 특례대출 카드 조건 정정(N2-app-pages-10) — OG modifiedTime 도 같은 날
 '/terms': { lastModified: new Date('2026-11-15T00:00:00+09:00') }, // 제7조 제휴망 이름 정정(N2-app-pages-05) — 화면 최종 업데이트 2026년 11월 15일과 같은 날
 '/parental-leave': { lastModified: new Date('2026-11-15T00:00:00+09:00') }, // 육아휴직 급여 신청 기간 정정(N2-app-pages-08, 고용보험법 제70조)
 '/unemployment-benefit': { lastModified: new Date('2026-11-15T00:00:00+09:00') }, // 대기기간·실업인정 횟수·고용24 정정(N2-app-pages-08)
 // 규제지역 LTV 40%·10·15 대책 접힌 FAQ(RL-08 재착지)와 다주택자 수도권 0%·지방 60%·스트레스 DSR·6개월 전입·주거용 40~80%(N2-app-tools-fun-01) — 마지막 LTV 문구를 고친 날 2026-11-15
 '/tools/real-estate/ltv': { lastModified: new Date('2026-11-15T00:00:00+09:00') },
 '/tools/real-estate/gift-tax': { lastModified: new Date('2026-11-15T00:00:00+09:00') }, // 마지막 광고 아래 계산 방식 설명 글·세대생략 할증 제57조(N2-app-tools-fun-06)
 // 2026-11-15 2차 통합(claude/next-1120) 첫 원장 항목 — 날짜는 각 묶음 커밋의 실제 수정일(KST), 통합일·게시일 아님. 아래 페이지는 화면·OG·Article 날짜 필드 없음.
 // 성과급 루프 0.85 대상(-bonus)은 행이 생기면 루프가 건너뛰므로 priority 0.85 를 그대로 적는다(위 83~84줄 주석).
 '/calc/pension-hike-2027': { lastModified: new Date('2026-11-15T00:00:00+09:00') }, // 접힌 FAQ 첫 두 답에 2026~2033 연도별 요율·월 보험료 예시(SEASONA calc ideas[1]) — 10/23 정확도 검토일보다 늦다
 '/calc/s-oil-bonus': { lastModified: new Date('2026-11-15T00:00:00+09:00'), priority: 0.85 }, // 마지막 광고 아래 날짜 박힌 3분기 실적 보도 요약(SEASONA calc ideas[4])
 '/calc/samsung-biologics-bonus': { lastModified: new Date('2026-11-18T00:00:00+09:00'), priority: 0.85 }, // 마지막 광고 아래 날짜 박힌 교섭·부분파업 보도 요약(SEASONA calc ideas[4]), 11-17 n2 수리로 11/17 교섭 재개 보도 기준, 11-18 facts2-01 일부 부서·매체 표시 정정
 '/calc/vacation-pay': { lastModified: new Date('2026-11-15T00:00:00+09:00') }, // 마지막 광고 아래 '이어서 확인할 내용' 상자·검색 설명 예시 금액(SEASONA calc ideas[6]·[5])
 '/hub/tax-saving': { lastModified: new Date('2026-11-15T00:00:00+09:00') }, // 마지막 광고 아래 '이어서 확인할 내용' 상자(SEASONA lib ideas[3])·등록면허세 카드 설명(CALCMETA RL-10)
 '/fun/fortune': { lastModified: new Date('2026-11-15T00:00:00+09:00') }, // 신년운세를 2027 정미년으로 — 제목·H1·결과 문구(SEASONC app-tools-fun ideas[0])
 '/auto-tax-2026': { lastModified: new Date('2026-11-15T00:00:00+09:00') }, // 접힌 연납 FAQ 답에 2027년 1월 연납(개정이 없으면)·마지막 광고 아래 연납 가이드 카드(SEASONB ideas[1])
 // 2026-11-18 통합(claude/next-1120, MOBIS) 첫 원장 항목 — 날짜는 묶음 커밋의 실제 수정일(KST), 통합일·게시일 아님. 화면·OG·Article 날짜 필드 없음.
 // 성과급 루프 0.85 대상이라 행이 생기면 루프가 건너뛰므로 priority 0.85 를 그대로 적는다(위 83~84줄 주석).
 '/calc/hyundai-mobis-bonus': { lastModified: new Date('2026-11-18T00:00:00+09:00'), priority: 0.85 }, // 기본값 2026 임단협 타결(400%+1,320만+주식 8주+복지포인트 50만)·칩·접힌 FAQ·마지막 광고 아래 보도·DART 요약(N2-calc-19). 9/25 A18 엔진
 // 2026-11-18 R4 통합(claude/next-1127) 첫 원장 항목 — 날짜는 묶음 커밋의 실제 수정일(KST), 통합일·게시일 아님. 화면·OG·Article 날짜 필드 없음(개인정보 처리방침 둘은 화면 최종 업데이트와 같은 날).
 // 성과급 루프 0.85 대상(-bonus)은 행이 생기면 루프가 건너뛰므로 priority 0.85 를 그대로 적는다(위 83~84줄 주석). 인센티브 세금·예금·처리방침은 기본 0.8 그대로.
 '/calc/incentive-tax': { lastModified: new Date('2026-11-18T00:00:00+09:00') }, // 접힌 FAQ 우리사주 출연 소득공제(SAMSUNG RL-18)·비정기 상여 4대보험(CALCMISC calc-02-F13), 광고 위 목록 같은 폭. 9/25 A18 엔진
 '/calc/samsung-sdi-bonus': { lastModified: new Date('2026-11-18T00:00:00+09:00'), priority: 0.85 }, // 배지·이력 표·칩·접힌 FAQ·TAI 상반기 75% 반영(BONUS1 RL-16 CB-03·N2-calc-12·N2-calc-23). 9/25 A18 엔진
 '/calc/samsung-display-bonus': { lastModified: new Date('2026-11-18T00:00:00+09:00'), priority: 0.85 }, // 2026 상반기 TAI 대형 75%·중소형 100% 안내·접힌 FAQ(BONUS1 RL-16 CB-04·N2-calc-12). 9/25 A18 엔진
 '/calc/lg-energy-bonus': { lastModified: new Date('2026-11-20T00:00:00+09:00'), priority: 0.85 }, // 칩 실적분·이력 표 2026 행·접힌 FAQ(BONUS1 RL-16 CB-05·N2-calc-11, 11/18), R4 수리 11/20 이력 표의 2026 (예상) 행 삭제(2026 수치는 접힌 FAQ). 9/25 A18 엔진
 '/calc/lg-chem-bonus': { lastModified: new Date('2026-11-20T00:00:00+09:00'), priority: 0.85 }, // PI 보장 단정 삭제·출처 없는 표 행 삭제·출처 정리(BONUS1 RL-16 CB-06·N2-calc-11, 11/18), R4 수리 11/20 표 칸 '석유화학 (일부)'(삭제 행이 넓히던 칸 최소 폭 유지). 9/25 A18 엔진
 '/calc/kakao-bonus': { lastModified: new Date('2026-11-18T00:00:00+09:00'), priority: 0.85 }, // 공개 출처 아닌 연봉체계 자료 삭제(BONUS1 N2-calc-11). 9/25 A18 엔진
 '/privacy': { lastModified: new Date('2026-11-20T00:00:00+09:00') }, // 링크프라이스(CONTENT2 N2-app-pages-20, 11/18)·카카오 공유·8번 국외 이전(PRIVKO, 11/18) 뒤 8번 이전 근거·Google 직접 수집·접속 로그 항목 보완(운영자 2026-11-19, R4 수리 11/20) — 화면 최종 업데이트 2026년 11월 20일과 같은 날
 '/en/privacy': { lastModified: new Date('2026-11-18T00:00:00+09:00') }, // 영문 거울 LinkPrice(CONTENT2 106ac57c9) — 스윕에서 되돌리면 이 행도 지운다(/en 하한 9/9 로)
 '/tools/deposit': { lastModified: new Date('2026-11-18T00:00:00+09:00') }, // 접힌 FAQ 조합예탁금 2026 과세 규칙(CONTENT2 N2-lib-13 03295b5a9)
 // 허브 6곳(N2-infra-02, infra-b03-F01) — 화면 문구를 마지막으로 바꾼 운영 커밋의 날. sitemap() 의 허브 행이 이 키를 읽는다(자식 행은 그대로).
 '/salary-db': { lastModified: new Date('2026-10-17T00:00:00+09:00') }, // 10/17 2e0a99484(126f5d3fd) 형제 허브 카드 '공시기업 공시 연봉', 10/04 352451886 회사 카드 '인센티브 목표'
 '/salary-db/ranking': { lastModified: new Date('2026-12-26T00:00:00+09:00') }, // 12/26 시니어 총보상 추정 순위 → 직원 1,000명 이상 공시기업의 평균연봉 100위와 신입 초봉
 '/salary-db/listed': { lastModified: new Date('2026-11-18T00:00:00+09:00') }, // 11/18 소개 문단 '산정한 평균연봉'(COMPANY CL-04, b45dffdf8) — H1·빵부스러기·본문 '공시기업'(2e0a99484), 10/06 83b4634e5 상장 여부 문장, 11/01 fd6521d12 head 메타만이라 날짜 미반영
 '/job': { lastModified: new Date('2026-12-27T00:00:00+09:00') }, // 상단을 정부 조사 461개 직업의 연봉 순위로, 마지막 광고 아래에 분야별 전체 표. 10/05 475512fe4 히어로 리드·메타
 '/industry': { lastModified: new Date('2026-10-05T00:00:00+09:00') }, // 475512fe4 히어로 리드·메타
 '/region': { lastModified: new Date('2026-10-17T00:00:00+09:00') }, // 2e0a99484 히어로 리드, 10/04 352451886 '비교 기준 가정' 통계 라벨·분석 문단
};

// 2026-09-10: 연봉 상세의 계산 방법과 회사 상세 FAQ를 실질적으로 수정한 날.
// 2026-09-25: 월 소득세를 근로소득 간이세액표 기준으로 바꿔 /salary 실수령액·제목·계산 방법이 바뀐 날(A17).
// 이후 일반 배포 때 자동 갱신하지 않는다.
// 2027-01-01: 4대보험이 2027년 요율(국민연금 5.0%·장기요양 13.90%)로 바뀌어 금액·제목이 다시 계산된 날. 한국 자정으로 적는다(UTC 자정은 09:00 KST).
const SALARY_METHOD_REVIEW_DATE = new Date('2027-01-01T00:00:00+09:00');
// (회사 FAQ 검수일 COMPANY_FAQ_REVIEW_DATE 는 2026-09-25 siteDates.ts 로 이동 —
//  rss-companies.xml pubDate 와 같은 규칙을 쓰도록 src/lib/pageModified.ts 가 소비한다.)
// 같은 A17 엔진 교체로 FAQ 실수령 수치가 바뀐 직업 상세 (jobsData 의 nurse·care-worker FAQ).
// 다른 직업 상세는 엔진을 쓰지 않아 STATIC_LAST_MODIFIED 그대로.
const JOB_NET_PAY_FAQ_IDS = new Set(['nurse', 'care-worker']);
// 정부 조사(워크피디아)로 만든 직업 쪽 111개를 낸 날. 조사 값이나 급여 사실을 다시 실은 날에만 올린다.
const OCCUPATION_PAGES_DATE = new Date(`${NEW_PAGES_PUBLISHED}T00:00:00+09:00`);
// 2026-09-25 A18: 성과급 소득세를 연간 결정세액 차이로 바꾸고 세액공제 30% 기본 가정을 없애
// 결과·기본값이 바뀐 계산기. ROUTE_OVERRIDES 에 있는 5곳도 같은 날짜로 맞춰 두었다.
const BONUS_ENGINE_REVIEW_DATE = new Date('2027-01-01T00:00:00+09:00');
const BONUS_ENGINE_ROUTES = [
 '/calc/samsung-bonus', '/calc/sk-hynix-bonus', '/calc/hyundai-bonus', '/calc/year-end-bonus', '/calc/kia-bonus',
 '/calc/holiday-bonus', '/calc/incentive-tax', '/calc/year-end-bonus-tax',
 '/calc/celltrion-bonus', '/calc/doosan-enerbility-bonus', '/calc/gs-caltex-bonus', '/calc/hanwha-aerospace-bonus',
 '/calc/hd-hyundai-bonus', '/calc/hyundai-mobis-bonus', '/calc/hyundai-rotem-bonus', '/calc/kakao-bonus',
 '/calc/kepco-bonus', '/calc/lg-chem-bonus', '/calc/lg-display-bonus', '/calc/lg-energy-bonus', '/calc/naver-bonus',
 '/calc/posco-bonus', '/calc/s-oil-bonus', '/calc/samsung-biologics-bonus', '/calc/samsung-display-bonus',
 '/calc/samsung-sdi-bonus', '/calc/sk-innovation-bonus',
];


// 1. Static Pages — 모듈 스코프 (G3, 2026-11-01: 아래 staticRouteLastModified 가 정적 라우트만 받도록 검증에 쓴다.
//    목록·순서는 종전 sitemap() 안 staticRoutes 그대로)
const STATIC_ROUTES: readonly string[] = [
 '/',
 '/money-check',
 '/work-clock',
 '/public-institutions',
 // /dashboard, /report 는 개인 localStorage 페이지(noindex) → 사이트맵 제외
 '/home-loan',
 '/year-end-tax',
 '/fire-calculator',
 '/car-loan',
 '/mbti-salary',
 '/lotto',
 '/fortune-2026',
 '/tips',
 '/guides',
 '/qna',
 '/glossary',
 // 주제별 허브(필러) 페이지 — 흩어진 계산기·도구를 주제로 묶는 내부 링크 허브
 '/hub',
 '/hub/fire',
 '/hub/invest',
 '/hub/real-estate',
 '/hub/tax-saving',
 '/hub/career',
 // 2026-07-06 신설 — /calc 고아 61종에 SSR 인바운드 링크 부여 (GSC 발견됨-미색인 해소)
 '/hub/insurance',
 '/hub/business',
 '/hub/daily-life',
 // 임베드 위젯 안내 (2026-08-17) — /widget/salary 자체는 noindex라 미등재
 '/embed',
 '/about',
 '/privacy',
 '/terms',
 // Seasonal pages — 시즌 트래픽 핵심
 '/year-end-tax-2026',
 '/year-end-tax-2027',
 '/year-end-tax-preview',
 '/health-insurance-2026',
 '/year-end-tax-settlement-2026',
 '/new-employee-2026',
 '/new-employee-salary-2026',
 '/minimum-wage-2026',
 // 2026-07-16 신설 — 2027 최저임금 의결(7/14) 직후 검색 폭발 대응
 '/minimum-wage-2027',
 '/health-checkup-2026',
 '/samsung-negotiation-2026',
 // Info pages — 정보성 검색 트래픽
 '/tax-rates-2026',
 '/social-insurance-rates-2026',
 // 2027 4대보험 요율표 선발행 (2026-08-31 R2) — 연금 10% 확정·건보 7.19% 동결 확정 반영(2026-09-25)
 '/social-insurance-rates-2027',
 '/tax-changes-2026',
 // 2026-07-16 신설 — 세법개정안 7월 말 발표 선점 페이지 (발표 당일 갱신)
 '/tax-reform-2026',
 '/year-end-tax-checklist',
 '/retirement-pension-2026',
 '/career-stages-2026',
 '/salary-raise-2026',
 // 100가지 계산기 인덱스
 '/calc',
 // Calc Pages
 '/calc/2026-year',
 // Season pages — 시즌별 트래픽 폭증 키워드 (11~3월)
 '/calc/year-end-bonus',
 '/calc/incentive-tax',
 '/calc/january-bonus',
 '/calc/year-end-bonus-tax',
 '/calc/severance-vs-pension',
 // V2 Season pages (additional 5)
 '/calc/holiday-bonus',
 '/calc/vacation-pay',
 // 근로기준 페어 (2026-08-30 신설) — 통상임금 전합 판결 재검색 수요
 '/calc/ordinary-wage',
 '/calc/annual-leave-days',
 // 국민연금 인상 계산기 (2026-08-30 신설) — 2027-01 요율 10% 시행 이벤트
 '/calc/pension-hike-2027',
 // 공무원 월급 실수령액 계산기 (2026-09-27 신설) — 9급·교사·경찰·소방 호봉별 세후 월급
 '/calc/civil-servant-net-pay',
 // 성과급 내 집 마련 계산기 (2026-09-27 신설) — 삼성·SK 성과급 5년 누적 + 한국부동산원 시·구 중위가격
 '/calc/bonus-home-plan',
 // 성과급 퇴직연금(DC) 계산기 (2026-12-26 신설) — 현금으로 받을 때와 DC 계좌에 넣을 때 남는 돈 비교
 '/calc/bonus-dc-pension',
 // R2 신규 계산기 5종 (2026-08-31 승인 배치) — 연말정산 시즌·뉴스 트리거·이직
 '/calc/dual-income-year-end',
 '/calc/voluntary-retirement',
 '/calc/dependent-check',
 '/calc/smb-income-tax-break',
 '/calc/offer-compare',
 '/calc/child-deduction',
 '/calc/jeonse-loan',
 '/calc/housing-subscription',
 // 성과급 허브 — 회사별 계산기 전체 목록·시즌 캘린더 (2026-08-23 신설)
 '/calc/bonus-calculators',
 // 회사별 성과급 계산기 — 시즌 트래픽(1월·7월 지급) 수요 대응
 '/calc/samsung-bonus',
 '/calc/sk-hynix-bonus',
 '/calc/hyundai-bonus',
 '/calc/kia-bonus',
 '/calc/lg-energy-bonus',
 '/calc/hd-hyundai-bonus',
 '/calc/naver-bonus',
 '/calc/kakao-bonus',
 '/calc/posco-bonus',
 '/calc/samsung-sdi-bonus',
 '/calc/lg-chem-bonus',
 '/calc/celltrion-bonus',
 '/calc/hyundai-rotem-bonus',
 // 성과급 계산기 확장 10종 (2026-08-15 Phase 3) — 보도값·공시 확보 회사만 신설.
 // 쿠팡·토스(정기 성과급 제도 없음)·HMM·크래프톤(최신 보도값 없음)은 의도적 제외.
 '/calc/samsung-display-bonus',
 '/calc/samsung-biologics-bonus',
 '/calc/lg-display-bonus',
 '/calc/sk-innovation-bonus',
 '/calc/s-oil-bonus',
 '/calc/gs-caltex-bonus',
 '/calc/doosan-enerbility-bonus',
 '/calc/hyundai-mobis-bonus',
 '/calc/hanwha-aerospace-bonus',
 '/calc/kepco-bonus',
 // Tools Hub + sub-tools (high SEO value: long-tail keywords)
 '/tools',
 // 섹션 허브 3종 (2026-09-01 신설) — 하위 도구를 묶는 카테고리 랜딩
 '/tools/finance',
 '/tools/real-estate',
 '/tools/life',
 '/tools/loan',
 '/tools/deposit',
 '/tools/finance/bonus',
 '/tools/finance/cagr',
 '/tools/finance/dividend-tax',
 '/tools/finance/compound',
 '/tools/finance/freelance-tax',
 '/tools/finance/installment',
 '/tools/finance/irp',
 '/tools/finance/severance',
 '/tools/finance/stock-tax',
 '/tools/finance/vat',
 '/tools/real-estate/acquisition-tax',
 '/tools/real-estate/dsr',
 '/tools/real-estate/gift-tax',
 '/tools/real-estate/ltv',
 '/tools/date/age',
 '/tools/date/d-day',
 '/tools/date/work-days',
 '/tools/health/bmi',
 '/tools/life/dutch-pay',
 '/tools/life/fuel-cost',
 '/tools/life/subscription',
 '/tools/life/unit-converter',
 '/tools/math',
 '/tools/math/percent',
 '/tools/math/number-gen',
 // Pro Pages
 '/pro/career-planner',
 // Fun Pages
 '/fun',
 '/fun/asset-allocator',
 '/fun/escape-plan',
 '/fun/financial-mbti',
 '/fun/fortune',
 '/fun/lunch-roulette',
 // /fun/mbti-salary → /mbti-salary 301 redirect (next.config.mjs)
 '/fun/meme-coin',
 '/fun/rank',
 '/fun/reincarnation',
 '/fun/rich-dna-test',
 '/fun/salary-battle',
 '/fun/salary-rank',
 '/fun/salary-slip',
 '/fun/spending-test',
 '/fun/random-draw',
 '/fun/weekend-duty',
 '/fun/what-to-buy',
 '/fun/worldcup',
 '/fun/iq-test',
 '/fun/flappy',
 '/fun/tetris',
 // Company Pages
 // /company(→/salary-db 301)·/company/compare(noindex)는 사이트맵 제외 — 모순 신호 방지
 // /company/simulator: 2026-08-30 운영자 결정으로 살리기 — 내부 링크(홈 칩·calc 인덱스) + 등재
 '/company/simulator',
 // Global Pages
 '/en',
 '/en/flat-tax',
 '/en/salary-converter',
 '/en/help',
 '/en/guides',
 '/global',
 // 복지·혜택 계산기 — 네이버 핫 키워드 전용 페이지
 '/unemployment-benefit',
 '/parental-leave',
 '/earned-income-credit',
 // 고RPM 신규 계산기(7차) — 자동차세·주휴수당
 '/auto-tax-2026',
 '/weekly-holiday-allowance-2026',
 // 고RPM 신규 계산기 추가분(7차 후속) — 종소세·부동산보유세·건보료·국민연금·적금이자
 '/income-tax-2026',
 '/property-holding-tax-2026',
 '/health-insurance-fee-2026',
 '/national-pension-estimate-2026',
 '/savings-interest-2026',
 // 연말정산 롱테일 계산기 3종 (2026-08-08) — 12~2월 시즌 선점, 고RPM 세금 주제
 '/credit-card-deduction-2026',
 '/rent-tax-credit-2026',
 '/medical-tax-credit-2026',
 // R2 (2026-08-31) — 공제 4축 완성(기부금) + 건보 피부양자 판정기(11월 재산정 시즌)
 '/donation-tax-credit-2026',
 '/health-insurance-dependent',
 // 정부 공표 데이터 페이지 3종 (2026-08-15 Phase 3) — 봉급표(1월 폭증)·기초연금·중도퇴사 연말정산
 '/civil-servant-pay-2026',
 '/basic-pension-2026',
 '/year-end-tax-mid-resign',
 // 시즌 선점 2종 (2026-08-16 3차) — 추석 상여금(9월 피크)·2027 공무원 봉급 전망(예산안~확정)
 '/chuseok-bonus-2026',
 '/civil-servant-pay-2027',
 // 봉급표 버티컬 4종 (2026-08-30 승인 배치 ⑤) — 군인·교사·경찰·소방
 '/military-pay-2026',
 '/teacher-pay-2026',
 '/police-pay-2026',
 '/firefighter-pay-2026',
 // 2027 직렬별 봉급표 3종 (2026-12-26 공개) — 교사·경찰·소방
 '/teacher-pay-2027',
 '/police-pay-2027',
 '/firefighter-pay-2027',
];
// /en 정적 경로(EN_INDEXABLE_STATIC_PATHS)의 하한 — 종전 sitemap() /en 루프 안 인라인 값 그대로.
const EN_STATIC_REVIEW_DATE = new Date('2026-09-09');
const STATIC_ROUTE_SET: ReadonlySet<string> = new Set([...STATIC_ROUTES, ...EN_INDEXABLE_STATIC_PATHS]);
// 첫 공개일 하한 (lens-crawl 검증 missed-1, 2026-11-13) — STATIC_LAST_MODIFIED(7/16)보다 늦게 처음 만든 정적 라우트가
// 날짜 손잡이 없이 7/16 을 내던 것(페이지가 생기기 전 날짜)을 막는다. 편집 검토가 아니라 첫 커밋일(git log --diff-filter=A)이라
// 원장(sitemap-content-reviews.json) 항목이 필요 없다. 실질 수정일은 종전대로 ROUTE_OVERRIDES·pageContentRevision 이 더 늦게 올린다.
const STATIC_ROUTE_FIRST_PUBLISHED: Readonly<Record<string, Date>> = {
 '/calc/ordinary-wage': new Date('2026-08-30T00:00:00+09:00'), // 6d85e5566
 '/calc/annual-leave-days': new Date('2026-08-30T00:00:00+09:00'), // 6d85e5566
 '/tools/finance': new Date('2026-09-01T00:00:00+09:00'), // ca56b7f9c
 '/tools/real-estate': new Date('2026-09-01T00:00:00+09:00'), // ca56b7f9c
 '/tools/life': new Date('2026-09-01T00:00:00+09:00'), // ca56b7f9c
 '/tools/finance/dividend-tax': new Date('2026-09-01T00:00:00+09:00'), // cc96feb90
 // 2027 직렬별 봉급표 3종 — 첫 공개일(siteDates.ts PAY_2027_PAGES_PUBLISHED), 확정표를 넣은 뒤에는 원문 대조일(PAY_FULL_2027.checked).
 // 세 쪽의 발행일·수정일과 같은 상수라 따로 고칠 것이 없다.
 '/teacher-pay-2027': new Date(`${PAY_2027_PAGES_MODIFIED}T00:00:00+09:00`),
 '/police-pay-2027': new Date(`${PAY_2027_PAGES_MODIFIED}T00:00:00+09:00`),
 '/firefighter-pay-2027': new Date(`${PAY_2027_PAGES_MODIFIED}T00:00:00+09:00`),
};
// 가이드 카테고리 허브 7종(/guides/category/[slug]) 첫 공개일 — 2a3be4df7 (G9).
const GUIDE_CATEGORY_HUB_FIRST_PUBLISHED = new Date('2026-08-23T00:00:00+09:00');

/**
 * 정적 라우트(STATIC_ROUTES·EN_INDEXABLE_STATIC_PATHS) 한 곳의 lastModified — sitemap 출력과 그 페이지
 * JSON-LD dateModified(홈 WebApplication·계산기 SoftwareApplication)가 함께 쓰는 단일 소스
 * (G3, 2026-11-01 운영자 승인 '구글 개선' 4번: 운영 홈 JSON-LD 7/16·삼성 성과급 10/9 가 사이트맵 10/19 와 어긋났다).
 * = max(수기 ROUTE_OVERRIDES, A18 성과급 엔진일(BONUS_ENGINE_ROUTES), /en 정적 하한) — 셋 다 없으면 STATIC_LAST_MODIFIED —
 *   를 다시 콘텐츠 개정일(pageContentRevision)과 max. 종전 sitemap() 정적 URL 계산과 같은 규칙·같은 값이다.
 * 상수만 읽는다 — 빌드 시각·today() 와 무관(날짜 승격 없음). 그 밖의 경로(동적 템플릿, 회사·표·리포트 블록처럼 사이트맵이
 * 다른 규칙으로 날짜를 정하는 정적 page 포함)는 받지 않고 던진다 — 다른 날짜를 조용히 돌려주지 않게.
 * ⚠️ 이 파일은 사이트맵 데이터를 import 한다 — 서버 컴포넌트(page.tsx)에서만 쓰고 'use client' 파일에서 import 금지.
 */
export function staticRouteLastModified(route: string): Date {
 if (!STATIC_ROUTE_SET.has(route)) {
   throw new Error(`staticRouteLastModified: 사이트맵 정적 라우트가 아님 — ${route}`);
 }
 const overrides = [
   ROUTE_OVERRIDES[route]?.lastModified,
   BONUS_ENGINE_ROUTES.includes(route) ? BONUS_ENGINE_REVIEW_DATE : undefined,
   EN_INDEXABLE_STATIC_PATHS.includes(route) ? EN_STATIC_REVIEW_DATE : undefined,
 ].filter((date): date is Date => date !== undefined);
 const base = overrides.length
   ? latestContentDate(...overrides)
   : latestContentDate(STATIC_LAST_MODIFIED, STATIC_ROUTE_FIRST_PUBLISHED[route]);
 const revised = pageContentRevision(route);
 return revised ? latestContentDate(base, revised) : base;
}


export default function sitemap(): MetadataRoute.Sitemap {
 const baseUrl = "https://www.moneysalary.com";
 const staticRoutes = STATIC_ROUTES;

 // lastModified 기준일 STATIC_LAST_MODIFIED — src/config/siteDates.ts 단일 소스(갱신 규칙·이력은 그 파일 참조).
 // 개별 오버라이드가 없는 정적·동적 URL에 적용한다. 회사 상세는 데이터 수정일과
 // FAQ 본문 수정일 중 최신값을 사용한다. 매 배포 today 금지 원칙은 그대로다.
 // 정적 URL 의 날짜는 모듈 스코프 staticRouteLastModified() 한 곳에서 정한다 — 홈·성과급 계산기
 // JSON-LD dateModified 도 같은 함수를 불러 두 신호가 어긋나지 않는다 (G3, 2026-11-01).

 // 수기 오버라이드(모듈 스코프 ROUTE_OVERRIDES, 아래 참조)의 로컬 사본 — 성과급
 // 클러스터 priority 루프가 사본만 채워 export 본은 수기 목록 그대로 유지된다
 // (scripts/verify-sitemap.ts 신선도 게이트가 export 본의 lastModified 만 검사).
 const routeOverrides: Record<string, RouteOverride> = { ...ROUTE_OVERRIDES };
 // 나머지 회사별 성과급 계산기 — 시즌 클러스터로 0.85 상향
 for (const route of staticRoutes) {
 if (
 route.startsWith('/calc/') &&
 route.endsWith('-bonus') &&
 !routeOverrides[route] &&
 !['/calc/holiday-bonus', '/calc/january-bonus', '/calc/year-end-bonus'].includes(route)
 ) {
 routeOverrides[route] = { priority: 0.85 };
 }
 }
 // A18 성과급 엔진 교체일(BONUS_ENGINE_ROUTES)·/en 정적 하한은 staticRouteLastModified() 가 max 에 넣는다
 // (종전 이 자리 루프가 사본 lastModified 에 얹던 것과 같은 값 — G3 에서 함수 한 곳으로 옮김).

 // /en 정적 4종 hreflang — 실존 KO 짝만 명시(과잉 적용 금지: seo.ts hreflang 사고 이력).
 // /en·/en/guides 는 KO 카운터파트 존재, flat-tax·salary-converter 는 EN 전용(self).
 const EN_STATIC_ALTERNATES: Record<string, Record<string, string>> = {
 '/en': { 'ko-KR': `${baseUrl}/`, en: `${baseUrl}/en`, 'x-default': `${baseUrl}/` },
 '/en/guides': { 'ko-KR': `${baseUrl}/guides`, en: `${baseUrl}/en/guides`, 'x-default': `${baseUrl}/guides` },
 '/en/flat-tax': { en: `${baseUrl}/en/flat-tax`, 'x-default': `${baseUrl}/en/flat-tax` },
 '/en/salary-converter': { en: `${baseUrl}/en/salary-converter`, 'x-default': `${baseUrl}/en/salary-converter` },
 '/en/help': { en: `${baseUrl}/en/help`, 'x-default': `${baseUrl}/en/help` },
 };

 for (const path of EN_INDEXABLE_STATIC_PATHS) {
   if (!EN_STATIC_ALTERNATES[path]) {
     const koPath = englishPolicyCounterpart(path);
     EN_STATIC_ALTERNATES[path] = koPath
       ? { 'ko-KR': `${baseUrl}${koPath}`, en: `${baseUrl}${path}`, 'x-default': `${baseUrl}${koPath}` }
       : { en: `${baseUrl}${path}`, 'x-default': `${baseUrl}${path}` };
     if (koPath) EN_STATIC_ALTERNATES[koPath] = EN_STATIC_ALTERNATES[path];
   }
 }
 EN_STATIC_ALTERNATES['/'] = EN_STATIC_ALTERNATES['/en'];
 EN_STATIC_ALTERNATES['/guides'] = EN_STATIC_ALTERNATES['/en/guides'];

 const staticUrls = [...new Set([...staticRoutes, ...EN_INDEXABLE_STATIC_PATHS])].map((route) => ({
 url: `${baseUrl}${route}`,
 lastModified: staticRouteLastModified(route),
 changeFrequency:
 routeOverrides[route]?.changeFrequency ?? ('weekly' as ChangeFrequency),
 priority: route === '/' ? 1.0 : routeOverrides[route]?.priority ?? 0.8,
 ...(EN_STATIC_ALTERNATES[route]
 ? { alternates: { languages: EN_STATIC_ALTERNATES[route] } }
 : {}),
 }));

 // 2. Dynamic Guide Pages — 한국어 가이드 (lang === 'ko')
 // 영어 카운터파트가 있는 슬러그는 alternates로 hreflang 페어 명시
 const enSlugSet = new Set(enGuides.map((g) => g.slug));
 const guideUrls: MetadataRoute.Sitemap = koGuides.map((guide) => {
 const koUrl = `${baseUrl}/guides/${guide.slug}`;
 const enUrl = `${baseUrl}/en/guides/${guide.slug}`;
 const hasEn = enSlugSet.has(guide.slug);
 return {
 url: koUrl,
 // 본문 정정일(guideContentRevisions)과 modifiedDate 중 늦은 날. 10/6(28d72f5b0)에는 히어로 칩 없는 별도 필드였지만
 // 10/19(579d60bb)부터 상세 히어로 '수정' 칩·OG modifiedTime·Article dateModified·이 lastmod 가 모두 같은 날짜를 쓴다
 // (guides/[slug]/page.tsx·seo.ts buildGuideMetadata). 칩 유지는 2026-11-01 운영자 승인 8번(B37 P2UX-04 c).
 // 예외(lens-meta-F01, 운영자 승인 2026-11-13): 마지막 광고 아래 보강만 바뀐 글은 이 lastmod 만 보강을 고친 날로 올린다
 // (getGuideSitemapDate — src/lib/guideSitemapDates.ts 표). 그런 글은 화면·OG·Article 날짜보다 사이트맵 날짜가 늦을 수 있다.
 // 같은 표에는 광고 위 같은 폭 정정을 받았지만 이미 떠 있는 '수정' 칩 숫자를 바꾸면 광고가 내려가 화면 날짜를 올리지 못한
 // 글의 행도 있다(2026-11-15 ads-01 — 규칙과 실측은 그 파일 머리 주석 ★).
 lastModified: getGuideSitemapDate(guide), // Editorial calendar date; do not turn it into a future UTC midnight.
 changeFrequency: 'monthly' as ChangeFrequency,
 priority: 0.7,
 ...(hasEn
 ? {
 alternates: {
 languages: {
 "ko-KR": koUrl,
 "en": enUrl,
 "x-default": koUrl,
 },
 },
 }
 : {}),
 };
 });

 // 2-a. 가이드 카테고리 허브 7종 (G9, 2026-08-23) — guideCategories.ts 단일 소스
 // eslint-disable-next-line @typescript-eslint/no-require-imports -- 대용량 데이터 지연 로드 (사이트맵 생성 시점에만 필요)
 const { GUIDE_CATEGORY_HUBS } = require('@/lib/guideCategories');
 (GUIDE_CATEGORY_HUBS as Array<{ slug: string }>).forEach((h) => {
 guideUrls.push({
 url: `${baseUrl}/guides/category/${h.slug}`,
 lastModified: latestContentDate(STATIC_LAST_MODIFIED, GUIDE_CATEGORY_HUB_FIRST_PUBLISHED),
 changeFrequency: 'weekly',
 priority: 0.7,
 });
 });

 // 2-b. 영어 가이드 페이지 (lang === 'en')
 const koSlugSet = new Set(koGuides.map((g) => g.slug));
 const enGuideUrls: MetadataRoute.Sitemap = enGuides.map((guide) => {
 const koUrl = `${baseUrl}/guides/${guide.slug}`;
 const enUrl = `${baseUrl}/en/guides/${guide.slug}`;
 const hasKo = koSlugSet.has(guide.slug);
 return {
 url: enUrl,
 lastModified: getGuideModifiedDate(guide),
 changeFrequency: 'monthly' as ChangeFrequency,
 priority: 0.7,
 ...(hasKo
 ? {
 alternates: {
 languages: {
 "ko-KR": koUrl,
 "en": enUrl,
 "x-default": koUrl,
 },
 },
 }
 : {}),
 };
 });

 // 3. Dynamic Salary Pages
 const salaryUrls: MetadataRoute.Sitemap = [];

 // 5m to 19.5m in 0.5m increments — 파트타임·아르바이트 연봉 검색
 for (let i = 5; i < 20; i += 0.5) {
 const amount = Math.round(i * 1000000);
 salaryUrls.push({
 url: `${baseUrl}/salary/${amount}`,
 lastModified: SALARY_METHOD_REVIEW_DATE,
 changeFrequency: 'yearly',
 priority: i % 1 === 0 ? 0.6 : 0.45,
 });
 }

 // 20m to 100m in 0.5m increments (long-tail SEO: 3500/4250/5500만원 등)
 for (let i = 20; i <= 100; i += 0.5) {
 const amount = Math.round(i * 1000000);
 salaryUrls.push({
 url: `${baseUrl}/salary/${amount}`,
 lastModified: SALARY_METHOD_REVIEW_DATE,
 changeFrequency: 'yearly',
 priority: i % 1 === 0 ? 0.7 : 0.55, // 정수형 우선
 });
 }

 // 105m to 200m in 5m increments
 for (let i = 105; i <= 200; i += 5) {
 salaryUrls.push({
 url: `${baseUrl}/salary/${i * 1000000}`,
 lastModified: SALARY_METHOD_REVIEW_DATE,
 changeFrequency: 'yearly',
 priority: 0.5,
 });
 }

 // (2026-08-08) 구 "Special popular amounts" 13건 제거 — 전량 20~100m 0.5m 격자에
 // 이미 포함돼 사이트맵 중복 URL 13건을 만들던 블록 (URL 전수 감사에서 실측).
 // salaryStaticParams.ts는 자체 고정 목록으로 해당 금액을 계속 정적 생성하므로 무영향.

 // 3-1. 월급 축 /monthly/{amount} (2026-08-15 Phase 3 신설) —
 // 격자는 src/lib/monthlyStaticParams.ts 와 반드시 동일 유지 (정적 생성 단일 소스).
 // "월급 300만원 실수령액" 계열 쿼리 전용 랜딩. 100만 단위 정수는 우선순위 상향.
 // lastModified: 같은 엔진(calculateSalary2026)이라 A17 간이세액표 전환으로 제목·금액이 함께 바뀜
 // (105쪽 중 104쪽) — /salary 격자와 같은 SALARY_METHOD_REVIEW_DATE.
 for (const m of getStaticMonthlyAmounts()) {
 salaryUrls.push({
 url: `${baseUrl}/monthly/${m}`,
 lastModified: SALARY_METHOD_REVIEW_DATE,
 changeFrequency: 'yearly',
 priority: m % 1_000_000 === 0 ? 0.65 : 0.5,
 });
 }

 // 4. Company Database Pages
 const companyUrls: MetadataRoute.Sitemap = [
 {
 url: `${baseUrl}/salary-db`,
 // 허브 화면 문구 수정일 — ROUTE_OVERRIDES 행(N2-infra-02). 행이 없으면 전역 기준일.
 lastModified: routeOverrides['/salary-db']?.lastModified ?? STATIC_LAST_MODIFIED,
 changeFrequency: 'weekly',
 priority: 0.9,
 },
 {
 url: `${baseUrl}/salary-db/ranking`,
 lastModified: routeOverrides['/salary-db/ranking']?.lastModified ?? STATIC_LAST_MODIFIED,
 changeFrequency: 'weekly',
 priority: 0.8,
 },
 ];

 // 100가지 계산기 동적 페이지 — 콘텐츠 풍부(enrichment 보강)된 슬러그만 사이트맵 포함.
 // GSC "발견됨-색인 안 됨" 358개 차단(7차): thin page는 sitemap에서 제외 + page.tsx에서 noindex.
 // eslint-disable-next-line @typescript-eslint/no-require-imports -- 대용량 데이터 지연 로드
 const { allCalculators } = require('@/lib/simpleCalculators');
 (allCalculators as Array<{ slug: string; explanation?: string; faqs?: Array<unknown>; publishedAt?: string; modifiedAt?: string }>)
 .filter((c) => c.explanation && c.faqs && c.faqs.length >= 3)
 .forEach((c) => {
 companyUrls.push({
 url: `${baseUrl}/calc/${c.slug}`,
 lastModified: c.modifiedAt ?? c.publishedAt ? new Date(`${c.modifiedAt ?? c.publishedAt}T00:00:00+09:00`) : STATIC_LAST_MODIFIED,
 changeFrequency: 'monthly',
 priority: 0.7,
 });
 });

 // Individual company pages — /salary-db/[id]로 단일화
 // (이전엔 /company/[id]도 sitemap에 있었으나 동일 정보 두 URL이라 카니발 → /salary-db/[id] 308 redirect로 통합)
 // raw allCompanies 가 아닌 companyRepository.getAll() 사용 — DART 공시 주입으로
 // 승격된 lastUpdated 가 사이트맵 lastModified 에도 반영되게 (페이지 렌더와 동일 소스).
 // eslint-disable-next-line @typescript-eslint/no-require-imports -- 대용량 데이터 지연 로드
 const { companyRepository } = require('@/lib/salary-data/CompanyRepository');
 const allCompanies = companyRepository.getAll();

 // 페이지 수정일은 회사 데이터 또는 FAQ 본문을 실제로 바꾼 날 중 최신값 —
 // rss-companies.xml pubDate 와 같은 함수(src/lib/pageModified.ts, 2026-09-25 B7 추출).
 // Dataset·데이터 배지의 lastUpdated는 원본 데이터 날짜를 그대로 유지한다.
 // 회사 객체를 통째로 넘긴다 — L10' 대상 판정(공시 출처·연봉 범위)이 salary·disclosed 를 읽는다.
 allCompanies.forEach((company: CompanyProfile) => {
 companyUrls.push({
 url: `${baseUrl}/salary-db/${company.id}`,
 lastModified: companyPageModified(company),
 changeFrequency: 'monthly',
 priority: 0.85,
 });
 });

 // 상장사 공시 lite 페이지 (Phase 1, 2026-08-23) — 코호트는 dartLite.ts 단일 소스
 // (generateStaticParams와 동일 집합 — 코호트 밖 URL은 404라 사이트맵 등재 불가).
 // lastModified는 DART 데이터 기준일로 정직 표기. 개별 lite·랭킹 페이지는 공시가 그대로여도 페이지 값이
 // 바뀐 날(2026-09-25 A17 월 실수령 재계산·A19/DATA-07 순위 기준 변경)로 — dartLite/dartRanking *_PAGE_MODIFIED.
 // eslint-disable-next-line @typescript-eslint/no-require-imports -- 대용량 데이터(공시 1.3MB) 지연 로드
 const { listedCohort, DART_LITE_DATE, DART_LITE_PAGE_MODIFIED } = require('@/lib/salary-data/dartLite');
 const dartLiteDate = new Date(DART_LITE_DATE);
 const dartLitePageDate = new Date(DART_LITE_PAGE_MODIFIED);
 companyUrls.push({
 url: `${baseUrl}/salary-db/listed`,
 // DART 데이터 기준일과 허브 화면 문구 수정일(ROUTE_OVERRIDES, N2-infra-02) 중 늦은 날 — 나중 DART 갱신이 이긴다.
 lastModified: latestContentDate(dartLiteDate, routeOverrides['/salary-db/listed']?.lastModified),
 changeFrequency: 'monthly',
 priority: 0.7,
 });
 (listedCohort as Array<{ stockCode: string }>).forEach((c) => {
 companyUrls.push({
 url: `${baseUrl}/salary-db/listed/${c.stockCode}`,
 lastModified: dartLitePageDate,
 changeFrequency: 'monthly',
 priority: 0.6,
 });
 });

 // 상장사 랭킹 페이지군 (2026-08-30) — 업종별 순위 + 지표 TOP 100 3종.
 // 코호트는 dartRanking.ts 단일 소스 (generateStaticParams와 동일 집합 — 밖은 404).
 // eslint-disable-next-line @typescript-eslint/no-require-imports -- 대용량 데이터(공시 1.3MB) 지연 로드
 const { industryRankings, DART_RANKING_PAGE_MODIFIED, DART_INDUSTRY_PAGE_MODIFIED } = require('@/lib/salary-data/dartRanking');
 const dartRankingPageDate = new Date(DART_RANKING_PAGE_MODIFIED);
 const dartIndustryPageDate = new Date(`${DART_INDUSTRY_PAGE_MODIFIED}T00:00:00+09:00`); // 한국 날짜 — 세계 표준시로 읽으면 그날 오전 9시 전에 미래가 된다
 (industryRankings as Array<{ industryId: string }>).forEach((r) => {
 companyUrls.push({
 url: `${baseUrl}/salary-db/listed/industry/${r.industryId}`,
 lastModified: dartIndustryPageDate,
 changeFrequency: 'monthly',
 priority: 0.65,
 });
 });
 for (const metricPath of ['top-raise', 'top-tenure', 'top-employees']) {
 companyUrls.push({
 url: `${baseUrl}/salary-db/listed/${metricPath}`,
 lastModified: dartRankingPageDate,
 changeFrequency: 'monthly',
 priority: 0.65,
 });
 }

 // 공공기관·지방공기업별 연봉 쪽 (2026-12-26) — 알리오·클린아이 공시 원문, generateStaticParams 와 같은 목록(밖은 404).
 // eslint-disable-next-line @typescript-eslint/no-require-imports -- 대용량 데이터(공시) 지연 로드
 const { PUBLIC_INSTITUTIONS } = require('@/data/publicInstitutions');
 (PUBLIC_INSTITUTIONS as Array<{ slug: string }>).forEach((item) => {
 companyUrls.push({
 url: `${baseUrl}/public-institutions/${item.slug}`,
 lastModified: new Date(`${NEW_PAGES_PUBLISHED}T00:00:00+09:00`),
 changeFrequency: 'monthly',
 priority: 0.7,
 });
 });

 // [2026-08-10 제거] 회사 비교 413페이지(/salary-db/compare/[slug]) 사이트맵 등재 중단.
 // 전체 사이트맵 1,865 URL의 22%를 차지하면서 GSC "발견됨-색인 안 됨" 상태의
 // priority 0.6 템플릿 페이지 — 재크롤 수요만 유발해 CF Workers 일 요청 한도를
 // 압박했다. 페이지 자체는 유지되고 내부 링크로 접근 가능 — 크롤 광고만 중단.
 // (복원 시: git log에서 compareUrls 블록 참조)

 // 글로서리 동적 페이지 — 용어별 long-tail 키워드
 // 한글 슬러그는 사이트맵 프로토콜상 percent-encoding이 안전 (encodeURIComponent)
 const glossaryUrls: MetadataRoute.Sitemap = glossaryData.map((item) => ({
 url: `${baseUrl}/glossary/${encodeURIComponent(toGlossarySlug(item.title))}`,
 lastModified: STATIC_LAST_MODIFIED,
 changeFrequency: 'yearly',
 priority: 0.6,
 }));

 // Q&A 동적 페이지 — 질문별 long-tail
 const qnaUrls: MetadataRoute.Sitemap = qnaData.map((item) => ({
 url: `${baseUrl}/qna/${encodeURIComponent(toQnaSlug(item.question))}`,
 lastModified: STATIC_LAST_MODIFIED,
 changeFrequency: 'monthly',
 priority: 0.65,
 }));

 // 직업별 연봉 페이지
 const jobUrls: MetadataRoute.Sitemap = [
 {
 url: `${baseUrl}/job`,
 lastModified: routeOverrides['/job']?.lastModified ?? STATIC_LAST_MODIFIED, // 허브 행만(N2-infra-02) — 직업 상세는 그대로
 changeFrequency: 'weekly',
 priority: 0.9,
 },
 ...jobsData.map((job) => ({
 url: `${baseUrl}/job/${job.id}`,
 lastModified: JOB_NET_PAY_FAQ_IDS.has(job.id) ? SALARY_METHOD_REVIEW_DATE : STATIC_LAST_MODIFIED,
 changeFrequency: 'monthly' as ChangeFrequency,
 priority: 0.8,
 })),
 ...occupationPages.map((page) => ({
 url: `${baseUrl}/job/${page.slug}`,
 lastModified: OCCUPATION_PAGES_DATE,
 changeFrequency: 'monthly' as ChangeFrequency,
 priority: 0.8,
 })),
 ];

 // 산업별 연봉 페이지
 const industryUrls: MetadataRoute.Sitemap = [
 {
 url: `${baseUrl}/industry`,
 lastModified: routeOverrides['/industry']?.lastModified ?? STATIC_LAST_MODIFIED, // 허브 행만(N2-infra-02) — 업계 상세는 그대로
 changeFrequency: 'weekly',
 priority: 0.9,
 },
 ...industriesData.map((industry) => ({
 url: `${baseUrl}/industry/${industry.id}`,
 lastModified: STATIC_LAST_MODIFIED,
 changeFrequency: 'monthly' as ChangeFrequency,
 priority: 0.8,
 })),
 ];

 // 지역별 연봉 페이지
 const regionUrls: MetadataRoute.Sitemap = [
 {
 url: `${baseUrl}/region`,
 lastModified: routeOverrides['/region']?.lastModified ?? STATIC_LAST_MODIFIED, // 허브 행만(N2-infra-02) — 지역 상세는 pageContentRevision
 changeFrequency: 'weekly',
 priority: 0.9,
 },
 ...regionsData.map((region) => ({
 url: `${baseUrl}/region/${region.id}`,
 lastModified: STATIC_LAST_MODIFIED,
 changeFrequency: 'monthly' as ChangeFrequency,
 priority: 0.8,
 })),
 ];

 // 데이터 리포트 (/insights) — 분기 발행, reportsRegistry가 단일 소스.
 // lastModified는 리포트별 실제 갱신일(sitemapDate ?? updatedDate) — freshness 신호 정직 유지.
 // sitemapDate = 화면 '최종 갱신' 칩(광고 위)을 아직 못 올린 리포트의 실제 수정일(2026-11-15 app-data-pages-b02-F01).
 const reportUrls: MetadataRoute.Sitemap = [
 {
 url: `${baseUrl}/insights`,
 lastModified: STATIC_LAST_MODIFIED,
 changeFrequency: 'weekly',
 priority: 0.8,
 },
 ...reportsRegistry.map((report) => {
 const parsed = new Date(`${report.sitemapDate ?? report.updatedDate}T00:00:00+09:00`); // 한국 날짜
 return {
 url: `${baseUrl}/insights/${report.slug}`,
 lastModified: Number.isNaN(parsed.getTime()) ? STATIC_LAST_MODIFIED : parsed,
 changeFrequency: 'monthly' as ChangeFrequency,
 priority: 0.85,
 };
 }),
 ];

 // 급여 환산 테이블 페이지 (2027년판 4종 — 2026-08-30 선발행, 성장 제안 ④)
 const tableUrls: MetadataRoute.Sitemap = [
 '/table/2026/annual',
 '/table/2026/monthly',
 '/table/2026/weekly',
 '/table/2026/hourly',
 '/table/2027/annual',
 '/table/2027/monthly',
 '/table/2027/weekly',
 '/table/2027/hourly',
 ].map((route) => ({
 url: `${baseUrl}${route}`,
 // 2026-08-25 구조화데이터 보강(8b395a7)이 실질 콘텐츠 변경 — 전역 기준일과 차등화
 lastModified: routeOverrides[route]?.lastModified ?? (route.includes('/2027/') ? new Date('2026-08-30') : new Date('2026-08-25')),
 changeFrequency: 'yearly' as ChangeFrequency,
 priority: 0.7,
 }));

 // 계급·급수별 월급 29쪽 (2026-12-26) — 수정일은 처음 낸 날, 그 묶음의 2027년 봉급표가 들어오면 표를 확인한 날
 const rankPayUrls: MetadataRoute.Sitemap = RANK_NAV.map((rank) => ({
 url: `${baseUrl}${rankPath(rank)}`,
 lastModified: new Date(`${rankPagesModified(rank.family)}T00:00:00+09:00`),
 changeFrequency: 'monthly' as ChangeFrequency,
 priority: 0.7,
 }));

 return [...staticUrls, ...guideUrls, ...enGuideUrls, ...salaryUrls, ...companyUrls, ...glossaryUrls, ...qnaUrls, ...jobUrls, ...industryUrls, ...regionUrls, ...reportUrls, ...tableUrls, ...rankPayUrls].map(entry => {
   const revised = pageContentRevision(new URL(entry.url).pathname);
   return revised ? { ...entry, lastModified: latestContentDate(new Date(entry.lastModified!), revised) } : entry;
 });
}
