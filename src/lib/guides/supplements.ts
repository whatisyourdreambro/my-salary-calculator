// src/lib/guides/supplements.ts
//
// 가이드 보강 섹션 — guides/layout.tsx 의 PageFooterAds(레이아웃 푸터 광고 3개) 아래에만 렌더되는 HTML 조각 (2026-09-12, S3-4).
//
// ★ 본문(guide.content)에 넣으면 광고 위치가 밀리므로 금지.
//   - 본문 뒤에 오는 CalcResultAd·HomeTopAd 가 아래로 밀리고,
//   - GuidePageClient 의 H2 분할 지점(1/3·2/3)이 바뀌어 본문 내 GuideMidAd·InArticleAd 위치까지 이동한다
//     (2026-08-16 "광고 위 UI 삽입" 수익 사고 규칙).
//   그래서 본문 정본(legacy-rewrite-*.ts)은 건드리지 않고, 이 조각을 src/components/GuideSupplement.tsx 가
//   guides/layout.tsx 에서 PageFooterAds 바로 아래에 붙인다(page.tsx 의 HomeTopAd 아래는 레이아웃 푸터 광고 위라 금지).
//
// - 마크업 관습은 본문과 동일: <h2>·<p>·<ul><li>·<table class="w-full text-sm">. 이모지 헤더는 쓰지 않는다.
// - "자주 묻는 질문" 섹션은 src/lib/guideFaq.ts 의 추출 패턴
//   (<h2>…자주 묻는 질문…</h2><ul><li><strong>Q. …</strong> — 답변</li>…</ul>)을 그대로 지킨다.
//   page.tsx 가 본문+보강을 합쳐 FAQPage 스키마로 내보내므로(가시 콘텐츠와 1:1) 패턴이 깨지면 조용히 빠진다.
// - 수치 원칙(추정 금지): 저장소 정본 상수(civilServantPay·minimumWage — 아래에서 import 해 문자열에 끼워 넣는다,
//   verify-tax-constants 게이트의 리터럴 감시 대상이기도 하다) 또는 검증 로그
//   docs/nurse-salary-supplement-facts-2026-09-12.md 에 출처·상태코드가 기록된 값만 쓴다.
//   직업 DB 구간(3,200만~4,200만 등)은 src/data/jobsData.ts 의 nurse 항목과 본문 실수령 표에 맞춘 값이다 —
//   jobsData 를 고치면 본문(legacy-rewrite-2.ts)과 이 파일을 함께 갱신할 것.

