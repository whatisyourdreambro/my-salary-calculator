// src/lib/guides/company-realestate-deepdive.ts
// 회사 비교 4편 + 부동산/대출 5편 unique 본문
//
// big-corp-vs-mid-2026(대기업·중견기업·중소기업 평균 연봉)과 industry-best-jobs-2026(생산직·사무직 연봉)은 2026-12-26 통계로 새로 썼다.
// 표의 숫자는 src/data/payStats2026.ts, 세후 월급은 현행 요율에서 나온다. 문장 속 숫자와 자료가 어긋나면 y27PayStatPages.test.ts 가 실패한다.
// 광고 두 자리는 글 길이와 제목 위치로 정해진다 — 고치면 y27GuideAdSplits.test.ts 를 보고 모든 폭에서 다시 잰다. 긴 표는 광고 아래 보강(supplements-pay-stats.ts)에 둔다.
import {
  COMPANY_MONTHLY_2024 as SIZE,
  COMPANY_MONTHLY_BY_AGE_2024,
  GRADE_PAY_2024,
  HIGH_SCHOOL_PAY_2025,
  JOBKOREA_COMPANY_PAY,
  JOBKOREA_PAY_BY_YEARS,
  LATE_TWENTIES_BY_WORK_2025,
  OCCUPATION_PAY_2025,
  OCCUPATION_PAY_BY_CAREER_2025,
  PAY_STAT_LINKS as LINK,
  PRODUCTION_PAY_COMPANIES_2025,
} from "@/data/payStats2026";
import { NET_BASIS, PRODUCTION_ROWS, annualCell, annualCellStacked, companyLink, monthCell, netMonth, oneLine, row, strong, won } from "@/lib/payStatsText";

const WORK = Object.fromEntries(OCCUPATION_PAY_2025.map(([work, pay]) => [work, pay])) as Record<(typeof OCCUPATION_PAY_2025)[number][0], number>;
/** 정부 추정의 생산기능직 세 단계 — 포털의 이름 그대로 */
const PRODUCTION_STEPS = ["1단계 (실무 지원자)", "2단계 (실무 담당자)", "3단계 (실무 전문가)"];

export const companyRealEstateGuides = [
 // ─────────────────────────────────────────────────
 // 회사 비교 4편
 // ─────────────────────────────────────────────────
 {
 slug: "big-corp-vs-mid-2026",
 title: "대기업·중견기업·중소기업 평균 연봉 2026: 나이·경력별",
 description: "2024년 말 월평균은 대기업 613만원, 중소기업 307만원. 중견기업 연봉은 5,135만원(잡코리아).",
 category: "커리어",
 tags: ["대기업", "중견기업", "스타트업", "이직"],
 level: "중급" as const,
 publishedDate: "2026-04-22",
 views: 0,
 content: `
<p class="lead">대기업에서 일한 사람은 2024년 12월에 평균 <strong>${won(SIZE.big.mean)}</strong>, 중소기업은 <strong>${won(SIZE.small.mean)}</strong>을 받았습니다(세전, 국가데이터처). 중견기업의 평균 연봉은 <strong>${won(JOBKOREA_COMPANY_PAY.mid.mean)}</strong>입니다(잡코리아, 2026년 11월 발표).</p>

<h2>대기업·중소기업 평균 월급과 연봉</h2>
<table class="w-full text-sm">
<thead><tr><th>회사</th><th>월평균</th><th>열두 달이면</th><th>세후 월급</th></tr></thead>
<tbody>
${row("대기업", strong(won(SIZE.big.mean)), won(SIZE.big.mean * 12), netMonth(SIZE.big.mean * 12))}
${row("중소기업", strong(won(SIZE.small.mean)), won(SIZE.small.mean * 12), netMonth(SIZE.small.mean * 12))}
</tbody>
</table>
<p>2024년 12월 월급으로 줄을 세웠을 때 한가운데 사람은 대기업 ${won(SIZE.big.median)}, 중소기업 ${won(SIZE.small.median)}으로 평균보다 적습니다. 국가데이터처는 중견기업을 대기업에 넣어 세고, 시간제 일자리도 함께 셉니다. 표의 세후는 모두 월급이고, ${NET_BASIS}으로 셈했습니다.</p>

<h2>중견기업 평균 연봉</h2>
<table class="w-full text-sm">
<thead><tr><th>회사</th><th>평균 연봉</th><th>세후 월급</th></tr></thead>
<tbody>
${row("대기업", strong(won(JOBKOREA_COMPANY_PAY.big.mean)), netMonth(JOBKOREA_COMPANY_PAY.big.mean))}
${row("중견기업", strong(won(JOBKOREA_COMPANY_PAY.mid.mean)), netMonth(JOBKOREA_COMPANY_PAY.mid.mean))}
${row("중소기업", strong(won(JOBKOREA_COMPANY_PAY.small.mean)), netMonth(JOBKOREA_COMPANY_PAY.small.mean))}
</tbody>
</table>
<p>잡코리아가 2026년 11월에 낸 회사별 연봉 자료의 평균입니다. 중견기업의 가운데 절반은 ${won(JOBKOREA_COMPANY_PAY.mid.p25)}에서 ${won(JOBKOREA_COMPANY_PAY.mid.p75)} 사이입니다. 정부 통계에서는 중견기업만 따로 낸 평균 연봉을 찾지 못했습니다. 위의 월급 표와는 세는 사람이 달라 두 표의 금액을 서로 빼면 안 됩니다.</p>

<h2>나이별 월급: 20대부터 60대까지</h2>
<table class="w-full text-sm">
<thead><tr><th>나이</th><th>대기업</th><th>중소기업</th></tr></thead>
<tbody>
${COMPANY_MONTHLY_BY_AGE_2024.map(([age, big, , small]) => row(age, monthCell(big), monthCell(small))).join("\n")}
</tbody>
</table>
<p>2024년 12월의 월평균입니다(국가데이터처). 대기업은 50대까지 오르고, 중소기업은 40대의 355만원이 가장 높습니다. 대기업 월급은 20대에 중소기업의 1.5배, 40대에 2.1배, 50대에 2.3배입니다. 회사 크기를 가리지 않은 평균은 <a href="/career-stages-2026">연령별 평균 연봉</a>에 있습니다.</p>

<h2>연차별 연봉: 3년차, 5년차, 10년차</h2>
<table class="w-full text-sm">
<thead><tr><th>연차</th><th>대기업</th><th>중견기업</th><th>중소기업</th></tr></thead>
<tbody>
${JOBKOREA_PAY_BY_YEARS.map(([years, big, mid, small]) => row(years, annualCellStacked(big), annualCellStacked(mid), annualCellStacked(small))).join("\n")}
</tbody>
</table>
<p>최근 3년 동안 잡코리아에 올라온 이력서의 평균입니다(2026년 11월 발표). 중소기업은 2~3년차가 3,504만원, 4~6년차가 3,828만원이고 10년차부터 5,000만원을 넘습니다. 대기업과 중소기업의 차이는 1년차까지 544만원이지만 10년차 이상에서는 2,726만원입니다.</p>

<h2>평균이 감추는 것</h2>
<ul>
<li><strong>일하는 형태</strong>: 임시·일용직을 빼면 더 높습니다. 상용직의 2025년 평균 연봉은 직원 300명 미만 일터가 4,783만원, 300명 이상이 7,957만원입니다(<a href="${LINK.workplace}" target="_blank" rel="noopener noreferrer">고용노동부</a>, 초과수당과 상여금 포함).</li>
<li><strong>연차</strong>: 중소기업에서 3~5년 일한 사람의 2025년 월급은 평균 333만원으로, 대기업에 들어간 지 1년이 안 된 사람(345만원)보다 적었습니다(<a href="${LINK.kosi}" target="_blank" rel="noopener noreferrer">중소벤처기업연구원</a>).</li>
<li><strong>업종</strong>: 2025년 제조업은 300명 미만 일터의 연봉이 300명 이상의 50%였고, 금융·보험업은 79%였습니다(고용노동부).</li>
<li><strong>중소기업에 80%가 다닌다는 말</strong>: 혼자 일하는 사장 약 667만 명까지 센 2024년 숫자입니다. 저희가 이들을 빼고 셈하면 73%입니다.</li>
</ul>
<p>신입은 <a href="/new-employee-2026">중소기업·중견기업·대기업 초봉</a>, 사원부터 임원까지는 <a href="/guides/career-change-mid-level">직급별 연봉</a>, 일의 종류는 <a href="/guides/industry-best-jobs-2026">생산직·사무직 연봉</a>에 있습니다.</p>
<p class="text-sm">기준일: 2026-12-26. 직원 수·업종·근속으로 나눈 표와 출처는 이 글 맨 아래에 있습니다.</p>
`.trim(),
 },

 {
 slug: "foreign-company-korea-2026",
 title: "외국계 한국 지사: 연봉·복지·승진 한국 대기업과 어떻게 다른가",
 description: "Google·Meta·Microsoft·Amazon 한국 지사 vs 삼성·네이버 비교. 복지, 승진 체계, 본사 vs 지사의 한계.",
 category: "커리어",
 tags: ["외국계", "Google Korea", "Microsoft Korea", "Meta", "Amazon"],
 level: "고급" as const,
 publishedDate: "2026-04-18",
 views: 0,
 content: `
<p class="lead">"외국계는 연봉이 1.5배 더 높다"는 말, 진짜일까? <strong>외국계 한국 지사의 진짜 가치</strong>는 단순 연봉이 아니라 영어·글로벌 경력·차별화된 복지에 있습니다. 본사로 갈 수 있는지가 핵심.</p>

<h2>📊 공시로 확인되는 평균 급여 (2025년)</h2>
<div class="bg-secondary/30 p-6 rounded-xl mt-6 border border-primary/10">
<table class="w-full text-sm">
<thead><tr><th>회사</th><th>1인 평균 급여</th><th>평균 근속</th></tr></thead>
<tbody>
<tr><td><a href="/salary-db/samsung-electronics">삼성전자</a></td><td>1.58억</td><td>13.7년</td></tr>
<tr><td><a href="/salary-db/naver">네이버</a></td><td>1.46억</td><td>7.7년</td></tr>
<tr><td><a href="/salary-db/kakao">카카오</a></td><td>1.09억</td><td>6.3년</td></tr>
<tr><td>Google·Meta·Microsoft·Amazon 한국 지사</td><td>공시 없음</td><td>공시 없음</td></tr>
</tbody>
</table>
<p class="mt-3 text-sm">국내 회사는 2025년 사업보고서의 전 직원 평균입니다. 외국계 지사는 사업보고서를 내지 않아 평균을 알 수 없습니다. 오퍼를 받으면 기본급, 보너스, RSU를 나눠 비교하세요.</p>
</div>

<h2>💎 외국계의 진짜 장점</h2>
<h3>1. 영어 환경</h3>
<p>모든 회의·문서가 영어. 영어 실력 자연스럽게 향상. 글로벌 커리어 발판.</p>

<h3>2. 글로벌 경력 인정</h3>
<p>Google·Meta·Microsoft 경력은 전 세계 어디서도 통용. 다음 회사 이직 시 매우 유리.</p>

<h3>3. 워라밸·복지</h3>
<ul>
<li>회사별 추가 유급 휴가</li>
<li>회사별 유급 육아휴직</li>
<li>건강검진·의료비 지원 매우 높음</li>
<li>재택근무 자유</li>
</ul>

<h3>4. 의사결정 권한</h3>
<p>본사 가이드라인 따르되 한국 지사 의사결정 자율. 본사 보고는 결과만.</p>

<h3>5. 본사 이동 가능성</h3>
<p>몇 년 근무한 뒤 미국·싱가포르로 옮길 기회가 있음.</p>

<h2>⚠️ 외국계의 한계</h2>
<h3>1. 한국 지사는 영업·운영 중심</h3>
<p>핵심 R&D·전략은 본사. 지사는 한국 시장 운영. 시니어급 이상 성장에 한계.</p>

<h3>2. 본사 정책에 종속</h3>
<p>본사 글로벌 구조조정 시 지사 폐쇄·인력 감축. 외부 환경 영향 큼.</p>

<h3>3. 승진 한계</h3>
<p>지사장 이상 직급은 보통 본사·외국인이 차지. 한국인 시니어급에서 정체.</p>

<h3>4. 한국 정서·관행 충돌</h3>
<p>본사 미팅 새벽 시간대, 한국 명절 무시 등 문화 차이.</p>

<h2>🚀 외국계 입사 5단계</h2>
<h3>1. 영어 실력 확보</h3>
<p>회의와 문서를 영어로 할 수 있어야 함. 면접 영어 어려움.</p>

<h3>2. 링크드인 프로필 영문 정비</h3>
<p>외국계 헤드헌터는 링크드인에서 직접 컨택. 영문 프로필 + 키워드 최적화.</p>

<h3>3. Referral 활용</h3>
<p>외국계는 사내 추천 채용 비중 큼. 지인 통해 referral 받으면 면접 통과율 큼.</p>

<h3>4. 영어 면접 준비</h3>
<p>STAR 방식 (Situation, Task, Action, Result) + 영어 사례 10개 준비.</p>

<h3>5. 협상 — 적극적으로</h3>
<p>외국계는 협상이 매우 자유로움. 사이닝 보너스, 추가 RSU 등.</p>

<h2>📝 결론</h2>
<p>외국계 한국 지사는 <strong>영어 환경 + 글로벌 경력</strong>이 큰 가치입니다. 단, 한국 지사 시니어 직급의 한계도 명확. 4~5년 후 본사 이동 또는 다른 외국계로의 이직 발판으로 활용하면 최고의 커리어.</p>
<p>국내 회사의 평균 연봉은 <a href="/salary-db">회사별 연봉 데이터베이스</a>에서 비교 가능합니다.</p>
`.trim(),
 },

 {
 slug: "public-sector-vs-private",
 title: "공기업·공공기관 vs 사기업: 30대 후 진짜 격차 비교",
 description: "공기업 호봉제 안정성 vs 사기업 성과주의 - 연봉, 복지, 워라밸 솔직 비교.",
 category: "커리어",
 tags: ["공기업", "공공기관", "공무원", "사기업"],
 level: "중급" as const,
 publishedDate: "2026-04-12",
 views: 0,
 content: `
<p class="lead">"공기업 가면 평생 안정"은 진짜? 평균 급여는 대기업이 높고, <strong>공기업은 정년까지 다니기 쉬운 편</strong>입니다. 공기업 호봉제와 사기업 성과주의의 차이.</p>

<h2>📊 1인 평균 급여와 근속 (2025년)</h2>
<div class="bg-secondary/30 p-6 rounded-xl mt-6 border border-primary/10">
<table class="w-full text-sm">
<thead><tr><th>회사</th><th>평균 급여</th><th>평균 근속</th></tr></thead>
<tbody>
<tr><td><a href="/salary-db/kepco">한국전력</a></td><td>9,638만</td><td>15.9년</td></tr>
<tr><td><a href="/salary-db/korail">코레일</a></td><td>7,738만</td><td>15.9년</td></tr>
<tr><td><a href="/salary-db/hyundai">현대자동차</a></td><td>1.31억</td><td>15.8년</td></tr>
<tr><td><a href="/salary-db/samsung-electronics">삼성전자</a></td><td>1.58억</td><td>13.7년</td></tr>
</tbody>
</table>
<p class="mt-3 text-sm">공기업은 알리오 2025년 결산(정규직), 사기업은 사업보고서의 전 직원 평균입니다.</p>
</div>

<h2>🏢 공기업·공공기관의 진짜 장점</h2>
<h3>1. 안정성 — 평생 직장</h3>
<p>구조조정·해고 드묾. <strong>정년까지 다니는 직원이 많은 편</strong>.</p>

<h3>2. 호봉제 — 매년 자동 인상</h3>
<p>호봉 1년에 1단계, 매년 자동 상승. 60세 정년까지 누적 인상.</p>

<h3>3. 정년 60세 + 임금피크제</h3>
<p>주된 일자리 퇴직 평균 약 53세. 공기업은 60세까지 가능. 임금피크 적용해도 큰 차이.</p>

<h3>4. 복지 — 조직 규모 대비 매우 좋음</h3>
<ul>
<li>사내 어린이집·복지카드</li>
<li>휴양시설·숙박 지원</li>
<li>주택자금·학자금 무이자 대출</li>
<li>건강검진·종합검진 지원</li>
<li>경조사비·복지포인트 매년</li>
</ul>

<h3>5. 워라밸 — 정시 퇴근 문화</h3>
<p>대부분 정시 퇴근, 주말·공휴일 보장. 야근 거의 없음. 자녀 양육·취미·자기계발 시간 확보.</p>

<h2>⚠️ 공기업의 단점</h2>
<h3>1. 연봉 폭발적 상승 X</h3>
<p>위 표처럼 평균 급여는 대기업이 더 높음.</p>

<h3>2. 입사 매우 어려움</h3>
<p>NCS·면접 경쟁이 치열하고 준비 기간이 긴 편.</p>

<h3>3. 승진·이동 제한적</h3>
<p>호봉제로 큰 점프 X. 부서 이동·해외 파견 등 단조로움.</p>

<h3>4. 보수적 문화·관료주의</h3>
<p>의사결정 느림, 변화 거부. 새로운 시도 어려움.</p>

<h3>5. 외부 시장 가치 약함</h3>
<p>공기업 → 사기업 이직 어려움. 공기업 시스템 외부서 통용 X.</p>

<h3>6. 부수입·부업 제약</h3>
<p>공무원·일부 공기업은 부업 금지. 부수입 채널 제한.</p>

<h2>💼 라이프 스테이지별 적합성</h2>
<h3>안정·결혼 우선 30대</h3>
<p><strong>공기업 매우 추천</strong>. 자녀 양육·내집 마련 시기 경제적 안정. 평생 안정성.</p>

<h3>커리어 점프·창업 의지 30대</h3>
<p><strong>사기업 권장</strong>. 빠른 학습·승진·해외 경험. 향후 창업 발판.</p>

<h3>40대 후 안정화</h3>
<p>사기업 정체 시 공기업 경력 채용도 옵션. 단, 입사 어려움.</p>

<h2>📝 결론</h2>
<p>공기업 vs 사기업은 <strong>"가치관 선택"</strong>입니다. 안정·워라밸·평생 직장 = 공기업, 성장·연봉 점프·도전 = 사기업. 30대 격차에 흔들리지 말고 본인 라이프 스테이지·가치관에 맞춰 결정하세요.</p>
<p>공무원 봉급표와 사기업 연봉 비교는 <a href="/salary-db">회사별 연봉 데이터베이스</a>에서 가능합니다.</p>
`.trim(),
 },

 {
 slug: "industry-best-jobs-2026",
 title: "생산직·사무직 연봉 평균 2026 — 고졸 생산직, 경력별",
 description: "2025년 평균 연봉은 사무직 5,930만원, 생산직 5,058만원(고졸 4,888만원)입니다.",
 category: "커리어",
 tags: ["연봉 순위", "AI 엔지니어", "반도체 연봉", "고연봉 직군"],
 level: "중급" as const,
 publishedDate: "2026-04-08",
 views: 0,
 content: `
<p class="lead">2025년 상용직의 평균 연봉은 <strong>사무직 ${won(WORK["사무직"])}, 생산직 ${won(WORK["생산직"])}</strong>입니다(고용노동부). 고졸만 보면 생산직 <strong>${won(HIGH_SCHOOL_PAY_2025.production)}</strong>, 사무직 ${won(HIGH_SCHOOL_PAY_2025.office)}으로 비슷합니다.</p>

<h2>생산직·사무직 평균 연봉과 세후 월급</h2>
<table class="w-full text-sm">
<thead><tr><th>하는 일</th><th>평균 연봉</th><th>세후 월급</th><th>한 달 근무</th></tr></thead>
<tbody>
${OCCUPATION_PAY_2025.filter(([work]) => work !== "전문가").map(([work, pay, hours]) => row(work, strong(won(pay)), netMonth(pay), `${Math.round(hours)}시간`)).join("\n")}
</tbody>
</table>
<p>직원 5명 이상인 일터의 상용직을 조사한 값이고, 초과수당과 상여금이 들어 있습니다. 통계에는 생산직이라는 이름이 없어, 기계를 돌리거나 조립하는 사람을 생산직(버스·화물차 기사 포함), 용접이나 정비처럼 손기술로 일하는 사람을 기능원으로 적었습니다. 표의 세후는 모두 월급이고, ${NET_BASIS}으로 셈했습니다.</p>

<h2>고졸 생산직 연봉, 사무직보다 많을까</h2>
<table class="w-full text-sm">
<thead><tr><th>25~29세</th><th>생산직</th><th>사무직</th></tr></thead>
<tbody>
${LATE_TWENTIES_BY_WORK_2025.map(([schooling, production, office]) => row(schooling, annualCell(production), annualCell(office))).join("\n")}
</tbody>
</table>
<p>25~29세는 고졸, 전문대졸, 대졸 모두 생산직이 더 받았습니다(2025년). 차이는 대부분 초과수당입니다. 고졸 생산직은 한 달에 183시간, 고졸 사무직은 158시간을 일했고, 초과수당과 상여금을 뺀 월급은 생산직 249만원, 사무직 271만원으로 오히려 사무직이 많았습니다.</p>

<h2>경력별 생산직 연봉</h2>
<table class="w-full text-sm">
<thead><tr><th>경력</th><th>생산직</th><th>기능원</th><th>사무직</th></tr></thead>
<tbody>
${OCCUPATION_PAY_BY_CAREER_2025.map(([years, production, craft, office]) => row(years, annualCellStacked(production), annualCellStacked(craft), annualCellStacked(office))).join("\n")}
</tbody>
</table>
<p>지금 하는 일의 경력으로 나눈 2025년 평균입니다. 첫해에는 셋이 비슷하지만 10년이 넘으면 사무직이 생산직보다 1,216만원 많습니다. 1년 미만은 전년도 상여금이 거의 잡히지 않아 실제보다 낮습니다.</p>

<h2>큰 공장과 작은 공장의 생산직 연봉</h2>
<table class="w-full text-sm">
<thead><tr><th>단계</th><th>100~299명</th><th>300명 이상</th></tr></thead>
<tbody>
${GRADE_PAY_2024.production.map(([, , , , small, big], i) => row(PRODUCTION_STEPS[i], annualCell(small), annualCell(big))).join("\n")}
</tbody>
</table>
<p>고용노동부 임금직업포털의 2024년 추정치이고, 초과수당이 빠져 있어 위의 표와 바로 견줄 수 없습니다. 중소제조업 생산직의 평균 일급은 2026년 8월 12만 1,126원으로, 월 209시간이면 세전 약 316만원입니다(중소기업중앙회).</p>

<h2>생산직 연봉을 따로 공시한 회사</h2>
<table class="ms-fit-360 w-full text-sm">
<thead><tr><th>회사</th><th>생산직 평균</th><th class="min-[360px]:whitespace-nowrap">세후 월급</th></tr></thead>
<tbody>
${PRODUCTION_PAY_COMPANIES_2025.slice(0, PRODUCTION_ROWS).map(([name, href, , , pay]) => row(companyLink(name, href), oneLine(won(pay)), netMonth(pay))).join("\n")}
</tbody>
</table>
<p>2025년 <a href="${LINK.dart}" target="_blank" rel="noopener noreferrer">사업보고서</a>에 성과급을 넣은 생산직 평균을 따로 적었고 생산직이 300명 넘는 회사입니다. 모든 회사의 순위는 아닙니다. 현대자동차, 기아, 삼성전자, SK하이닉스는 따로 적지 않아 전 직원 평균만 알 수 있습니다.</p>

<h2>대기업 생산직 초봉</h2>
<ul>
<li><strong>한국항공우주산업(KAI)</strong>: 고졸 신입 약 7,000만원(<a href="${LINK.kaiHighSchool}" target="_blank" rel="noopener noreferrer">교육부 관계자</a>, 2026년 8월)</li>
<li><strong>현대자동차</strong>: 5,000만원 이상(세후 월 ${netMonth(5000)}부터)</li>
<li><strong>삼성전자, LG전자, LG에너지솔루션, 동국제강</strong>: 5,000만원대</li>
</ul>
<p>KAI는 성과급이 들었는지 기사에 없습니다. 나머지는 <a href="${LINK.productionEntry}" target="_blank" rel="noopener noreferrer">중앙일보</a>가 2025년 1월에 성과급을 빼고 견준 값입니다. 학력별 초봉은 <a href="/new-employee-2026">중소기업·중견기업·대기업 초봉</a>, 직급별 금액은 <a href="/guides/career-change-mid-level">직급별 연봉</a>에 있습니다.</p>
<p class="text-sm">기준일: 2026-12-26. 회사별 표와 출처는 맨 아래에 있습니다.</p>
`.trim(),
 },

 // ─────────────────────────────────────────────────
 // 부동산/대출 5편
 // ─────────────────────────────────────────────────
 {
 slug: "first-home-2026-strategy",
 title: "2026 내집 마련 로드맵: 종잣돈 1억으로 5억 아파트 사는 법",
 description: "디딤돌·보금자리·시중 대출 비교, 청약 가점, LTV/DSR 한도, 30대 내집 마련 5단계 실전 전략.",
 category: "부동산",
 tags: ["내집 마련", "주택담보대출", "디딤돌", "청약", "30대 부동산"],
 level: "중급" as const,
 modifiedDate: "2026-10-03",
 publishedDate: "2026-04-25",
 views: 0,
 content: `
<p class="lead">"5억 아파트, 1억 종잣돈으로 살 수 있다?" — 가능합니다. <strong>디딤돌 대출 + 보금자리론 + 시중 대출 조합 + 청약 활용</strong>이 핵심. 30대 내집 마련 5단계 실전 가이드.</p>

<h2>📋 종잣돈 + 대출 = 매수 가능액 공식</h2>
<div class="bg-secondary/30 p-6 rounded-xl mt-6 border border-primary/10">
<p><strong>매수 가능액 = 종잣돈 + 주택담보대출 + 신용대출(보조)</strong></p>
<ul>
<li>종잣돈 1억 + 주담대 3억(5억×60%) = 4억 확보</li>
<li>+ 신용대출 5,000만 = 4.5억 확보</li>
<li>+ 부모 증여(자녀 5천 비과세) = 5억 매수 가능</li>
</ul>
</div>

<h2>🏦 정부 지원 대출 vs 시중 대출 비교</h2>
<table class="w-full text-sm">
<thead><tr><th>구분</th><th>한도</th><th>금리</th><th>조건</th></tr></thead>
<tbody>
<tr><td>디딤돌 대출</td><td>2~3.2억</td><td>2.9~4.2%</td><td>부부 6천 이하, 전용 85㎡ 이하 5억 이하</td></tr>
<tr><td>보금자리론</td><td>~4.2억</td><td>고정금리</td><td>부부 7천 이하, 6억 이하</td></tr>
<tr><td>시중 주담대</td><td>~70%</td><td>4.3~6.6%</td><td>소득 무관</td></tr>
</tbody>
</table>
<p>디딤돌은 시중보다 1~2%p 낮은 금리. <strong>부부 7천 이하면 우선 검토</strong>.</p>

<h2>📊 DSR 40% — 한도의 진짜 제약</h2>
<p>주택담보대출 한도는 LTV(담보가치)와 DSR(소득) 두 가지로 결정. <strong>둘 중 작은 금액이 한도</strong>.</p>
<ul>
<li>LTV: 주택가격 × 40~70% (규제별)</li>
<li>DSR = 연 원리금 ÷ 연소득 × 100%. 원리금 한도를 계산한 뒤 금리·만기로 대출원금을 역산</li>
</ul>
<p>예: 연봉 5,000만 → DSR 40% × 5,000만 = 연 2,000만 원리금 → 30년 4% 금리 시 약 3.5억 한도.</p>

<h2>🚀 내집 마련 5단계</h2>

<h3>Step 1. 종잣돈 만들기 (3~5년)</h3>
<p>월 100만 적립 × 5년 + 연 5% = 약 6,800만. 추가로 ETF 적립 시 1억 가능.</p>
<ul>
<li>주택청약종합저축 매월 25만까지 인정</li>
<li>ISA로 비과세 자산 형성</li>
<li>적금 + ETF 병행</li>
</ul>

<h3>Step 2. 청약 가점 쌓기</h3>
<p>가점 65점 이상이면 서울 인기 단지 가능. 만 30세부터 무주택 가점 시작.</p>
<ul>
<li>무주택 기간 1년에 2점 (최대 32점)</li>
<li>부양가족 1인당 5점 (최대 35점)</li>
<li>청약통장 가입 기간 (최대 17점)</li>
</ul>

<h3>Step 3. 매수 시점 결정</h3>
<p>금리 + 가격 + 본인 자금 흐름의 3박자.</p>
<ul>
<li>금리 인하 시기에 매수가 유리</li>
<li>주택 가격 안정·소폭 하락 시점</li>
<li>본인 결혼·이직 등 라이프 변화 시기</li>
</ul>

<h3>Step 4. 대출 비교 + 신청</h3>
<p>토스·핀다·카카오뱅크 등 대출 비교 서비스로 한 번에 조회. 최소 5개 은행 비교.</p>

<h3>Step 5. 매수 후 자산 안정화</h3>
<p>매수 후 3년간은 보수적 자금 운용. 추가 투자보다 대출 상환 우선.</p>

<h2>💎 청약 vs 매수 — 어느 쪽?</h2>
<h3>청약 적합한 경우</h3>
<ul>
<li>청약 가점 65점+ (서울)</li>
<li>5억 이하 가격대 매수 가능</li>
<li>2~3년 기다릴 수 있음</li>
</ul>

<h3>매수 적합한 경우</h3>
<ul>
<li>가점 부족 + 매수 자금 충분</li>
<li>특정 학군·직장 위치 우선</li>
<li>가격 안정 시기 매수 기회</li>
</ul>

<h2>⚠️ 흔한 실수 5가지</h2>
<ul>
<li><strong>대출 한도 풀로 받기</strong>: DSR 40% 풀 대출하면 매월 부담 50%+. 30~35% 권장</li>
<li><strong>역세권 무리</strong>: 같은 가격이면 외곽 신축이 입지 더 좋을 수도</li>
<li><strong>1주택 양도세 비과세 미고려</strong>: 12억 한도 내 비과세, 규제지역은 거주 2년</li>
<li><strong>전세 끼고 갭투자</strong>: 깡통전세 위험. 본인 자가 우선</li>
<li><strong>관리비·세금 무시</strong>: 매월 관리비 + 연 재산세 + 종부세 누적 부담</li>
</ul>

<h2>📝 결론</h2>
<p>30대 내집 마련은 <strong>5단계 로드맵</strong>의 차분한 실행이 핵심. 무리한 대출 X, 정부 지원 대출 적극 활용 O. 5억 아파트, 1억 종잣돈으로 충분히 시작 가능합니다.</p>
<p>주택담보대출 한도와 월 상환액은 <a href="/home-loan">주택담보대출 계산기</a>에서 시뮬할 수 있습니다.</p>
`.trim(),
 },

 {
 slug: "loan-types-comparison-2026",
 title: "신용대출 vs 주담대 vs 마이너스통장: 어떤 대출이 유리한가?",
 description: "각 대출 상품 금리·한도·용도 비교. 1억 대출 시 30년 누적 이자 차이와 상황별 추천 조합.",
 category: "부동산",
 tags: ["신용대출", "주택담보대출", "마이너스통장", "대출 비교"],
 level: "중급" as const,
 publishedDate: "2026-04-20",
 views: 0,
 content: `
<p class="lead">대출 상품 종류는 5가지 이상. 잘못 고르면 30년 누적 이자가 5,000만원 차이 납니다. <strong>신용대출·주담대·마이너스통장·전세대출·카드론의 진짜 차이</strong>.</p>

<h2>📊 5가지 대출 상품 비교</h2>
<div class="bg-secondary/30 p-6 rounded-xl mt-6 border border-primary/10">
<table class="w-full text-sm">
<thead><tr><th>대출</th><th>금리</th><th>한도</th><th>기간</th><th>용도</th></tr></thead>
<tbody>
<tr><td>주담대</td><td>4~6.6%</td><td>주택가 40~70%</td><td>30년</td><td>주택 매수</td></tr>
<tr><td>전세대출</td><td>3.5~5%</td><td>전세금 80%</td><td>전세 기간</td><td>전세 보증금</td></tr>
<tr><td>신용대출</td><td>4.5~7%</td><td>연소득 이내</td><td>1~10년</td><td>자유</td></tr>
<tr><td>마이너스통장</td><td>5~8%</td><td>연소득 이내</td><td>1년 자동연장</td><td>일시 자금</td></tr>
<tr><td>카드론</td><td>10~20%</td><td>카드 한도</td><td>1~5년</td><td>긴급</td></tr>
</tbody>
</table>
</div>

<h2>🏆 1억 대출 30년 누적 이자 비교</h2>
<p>같은 1억을 빌려도 상품에 따라 30년 후 누적 이자 차이가 큽니다.</p>
<ul>
<li><strong>주담대 4%</strong>: 월 477,000원 × 360개월 = 총 1.72억 (이자 7,200만)</li>
<li><strong>신용대출 6%</strong>: 월 600,000원 × 360개월 = 총 2.16억 (이자 1.16억)</li>
<li><strong>마이너스통장 7%</strong>: 매년 700만 이자만 = 30년 누적 2.1억 (원금 안 갚음)</li>
<li><strong>카드론 15%</strong>: 매년 1,500만 이자만 = 30년 누적 4.5억</li>
</ul>

<h2>💡 상황별 추천 조합</h2>

<h3>상황 1: 주택 매수 (1주택)</h3>
<p><strong>주담대 우선</strong>. LTV 60% + DSR 40% 내에서 최대 활용. 추가 자금 부족 시:</p>
<ul>
<li>+ 신용대출 (DSR 합산 40% 내)</li>
<li>+ 부모 증여 (자녀 5천 비과세)</li>
<li>마이너스통장은 일시 자금만</li>
</ul>

<h3>상황 2: 전세 시작</h3>
<p><strong>전세자금대출 적극</strong>. 보통 80% 한도, 금리 주담대와 비슷. 청년 전세대출(버팀목) 우대.</p>

<h3>상황 3: 결혼·이사 일시 자금</h3>
<p><strong>마이너스통장 또는 신용대출</strong>. 1~2년 단기면 마이너스통장 (사용한 만큼만 이자), 3년+ 장기면 신용대출 (분할 상환).</p>

<h3>상황 4: 사업 자금</h3>
<p><strong>중소기업·소상공인 대출</strong>. 시중 대출보다 1~2%p 낮음. 신용보증재단 활용.</p>

<h3>상황 5: 긴급 자금 (한 달 이내)</h3>
<p><strong>마이너스통장</strong>. 한도 미리 만들어두면 즉시 사용. <strong>카드론은 절대 X</strong> (금리 10%+).</p>

<h2>🚀 대출 받기 전 체크</h2>
<ol>
<li><strong>본인 신용점수 확인</strong>: 토스·뱅크샐러드. 850점+ 이면 우대 금리</li>
<li><strong>DSR 한도 계산</strong>: 연소득 × 40% = 연 원리금 한도</li>
<li><strong>5개 이상 은행 비교</strong>: 토스·핀다·카카오뱅크 비교 서비스 1회 조회로 끝</li>
<li><strong>중도상환수수료 확인</strong>: 일찍 갚으면 페널티. 보통 0.5~1%</li>
<li><strong>금리 변동 vs 고정</strong>: 금리 상승기엔 고정, 하락기엔 변동</li>
</ol>

<h2>⚠️ 대출의 함정</h2>
<ul>
<li><strong>여러 곳 동시 대출 = 신용점수 하락</strong>: 단순 조회는 무관</li>
<li><strong>대환대출 환상</strong>: 갈아타도 수수료·중도상환 부담 있음. 0.5%p+ 차이날 때만</li>
<li><strong>마이너스통장 무한 사용</strong>: 1년 한도 자동연장이지만 신용 영향 큼</li>
<li><strong>저축은행·캐피탈</strong>: 시중은행 거절 시 가는 곳. 금리 8~15% 매우 높음</li>
<li><strong>대부업체</strong>: 절대 금지. 법정 최고금리 20%, 연체·신용 하락 위험</li>
</ul>

<h2>📝 결론</h2>
<p>대출은 빌리는 순간이 아니라 <strong>30년 후 누적 부담</strong>으로 봐야 합니다. 같은 1억도 상품에 따라 5,000만원+ 차이. 본인 상황에 맞는 상품 + 5개 은행 비교 + DSR 한도 내 활용이 핵심입니다.</p>
<p>본인의 대출 한도와 월 상환액은 <a href="/home-loan">주택담보대출 계산기</a>에서 즉시 확인하세요.</p>
`.trim(),
 },

 {
 slug: "jeonse-vs-monthly-rent-2026",
 title: "전세 vs 월세 2026: 금리·집값 변동 시대 진짜 유리한 선택",
 description: "전세대출 금리 4%, 월세 5%, 보증금 1억 차이 시뮬. 2026년 부동산 시장 환경에서 어느 쪽이 유리한가.",
 category: "부동산",
 tags: ["전세", "월세", "전세대출", "주거 비용"],
 level: "중급" as const,
 publishedDate: "2026-04-15",
 views: 0,
 content: `
<p class="lead">"전세 vs 월세 어느 쪽이 유리?"는 단순 계산이 아닙니다. <strong>금리·보증금·기회비용·라이프 스테이지</strong> 4가지를 종합해야 합니다. 2026년 환경에서 솔직하게 비교.</p>

<h2>📊 단순 비용 계산 — 전세 1.5억 vs 월세 60만</h2>
<div class="bg-secondary/30 p-6 rounded-xl mt-6 border border-primary/10">
<h3>케이스 A: 전세 1.5억 (자기자본 5천만 + 전세대출 1억, 금리 4%)</h3>
<ul>
<li>월 이자: 1억 × 4% ÷ 12 = 약 33만</li>
<li>자기자본 기회비용: 5천만 × 5% ÷ 12 = 약 21만</li>
<li><strong>월 실비용: 약 54만</strong></li>
</ul>
<h3>케이스 B: 월세 보증금 5천 + 월세 60만</h3>
<ul>
<li>월세: 60만</li>
<li>보증금 기회비용: 5천만 × 5% ÷ 12 = 약 21만</li>
<li><strong>월 실비용: 약 81만</strong></li>
</ul>
<p class="mt-3"><strong>차이: 월 약 27만 = 연 324만 = 2년 약 650만</strong> (전세 유리)</p>
</div>

<h2>💰 그래도 월세가 유리한 경우</h2>
<h3>1. 자기자본이 부족한 경우</h3>
<p>전세대출 한도(80%)도 부족할 수 있음. 신용·소득 기준 미달 시 월세가 답.</p>

<h3>2. 단기 거주 (1~2년)</h3>
<p>이사 비용·복비를 고려하면 단기는 월세가 효율적. 전세는 만기 보증금 회수 리스크.</p>

<h3>3. 깡통전세 위험 지역</h3>
<p>전세금이 매매가의 80%+ 인 곳은 매우 위험. 안전한 월세가 답.</p>

<h3>4. 자유 이동 원함</h3>
<p>이직·결혼·해외 등 변화 가능성 크면 월세 유연성이 가치 있음.</p>

<h3>5. 월세 세액공제 활용</h3>
<p>총급여 8천 이하 무주택자, 월세 15~17% 세액공제 (한도 1,000만, 2027년 1,400만).</p>

<h2>🏠 전세가 유리한 경우</h2>
<h3>1. 2년+ 거주 가능</h3>
<p>전세는 보통 2년 만기, 갱신 시 5% 이내 인상. 안정적 거주.</p>

<h3>2. 자기자본 충분 + 전세대출 가능</h3>
<p>월세보다 월 비용 작음. 보증금 만기 시 회수.</p>

<h3>3. 전세금 보증보험 가입 가능</h3>
<p>HUG·SGI 보증으로 깡통전세 위험 헤지.</p>

<h3>4. 향후 매수 자금 모으는 단계</h3>
<p>월세는 영원한 비용. 전세는 보증금이 자산으로 남아 매수 발판.</p>

<h2>⚠️ 깡통전세 — 절대 피하기</h2>
<p><strong>깡통전세</strong>: 전세금이 매매가에 가까워 집주인 부도 시 전세금 회수 불가능.</p>
<ul>
<li>전세금 ÷ 매매가 × 100 = <strong>전세가율</strong>. 80%+ 위험, 90%+ 매우 위험</li>
<li>등기부등본 확인 필수: 근저당·압류 있는지</li>
<li>HUG 전세보증보험 가입 가능 여부 확인 (가입 안 되면 위험 신호)</li>
<li>임대인 신원 확인 (개인·법인·신탁 등기 차이)</li>
</ul>

<h2>🎯 라이프 스테이지별 추천</h2>
<h3>20대 후반 사회초년생</h3>
<p><strong>월세</strong>. 자기자본 부족, 이직·이동 가능성 큼. 월세 세액공제 활용.</p>

<h3>30대 초반 (자가 매수 전)</h3>
<p><strong>전세 우선</strong>. 자기자본 모으면서 매수 시기 결정. 안전한 지역만.</p>

<h3>30대 중반 (결혼 후)</h3>
<p><strong>자가 매수</strong>. 월세·전세보다 자가 자산 형성. 단, 무리한 대출 X.</p>

<h3>40대 자산 안정화</h3>
<p><strong>자가 + 투자</strong>. 자가 1채 + 여유 자금 ETF·예금.</p>

<h2>💎 절세 활용</h2>
<ul>
<li><strong>월세 세액공제</strong>: 총급여 8,000만원 이하 무주택자, 월세 15~17% (2027년 한도 1,400만)</li>
<li><strong>전세대출 원리금 상환액 공제</strong>: 무주택 세대주, 전세대출 원리금 상환액의 40% 공제 (한도 400만)</li>
<li><strong>월세 카드 결제</strong>: 월세 세액공제와 중복 불가</li>
</ul>

<h2>📝 결론</h2>
<p>전세 vs 월세 단순 비교는 무의미합니다. <strong>본인 자기자본·거주 기간·라이프 변화 가능성·지역 안전성</strong>을 종합해 결정. 월세 세액공제·전세보증보험 같은 절세·안전 장치는 무조건 활용하세요.</p>
<p>전세대출 vs 시중 주담대 비교는 <a href="/home-loan">주택담보대출 계산기</a>에서 가능합니다.</p>
`.trim(),
 },

 {
 slug: "auto-loan-vs-lease-2026",
 title: "자동차 할부 vs 리스 vs 일시불: 30대 자동차 구매 전략",
 description: "차량 5천만 기준 할부·리스·일시불 3년 누적 비용 비교. 회사 운영자·개인사업자별 추천.",
 category: "기초",
 tags: ["자동차 할부", "자동차 리스", "차량 구매", "캐피탈"],
 level: "초급" as const,
 modifiedDate: "2026-10-03",
 publishedDate: "2026-04-10",
 views: 0,
 content: `
<p class="lead">"5천만원 차, 할부로 살까 리스 할까 일시불 할까?" — 정답은 본인 직업과 차량 사용 패턴에 따라 다릅니다. <strong>3년 누적 비용과 절세 효과</strong>를 솔직히 비교.</p>

<h2>📊 5,000만 차량 3년 비용 비교</h2>
<div class="bg-secondary/30 p-6 rounded-xl mt-6 border border-primary/10">
<table class="w-full text-sm">
<thead><tr><th>구분</th><th>3년 누적 비용</th><th>잔존가치</th><th>실비용</th></tr></thead>
<tbody>
<tr><td>일시불 5,000만</td><td>5,000만</td><td>3,000만</td><td>2,000만</td></tr>
<tr><td>할부 (3년, 6%)</td><td>약 5,476만</td><td>3,000만</td><td>약 2,476만</td></tr>
<tr><td>운용리스 (월 90만)</td><td>3,240만</td><td>0 (반납)</td><td>3,240만</td></tr>
<tr><td>운용리스 + 인수</td><td>3,240만 + 인수가 3천</td><td>3,000만</td><td>3,240만</td></tr>
</tbody>
</table>
</div>
<p>계산 예입니다. 3년 뒤 매도가와 리스 인수가를 모두 3,000만원으로 놓았고, 취득세와 보험료는 뺐습니다. 받은 견적서의 값으로 바꿔 비교하세요.</p>

<h2>💰 일시불의 진짜 장단점</h2>
<h3>장점</h3>
<ul>
<li>이자 비용 0</li>
<li>매월 부담 없음, 자금 흐름 자유</li>
<li>매도 시 잔존가치 본인 소유</li>
</ul>
<h3>단점</h3>
<ul>
<li>5,000만 일시 지출 → 다른 투자 기회비용</li>
<li>5,000만 × 5% (ETF 기대수익) ÷ 12 = 월 21만 기회비용</li>
</ul>

<h2>💎 할부의 진짜 장단점</h2>
<h3>장점</h3>
<ul>
<li>자금 흐름 분산 → 다른 투자 가능</li>
<li>차량 본인 소유 → 매도·개조 자유</li>
<li>3년 후 잔존가치 본인 것</li>
</ul>
<h3>단점</h3>
<ul>
<li>이자 비용 누적 (3년 약 476만)</li>
<li>금리 변동 시 부담 증가</li>
<li>중도상환수수료</li>
</ul>

<h2>🚗 리스의 진짜 장단점</h2>
<h3>장점</h3>
<ul>
<li>월 부담 명확 (90만)</li>
<li>3년마다 새 차로 교체 가능</li>
<li>차량 등록·세금·정비 일부 포함</li>
<li><strong>법인·사업자: 월세 비용 처리 → 절세 효과</strong></li>
</ul>
<h3>단점</h3>
<ul>
<li>3년 후 잔존가치 0 (본인 것 아님)</li>
<li>주행거리 제한 (보통 2만km/년)</li>
<li>사고 시 중도해지 패널티 큼</li>
<li>총 비용은 일시불·할부보다 큼</li>
</ul>

<h2>🎯 직업·상황별 추천</h2>

<h3>일반 직장인 (개인 자가용)</h3>
<p><strong>할부 또는 일시불</strong>. 리스는 절세 효과 없어 손해. 5,000만 일시불 어려우면 할부 (3년·이자 6% 이하).</p>

<h3>개인사업자·프리랜서</h3>
<p><strong>리스 적극 검토</strong>. 차량 비용 일부 사업 비용 처리 가능 → 절세. 단, 사업 사용 비율 입증 필요.</p>

<h3>법인 임원·법인차량</h3>
<p><strong>리스 권장</strong>. 회사 명의 리스 + 본인 사용. 절세 + 부담 분산.</p>

<h3>3년마다 새 차 원하는 경우</h3>
<p><strong>리스</strong>. 매번 매도·구매 번거로움 없이 새 차.</p>

<h3>차량 1대 오래 쓸 경우</h3>
<p><strong>일시불 또는 할부</strong>. 5년+ 사용 시 가장 경제적.</p>

<h2>⚠️ 흔한 함정</h2>
<ul>
<li><strong>딜러 권유 무이자 할부</strong>: 차값 협상 못 했을 가능성. 차값 협상 후 할부 결정</li>
<li><strong>리스 잔가형</strong>: 만기 잔가 기준이 매도가보다 높으면 인수 X. 반납이 나음</li>
<li><strong>할부 12개월</strong>: 너무 짧으면 월 부담 큼. 36개월이 보통</li>
<li><strong>중고차 일시불</strong>: 큰 돈 한 번에 → 다른 비상금 부족 가능. 부분 할부 검토</li>
<li><strong>법인차량 사적 사용</strong>: 비용 처리 100% 안 됨. 사용 일지 필수</li>
</ul>

<h2>📝 결론</h2>
<p>자동차 구매 전략은 <strong>본인 직업과 사용 패턴</strong>에 달렸습니다. 일반 직장인은 할부·일시불이 효율, 사업자·법인은 리스가 절세 효과 큽니다. 3가지 옵션의 3년 누적 비용을 미리 시뮬해서 결정하세요.</p>
<p>자동차 할부 월 납부액은 <a href="/car-loan">자동차 할부 계산기</a>에서 즉시 시뮬할 수 있습니다.</p>
`.trim(),
 },

 {
 slug: "rent-deposit-protection",
 title: "전세 보증금 안전하게 지키는 7가지 체크리스트 (2026)",
 description: "전세사기 1조원 시대 - 등기부등본 확인, HUG 보증보험, 임대차 신고제, 깡통전세 자가진단법.",
 category: "부동산",
 tags: ["전세사기", "전세 보증금", "HUG 보증", "등기부등본"],
 level: "초급" as const,
 publishedDate: "2026-04-05",
 views: 0,
 content: `
<p class="lead">전세사기 피해액이 1조원을 넘었습니다. 본인이 직접 확인하지 않으면 보증금 1.5억을 날릴 수 있습니다. <strong>임대차 계약 전 7가지 체크리스트</strong>를 반드시 따라하세요.</p>

<h2>🚨 전세사기 유형 5가지</h2>
<ol>
<li><strong>깡통전세</strong>: 전세금 > 매매가. 집주인 부도 시 회수 불가</li>
<li><strong>이중 계약</strong>: 한 집을 여러 사람과 계약</li>
<li><strong>위장 임대인</strong>: 실제 소유자 X, 신탁회사 등기 무시</li>
<li><strong>대출 미상환</strong>: 근저당 큰 집을 새 임차인에게 임대</li>
<li><strong>법인 임대인</strong>: 법인 부도 시 보증금 환수 어려움</li>
</ol>

<h2>✅ 7가지 체크리스트</h2>

<h3>1. 등기부등본 확인 (가장 중요)</h3>
<p>대법원 인터넷등기소(<a href="https://www.iros.go.kr">iros.go.kr</a>)에서 700원에 열람. 다음을 확인:</p>
<ul>
<li><strong>소유자</strong>: 임대인 본인 소유인지 (신탁등기·법인 등기 주의)</li>
<li><strong>근저당권</strong>: 합계 + 전세금 ≤ 매매가의 80% 안전</li>
<li><strong>가압류·압류·경매</strong>: 있으면 절대 X</li>
<li><strong>전세권·임차권</strong>: 다른 임차인 있는지</li>
</ul>

<h3>2. 전세가율 80% 이하 확인</h3>
<p>매매가 대비 전세금 비율. 80% 초과 시 깡통전세 위험.</p>
<div class="bg-secondary/30 p-6 rounded-xl mt-6 border border-primary/10">
<p>예: 매매가 3억 아파트, 전세 2.5억 → 전세가율 83% → <strong>위험</strong></p>
<p>전세 2억 → 전세가율 67% → <strong>안전</strong></p>
</div>

<h3>3. HUG 전세보증보험 가입</h3>
<p>HUG(주택도시보증공사) 또는 SGI(서울보증) 가입. 보증금 회수 보증.</p>
<ul>
<li>보증료: 보증금의 약 0.1~0.2% (1.5억 시 약 15~30만원)</li>
<li>가입 거절되면 그 집은 안전하지 않다는 신호 → 계약 X</li>
<li>가입 시 보증금 100% 환수 보장 (집주인 부도 시 HUG가 대신 지급)</li>
</ul>

<h3>4. 임대차 신고제 활용</h3>
<p>2021년부터 의무. 계약 후 30일 이내 임대차 신고. 신고하면 확정일자 자동 부여 → 보증금 우선변제권 요건.</p>

<h3>5. 임대인 신원 확인</h3>
<ul>
<li>등기부등본 소유자 = 계약 임대인 일치</li>
<li>주민등록증·신분증 확인</li>
<li>법인이면 법인 등기·대표 신원 추가 확인</li>
<li>대리인 계약은 위임장·인감증명서 필수</li>
</ul>

<h3>6. 입주 당일 전입신고 + 확정일자</h3>
<p>전입신고와 확정일자가 동시에 있어야 보증금 우선변제권 보장.</p>
<ul>
<li>전입신고: 정부24 또는 동주민센터</li>
<li>확정일자: 임대차 신고 시 자동 부여 (또는 동주민센터)</li>
<li>소액 보증금은 서울 최대 5,500만까지 최우선변제</li>
</ul>

<h3>7. 계약서 보관 + 사진 증거</h3>
<ul>
<li>계약서 원본·복사본 분리 보관</li>
<li>입주 시 집 상태 사진·동영상 (만기 시 분쟁 방지)</li>
<li>임대인과 주고받은 메시지 캡처</li>
<li>중도금·잔금 송금 명세 보관</li>
</ul>

<h2>🚨 깡통전세 자가진단</h2>
<div class="bg-card p-6 rounded-xl border border-border shadow-sm">
<p><strong>다음 중 하나라도 해당되면 위험:</strong></p>
<ul>
<li>전세가율 80% 초과</li>
<li>등기부등본 근저당 + 전세금 > 매매가의 80%</li>
<li>HUG 보증 가입 거절</li>
<li>임대인이 법인 또는 신탁 등기</li>
<li>같은 건물·동·라인에 전세사기 사건</li>
<li>임대인이 즉답 회피 (등기부 보여달라 요청 시)</li>
<li>주변 시세 대비 전세가 너무 저렴</li>
</ul>
</div>

<h2>⚠️ 전세사기 발생 시 대응</h2>
<ol>
<li><strong>즉시 등기부등본 확인</strong>: 변동 있는지</li>
<li><strong>HUG 또는 SGI 보증보험 청구</strong>: 가입돼 있으면 회수 가능</li>
<li><strong>임차권 등기 명령</strong>: 법원 신청, 보증금 우선변제권 유지</li>
<li><strong>경매 신청</strong>: 집주인 부도 시 본인이 경매 신청 가능</li>
<li><strong>전세사기 피해자 지원</strong>: 정부 특별법 활용 (긴급 자금 대출, 우선매수권)</li>
</ol>

<h2>📝 결론</h2>
<p>전세 보증금은 본인이 평생 모은 돈입니다. 7가지 체크리스트는 <strong>30분이면 충분</strong>합니다. 30분 안 들이고 1.5억을 날리는 사례가 매월 발생합니다. 임대차 계약 전 반드시 확인하세요.</p>
<p>전세대출 시뮬은 <a href="/home-loan">주택담보대출 계산기</a>에서, 전세 vs 월세 비교는 <a href="/guides/jeonse-vs-monthly-rent-2026">전세 vs 월세 가이드</a>를 참고하세요.</p>
`.trim(),
 },
];