import { MINIMUM_WAGE_2026, MINIMUM_WAGE_2027 } from "@/config/minimumWage";
import { guideSupplementsSamsungDs202610 } from "./supplements-samsung-ds-2026-10";
import {
  GENERAL_PAY_ROWS_2026,
  POSITION_ALLOWANCE_2026,
  TEACHER_PAY_ROWS_2026,
} from "@/lib/civilServantPay";
import { AGREEMENT_2026, BASIC_RATIO, H1_2026_PROFIT_TRIL, PS_HISTORY, Q1_Q3_2026_PROFIT_TRIL } from "@/app/calc/sk-hynix-bonus/psData";
import { FIXED_BU_RATIO, FIXED_RERATE, FIXED_SA_RATIO, getThreshold } from "@/app/calc/samsung-bonus/model";
import { SAMSUNG_OPI2_TRANCHES, SAMSUNG_WAGE_2026 } from "@/lib/bonusHome/compEngines";
import { UNEMPLOYMENT_BENEFIT_2026, UNEMPLOYMENT_BENEFIT_2027, unemploymentDailyLowerBound } from "@/config/unemploymentBenefit";
import { INSURANCE_RATES_2026, PENSION_BASE_2026 } from "@/lib/taxConstants2026";
import { INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";
import { dartInjection, type DartInjectionEntry } from "@/data/dart/dartInjection";

/** 원 단위 천 단위 구분 — en-US 그룹핑은 ko-KR 과 동일하고 ICU 유무에 좌우되지 않는다 */
const won = (n: number): string => n.toLocaleString("en-US");

/** 일반직 봉급표 [호봉, 9급, 8급, 7급, 6급, 5급] 에서 특정 호봉·직급 월 봉급 */
function generalPay(step: number, grade: 9 | 8 | 7 | 6 | 5): number {
  const row = GENERAL_PAY_ROWS_2026.find((r) => r[0] === step);
  if (!row) throw new Error(`[guideSupplements] 봉급표에 ${step}호봉 행이 없습니다`);
  const col = { 9: 1, 8: 2, 7: 3, 6: 4, 5: 5 }[grade] as 1 | 2 | 3 | 4 | 5;
  return row[col];
}

/** 교원 봉급표 [호봉, 월 봉급] 에서 특정 호봉 */
function teacherPay(step: number): number {
  const row = TEACHER_PAY_ROWS_2026.find((r) => r[0] === step);
  if (!row) throw new Error(`[guideSupplements] 교원 봉급표에 ${step}호봉 행이 없습니다`);
  return row[1];
}

const grade8Allowance = POSITION_ALLOWANCE_2026.find((a) => a.grade === "8·9급");
if (!grade8Allowance) throw new Error("[guideSupplements] 직급보조비 8·9급 항목이 없습니다");

const G8_STEP1 = won(generalPay(1, 8));
const G8_STEP5 = won(generalPay(5, 8));
const G8_STEP10 = won(generalPay(10, 8));
const G7_STEP1 = won(generalPay(1, 7));
const G8_ALLOWANCE = won(grade8Allowance.amount);
const T_STEP9 = won(teacherPay(9));
const T_STEP30 = won(teacherPay(30));
const MW_HOURLY = won(MINIMUM_WAGE_2026.hourly);
const MW_MONTHLY = won(MINIMUM_WAGE_2026.monthly);
const MW_YEARLY = won(MINIMUM_WAGE_2026.yearly);
/** /salary/<금액> 은 salaryStaticAmounts.generated.ts 목록에 있는 금액만 — 최저임금 연 환산액은 등재돼 있다 */
const MW_YEARLY_HREF = `/salary/${MINIMUM_WAGE_2026.yearly}`;

const nurseSalarySupplement = `
<h2>연차별 급여 구조 — 호봉·수당·승진이 월급을 바꾸는 방식</h2>
<p>간호사 월급은 세 층으로 쌓입니다. 병원별 기본급 테이블(호봉 또는 연봉 등급), 근무표에 따라 달라지는 교대 수당, 그리고 책임·수간호사로 올라갈 때 붙는 직위 수당입니다. 연차가 쌓이면 첫 번째 층이 꾸준히 오르고, 부서와 근무 형태에 따라 두 번째 층이 출렁이며, 승진 시점에 세 번째 층이 더해집니다. 아래 표는 공식 통계와 머니샐러리 직업 DB 구간을 연차별로 정리하고 각 단계에서 급여를 움직이는 요인을 붙인 것입니다. 월 실수령액은 본문의 2026년 요율 표와 같은 기준입니다.</p>
<table class="w-full text-sm">
<thead>
<tr><th>연차</th><th>연봉 구간(세전)</th><th>월 실수령액</th><th>급여를 움직이는 요인</th></tr>
</thead>
<tbody>
<tr><td>신규(0~2년)</td><td>3,200만~4,200만원(직업 DB)</td><td>약 239만~307만원</td><td>병원 규모별 초봉 테이블, 그 달의 나이트 개수</td></tr>
<tr><td>3년차 전후</td><td>약 4,200만원(직업 DB 신규 구간 상단)</td><td>약 307만원</td><td>호봉 승급, 특수부서 배치 여부</td></tr>
<tr><td>5년차 전후(3~5년)</td><td>4,000만~5,200만원(직업 DB) · 중위 4,500만원(고용24 2023)</td><td>약 326만원(4,500만원 기준)</td><td>호봉 누적, 야간 전담·특수부서 수당</td></tr>
<tr><td>10년차</td><td>상위 25% 5,375만원(고용24 2023)</td><td>약 381만원</td><td>책임(주임)간호사 등 직위 승진</td></tr>
<tr><td>수간호사·관리자</td><td>5,000만~7,000만원(직업 DB)</td><td>약 357만~482만원</td><td>관리 직위 수당, 상근 전환 시 야간수당 감소</td></tr>
</tbody>
</table>
<ul>
<li><strong>호봉 승급</strong> — 호봉제 병원은 매년 기본급 단계가 한 칸씩 오르고, 연봉제 병원은 평가·계약 갱신으로 조정됩니다. 공무원 봉급표처럼 해마다 1호봉씩 정기 승급하는 구조(간호직 공무원)와 달리, 병원은 승급액과 상한이 기관마다 다릅니다.</li>
<li><strong>수당 비중</strong> — 밤 10시부터 오전 6시 사이의 근로는 통상임금의 50% 이상을 가산해야 하고(근로기준법 제56조 제3항), 중환자실·응급실·수술실 등 특수부서 수당은 병원별 규정을 따릅니다. 같은 연차라도 나이트 개수와 부서에 따라 월 급여가 수십만 원 단위로 달라지는 이유입니다. 내 근무표의 나이트 가격은 <a href="/calc/night-shift-pay-quick">야간수당 계산기</a>로 검산할 수 있습니다.</li>
<li><strong>승진</strong> — 일반간호사에서 책임(주임)간호사, 수간호사(파트장) 순으로 급여 테이블이 바뀌고 직위 수당이 붙습니다. 다만 관리 직위는 상근 근무가 많아 야간수당 비중이 줄어들 수 있어, 총액 상승 폭은 병원에 따라 다릅니다.</li>
</ul>
<p><em>출처: 한국고용정보원 고용24(구 워크넷) 재직자 조사 2023(하위 25% 3,600만·중위 4,500만·상위 25% 5,375만원) · 근로기준법 제56조(시행 2026-08-20) · 머니샐러리 직업 DB 구간과 본문 실수령 표(2026년 4대보험 요율). 병원별 수당·승진 규정은 기관마다 달라 금액을 단정하지 않았습니다.</em></p>

<h2>직군·근무처별 간호사 급여 비교</h2>
<p>같은 간호사 면허라도 근무처에 따라 급여가 정해지는 방식이 다릅니다. 병원은 기관별 테이블과 교대 수당, 보건소·보건지소의 간호직 공무원은 공무원 봉급표와 수당, 학교의 보건교사는 교원 봉급표, 기업·연구기관은 소속 기관의 급여체계를 따릅니다. 보건복지부 실태조사(2020년 기준)에서는 활동 간호사 285,097명 가운데 216,408명이 병·의원 등 요양기관에서 일하고 있어, 연봉 통계의 중심은 여전히 병원입니다.</p>
<table class="w-full text-sm">
<thead>
<tr><th>근무처</th><th>급여 결정 방식</th><th>확인된 기준 수치</th><th>특징</th></tr>
</thead>
<tbody>
<tr><td>상급종합병원·대형 종합병원</td><td>병원별 호봉·연봉 테이블 + 3교대 수당</td><td>신규 3,700만~4,200만원(직업 DB 대학병원 기준), 중위 4,500만원(고용24 2023)</td><td>초봉이 높고 특수부서·야간수당 비중이 큼</td></tr>
<tr><td>중소병원·요양병원</td><td>병원별 테이블, 교대 수당 비중 작음</td><td>신규 3,200만원대(직업 DB 중소병원 기준)</td><td>요양병원은 간호사 정원의 3분의 2 범위에서 간호조무사를 둘 수 있어(의료법 시행규칙 별표 5) 인력 구성이 급성기 병원과 다름</td></tr>
<tr><td>보건소·보건지소 간호직 공무원</td><td>일반직 공무원 봉급표(2026 확정) + 직급보조비 등 수당</td><td>8급 1호봉 월 ${G8_STEP1}원 → 5호봉 ${G8_STEP5}원 → 10호봉 ${G8_STEP10}원, 7급 1호봉 ${G7_STEP1}원 · 직급보조비 월 ${G8_ALLOWANCE}원 (<a href="/civil-servant-pay-2026">2026 공무원 봉급표</a>)</td><td>8급으로 신규 임용(2026년 경기도 공채 8급 간호 207명), 해마다 정기 승급·정년 보장, 주간 근무 중심</td></tr>
<tr><td>보건교사(교육공무원)</td><td>유·초·중등 교원 봉급표(공무원보수규정 별표 11) + 교직 수당</td><td>9호봉 월 ${T_STEP9}원 ~ 30호봉 ${T_STEP30}원 — 호봉은 학력·경력으로 획정 (<a href="/teacher-pay-2026">2026 교사 호봉표</a>)</td><td>초·중등교육법상 교사 직군, 주간 근무</td></tr>
<tr><td>산업·보험심사·연구간호사</td><td>소속 기업·기관의 급여체계</td><td>공식 통계 없음 — 기관별 채용 조건 확인 필요</td><td>상근·주간 근무, 임상 경력이 채용·급여 협상 요소</td></tr>
<tr><td>간호조무사(비교 기준)</td><td>기관별 테이블</td><td>평균 연 2,804만원(2020년 기준, 보건복지부) — 같은 조사의 간호사 평균 4,745만원의 약 59%</td><td>2026년 <a href="/minimum-wage-2026">최저임금</a>은 시급 ${MW_HOURLY}원·월 ${MW_MONTHLY}원(<a href="${MW_YEARLY_HREF}">연 ${MW_YEARLY}원</a>)</td></tr>
</tbody>
</table>
<p><em>출처: 보건복지부 「보건의료인력 실태조사 결과 발표」(2020년 기준, 2022-07-07 보도자료) — 간호사 연평균 임금 47,448,594원·간호조무사 28,037,925원·활동 간호사 285,097명(요양기관 근무 216,408명) · 인사혁신처 2026년 공무원 봉급표(공무원보수규정 별표 3·별표 11)와 공무원수당규정 직급보조비 · 경기도인사위원회 공고 제2026-5호(2026년도 제1·2회 경기도 지방공무원 공개경쟁임용시험 시행계획) · 의료법 시행규칙 제38조·별표 5 · 초·중등교육법 제21조 · 고용노동부 2026년 최저임금 고시. 산업·연구간호사 급여는 공식 통계가 없어 수치를 적지 않았습니다.</em></p>

<h2>연차·직군 관련 자주 묻는 질문</h2>
<ul>
<li><strong>Q. 5년차 간호사 연봉은 얼마인가요?</strong> — 공식 통계로 보면 간호사 중위 연봉은 4,500만원(고용24 재직자 조사, 2023)이고, 머니샐러리 직업 DB의 3~5년차 구간은 4,000만~5,200만원입니다. 연봉 4,500만원이면 2026년 요율 기준 월 실수령액은 약 326만원이며, 그 달의 나이트 개수와 특수부서 수당에 따라 수십만 원이 더 움직입니다. 세부 공제 내역은 <a href="/salary/45000000">연봉 4,500만원 실수령액 페이지</a>에서 확인할 수 있습니다.</li>
<li><strong>Q. 간호직 공무원과 대학병원 중 어디가 급여가 높나요?</strong> — 초임만 비교하면 대학병원이 앞섭니다. 간호직 공무원은 8급으로 임용되며 2026년 8급 1호봉 봉급은 월 ${G8_STEP1}원(직급보조비 ${G8_ALLOWANCE}원 등 수당 별도)인 반면, 직업 DB 기준 대학병원 신규는 연 3,700만~4,200만원(월 실수령 약 273만~307만원)입니다. 다만 공무원은 해마다 호봉이 오르고 정년이 보장되며 교대 근무 부담이 적어, 생애소득과 근무 강도를 함께 놓고 비교해야 합니다.</li>
<li><strong>Q. 수간호사가 되면 월급이 얼마나 오르나요?</strong> — 직업 DB 기준 10년 이상·수간호사급 구간은 연 5,000만~7,000만원으로, 중위 연봉 4,500만원과 견주면 500만~2,500만원 높은 범위입니다. 연봉 5,800만원이면 월 실수령액은 약 407만원입니다(<a href="/salary/58000000">연봉 5,800만원 실수령액</a>). 다만 관리 직위 수당은 병원마다 달라 일률적인 금액을 말하기 어렵고, 상근으로 전환되면 야간수당 비중이 줄어 총액 상승 폭은 병원에 따라 다릅니다.</li>
<li><strong>Q. 요양병원 간호사 급여는 왜 낮은 편인가요?</strong> — 기본급 테이블이 대형병원보다 낮고(직업 DB 신규 3,200만원대) 야간·특수부서 수당 비중도 작기 때문입니다. 제도적으로도 의료법 시행규칙 별표 5는 요양병원이 간호사 정원의 3분의 2 범위에서 간호조무사를 둘 수 있게 해 인력 구성이 급성기 병원과 다릅니다. 참고로 보건복지부 실태조사(2020년 기준)에서 간호조무사 평균 임금은 연 2,804만원으로 간호사 평균 4,745만원의 약 59%였습니다.</li>
</ul>
<p><em>출처: 위 두 섹션과 같습니다(고용24 재직자 조사 2023 · 보건복지부 보건의료인력 실태조사 2020년 기준 · 인사혁신처 2026년 봉급표 · 의료법 시행규칙 별표 5 · 머니샐러리 직업 DB와 본문 실수령 표). 간호사 직업 정보와 병원별 데이터는 <a href="/job/nurse">간호사 연봉 상세 페이지</a>에 정리돼 있습니다.</em></p>
`;

// ── samsung-wage-negotiation-2026 (반도체 심층 가이드, 2026-05-12 작성) — 2026-09-27 기준 확인 사항 (R8-D) ──
// 2026-12-25: 본문도 타결 결과 기준으로 다시 썼다(쟁점·추정 삭제, 인상폭 표는 4.1%·6.2% 계산). 아래 두 단락은 그 전의 기록이다.
// 본문(semiconductor-deepdive.ts)은 타결 전 시점의 글이다('5월 12일 본격 교섭 시작', '협상 결과를 기다리는 동안 챙길 4가지',
// '잠정합의가 6~8월에 이뤄지면'). 제목·설명(guidesMeta)과 본문은 그대로 두고(광고 사이 본문 + guidesMeta 불변 조건),
// 확정 결과는 여기(레이아웃 푸터 광고 아래)에 날짜·출처와 함께 둔다.
// ★ 본문 첫머리의 '5월 12일 본격 교섭 돌입'은 작성 당시에도 사실이 아니었다 — 교섭은 2025-12-11 상견례로 시작됐고
//   5/11~12 는 중앙노동위원회 사후조정 일정이었다. 머리말에서 그렇게 분명히 밝히고, 협상 경과는 실제 일지로 적는다(R8-D 리뷰 반영).
// 출처(모두 보도 기준, 2026-09-28 확인):
//   - 협상 일지: 파이낸셜뉴스 2026-05-27 [일지](fnnews.com/news/202605271052313943) — 2025-12-11 상견례, 12-16 1차 본교섭,
//     2026-02-19 공동교섭단 결렬 선언, 03-03 중노위 2차 조정회의 '조정 중지', 5/11~13 중노위 주관 1차 사후조정 최종 결렬,
//     5/18~20 중노위 주관 2차 사후조정 최종 결렬, 5/20 김영훈 고용노동부 장관 중재 추가 교섭 잠정 합의, 5/22~27 찬반투표, 5/27 가결
//   - 1차 사후조정 결렬 시각: 서울신문 2026-05-13(seoul.co.kr …/20260513500010) — 12일 오전 10시경 시작한 회의가 13일 오전 2시 55분쯤
//     노조 측 결렬 선언으로 끝남(첫날 11일은 kbc 2026-05-11 '사후조정 첫날 결론없이 종료')
//   - 5/20 잠정합의 기본 4.1%·성과 평균 2.1%: 뉴시스 NISX20260520_0003638405·파이낸셜뉴스 2026-05-20 속보
//   - 5/22~27 조합원 찬반투표 투표율 95.5%·찬성 73.7% 가결: 헤럴드경제 2026-05-27(biz.heraldcorp.com/article/10756978)
//   - DS부문 특별경영성과급: 아시아경제 2026-05-21(잠정 합의 내용 보도 — 10.5% 재원·상한 없음·부문 40%/사업부 60%·세후 전액 자사주,
//     3분의 1 즉시 매각 가능·나머지 3분의 1씩 1년·2년 매각 제한·10년 적용·OPI 유지),
//     파이낸셜뉴스 2026-09-27(지급 조건 DS부문 연간 영업이익 2026~2028년 200조원·2029~2035년 100조원, 2035년까지 10년)
// 2026-09-30 후속(R8-D 리뷰 minor 3·4, dedupe 13 — 모두 보도 기준):
//   - 소급: 오피니언뉴스 2026-05-20(opinionnews.co.kr idxno=138762) '임금인상 및 샐러리캡 상향은 2026년 3월 급여부터 소급 적용' —
//     본문(semiconductor-deepdive.ts)의 '소급 적용은 1월 1일자'·'7월 급여에 5~7개월치 차액'은 작성 당시의 가정.
//   - 재원 표현(2026-11-01 통일, 광고 아래 보강만): 'DS부문 영업이익의 10.5%'로 쓴다. 근거 — 10월 7일 세부안 보도 한국경제
//     https://www.hankyung.com/article/2026100792131 ('성과급 재원은 올해 DS부문 영업이익의 10.5%로 마련된다', 2026-11-01 재확인),
//     이투데이 https://www.etoday.co.kr/news/view/2633534 ('2026년도 DS부문 영업이익의 10.5%'), 데일리안 https://www.dailian.co.kr/news/view/1699059,
//     파이낸셜뉴스 2026-09-27(fnnews.com/news/202609270938413557, 'DS부문 사업성과인 영업이익의 10.5%'). '사업성과의 10.5%'나 DS부문 없는
//     '영업이익의 10.5%'는 쓰지 않는다. 광고 위 본문 가이드의 같은 표현 교체는 폭 실측 뒤(STR-04-B)로 보류했다.
//   - 세부안: 같은 기사 — 초기업노조가 9월 마지막 주 DS 특별경영성과급 산정·지급 세부안을 조합원에게 안내한다고 공지(예정).
//     배포 당일 세부안 공개 보도가 있으면 그 사실(보도 기준·날짜)로 바꾸고 H2 날짜를 확인일로 바꾼다.
//     → 2026-10-09 반영: 10/7 세부안 보도(한국경제 https://www.hankyung.com/article/2026100792131 ·
//       EBN https://www.ebn.co.kr/news/articleView.html?idxno=1727056) — 2027년 3월 말~4월 초 지급·2월 지급률 공지. H2 날짜 10월 7일.
//   - 인상률 비교의 주어: 합계 6.2%는 당시 추정(5.0~6.5%) 안이지만 기본인상률 4.1%는 추정보다 낮다.
// 수치는 계산기 정본에서 끼워 넣는다 — SAMSUNG_WAGE_2026(bonusHome/compEngines: 4.1·2.1·6.2·2026-05-27),
// FIXED_RERATE·FIXED_BU_RATIO·FIXED_SA_RATIO·getThreshold(samsung-bonus/model), SAMSUNG_OPI2_TRANCHES(compEngines).
// 투표율·찬성률(95.5%·73.7%)만 위 보도값 리터럴(삼성 성과급 계산기 FAQ·autumn-2026-season 가이드와 같은 값).
// 정본 값이 이 문구의 전제와 달라지면(가결일·3분의 1씩 3회·임계값) 모듈 로드 시 실패시켜 문구를 고치게 한다.
const SAMSUNG_RATIFIED = /^(\d{4})-(\d{2})-(\d{2})$/.exec(SAMSUNG_WAGE_2026.ratifiedDate);
if (!SAMSUNG_RATIFIED) throw new Error("[guideSupplements] SAMSUNG_WAGE_2026.ratifiedDate 형식이 YYYY-MM-DD 가 아니다");
const SAMSUNG_RATIFIED_KO = `${Number(SAMSUNG_RATIFIED[1])}년 ${Number(SAMSUNG_RATIFIED[2])}월 ${Number(SAMSUNG_RATIFIED[3])}일`;
if (
  SAMSUNG_OPI2_TRANCHES.length !== 3 ||
  SAMSUNG_OPI2_TRANCHES.some((t, i) => t.afterYears !== i || Math.abs(t.share - 1 / 3) > 1e-9)
) {
  throw new Error("[guideSupplements] SAMSUNG_OPI2_TRANCHES 가 '즉시·1년·2년 3분의 1씩'이 아니다 — samsung-wage-negotiation-2026 보강 문구를 고칠 것");
}
const SAMSUNG_THRESHOLD_EARLY = getThreshold(2026);
const SAMSUNG_THRESHOLD_LATE = getThreshold(2029);
if (getThreshold(2028) !== SAMSUNG_THRESHOLD_EARLY || getThreshold(2035) !== SAMSUNG_THRESHOLD_LATE || getThreshold(2036) !== 0) {
  throw new Error("[guideSupplements] samsung-bonus getThreshold 구간이 2026~2028·2029~2035 가 아니다 — 보강 문구를 고칠 것");
}
/** 부문 : 사업부 = FIXED_BU_RATIO : FIXED_SA_RATIO(4 : 6) → 40%·60%. 정수 %가 아니면 문구가 어색해지므로 로드 시 실패 */
const SAMSUNG_POOL_DIV_PCT = (FIXED_BU_RATIO * 100) / (FIXED_BU_RATIO + FIXED_SA_RATIO);
const SAMSUNG_POOL_BU_PCT = (FIXED_SA_RATIO * 100) / (FIXED_BU_RATIO + FIXED_SA_RATIO);
if (!Number.isInteger(SAMSUNG_POOL_DIV_PCT) || !Number.isInteger(SAMSUNG_POOL_BU_PCT)) {
  throw new Error("[guideSupplements] samsung-bonus 부문:사업부 비율이 정수 %로 나뉘지 않는다");
}

const samsungWageNegotiation2026Supplement = `
<h2>2026년 10월 7일 기준 확인 사항</h2>
<p>이 글은 2026년 5월 교섭 때 처음 썼고, 타결 결과에 맞춰 본문을 고쳤습니다. 협상 경과와 합의 내용을 날짜와 출처를 붙여 아래에 정리합니다.</p>
<ul>
<li><strong>협상 경과</strong> — 2025년 12월 11일 상견례(12월 16일 1차 본교섭) → 2026년 2월 19일 교섭 결렬 → 3월 3일 중앙노동위원회 조정 중지 → 5월 11~12일 1차 사후조정(13일 새벽 결렬) → 5월 18~20일 2차 사후조정(결렬) → 5월 20일 고용노동부 장관 중재 교섭에서 잠정합의 → 5월 22~27일 조합원 찬반투표(투표율 95.5%, 찬성 73.7%) → ${SAMSUNG_RATIFIED_KO} 가결(파이낸셜뉴스·서울신문·헤럴드경제 보도 기준). 상견례부터 가결까지 5개월 넘게 걸린 교섭입니다.</li>
<li><strong>임금 인상률</strong> — 기본인상률 ${SAMSUNG_WAGE_2026.basePct}% + 성과인상률 평균 ${SAMSUNG_WAGE_2026.meritAvgPct}%, 합계 평균 ${SAMSUNG_WAGE_2026.totalPct}%입니다.</li>
<li><strong>소급 적용</strong> — 인상분은 2026년 3월 급여부터 소급 적용됩니다(보도 기준).</li>
<li><strong>DS부문 특별경영성과급 신설</strong> — DS부문 영업이익의 ${FIXED_RERATE}%를 재원으로 하고 지급률 상한은 두지 않습니다. 재원은 부문 ${SAMSUNG_POOL_DIV_PCT}%·사업부 ${SAMSUNG_POOL_BU_PCT}%로 나누고, 세후 금액 전액을 자사주로 지급합니다. 받은 주식의 3분의 1은 즉시 팔 수 있고 나머지 3분의 1씩은 1년·2년 동안 매각이 제한됩니다. 2035년까지 10년간 운영되며, 지급 조건은 DS부문 연간 영업이익 ${SAMSUNG_THRESHOLD_EARLY}조원(2026~2028년)·${SAMSUNG_THRESHOLD_LATE}조원(2029~2035년)입니다(아시아경제·파이낸셜뉴스 보도 기준).</li>
<li><strong>기존 OPI 유지</strong> — 초과이익성과급(OPI)은 그대로 두고 그 위에 특별경영성과급이 더해집니다. 지급 조건이 DS부문 연간 영업이익 기준이라 2026년분은 연간 실적이 나온 뒤 지급 여부가 정해지며, 10월 7일 언론 보도에 따르면 2026년분은 3월 정기 주총에서 지급 안건이 승인되면 2027년 3월 말~4월 초 자사주로 지급되고, 사업부별 지급률은 2027년 2월 공지 예정입니다(한국경제·EBN 2026-10-07).</li>
</ul>
<p>사업부별 세후 금액은 <a href="/calc/samsung-bonus">삼성전자 성과급 계산기</a>에서 영업이익과 사업부를 넣어 볼 수 있습니다. 계산기 결과는 입력한 영업이익을 가정한 시나리오이며 전망이 아닙니다. 협상 쟁점 배경과 타결 결과 요약은 <a href="/samsung-negotiation-2026">삼성전자 2026 임금협상 통합 페이지</a>에 정리돼 있고, 2027년 임금교섭 진행 상황도 그곳에 이어서 적습니다.</p>

<h2>협상 결과 관련 자주 묻는 질문</h2>
<ul>
<li><strong>Q. 삼성전자 2026년 임금 인상률은 최종 몇 %인가요?</strong> — 기본인상률 ${SAMSUNG_WAGE_2026.basePct}%와 성과인상률 평균 ${SAMSUNG_WAGE_2026.meritAvgPct}%를 더한 평균 ${SAMSUNG_WAGE_2026.totalPct}%입니다. ${SAMSUNG_RATIFIED_KO} 조합원 찬반투표 가결로 확정됐습니다(보도 기준). 성과인상률은 평균값이라 개인별 인상률은 이와 다를 수 있습니다.</li>
<li><strong>Q. 특별경영성과급은 기존 OPI와 어떻게 다른가요?</strong> — OPI(초과이익성과급)는 그대로 유지되고, 특별경영성과급은 DS부문에 새로 생긴 제도입니다. DS부문 영업이익의 ${FIXED_RERATE}%를 상한 없이 재원으로 삼아 부문 ${SAMSUNG_POOL_DIV_PCT}%·사업부 ${SAMSUNG_POOL_BU_PCT}%로 나누고, 세후 금액 전액을 자사주로 받습니다(보도 기준).</li>
<li><strong>Q. 특별경영성과급 자사주는 바로 팔 수 있나요?</strong> — 받은 주식의 3분의 1은 즉시 팔 수 있고, 나머지 3분의 1씩은 각각 1년·2년 동안 매각이 제한됩니다(보도 기준). 잠금이 풀리는 시점의 주가에 따라 실제 현금화 금액은 달라집니다.</li>
</ul>
`;

// ── sk-hynix-wage-2026 (반도체 심층 가이드, 2026-05-13 작성) — 2026-09-27 기준 확인 사항 ──
// 2026-12-25: 본문의 2026년 전망 행(취소선)과 '당시의 추정'·노조 요구 문단을 빼고 합의 결과로 바꿨다. 아래는 그 전의 기록이다.
// 본문(semiconductor-deepdive.ts)은 광고 사이 표·문단이라 폭 맞춤 정정만 했다(2025년 행 psData 값, 2026년 전망 행 취소선·'(정정)',
// '합의선 추정'→'당시의 추정'). 확정된 값과 날짜는 여기(레이아웃 푸터 광고 아래)에 둔다.
// 수치는 전부 계산기 정본 psData.ts 에서 끼워 넣는다 — AGREEMENT_2026(2026-09-16 총투표 가결: 헤럴드경제·파이낸셜뉴스 2026-09-16 보도),
// PS_HISTORY 2025(영업이익 47.2조 = DART 사업보고서 rcpNo 20260317000635, PS 2,964% = 보도·2026-02-05 지급),
// H1_2026_PROFIT_TRIL(상반기 영업이익 98.2조 — 회사 실적 발표). psData 의 합의 상태가 ratified 가 아니면 '가결' 문구가 틀리므로 로드 시 실패.
if (AGREEMENT_2026.status !== "ratified") {
  throw new Error("[guideSupplements] psData AGREEMENT_2026.status 가 ratified 가 아니다 — sk-hynix-wage-2026 보강 문구를 고칠 것");
}
const SKH_PS_2025 = PS_HISTORY.find((r) => r.year === 2025);
if (!SKH_PS_2025 || SKH_PS_2025.psRatePct == null) throw new Error("[guideSupplements] psData PS_HISTORY 에 2025년 PS 가 없습니다");
const SKH_PS_2025_RATE = won(SKH_PS_2025.psRatePct);
const SKH_SPLIT = AGREEMENT_2026.newSplit;
const SKH_POOL_PCT = Math.round(AGREEMENT_2026.poolRate * 100);

// 반도체 신입 초봉 글의 광고 아래 설명(2026-12-25, 출처 링크는 본문 표 아래) — 학사 초봉은 보도값만 쓰고, PS 실제 지급률은 계산기 정본 PS_HISTORY 에서 끼운다.
const skPs = (year: number) => {
  const pct = PS_HISTORY.find((r) => r.year === year)?.psRatePct;
  if (pct == null) throw new Error(`[guideSupplements] psData PS_HISTORY 에 ${year}년 PS 가 없습니다`);
  return `${year}년분 기본급의 ${won(pct)}%(연봉의 ${Math.round(pct / BASIC_RATIO)}%)`;
};
const semisEntryPaySupplement = `
<h2>초봉과 PS, 숫자의 기준</h2>
<ul>
<li>삼성전자 DS 5,300만원은 2022년 11월 5,150만원에서 오른 금액입니다. 그 뒤 바뀐 금액은 확인하지 못했습니다.</li>
<li>SK하이닉스 학사 초임은 2023년 5,300만원, 2024년 5,348만원, 2025년 5,406만원으로 보도됐습니다.</li>
<li>PS는 ${skPs(2024)}, ${skPs(2025)}입니다. 입사한 해에는 근무 기간에 따라 적을 수 있습니다. 2026년분은 <a href="/calc/sk-hynix-bonus">SK하이닉스 성과급 계산기</a>에서 가늠해 보세요.</li>
</ul>
`;

const skHynixWage2026Supplement = `
<h2>2026년 9월 27일 기준 확인 사항</h2>
<p>이 글은 2026년 5월 임금협상 초기에 처음 썼고, 타결 결과에 맞춰 본문을 고쳤습니다. 확정된 내용을 날짜와 출처를 붙여 정리합니다.</p>
<ul>
<li><strong>2026 임금협상 타결</strong> — 2026년 9월 16일 조합원 총투표에서 수정 잠정합의안이 가결됐습니다(헤럴드경제·파이낸셜뉴스 2026-09-16 보도 기준). 기본급 인상률은 ${AGREEMENT_2026.wageIncreasePct}%입니다.</li>
<li><strong>2025년 임금교섭</strong> — 2025년 9월 임금 6.0% 인상으로 타결됐습니다(파이낸셜뉴스 2025-09-01 보도 기준).</li>
<li><strong>성과급(PS) 지급 방식</strong> — 재원은 영업이익의 ${SKH_POOL_PCT}%(상한 없음)입니다. ${AGREEMENT_2026.appliesFrom} 당해 ${SKH_SPLIT.cashNowPct + SKH_SPLIT.stockNowPct}%(현금 ${SKH_SPLIT.cashNowPct}% + 자사주 ${SKH_SPLIT.stockNowPct}%)를 지급하고, 나머지 ${SKH_SPLIT.stockYear1Pct + SKH_SPLIT.stockYear2Pct}%는 1년 뒤·2년 뒤 주식으로 ${SKH_SPLIT.stockYear1Pct}%씩 나눠 지급합니다(보도 기준).</li>
<li><strong>2025년 실적분 PS</strong> — 기본급 대비 ${SKH_PS_2025_RATE}%(2026년 2월 5일 지급, 보도 기준). 같은 해 연결 영업이익은 ${SKH_PS_2025.opTril}조원(DART 사업보고서)입니다.</li>
<li><strong>2026년 실적</strong> — 상반기 영업이익 약 ${H1_2026_PROFIT_TRIL}조원(회사 실적 발표), 1~3분기 누적은 약 ${Q1_Q3_2026_PROFIT_TRIL}조원입니다. 2026년분 PS 지급률은 2027년 초 연간 실적 발표 뒤 확정됩니다.</li>
</ul>
<p>연도별 PS·PI 이력은 <a href="/guides/sk-hynix-ps-history-2026-prospect">SK하이닉스 PS 연도별 지급률과 2026 지급 방식</a>에, 새 지급 방식의 세후 금액은 <a href="/calc/sk-hynix-bonus">SK하이닉스 성과급 계산기</a>에 정리돼 있습니다. 계산기 결과는 입력한 영업이익을 가정한 시나리오이며 전망이 아닙니다.</p>
`;

// ── 2026-09-29 가이드 사실 정정 묶음(guides-a) ──
// 본문(광고 위)은 같은 폭으로만 고칠 수 있어, 폭을 맞추지 못한 정정과 새 내부 링크를 여기(마지막 광고 아래)에 둔다.
// 모든 가이드 페이지에 map 이 직렬화되므로 항목마다 2~4문장으로 짧게 쓴다. 수치는 정본 상수·DART 주입값에서 끼워 넣고,
// 나머지는 커밋 메시지에 적은 공식 출처(국세청·고용노동부·국민연금공단·생활법령·law.go.kr)로 확인한 값만 쓴다.

/** 만원 단위 → '1억2,400만원' 표기 (1억 미만은 '9,800만원') */
function manwonKo(m: number): string {
  const eok = Math.floor(m / 10_000);
  const rest = m % 10_000;
  if (eok === 0) return `${won(rest)}만원`;
  return rest === 0 ? `${eok}억원` : `${eok}억${won(rest)}만원`;
}
function dart(id: string): DartInjectionEntry {
  const d = dartInjection[id];
  if (!d || d.y !== "2025") throw new Error(`[guideSupplements] dartInjection 에 ${id} 2025 사업연도 값이 없습니다`);
  return d;
}

const UB_UPPER = won(UNEMPLOYMENT_BENEFIT_2026.DAILY_UPPER);
const UB_LOWER = won(unemploymentDailyLowerBound());
const UB_LOWER_2027 = won(unemploymentDailyLowerBound(UNEMPLOYMENT_BENEFIT_2026.MAX_DAILY_HOURS, MINIMUM_WAGE_2027));
const UB_UPPER_2027 = won(UNEMPLOYMENT_BENEFIT_2027.DAILY_UPPER);
const PENSION_RATE_2027 = `${(INSURANCE_RATES_2027.NATIONAL_PENSION * 100).toFixed(1)}%`;
const CARE_RATIO_2027 = `${(INSURANCE_RATES_2027.LONG_TERM_CARE_RATIO * 100).toFixed(2)}%`;
const NPS_MIN = won(PENSION_BASE_2026.MIN_MONTHLY);
const NPS_MAX = won(PENSION_BASE_2026.MAX_MONTHLY);

const coupangNightPaySupplement = `
<h2>야간 알바 세금 — 일용근로소득 기준</h2>
<p>같은 센터에서 3개월 미만 일하는 일용근로자는 (일당 − 15만원) × 6%에서 55%를 뺀 금액만 원천징수되고, 원천징수로 납세가 끝나 5월 종합소득세 신고 대상이 아닙니다. 하루치씩 받을 때는 세액이 1천원 미만(일당 18만7천원 이하)이면 0원이지만, 주급·월급으로 몰아 받으면 여러 날 세액을 합쳐 1천원 이상이면 원천징수됩니다. 3.3%(2027년 1월 1일 지급분부터 2.2%)는 배송 위탁 같은 사업소득에 붙는 세율이며, 같은 곳에서 3개월 이상 계속 일하면 일반 근로소득으로 연말정산합니다.</p>
<p><em>출처: 국세청 일용근로소득 원천징수 안내, 국세청 해석 법인46013-343</em></p>
`;

const etfBeginnerSupplement = `
<h2>ETF 세금과 적립 다음 단계</h2>
<p>국내 상장 해외 ETF와 해외 직구 ETF의 세금 차이는 <a href="/guides/domestic-vs-overseas-etf-tax-2026">국내 상장 해외 ETF 세금</a>, 적립식 구성은 <a href="/guides/etf-portfolio-2026">ETF 적립식 포트폴리오</a>, 장기 적립 결과는 <a href="/tools/finance/compound">복리 계산기</a>에서 이어서 보세요.</p>
`;

const firstHomeSupplement = `
<h2>정책대출 조건 다시 보기</h2>
<table class="w-full text-sm">
<thead><tr><th>상품</th><th>한도</th><th>금리</th><th>소득·주택 조건</th></tr></thead>
<tbody>
<tr><td>디딤돌 대출</td><td>2억(생애최초 2.4억, 신혼·2자녀 3.2억)</td><td>연 2.85~4.15%</td><td>부부 6천만원 이하(생애최초·2자녀 7천, 신혼 8.5천), 주택 5억(신혼·2자녀 6억) 이하</td></tr>
<tr><td>보금자리론</td><td>3.6억(생애최초 4.2억)</td><td>주택금융공사 고시 고정금리</td><td>부부 7천만원 이하(신혼 8.5천), 주택 6억 이하</td></tr>
</tbody>
</table>
<p>시중 주담대 LTV는 비규제지역 70%, 서울 전역·경기 12곳 등 규제지역 40%입니다. 위 계산 예시의 60%는 가정이며, 정확한 조건은 이 표로 확인하세요. 본문의 DSR 예시는 원리금균등상환 기준입니다.</p>
<p><em>출처: 마이홈포털 내집마련 디딤돌대출, 한국주택금융공사 보금자리론, 금융위원회 2025-10-15 주택시장 안정화 대책</em></p>
`;

const fourMajorInsuranceSupplement = `
<h2>4대보험 상한·하한과 계산 도구</h2>
<p>국민연금 기준소득월액은 ${NPS_MIN}~${NPS_MAX}원(2026년 7월~2027년 6월)입니다. 2027년 1월부터 국민연금 근로자 요율은 ${PENSION_RATE_2027}, 장기요양보험료는 건보료의 ${CARE_RATIO_2027}이고 건강보험료율은 2026년과 같습니다. 항목별 요율은 <a href="/social-insurance-rates-2027">4대보험 요율표</a>, 성과급을 포함한 상한·하한은 <a href="/guides/four-insurance-ceiling-summary-2026">4대보험 상한·하한 정리</a>, 노후 수령액은 <a href="/national-pension-estimate-2026">국민연금 예상액</a>에서 확인하세요.</p>
`;

// 2027년 값: 국민연금 5.0%(법률 제20903호 부칙 제4조), 건강보험료 상·하한 보건복지부고시 제2026-280호(2026-12-28), 고용보험 1.0% 대통령령 제37053호,
// 실업급여 상한 대통령령 제37052호(모두 2026-12-31 공포) — 2027-01-02 확인. 본문은 2026년 요율로 고정한 글이라 여기서 2027년을 말한다.
const insuranceCeiling2027Supplement = `
<h2>2027년에는 이렇게 바뀌었습니다</h2>
<table>
<thead><tr><th>근로자 몫</th><th>2026년</th><th>2027년</th></tr></thead>
<tbody>
<tr><td>국민연금 월 최대</td><td>${won(PENSION_BASE_2026.MAX_MONTHLY * INSURANCE_RATES_2026.NATIONAL_PENSION)}원</td><td>${won(PENSION_BASE_2026.MAX_MONTHLY * INSURANCE_RATES_2027.NATIONAL_PENSION)}원</td></tr>
<tr><td>건강보험료 월 상한</td><td>4,591,740원</td><td>4,715,790원</td></tr>
<tr><td>고용보험</td><td>0.9%, 상한 없음</td><td>1.0%, 상한 없음</td></tr>
<tr><td>실업급여 하루 상한</td><td>${UB_UPPER}원</td><td>${UB_UPPER_2027}원</td></tr>
</tbody>
</table>
<p>국민연금을 매기는 소득의 상한 ${NPS_MAX}원은 2027년 6월까지 그대로입니다. 7월부터 쓸 새 상한은 3월 31일까지 고시합니다. 건강보험료 상한은 월 보수가 약 1억 3,118만원을 넘는 사람에게만 적용되고, 하한은 회사 몫을 합쳐 월 20,160원으로 2026년과 같습니다.</p>
<p><em>출처: <a href="https://www.law.go.kr/행정규칙/월별건강보험료액의상한과하한에관한고시" target="_blank" rel="noopener noreferrer">보건복지부고시 제2026-280호</a> · <a href="https://www.law.go.kr/법령/고용보험법시행령/제68조" target="_blank" rel="noopener noreferrer">고용보험법 시행령 제68조</a> · <a href="/social-insurance-rates-2027">2027 4대보험 요율표</a></em></p>
`;

const healthInsuranceGuideSupplement = `
<h2>건강보험료 계산과 본인부담상한 상세</h2>
<p>내 보수로 보험료를 계산하려면 <a href="/health-insurance-fee-2026">건강보험료 계산기</a>, 본인부담상한제 환급 신청 절차는 <a href="/guides/out-of-pocket-limit-2026">본인부담상한제 환급 상세</a>를 보세요.</p>
`;

const HL_MANDO = dart("hl-mando");
const hlMandoSupplement = `
<h2>FY2025 공시 기준 HL만도 연봉</h2>
<p>2026년 3월 제출된 DART 사업보고서(2025.12) 기준 HL만도의 1인 평균 급여는 ${manwonKo(HL_MANDO.a)}(직원 ${won(HL_MANDO.e)}명${HL_MANDO.t ? `, 평균 근속 ${HL_MANDO.t}년` : ""})으로, FY2024 공시(1억700만원)보다 올랐습니다. <a href="/salary-db/hl-mando">HL만도 연봉 상세</a>에도 같은 공시값이 반영돼 있습니다.</p>
<p><em>출처: DART HL만도 사업보고서(2025.12) 직원 등 현황, 접수번호 ${HL_MANDO.r}</em></p>
`;

const DEFENSE_FY2025: ReadonlyArray<readonly [id: string, name: string]> = [
  ["hanwha-aerospace", "한화에어로스페이스"],
  ["hyundai-rotem", "현대로템"],
  ["kai", "KAI"],
  ["lig-nex1", "LIG넥스원"],
];
const defenseRows = DEFENSE_FY2025.map(([id, name]) => ({ id, name, d: dart(id) }));
const kaiSalarySupplement = `
<h2>FY2025 사업보고서 기준 방산 4사 평균연봉</h2>
<table class="w-full text-sm">
<thead><tr><th>기업</th><th>평균연봉</th><th>직원 수</th></tr></thead>
<tbody>
${defenseRows.map((r) => `<tr><td><a href="/salary-db/${r.id}">${r.name}</a></td><td>${manwonKo(r.d.a)}</td><td>${won(r.d.e)}명</td></tr>`).join("\n")}
</tbody>
</table>
<p><em>출처: 각사 DART 사업보고서(2025.12) 직원 등 현황 — 접수번호 ${defenseRows.map((r) => r.d.r).join("·")}. 1인 평균 급여, 100만원 단위 반올림.</em></p>
`;

const nationalPensionSupplement = `
<h2>임의가입 최저 보험료 (2026년 4월~)</h2>
<p>임의가입자 보험료는 기준소득월액 하한(${NPS_MIN}원)이 아니라 중위수 기준소득월액 이상으로 정해집니다. 2026년 4월부터 2027년 3월까지 중위수는 1,013,000원이라 최저 보험료는 월 96,230원(요율이 10%가 되는 2027년 1~3월은 101,300원, 전액 본인 부담)입니다. 가입기간별 예상 수령액은 <a href="/national-pension-estimate-2026">국민연금 예상액</a>에서 볼 수 있습니다.</p>
<p><em>출처: 국민연금공단 임의가입 안내(2026년 4월 기준 중위수 소득·연금보험료)</em></p>
`;

const newlywedTaxSupplement = `
<h2>2026년 혼인신고 부부가 추가로 볼 것</h2>
<ul>
<li>혼인 세액공제 50만원 — 2024~2026년 혼인신고 시 1인 1회(부부 각각). <a href="/guides/newlywed-deduction-first-year-2026">신혼부부 첫 연말정산</a>에서 확인하세요.</li>
<li>혼인·출산 증여재산 공제는 합쳐서 평생 1억원 한도이고, 직계존속에게 받은 증여만 해당합니다(상속세 및 증여세법 제53조의2).</li>
</ul>
`;

const parentalLeave66Supplement = `
<h2>대상 자녀와 분할 사용 기준</h2>
<p>6+6 특례는 생후 18개월 이내 자녀를 둔 부모가 대상이고, 육아휴직 자체는 만 8세 이하 또는 초등학교 2학년 이하 자녀까지 쓸 수 있습니다. 육아휴직은 3회에 한해 나눠 쓸 수 있고, 2025년 2월 23일부터 부모가 각각 3개월 이상 쓰면 1년 6개월까지 늘어납니다.</p>
<p><em>출처: 남녀고용평등법 제19조·제19조의4, 고용노동부 2025년 육아지원제도 개편 안내</em></p>
`;

const parentalLeaveGuideSupplement = `
<h2>육아휴직 급여 계산과 부모 동시 사용</h2>
<p>2025년 개편 기준(1~3개월 월 250만원·4~6개월 200만원·7개월 이후 160만원 상한, 사후지급금 폐지)으로 내 통상임금에 맞춘 월별 급여는 <a href="/parental-leave">육아휴직 급여 계산기</a>에서, 생후 18개월 이내 자녀를 둔 부모가 함께 쓰는 경우는 <a href="/guides/parental-leave-6plus6-2026">6+6 부모 육아휴직 가이드</a>에서 확인하세요.</p>
<p>1~6개월 통상임금 100%·7개월부터 80%를 휴직 중 매월 모두 받고, 근로시간 단축은 만 12세(초6) 이하 자녀까지, 매주 최초 10시간 단축분은 통상임금 100%(상한 250만원, 나머지 단축분 80%는 상한 160만원)입니다. 육아휴직 18개월은 부모가 각각 3개월 이상 쓰는 경우 등에 한해 1년에 6개월이 더해지는 기간입니다(남녀고용평등법 제19조 제2항, 2025년 2월 23일 시행).</p>
<p>위 표의 출산휴가 급여 상한 월 225만원은 2027년 금액입니다. 2026년은 월 220만원이었습니다(<a href="https://www.moel.go.kr/info/lawinfo/instruction/view.do?bbs_seq=20261201811" target="_blank" rel="noopener noreferrer">고용노동부고시 제2026-118호</a>, <a href="https://www.econedu.go.kr/mec/ots/dif/view.do?difSer=bd56f92a-bcd8-420a-a9ac-d8229d09b00d&amp;temp=2027&amp;temp2=HALF001" target="_blank" rel="noopener noreferrer">「2027년부터 이렇게 달라집니다」</a> 126쪽).</p>
<p><em>출처: 고용노동부 2025년 육아지원제도 개편 안내, 고용노동부 2025년 12월 16일 고용보험법 시행령 개정(2026년 1월 1일 시행), 남녀고용평등법 제19조·제19조의2</em></p>
`;

const performancePaySupplement = `
<h2>2026년 9월 기준 확인 사항</h2>
<ul>
<li>SK하이닉스 2025년분 PS는 기본급의 ${SKH_PS_2025_RATE}%(2026년 2월 5일 지급)였고, 2026년분부터 당해 현금 ${SKH_SPLIT.cashNowPct}%+자사주 ${SKH_SPLIT.stockNowPct}%, 1·2년 뒤 자사주 ${SKH_SPLIT.stockYear1Pct}%씩 나눠 지급합니다(9월 16일 가결, 보도 기준).</li>
<li>삼성전자 2026년 임금 인상률은 평균 ${SAMSUNG_WAGE_2026.totalPct}%입니다(5월 27일 가결, 보도 기준).</li>
<li>삼성 DS부문 특별경영성과급은 DS부문 영업이익의 10.5%가 재원이고, 2026~2028년은 DS 영업이익이 연 200조원 이상일 때 세후 전액 자사주로 지급됩니다(보도 기준).</li>
</ul>
<p>회사별 세후 계산은 <a href="/calc/bonus-calculators">회사별 성과급 계산기 모음</a>, 연도별 지급 이력은 <a href="/insights/bonus-payout-history-2026">기업별 성과급 지급 이력</a>에서 확인하세요.</p>
`;

const rentDepositSupplement = `
<h2>최우선변제와 임대차 신고 기준</h2>
<p>소액임차인 최우선변제는 확정일자가 아니라 전입신고와 점유(대항요건)만 있으면 됩니다. 서울은 보증금 1억6,500만원 이하 임차인이 5,500만원까지 먼저 돌려받고(2023년 2월 21일 이후 기준), 확정일자는 순위에 따른 우선변제에 필요합니다. 임대차 신고제는 2021년 6월 1일 시행됐습니다.</p>
<p><em>출처: 주택임대차보호법 시행령 제10조·제11조, 생활법령 소액임차인 보호</em></p>
`;

const retirementPlanningSupplement = `
<h2>3층 연금을 숫자로 확인하기</h2>
<p>국민연금은 <a href="/national-pension-estimate-2026">국민연금 예상액</a>, 퇴직연금은 <a href="/retirement-pension-2026">퇴직연금 DB·DC</a>, 개인연금 절세는 <a href="/tools/finance/irp">IRP 절세 계산기</a>로 따로 계산한 뒤 <a href="/fire-calculator">FIRE 목표 자산</a>에서 합쳐 보세요.</p>
`;

const SAMSUNG_MEDISON = dart("samsung-medison");
const samsungMedisonSupplement = `
<h2>DART 공시 평균 급여 (2025년 사업보고서)</h2>
<p>삼성메디슨은 비상장사지만 DART에 사업보고서를 냅니다. 2025년 사업보고서 기준 1인 평균 급여는 ${manwonKo(SAMSUNG_MEDISON.a)}(직원 ${won(SAMSUNG_MEDISON.e)}명)이고 초봉은 공시되지 않습니다. 위 포털 수치는 이 공시와 별개의 추정치입니다.</p>
<p><em>출처: DART 삼성메디슨 사업보고서(2025.12) 직원 등 현황, 접수번호 ${SAMSUNG_MEDISON.r}</em></p>
`;

/** 삼성 OPI 2027·SK PS 2027 전망 글 공통 — 본문의 '영업이익의 12% 수준 재원'은 12%→10.5% 폭 차이로 광고 위에서 고치지 못했다.
 *  재원 표현은 위 samsung-wage-negotiation-2026 주석의 2026-11-01 통일 규칙('DS부문 영업이익의 10.5%', 10/9 공개 출처 정리 4b717914c)을 따른다 */
const specialBonusPoolSupplement = `
<h2>삼성 특별경영성과급 재원 기준</h2>
<p>2026년 5월 삼성전자 임금협약 보도(지디넷·아시아경제·연합인포맥스)와 10월 7일 세부안 보도(한국경제·이투데이)는 DS부문 특별경영성과급 재원을 DS부문 영업이익의 10.5%로, 지급 조건을 2026~2028년 매년 DS 영업이익 200조원 이상으로 전합니다(보도 기준).</p>
`;

/** 삼성 OPI 2027 글 — 연봉별 세후 표와 출처(2026-12-26, 본문은 사업부·계열사 표) */
const samsungOpiForecastSupplement = `
<h2>연봉별 OPI 세후 금액</h2>
<table class="w-full text-sm">
<thead><tr><th>지급률</th><th>연봉 6,000만원</th><th>연봉 8,000만원</th><th>연봉 1억원</th></tr></thead>
<tbody>
<tr><td>50%</td><td>2,149만원</td><td>2,767만원</td><td>3,085만원</td></tr>
<tr><td>47%</td><td>2,021만원</td><td>2,625만원</td><td>2,907만원</td></tr>
<tr><td>41%</td><td>1,765만원</td><td>2,324만원</td><td>2,553만원</td></tr>
<tr><td>36%</td><td>1,552만원</td><td>2,043만원</td><td>2,257만원</td></tr>
<tr><td>12%</td><td>546만원</td><td>683만원</td><td>845만원</td></tr>
</tbody>
</table>
<p>2027년에 받는다고 보고 2027년 보험료율로 셈했습니다. 본인 1인에 다른 공제가 없을 때, 연봉만 받는 해와 OPI까지 받는 해의 세금과 보험료 차이를 뺀 값입니다. 연봉 1억원이면 50%인 5,000만원 가운데 약 1,913만원이 빠집니다. 받는 달에 떼는 세금은 이와 다를 수 있고 2028년 초 연말정산에서 맞춰집니다. 다른 연봉은 <a href="/tools/finance/bonus">성과급 세금 계산기</a>에 연봉과 OPI 금액을 넣어 보세요.</p>
<p><em>출처: CEO스코어데일리 2024년 12월 27일, 뉴시스 2025년 1월 17일, 연합뉴스 2025년 12월 30일·2026년 1월 16일·28일, 아주경제·지디넷코리아 2026년 1월 28일, 글로벌에픽 2026년 1월 12일, 머니투데이 2026년 2월 13일, 데일리메디 2026년 2월 2일, 뉴스1 2026년 5월 22일, EBN 2026년 7월 1일, 이투데이 2026년 9월 10일, SBS Biz 2026년 9월 23일, IT조선 2026년 11월 25일, 인사이트코리아 2026년 12월 10일, 아이뉴스24 2026년 12월 15일, 뉴스웨이 2026년 12월 23일, 블로터 2026년 12월 31일(삼성SDS) 보도, DART 삼성전자 분기보고서. 회사 공식 발표 자료가 아닙니다.</em></p>
`;

/** LG전자 성과급 글 — 사업부까지 나눈 표와 출처(2026-12-26) */
const lgBonusSupplement = `
<h2>사업부까지 나눈 LG전자 지급률과 세후 — 2025년 실적분</h2>
<table class="w-full text-sm">
<thead><tr><th>사업부</th><th>기본급의 %</th><th>연봉 6,000만</th><th>연봉 8,000만</th><th>연봉 1억</th></tr></thead>
<tbody>
<tr><td>전장(VS)</td><td>539%</td><td>1,176</td><td>1,533</td><td>1,722</td></tr>
<tr><td>공조 에어케어</td><td>445%</td><td>985</td><td>1,267</td><td>1,444</td></tr>
<tr><td>공조 RAC</td><td>325%</td><td>741</td><td>926</td><td>1,122</td></tr>
<tr><td>가전 리빙솔루션</td><td>320%</td><td>729</td><td>911</td><td>1,107</td></tr>
<tr><td>공조 SAC, 공조 공통</td><td>275%</td><td>627</td><td>784</td><td>969</td></tr>
<tr><td>가전 부품솔루션</td><td>225%</td><td>513</td><td>641</td><td>793</td></tr>
<tr><td>공조 칠러</td><td>215%</td><td>490</td><td>613</td><td>757</td></tr>
<tr><td>가전 공통</td><td>210%</td><td>479</td><td>598</td><td>740</td></tr>
<tr><td>가전 키친솔루션</td><td>200%</td><td>456</td><td>570</td><td>705</td></tr>
<tr><td>TV(MS)</td><td>47%</td><td>107</td><td>134</td><td>165</td></tr>
</tbody>
</table>
<p>세 칸은 세후 금액(만원)입니다. 2027년에 받는다고 보고 2027년 보험료율로 셈했고, 본인 1인에 다른 공제가 없다고 보았습니다. 연봉 6,000만원의 기본급은 300만원, 8,000만원은 400만원, 1억원은 500만원입니다.</p>
<p>바로 앞 2024년분은 리빙솔루션 470%, 에어솔루션과 부품솔루션 370%, 키친솔루션 280%, 홈뷰티 170%, 오디오 80%, 기업 간 거래(BS) 50%였습니다. 그 뒤 조직이 바뀌어 사업부 이름이 그대로 이어지지는 않습니다.</p>
<p>LG 밖 회사들의 지급률은 <a href="/insights/bonus-payout-history-2026">대기업 성과급 실지급률</a>에서 기준별로 볼 수 있습니다.</p>
<p><em>출처: 헤럴드경제 2024년 1월 26일, 연합뉴스·한국경제 2025년 1월 24일, SBS Biz·뉴스1·조선일보 2026년 1월 30일, 연합뉴스 2026년 1월 29일·2월 2일, 이투데이·디지털타임스 2026년 2월 2일, 이데일리 2026년 2월 4일, 뉴스1 2026년 2월 12일, 머니투데이방송 2026년 8월 28일, 경북매일 2026년 9월 1일, 동아일보 2026년 10월 28일, 노컷뉴스 2026년 11월 28일 보도. 회사 공식 발표 자료가 아닙니다.</em></p>
`;

/** 연말정산 간소화 글 — 동의 순서, 옮기거나 그만둔 사람이 할 일, 자주 막히는 곳(2026-12-26). 국세청이 1월에 내는 개통 안내에 새 자료 이름이 나오면
 *  '2026년 귀속부터 새로 나오는 자료' 줄을 고친다. */
const hometaxSimplifiedSupplement = `
<h2>일괄제공 동의, 홈택스에서 하는 순서</h2>
<ul>
<li><strong>PC</strong>: 홈택스 → 장려금·연말정산·기부금 → 연말정산 간소화 → 연말정산 일괄제공 → (근로자용) 동의·조회·취소</li>
<li><strong>휴대폰</strong>: 홈택스 앱 → 전체메뉴 → 장려금·연말정산·기부금 → 연말정산 간소화 → (근로자용) 동의·조회·취소</li>
<li><strong>동의할 회사가 안 보이면</strong>: 회사가 명단을 아직 등록하지 않은 것입니다. 등록 기한이 1월 14일(목)이니 급여 담당자에게 확인하세요</li>
</ul>
<h2>회사를 옮겼거나 그만둔 사람이 더 할 일</h2>
<ul>
<li><strong>전 직장 영수증</strong>: 전 직장에 근로소득 원천징수영수증을 달라고 합니다. 전 직장이 지급명세서를 미리 냈으면 낸 다음 날부터 홈택스에서도 뽑을 수 있습니다</li>
<li><strong>두 회사 소득을 못 합쳤으면</strong>: 2027년 5월 31일까지 합쳐서 종합소득세를 신고합니다</li>
<li><strong>12월까지 쉬었으면</strong>: 퇴직한 달에 서류를 안 냈다면 본인 공제만 넣고 정산된 상태입니다. 카드와 의료비는 5월에 신고하면서 넣고, 영수증의 결정세액이 0원이면 신고하지 않아도 됩니다. 자세한 셈은 <a href="/year-end-tax-mid-resign">중도퇴사 연말정산</a>에 있습니다</li>
<li><strong>휴직 중이면</strong>: 다니는 사람과 똑같이 2월에 회사에서 정산합니다</li>
</ul>
<h2>간소화에서 자주 막히는 곳</h2>
<ul>
<li><strong>로그아웃</strong>: 아침 6시부터 밤 12시까지 열려 있고, 1월 15~25일에는 30분이 지나면 자동으로 로그아웃됩니다</li>
<li><strong>신고한 병원비</strong>: 1월 15~17일에 신고하고 병원이 18일까지 자료를 내면 1월 20일부터 보입니다. 그래도 없으면 병원에서 영수증을 받아 회사에 냅니다</li>
<li><strong>신고해도 안 나오는 것</strong>: 안경, 보청기, 의료기기, 산후조리원은 신고센터 대상이 아닙니다. 산 곳이나 이용한 곳에서 영수증을 받습니다</li>
<li><strong>달을 골라도 1년 치가 나오는 것</strong>: 국민연금, 연금저축, 퇴직연금, 기부금은 다닌 기간과 상관없이 1년 치가 공제됩니다</li>
<li><strong>부모님 연금저축이 안 보일 때</strong>: 국민연금, 연금저축, 청약저축처럼 본인만 공제받는 항목은 동의해도 나오지 않습니다</li>
<li><strong>보여도 빼야 하는 것</strong>: 선글라스와 미용 렌즈, 실손보험금으로 돌려받은 의료비, 회사 복지기금에서 받은 학자금은 간소화에 나와도 공제되지 않습니다</li>
<li><strong>2026년 귀속부터 새로 나오는 자료</strong>: 국민성장펀드(국민참여형 국민성장집합투자증권저축) 납입액</li>
<li><strong>돌아가신 가족</strong>: 온라인, 팩스, 세무서 방문으로 신청합니다. 가족관계와 사망을 확인하는 서류를 붙입니다</li>
<li><strong>동의가 처리되지 않을 때</strong>: 1월 15~31일에는 신청이 몰려 늦어질 수 있습니다. '제공동의 현황 조회'에서 확인합니다</li>
<li><strong>'소득기준 초과' 표시</strong>: 뜻과 잘못 떴을 때 할 일은 <a href="/calc/dependent-check">부양가족 소득 기준표</a>에 있습니다</li>
</ul>
<h2>간소화 동의 자주 묻는 질문</h2>
<ul>
<li><strong>Q. 일괄제공 동의는 해마다 해야 하나요?</strong> — 같은 회사에 계속 다니면 한 번 동의한 것이 이어집니다. 회사를 옮겼다면 새 회사가 명단을 등록한 뒤 다시 동의해야 합니다. 회사가 명단을 등록하지 않으면 동의할 수 없습니다.</li>
<li><strong>Q. 인증서나 휴대폰 인증이 어려우면 동의를 못 하나요?</strong> — 종이로도 됩니다. '소득공제 및 세액공제 증명자료 일괄제공 신청서'를 쓰고 신분증을 챙겨 1월 19일까지 세무서에 냅니다. 회사 담당자가 신청서와 신분증 사본을 모아서 내도 됩니다. 회사가 일괄제공을 쓰는 경우에만 해당합니다(국세청 2026-12-02 안내).</li>
<li><strong>Q. 동의한 뒤에 취소할 수 있나요?</strong> — 2027년 1월 19일까지 홈택스나 모바일 홈택스 앱에서 취소할 수 있습니다.</li>
<li><strong>Q. 간소화에서 지운 자료를 되살릴 수 있나요?</strong> — 없습니다. 한 번 삭제한 자료는 복구되지 않으니, 필요하면 병원이나 카드사에서 증명서류를 받아 회사에 내야 합니다.</li>
</ul>
<p><em>출처: 국세청 <a href="https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1356610" target="_blank" rel="noopener noreferrer">일괄제공 서비스 안내</a>(2026-12-02), <a href="https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1356780" target="_blank" rel="noopener noreferrer">연말정산 안내</a>(2026-12-16), 2026년 귀속 간소화·일괄제공 문답과 세법 문답</em></p>
`;

/** SK하이닉스 PS 2027 전망 글 — 위 재원 기준 보강 + 3분기 실적(2026-11-18, N2-guides-content-02 b01-F03). 본문은 상반기 98.2조원까지라
 *  쌍둥이 글(samsung-opi-forecast-2027)이 10/29 실적을 받은 것처럼 10/28 발표를 광고 아래에만 더한다. 누적 영업이익은 psData 정본 상수
 *  (Q1 37조6,103억 + Q2 60조5,426억 + Q3 83조3,338억 = 181조4,867억 → 181.5). 재원 약 18.1조원 = 181조4,867억 × 10% = 18조1,487억(반올림).
 *  출처: SK하이닉스 뉴스룸 2026-10-28 https://news.skhynix.co.kr/q3-2026-business-results/ (2026-11-18 재확인). */
const skHynixPsForecastSupplement = specialBonusPoolSupplement + `
<h2>2026년 3분기 실적 반영</h2>
<p>SK하이닉스는 2026년 10월 28일 3분기 매출 104조 6,155억원, 영업이익 83조 3,338억원을 발표했습니다. 1~3분기 누적 영업이익은 ${Q1_Q3_2026_PROFIT_TRIL}조원이라, 위 본문의 '영업이익 10%' 공식을 적용한 재원은 약 18.1조원입니다(4분기 실적 제외). 연간 실적과 지급률은 2027년 1~2월 회사 발표로 확정됩니다.</p>
<p><em>출처: SK하이닉스 뉴스룸 2026년 3분기 경영실적(2026-10-28)</em></p>
`;

const sideHustleSupplement = `
<h2>신고 예시 다시 계산</h2>
<p>연봉 5,000만원(본인 1인)의 과세표준은 근로소득공제·인적공제·4대보험 공제 뒤 약 3,100만원대라, 부업 순이익 700만원을 더해도 과세표준 5,000만원 이하인 15% 구간에 머뭅니다. 추가 세금은 700만원 × 15% = 약 105만원에 지방소득세 10.5만원 정도입니다. 내 조건은 <a href="/income-tax-2026">종합소득세 계산기</a>로 확인하세요.</p>
<p><em>출처: 소득세법 제47조(근로소득공제)·제55조(세율)</em></p>
`;

const unemploymentBenefitsSupplement = `
<h2>실업급여 자주 묻는 질문</h2>
<ul>
<li><strong>Q. 2027년 실업급여 하루 금액은?</strong> — 8시간 근무자는 하루 ${UB_LOWER_2027}원에서 ${UB_UPPER_2027}원 사이입니다. 하한은 최저시급의 80% × 8시간이고, 상한은 2027년 이직자부터 최저시급 × 8시간 × 1.374배의 60%로 바뀌었습니다(고용보험법 시행령 제68조, 2026년 12월 31일 공포). 주 40시간 일하고 월급이 모두 통상임금이면 월급 약 298만원까지는 하한액, 308만원부터는 상한액을 받습니다. 평균임금이 통상임금보다 많으면 평균임금으로 계산합니다(고용보험법 제45조). 2026년 이직자는 상한 ${UB_UPPER}원, 하한 ${UB_LOWER}원(최저시급 ${MW_HOURLY}원 기준)이며, 퇴직 전 3개월 평균임금의 60%가 그 사이면 그 금액을 받습니다.</li>
<li><strong>Q. 50세 이상이면 며칠 받나요?</strong> — 50세 이상·장애인은 가입기간 1년 미만 120일, 1~3년 180일, 3~5년 210일, 5~10년 240일, 10년 이상 270일입니다(고용보험법 별표 1). 1년 이상 구간마다 50세 미만보다 30일 깁니다.</li>
</ul>
<p>조기재취업수당은 소정급여일수를 절반 이상 남기고 재취업해 12개월 이상 계속 고용(65세 이상은 6개월)돼야 받을 수 있습니다. 내 평균임금·나이·가입기간으로 계산하려면 <a href="/unemployment-benefit">실업급여 계산기</a>, 권고사직과 자진퇴사 비교는 <a href="/guides/voluntary-vs-recommended-resignation-2026">권고사직 vs 자진퇴사</a>를 이용하세요.</p>
<p>수급 요건의 180일은 가입 일수가 아니라 보수 지급의 기초가 된 날(유급휴일 포함)이라 주 5일 근무자는 약 7개월 이상 일해야 채워집니다(고용보험법 제40조·제41조).</p>
<p>실업급여를 받는 동안 한 달 보수를 80만원 이상으로 정하고 일하거나 3개월 이상 이어서 일하면 취업으로 봅니다. 2026년까지는 월 60시간이 기준이었습니다(고용보험법 시행규칙 제92조, 2027년 1월 1일 시행). 하루만 일해도 실업인정일에 신고해야 합니다.</p>
<p><em>출처: 고용보험법 제45·46·50조 별표 1, 같은 법 시행령 제68조(대통령령 제37052호), 시행규칙 제92조(고용노동부령 제495호), 생활법령 조기재취업수당</em></p>
`;

const vatFilingSupplement = `
<h2>개인사업자 신고 주기와 승용차 매입세액</h2>
<p>개인 일반과세자는 1월·7월에 확정신고하고, 4월·10월에는 직전 과세기간 납부세액의 50%를 고지받아 냅니다(예정고지). 예정신고는 원칙적으로 법인이 합니다(직전 과세기간 공급가액 1억5천만원 미만 법인은 예정고지). 업무용이라도 개별소비세가 붙는 8인승 이하 승용차(경차 제외)의 구입·유지 매입세액은 공제되지 않고, 화물차·경차·9인승 이상은 공제됩니다.</p>
<p><em>출처: 부가가치세법 제39조 제1항 제5호, 제48조 제3항, 같은 법 시행령 제90조, 국세청 국세상담센터 예정신고 안내</em></p>
`;

/**
 * 슬러그 → 보강 HTML. 항목이 없는 가이드는 GuideSupplement 가 아무것도 렌더하지 않는다.
 * 새 항목을 넣을 때도 같은 규칙: 레이아웃 푸터 광고(PageFooterAds) 아래에서만 렌더, 본문 정본 무접촉, 수치는 검증 로그에 기록.
 */
export const guideSupplements: Record<string, string> = {
  "samsung-wage-negotiation-2026": samsungWageNegotiation2026Supplement,
  "coupang-fulfillment-night-pay-2026": coupangNightPaySupplement,
  "etf-beginner": etfBeginnerSupplement,
  "first-home-2026-strategy": firstHomeSupplement,
  "four-insurance-ceiling-summary-2026": insuranceCeiling2027Supplement,
  "four-major-insurance-complete": fourMajorInsuranceSupplement,
  "health-insurance-2026-guide": healthInsuranceGuideSupplement,
  "hl-mando-salary-2026": hlMandoSupplement,
  "hometax-year-end-preview-2026": hometaxSimplifiedSupplement,
  "lg-hyundai-posco-bonus-2026": lgBonusSupplement,
  "kai-salary-2026": kaiSalarySupplement,
  "national-pension-strategy-2026": nationalPensionSupplement,
  "newlywed-tax-benefits-2026": newlywedTaxSupplement,
  "nurse-salary": nurseSalarySupplement,
  "parental-leave-6plus6-2026": parentalLeave66Supplement,
  "parental-leave-complete-guide": parentalLeaveGuideSupplement,
  "performance-pay-complete-2026": performancePaySupplement,
  "rent-deposit-protection": rentDepositSupplement,
  "retirement-planning": retirementPlanningSupplement,
  "samsung-medison-salary-2026": samsungMedisonSupplement,
  "samsung-opi-forecast-2027": samsungOpiForecastSupplement,
  "semiconductor-entry-salary-2026": semisEntryPaySupplement,
  "side-hustle-tax-2026": sideHustleSupplement,
  "sk-hynix-ps-forecast-2027": skHynixPsForecastSupplement,
  "sk-hynix-wage-2026": skHynixWage2026Supplement,
  "unemployment-benefits-complete": unemploymentBenefitsSupplement,
  "vat-filing-2026": vatFilingSupplement,
};

// ── LT-05 A (h)(g) — 약한 롱테일 가이드 2편에 같은 주제 링크 1줄씩(항목당 200B 안팎, 수치 없음). 10월 bc95e36b 의 보강 2항목 재반영
//    (2026-11-02, RL-05). (h) 공기업 연봉 순위 → 발전 공기업 5사 비교(한 방향만), (g) 기초연금 2026 → 기초연금 계산기(헤더가 이미 덮지만 글 맨 아래 UX).
//    다른 배치가 고치는 맵 줄과 겹치지 않도록 맵 바로 뒤에서 합친다. 같은 슬러그가 두 번 등록되면 로드 시 바로 실패한다.
//    (슬러그 키에 템플릿을 바로 붙이지 않는다 — guideSpec 의 본문 소스 탐색기가 "슬러그": 백틱 꼴을 가이드 본문으로 읽는다.)
const publicCompanyRankingSupplement = `
<p>발전 공기업 다섯 곳의 연봉만 따로 비교한 글은 <a href="/guides/power-company-salary-2026">발전 공기업 5사 연봉 비교</a>에 있습니다.</p>
`;
const basicPension65Supplement = `
<p>소득인정액과 감액 조건을 넣어 내 기초연금을 계산하려면 <a href="/basic-pension-2026">기초연금 계산기 2026</a>을 이용하세요.</p>
`;
// 소득세법 제104조 제8항·부칙 제14조(법률 제22151호, 2026-12-22 공포) — 본문은 한 줄로만 적었다(2026-12-25)
const multiHomeHeavyTaxSupplement = `
<h2>2027~2028년 다주택 중과 완화</h2>
<p>시행령으로 정하는 주택을 팔 때 기본세율에 더하는 세율은 2027년에 2주택 5%p·3주택 이상 10%p, 2028년에 10%p·15%p입니다(원래 20%p·30%p). 2026년 5월 10일부터 12월 31일까지 판 주택도 양도세 신고를 2027년 1월 1일 이후에 하면 2027년 세율 대상이 될 수 있습니다(<a href="https://www.law.go.kr/법령/소득세법" target="_blank" rel="nofollow noopener noreferrer">소득세법</a> 부칙 제14조). 신고하기 전에 세무서나 세무사에게 대상인지 확인하세요.</p>
`;
// 본문의 '성과급의 퇴직연금(DC) 적립' 항목에서 이어지는 계산기 한 줄(2026-12-26)
const bonusTaxRateSupplement = `
<p>성과급을 현금으로 받을 때와 퇴직연금에 넣을 때 남는 돈은 <a href="/calc/bonus-dc-pension">성과급 퇴직연금(DC) 계산기</a>에서 비교할 수 있습니다.</p>
`;
const guideSupplementsLt05a: Record<string, string> = {
  "bonus-tax-rate": bonusTaxRateSupplement,
  "multi-home-heavy-tax-2026": multiHomeHeavyTaxSupplement,
  "public-company-salary-ranking-2026": publicCompanyRankingSupplement,
  "basic-pension-65-2026": basicPension65Supplement,
};
for (const [slug, html] of Object.entries(guideSupplementsLt05a)) {
  if (slug in guideSupplements) throw new Error(`[guideSupplements] 보강 슬러그 중복: ${slug}`);
  guideSupplements[slug] = html;
}

// ── 일시적 2주택 처분 기한 개정(소득세법 시행령 대통령령 제36737호, 2026-10-01 시행) 보강 — 본문은 supplements-two-home-law.ts.
//    다른 배치가 고치는 맵·import 줄과 겹치지 않도록 파일 끝에서 합친다(ESM import 는 끌어올려진다). 같은 슬러그가 두 번 등록되면 로드 시 바로 실패한다.
import { guideSupplementsTwoHomeLaw } from "./supplements-two-home-law";
for (const [slug, html] of Object.entries(guideSupplementsTwoHomeLaw)) {
  if (slug in guideSupplements) throw new Error(`[guideSupplements] 보강 슬러그 중복: ${slug}`);
  guideSupplements[slug] = html;
}

// ── 2026-10 사실 정정 배치(guidesb) 보강 — 본문은 supplements-2026-10.ts. 다른 배치가 고치는 맵·import 줄과 겹치지 않도록
//    파일 끝에서 합친다(ESM import 는 끌어올려진다). 같은 슬러그가 두 번 등록되면 로드 시 바로 실패한다.
import { guideSupplements202610 } from "./supplements-2026-10";
for (const [slug, html] of Object.entries(guideSupplements202610)) {
  if (slug in guideSupplements) throw new Error(`[guideSupplements] 보강 슬러그 중복: ${slug}`);
  guideSupplements[slug] = html;
}

// ── 2026-11 사실 정정 배치(RL-08 재착지: 아동수당 지역별 금액·에너지바우처 공식 기준) 보강 — 본문은 supplements-2026-11.ts.
//    위 2026-10 배치와 같은 방식(파일 끝에서 합침, 슬러그 중복 시 로드 실패). 아래 삼성 DS 이어 붙이기보다 앞에 둔다 — 그 블록은
//    다른 배치를 모두 합친 뒤 맨 끝이라는 전제를 지킨다.
import { guideSupplements202611 } from "./supplements-2026-11";
for (const [slug, html] of Object.entries(guideSupplements202611)) {
  if (slug in guideSupplements) throw new Error(`[guideSupplements] 보강 슬러그 중복: ${slug}`);
  guideSupplements[slug] = html;
}

// ── 2026-10-09 삼성 DS 특별성과급 세부안(10/7 언론 보도)·3분기 잠정실적 보강 5편 — 본문은 supplements-samsung-ds-2026-10.ts.
//    10/13 보강과 슬러그가 세 편 겹친다(samsung-opi-forecast-2027 의 재원 기준, samsung-bonus-treasury-stock-15-trillion-2026·
//    samsung-vs-sk-hynix-stock-bonus-2026 의 증권거래세 0.20%). 맵 안 spread 로 두면 앞 항목을 덮거나 위 중복 검사에서 로드가 실패하므로,
//    다른 배치를 모두 합친 뒤 맨 끝에서 기존 보강 다음에 이어 붙인다(둘 다 마지막 광고 아래 — 기존 보강, 그다음 10월 8일 기준 확인 사항).
for (const [slug, html] of Object.entries(guideSupplementsSamsungDs202610)) {
  guideSupplements[slug] = (guideSupplements[slug] ?? "") + html;
}

// ── 2026-12-25 짧은 가이드 보강 — 본문은 supplements-2026-12-a~i.ts. 이미 보강이 있는 글은 그 뒤에 이어 붙인다.
import { guideSupplements202612 } from "./supplements-2026-12";
for (const [slug, html] of Object.entries(guideSupplements202612)) {
  guideSupplements[slug] = (guideSupplements[slug] ?? "") + html;
}

// ── 2026-12-26 대기업·중견기업·중소기업 / 직급별 / 생산직·사무직 연봉 세 편의 긴 표·질문·출처 — 본문은 supplements-pay-stats.ts.
import { guideSupplementsPayStats } from "./supplements-pay-stats";
for (const [slug, html] of Object.entries(guideSupplementsPayStats)) {
  if (slug in guideSupplements) throw new Error(`[guideSupplements] 보강 슬러그 중복: ${slug}`);
  guideSupplements[slug] = html;
}

// ── 2026-12-26 연봉협상 철 가이드 네 편(이직 인상률·협상 결렬·동결과 삭감·연봉 계약서) 보강 — 본문은 supplements-raise-2027.ts.
//    근로계약서 글의 앞선 보강(supplements-2026-12-f.ts)은 새 글에 옮겨 담고 뺐다. 같은 슬러그가 두 번 등록되면 로드 시 바로 실패한다.
import { guideSupplementsRaise2027 } from "./supplements-raise-2027";
for (const [slug, html] of Object.entries(guideSupplementsRaise2027)) {
  if (slug in guideSupplements) throw new Error(`[guideSupplements] 보강 슬러그 중복: ${slug}`);
  guideSupplements[slug] = html;
}

// ── 2026-12-26 성과급 1억~13억 세금표 글의 항목별 내역 — 본문은 supplements-bonus-eok.ts.
import { guideSupplementsBonusEok } from "./supplements-bonus-eok";
for (const [slug, html] of Object.entries(guideSupplementsBonusEok)) {
  if (slug in guideSupplements) throw new Error(`[guideSupplements] 보강 슬러그 중복: ${slug}`);
  guideSupplements[slug] = html;
}

// ── 2026-12-27 처우협의·연봉협상 메일 글과 연차수당 글 보강 — 본문은 supplements-words-2027.ts.
//    연차수당 글의 앞선 보강(supplements-2026-12-f.ts)은 새 글에 옮겨 담고 뺐다. 같은 슬러그가 두 번 등록되면 로드 시 바로 실패한다.
import { guideSupplementsWords2027 } from "./supplements-words-2027";
for (const [slug, html] of Object.entries(guideSupplementsWords2027)) {
  if (slug in guideSupplements) throw new Error(`[guideSupplements] 보강 슬러그 중복: ${slug}`);
  guideSupplements[slug] = html;
}

// ── 2026-12-27 청년미래적금 글(가입이 끝난 청년도약계좌 글을 새로 씀) 보강 — 본문은 supplements-youth-2027.ts.
import { guideSupplementsYouth2027 } from "./supplements-youth-2027";
for (const [slug, html] of Object.entries(guideSupplementsYouth2027)) {
  if (slug in guideSupplements) throw new Error(`[guideSupplements] 보강 슬러그 중복: ${slug}`);
  guideSupplements[slug] = html;
}

// ── 2026-12-27 근로장려금 글(신청기간·지급일로 새로 씀) 보강 — 본문은 supplements-eitc-2027.ts. 앞선 보강(반기 지급 일정)은 새 글에 옮겨 담고 뺐다.
import { guideSupplementsEitc2027 } from "./supplements-eitc-2027";
for (const [slug, html] of Object.entries(guideSupplementsEitc2027)) {
  if (slug in guideSupplements) throw new Error(`[guideSupplements] 보강 슬러그 중복: ${slug}`);
  guideSupplements[slug] = html;
}

// ── 2027-01-02 표가 2026년 요율인 성과급 글 다섯 편에 '2027년에 받으면' 을 덧붙인다 — 본문은 supplements-bonus-2027.ts. 이미 보강이 있는 글은 그 뒤에 잇는다.
import { guideSupplementsBonus2027 } from "./supplements-bonus-2027";
for (const [slug, html] of Object.entries(guideSupplementsBonus2027)) {
  guideSupplements[slug] = (guideSupplements[slug] ?? "") + html;
}
