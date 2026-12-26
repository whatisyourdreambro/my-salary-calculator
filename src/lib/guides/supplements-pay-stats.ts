// src/lib/guides/supplements-pay-stats.ts
//
// 규모·직급·일의 종류별 연봉 세 편의 광고 아래 보강 (2026-12-26) — 본문에 싣지 못한 긴 표, 자주 묻는 질문, 출처.
//   big-corp-vs-mid-2026(대기업·중견기업·중소기업) · career-change-mid-level(직급별) · industry-best-jobs-2026(생산직·사무직)
// 표의 숫자는 src/data/payStats2026.ts, 세후 월급은 현행 요율에서 나온다. 광고 아래에만 나오므로 길이가 광고 위치를 바꾸지 않는다.
// ★ 한국노동연구원 자료(상업적 이용금지·변경금지)와 잡코리아 리포트는 표로 옮기지 않는다 — 필요한 숫자만 출처와 함께 문장에 적는다.
import {
  BANK_GRADE_MIDDLE_2025,
  BANK_GRADE_PAY_2025,
  COMPANY_GRADE_REPORTS_2025,
  COMPANY_MONTHLY_2024 as SIZE,
  COMPANY_MONTHLY_BY_SERVICE_2024,
  EXEC_PAY_1000_PLUS_2025,
  EXEC_PAY_BY_EMPLOYEES_2025,
  EXEC_PAY_TOP_2025,
  FILING_PAY_1000_PLUS_2025,
  FILING_PAY_BY_EMPLOYEES_2025,
  FILING_PRODUCTION_PAY_2025,
  GRADE_PAY_2024,
  HIGH_SCHOOL_PAY_2025,
  INDUSTRY_SIZE_PAY_2025,
  JOBKOREA_COMPANY_PAY,
  JOBKOREA_PAY_BY_YEARS,
  LATE_TWENTIES_BY_WORK_2025,
  MAKER_WHOLE_STAFF_PAY_2025,
  MONTHLY_BANDS_2026H1,
  OCCUPATION_PAY_2025,
  OCCUPATION_PAY_BY_CAREER_2025,
  OFFICE_GRADE_BY_SERVICE_2024,
  PAY_STAT_LINKS as LINK,
  PRODUCTION_GRADE_BY_SCHOOLING_2024,
  PRODUCTION_PAY_COMPANIES_2025,
  SME_DAILY_WAGE_2026,
  SME_GRADE_SURVEY_2022,
  WORKPLACE_SIZE_PAY_2025,
  WORKPLACE_UNDER_300_PAY_2025,
} from "@/data/payStats2026";
import { GRADE_NAMES, NET_BASIS, PRODUCTION_ROWS, annualCell, annualCellOneLine, bareCell, companyLink, monthCell, netMonth, row, strong, won, wonShort } from "@/lib/payStatsText";

const out = (href: string, text: string) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>`;
const pct = (value: number) => `${value.toFixed(1)}%`;
/** 업종별 연봉 순위 링크 — 이름은 업종 순위 쪽의 제목에서 쓰는 말 */
const industries = (...items: readonly (readonly [id: string, name: string])[]) =>
  items.map(([id, name]) => `<a href="/salary-db/listed/industry/${id}">${name}</a>`).join(", ");
/** 일급(8시간)을 주휴를 넣은 월 209시간으로 — 만원 */
const dailyToMonth = (day: number) => Math.round(((day / 8) * 209) / 10_000);
const OFFICE = GRADE_PAY_2024.office;
/** '5년차'가 들어 있는 줄 — 4~6년차 */
const FIFTH_YEAR = JOBKOREA_PAY_BY_YEARS[2];
const PAY = Object.fromEntries(OCCUPATION_PAY_2025.map(([work, pay]) => [work, pay])) as Record<(typeof OCCUPATION_PAY_2025)[number][0], number>;
const wholeStaff = (company: string) => MAKER_WHOLE_STAFF_PAY_2025.find(([name]) => name === company)![2];

// ── 대기업·중견기업·중소기업 평균 연봉 ─────────────────────────
const sizeSupplement = `
<h2>직원 수로 나눈 평균 연봉 (2025년)</h2>
<table class="w-full text-sm">
<thead><tr><th>일터의 직원 수</th><th>평균 연봉</th><th>세후 월급</th></tr></thead>
<tbody>
${WORKPLACE_SIZE_PAY_2025.map(([size, pay]) => row(size, strong(won(pay)), netMonth(pay))).join("\n")}
</tbody>
</table>
<p>고용노동부 사업체노동력조사의 2025년 월평균에 12를 곱했습니다. 상용직(계약 기간이 없거나 1년 이상인 사람)만 세고 초과수당과 상여금을 더한 값입니다. 직원 수는 회사 전체가 아니라 일터 한 곳의 상용직 수라, 대기업의 작은 지점은 작은 일터로 들어갑니다.</p>

<h2>업종별 대기업·중소기업 연봉 차이</h2>
<table class="w-full text-sm">
<thead><tr><th>업종</th><th>300명 미만</th><th>300명 이상</th><th>비율</th></tr></thead>
<tbody>
${INDUSTRY_SIZE_PAY_2025.map(([industry, small, big, ratio]) => row(industry, annualCell(small), annualCell(big), `${Math.round(ratio)}%`)).join("\n")}
</tbody>
</table>
<p>같은 2025년 조사를 업종으로 나눈 값입니다. 비율은 300명 이상인 일터의 연봉을 100%로 놓았을 때 300명 미만 일터의 연봉입니다. 전기·가스업은 거의 같고, 제조업과 병원·복지는 절반쯤입니다. 시설관리·파견은 작은 일터가 더 높습니다.</p>

<h2>같은 회사에 오래 다닐수록</h2>
<table class="w-full text-sm">
<thead><tr><th>근속</th><th>대기업</th><th>중소기업</th></tr></thead>
<tbody>
${COMPANY_MONTHLY_BY_SERVICE_2024.map(([years, big, , small]) => row(years, monthCell(big), monthCell(small))).join("\n")}
</tbody>
</table>
<p>2024년 12월의 월평균이고, 근속은 지금 회사에서 일한 기간입니다(국가데이터처). 다른 회사에서 일한 경력은 들어 있지 않습니다. 대기업에는 중견기업도 들어 있습니다.</p>

<h2>남자와 여자의 평균 월급</h2>
<table class="w-full text-sm">
<thead><tr><th>회사</th><th>남자</th><th>여자</th></tr></thead>
<tbody>
${row("대기업", monthCell(SIZE.big.men), monthCell(SIZE.big.women))}
${row("중소기업", monthCell(SIZE.small.men), monthCell(SIZE.small.women))}
</tbody>
</table>
<p>2024년 12월의 월평균입니다(국가데이터처). 나이, 근속, 일하는 시간의 차이를 고르게 맞춘 값이 아닙니다.</p>

<h2>사업보고서를 낸 회사의 평균 연봉</h2>
<table class="w-full text-sm">
<thead><tr><th>회사 직원 수</th><th>회사</th><th>가운데 값</th><th>세후 월급</th></tr></thead>
<tbody>
${FILING_PAY_BY_EMPLOYEES_2025.map(([size, companies, pay]) => row(size, `${companies.toLocaleString("ko-KR")}곳`, strong(won(pay)), netMonth(pay))).join("\n")}
</tbody>
</table>
<p>회사가 2025년 사업보고서에 적은 직원 1인 평균 급여를 줄 세운 가운데 값입니다. 상장회사처럼 보고서를 내는 회사만 있어서 작은 회사의 값은 중소기업 전체 평균보다 높습니다. 직원 1,000명 이상인 ${FILING_PAY_1000_PLUS_2025.companies}곳 가운데 ${FILING_PAY_1000_PLUS_2025.at100M}곳은 평균이 1억원 이상입니다. 회사 이름은 <a href="/salary-db/ranking">대기업 연봉 순위</a>에서 볼 수 있습니다.</p>

<h2>내 연봉과 견주기</h2>
<ul>
<li><a href="/fun/salary-rank">내 연봉 순위 계산기</a>: 내 연봉이 위에서 몇 퍼센트인지 봅니다</li>
<li><a href="/new-employee-salary-2026">회사별 신입 초봉</a>: 대기업과 공공기관이 얼마부터 시작하는지 봅니다</li>
<li>업종별 연봉 순위: ${industries(["semiconductor", "반도체"], ["automotive", "자동차 부품"], ["bank", "은행"], ["construction", "건설사"], ["it-software", "IT 기업"], ["pharma-bio", "제약회사"])}</li>
</ul>

<h2>자주 묻는 질문</h2>
<ul>
<li><strong>Q. 중소기업 평균 연봉은 얼마인가요?</strong> — 2024년 12월 월평균은 ${won(SIZE.small.mean)}이고 12를 곱하면 ${won(SIZE.small.mean * 12)}입니다(국가데이터처). 상용직만 센 2025년 평균은 직원 300명 미만 일터에서 ${won(WORKPLACE_UNDER_300_PAY_2025)}입니다(고용노동부).</li>
<li><strong>Q. 중견기업 평균 연봉은 얼마인가요?</strong> — 잡코리아가 2026년 11월에 낸 자료에서 ${won(JOBKOREA_COMPANY_PAY.mid.mean)}입니다. 같은 자료에서 대기업은 ${won(JOBKOREA_COMPANY_PAY.big.mean)}, 중소기업은 ${won(JOBKOREA_COMPANY_PAY.small.mean)}입니다.</li>
<li><strong>Q. 대기업 평균 연봉은 얼마인가요?</strong> — 2024년 12월 월평균 ${won(SIZE.big.mean)}에 12를 곱하면 ${won(SIZE.big.mean * 12)}입니다(국가데이터처). 2025년 사업보고서에서는 직원 1,000명 이상인 회사 ${FILING_PAY_1000_PLUS_2025.companies}곳의 가운데 값이 ${won(FILING_PAY_1000_PLUS_2025.median)}입니다.</li>
<li><strong>Q. 중소기업 5년차 연봉은 얼마인가요?</strong> — 잡코리아 이력서 자료(2026년 11월)에서 중소기업 ${FIFTH_YEAR[0]} 평균은 ${won(FIFTH_YEAR[3])}입니다. 중견기업은 ${won(FIFTH_YEAR[2])}, 대기업은 ${won(FIFTH_YEAR[1])}입니다.</li>
<li><strong>Q. 중견기업은 대기업인가요?</strong> — 중소기업 기준을 넘었지만 상호출자제한 기업집단에는 들지 않는 회사입니다. 국가데이터처 통계에서는 대기업으로 셉니다.</li>
<li><strong>Q. 통계마다 금액이 왜 다른가요?</strong> — 세는 사람이 다릅니다. 국가데이터처는 시간제까지 모든 일자리를 세고, 고용노동부의 위 조사는 상용직만 셉니다. 잡코리아는 그곳에 모인 회사와 이력서의 평균이라 나라 전체를 대표하지 않습니다.</li>
</ul>

<h2>출처</h2>
<ul>
<li>국가데이터처 ${out(LINK.mods, "2024년 임금근로일자리 소득 결과")}(2026-02-23 발표, 2024년 12월 기준). 다음 발표는 2027년 2월 예정입니다</li>
<li>고용노동부 ${out(LINK.workplace, "사업체노동력조사")}(2025년 1~12월 평균)</li>
<li>잡코리아 ${out(LINK.jobkorea, "2027 연봉 벤치마크 리포트")}(2026-11-05 공개). 어느 해 연봉인지, 회사가 몇 곳인지, 크기를 어떻게 나눴는지는 리포트에 적혀 있지 않습니다</li>
<li>중소벤처기업연구원의 임금 격차 분석(${out(LINK.kosi, "베이비뉴스 2026-06-09")}) · 중소벤처기업부 ${out(LINK.sme, "중소기업기본통계")}(2024년)</li>
<li>${out(LINK.dart, "금융감독원 전자공시")}의 2025년 사업보고서. 가운데 값은 머니샐러리가 셈했습니다</li>
</ul>
<p>모두 2026년 12월 26일에 확인했습니다. 세후 월급은 ${NET_BASIS}으로 셈한 머니샐러리의 계산입니다.</p>
`;

// ── 직급별 연봉 ───────────────────────────────────────────────
/** 직급별 표가 있는 회사 쪽 — '삼성전자 직급별 연봉'처럼 회사 이름으로 찾는 사람에게 */
const GRADE_TABLE_COMPANIES = [
  ["삼성전자", "samsung-electronics"],
  ["SK하이닉스", "sk-hynix"],
  ["현대자동차", "hyundai"],
  ["LG전자", "lgelectronics"],
  ["LG화학", "lg-chem"],
  ["하나은행", "hana-bank"],
  ["신한은행", "shinhan-bank"],
  ["KB국민은행", "kb-bank"],
  ["우리은행", "woori-bank"],
  ["인천국제공항공사", "incheon-airport"],
  ["한국토지주택공사(LH)", "lh"],
  ["국민연금공단", "nps"],
] as const;

const gradeSupplement = `
<h2>대리 연봉 5,000만원이면 어디쯤인가요</h2>
<table class="w-full text-sm">
<thead><tr><th>직급</th><th>하위 25%</th><th>가운데 값</th><th>상위 25%</th></tr></thead>
<tbody>
${OFFICE.map(([, low, middle, high], i) => row(GRADE_NAMES[i], annualCell(low), annualCell(middle), annualCell(high))).join("\n")}
</tbody>
</table>
<p>본문 첫 표와 같은 추정치를 줄 세운 금액입니다(사무관리직, 2024년). 대리급 5,000만원은 가운데 값(4,891만원)보다 조금 위이고, 과장·차장급 7,000만원은 가운데 값(7,072만원)과 거의 같습니다. 부장급 1억원은 가운데 값(8,590만원)보다 높지만 상위 25%의 기준(1억 1,061만원)에는 못 미칩니다.</p>

<h2>연구개발·영업·생산직의 단계별 연봉</h2>
<table class="w-full text-sm">
<thead><tr><th>단계</th><th>연구개발</th><th>영업판매</th><th>생산기능</th></tr></thead>
<tbody>
${GRADE_NAMES.map((_, i) => row(`${i + 1}단계`, annualCell(GRADE_PAY_2024.research[i][0]), ...[GRADE_PAY_2024.sales[i], GRADE_PAY_2024.production[i]].map((cells) => (cells ? annualCell(cells[0]) : "값 없음")))).join("\n")}
</tbody>
</table>
<p>1단계는 실무 지원자, 2단계는 실무 담당자, 3단계는 실무 전문가, 4단계는 팀·부서관리자입니다. 직원 100명 이상인 일터의 2024년 추정 평균이고 초과수당은 빠져 있습니다. 영업판매직과 생산기능직은 4단계 값이 나오지 않습니다.</p>

<h2>같은 직급도 근속에 따라 다릅니다</h2>
<table class="w-full text-sm">
<thead><tr><th>근속 (만원)</th><th>사원급</th><th>대리급</th><th>과장·차장급</th><th>부장급</th></tr></thead>
<tbody>
${OFFICE_GRADE_BY_SERVICE_2024.map(([years, ...pays]) => row(years, ...pays.map(bareCell))).join("\n")}
</tbody>
</table>
<p>같은 추정치의 사무관리직을 지금 회사에서 일한 햇수로 나눈 연봉 평균입니다. 단위는 만원이고 작은 글씨는 세후 월급입니다.</p>

<h2>은행 행원·책임자·관리자 연봉 (2025년)</h2>
<table class="w-full text-sm">
<thead><tr><th>은행</th><th>행원</th><th>책임자</th><th>관리자</th></tr></thead>
<tbody>
${BANK_GRADE_PAY_2025.map(([bank, staff, manager, head]) => row(bank, wonShort(staff), wonShort(manager), wonShort(head))).join("\n")}
${row(strong("가운데 값"), strong(wonShort(BANK_GRADE_MIDDLE_2025.staff)), strong(wonShort(BANK_GRADE_MIDDLE_2025.manager)), strong(wonShort(BANK_GRADE_MIDDLE_2025.head)))}
${row("세후 월급", netMonth(BANK_GRADE_MIDDLE_2025.staff), netMonth(BANK_GRADE_MIDDLE_2025.manager), netMonth(BANK_GRADE_MIDDLE_2025.head))}
</tbody>
</table>
<p>은행이 해마다 내는 연차보고서의 1인 평균 보수로, 성과급과 수당이 모두 들어 있습니다. 흔히 책임자는 과장·차장, 관리자는 부지점장·부장을 뜻하지만 나누는 선은 은행마다 조금 다릅니다. 다섯 곳은 1,000만원 단위로만 적었습니다. 세후는 가운데 값으로 셈했습니다.</p>

<h2>회사가 보고서에 적은 직급별 급여 (2025년)</h2>
<table class="w-full text-sm">
<thead><tr><th>회사와 직급</th><th>남자</th><th>여자</th></tr></thead>
<tbody>
${COMPANY_GRADE_REPORTS_2025.map(([company, grade, men, women, what]) => row(`${company} ${grade}<br><span class="text-xs">${what}</span>`, annualCellOneLine(men), annualCellOneLine(women))).join("\n")}
</tbody>
</table>
<p>2026년에 낸 지속가능경영보고서의 평균입니다. 현대자동차는 사무·연구직만입니다. 성과급이 들었는지와 직급을 묶는 방법이 회사마다 달라 회사끼리 견주기는 어렵습니다.</p>

<h2>임원 평균 보수가 높은 대기업 (2025년)</h2>
<table class="w-full text-sm">
<thead><tr><th>회사</th><th>임원 평균</th><th>세후 월급</th><th>임원 수</th></tr></thead>
<tbody>
${EXEC_PAY_TOP_2025.map(([name, id, people, pay]) => row(companyLink(name, `/salary-db/${id}`), strong(won(pay)), netMonth(pay), `${people}명`)).join("\n")}
</tbody>
</table>
<p>직원 5,000명 이상 회사의 사업보고서에 적힌 미등기임원 1인 평균 보수입니다. 성과급이 들어 있어 해마다 크게 바뀔 수 있습니다. 퇴직금이 섞였다고 적은 회사는 뺐습니다.</p>

<h2>회사별 직급 연봉표</h2>
<p>${GRADE_TABLE_COMPANIES.map(([name, id]) => `<a href="/salary-db/${id}">${name} 직급별 연봉</a>`).join(" · ")}</p>
<p>공무원은 급수와 호봉으로 정해집니다. <a href="/civil-servant-pay-2026">공무원 봉급표</a>에 급수별 금액이 있습니다.</p>

<h2>함께 볼 표</h2>
<ul>
<li><a href="/new-employee-2026">중소기업·중견기업·대기업 초봉</a>: 입사할 때 받는 금액</li>
<li><a href="/guides/industry-best-jobs-2026">생산직·사무직 연봉</a>: 하는 일로 나눈 평균</li>
<li><a href="/career-stages-2026">연령별 평균 연봉</a>, <a href="/fun/salary-rank">내 연봉 순위 계산기</a>: 같은 나이와 전체 직장인 가운데 내 자리</li>
<li><a href="/salary-db/ranking">대기업 연봉 순위</a>, <a href="/new-employee-salary-2026">회사별 신입 초봉</a>: 회사 이름으로 찾기</li>
</ul>

<h2>자주 묻는 질문</h2>
<ul>
<li><strong>Q. 대리 평균 연봉은 얼마인가요?</strong> — 고용노동부의 2024년 추정에서 대리급(실무 담당자) 사무직은 ${won(OFFICE[1][0])}입니다. 직원 100~299명 일터는 ${won(OFFICE[1][4])}, 300명 이상은 ${won(OFFICE[1][5])}입니다.</li>
<li><strong>Q. 과장 평균 연봉은 얼마인가요?</strong> — 고용노동부의 2024년 추정에서 과장·차장급(실무 전문가) 사무직은 ${won(OFFICE[2][0])}입니다. 중소기업 과장은 2022년 잡코리아 조사에서 ${won(SME_GRADE_SURVEY_2022[2][1])}이었습니다.</li>
<li><strong>Q. 부장 연봉 1억원은 높은 편인가요?</strong> — 2024년 추정으로 직원 300명 이상 일터에서는 평균(${won(OFFICE[3][5])})과 비슷하고, 100~299명 일터에서는 평균(${won(OFFICE[3][4])})보다 높습니다.</li>
<li><strong>Q. 대기업 임원 연봉은 얼마인가요?</strong> — 2025년 직원 1,000명 이상 회사 ${EXEC_PAY_1000_PLUS_2025.companies}곳의 미등기임원 평균 보수는 가운데 값이 ${won(EXEC_PAY_1000_PLUS_2025.median)}입니다. 직원 5,000명 이상 회사는 ${won(EXEC_PAY_BY_EMPLOYEES_2025[2][2])}입니다.</li>
<li><strong>Q. 중소기업 과장·부장 연봉은 왜 2022년 금액인가요?</strong> — 정부 추정에는 직원 100명 미만인 일터가 없고, 그 뒤에 업종을 가리지 않고 직급별로 물은 조사를 찾지 못했습니다. 한 업종만 보면, 한국노동연구원이 조사한 자동차부품 회사 81곳(직원 30명 이상)의 2023년 사무직은 과장·차장 5,034만원, 부장·팀장 6,509만원이 가운데 값입니다.</li>
</ul>

<h2>출처</h2>
<ul>
<li>고용노동부·한국고용정보원 ${out(LINK.grade, "임금직업포털 직급별 임금정보")}. 고용형태별 조사 3년치를 2024년에 맞춘 추정치이고 임원은 빠져 있습니다. 직급은 이 조사의 시범 항목입니다</li>
<li>잡코리아 2022년 연봉과 경력 연차 조사(${out(LINK.smeGrade, "jobsN 2022-04-28")}) · 사람인 100대 기업 연봉 추정(${out(LINK.bigGrade, "이투데이 2022-01-10")})</li>
<li>${out(LINK.banks, "은행연합회 지배구조공시")}의 은행별 2025년 연차보고서</li>
<li>회사별 2026년 지속가능경영보고서(${out(LINK.hyundaiReport, "현대자동차 146쪽")} 등) · ${out(LINK.dart, "금융감독원 전자공시")}의 2025년 사업보고서. 임원 보수의 가운데 값은 미등기임원이 3명 이상인 회사로 머니샐러리가 셈했습니다</li>
<li>고용노동부 ${out(LINK.career, "고용형태별근로실태조사")}(2025년 6월) · 한국노동연구원 ${out(LINK.kliParts, "임금정보브리프 88호")}</li>
</ul>
<p>모두 2026년 12월 26일에 확인했습니다. 세후 월급은 ${NET_BASIS}으로 셈한 머니샐러리의 계산입니다. 표마다 세는 사람과 해가 달라 서로 빼면 안 됩니다.</p>
`;

// ── 생산직·사무직 연봉 ────────────────────────────────────────
const workSupplement = `
<h2>생산직 평균 연봉을 공시한 회사 (이어서)</h2>
<table class="ms-tight-table w-full text-sm">
<thead><tr><th>회사</th><th>생산직 평균</th><th>세후 월급</th><th>생산직</th></tr></thead>
<tbody>
${PRODUCTION_PAY_COMPANIES_2025.slice(PRODUCTION_ROWS).map(([name, href, people, , pay]) => row(companyLink(name, href), strong(won(pay)), netMonth(pay), `${people.toLocaleString("ko-KR")}명`)).join("\n")}
</tbody>
</table>
<p>2025년 사업보고서에 생산직 평균 급여를 따로 적었고 생산직이 300명 넘는 회사 29곳 가운데 본문의 여섯 곳 다음입니다. 성과급이 들어 있고, 남녀를 따로 적은 회사는 저희가 인원으로 묶어 평균을 냈습니다. 배에서 일하는 선원까지 생산부문으로 적은 회사는 뺐고, 동원모빌리티는 2025년 3월에 끝난 한 해의 값입니다.</p>

<h2>현대차, 기아, 삼성전자는 전 직원 평균만 공시합니다</h2>
<table class="ms-tight-table w-full text-sm">
<thead><tr><th>회사</th><th>전 직원 평균</th><th>세후 월급</th></tr></thead>
<tbody>
${MAKER_WHOLE_STAFF_PAY_2025.map(([name, href, pay]) => row(companyLink(name, href), strong(won(pay)), netMonth(pay))).join("\n")}
</tbody>
</table>
<p>생산직이 많지만 사업보고서에 생산직 평균을 따로 적지 않는 회사입니다. 사무·연구직까지 합친 2025년 평균이라 생산직 연봉으로 읽으면 안 됩니다. 셈하는 방법이 달라 <a href="/salary-db/ranking">대기업 연봉 순위</a>의 금액과는 조금 차이가 날 수 있습니다.</p>
<p>지속가능경영보고서에 비관리직의 2025년 평균을 적은 곳은 있습니다. <a href="/salary-db/kia">기아</a>는 기본급이 남자 8,367만원, 여자 6,650만원이고, <a href="/salary-db/hd-hyundai-heavy">HD현대중공업</a>은 수당을 빼고 남자 8,700만원, 여자 8,000만원입니다. 비관리직에는 생산직이 아닌 직원도 들어 있을 수 있습니다.</p>

<h2>한 회사 안에서 생산직과 사무직</h2>
<table class="w-full text-sm">
<thead><tr><th>회사 직원 수</th><th>회사</th><th>생산직</th><th>사무직</th></tr></thead>
<tbody>
${FILING_PRODUCTION_PAY_2025.map(([size, companies, production, office]) => row(size, `${companies}곳`, annualCell(production), annualCell(office))).join("\n")}
</tbody>
</table>
<p>2025년 사업보고서에 두 직군을 나눠 적은 제조회사 178곳의 평균 급여를 줄 세운 가운데 값입니다. 생산직이 사무직보다 많이 받는 회사는 178곳 가운데 35곳입니다. 1,000명 이상은 12곳뿐이라 한두 회사에 따라 값이 크게 달라집니다.</p>

<h2>중소기업 생산직 일급과 월급 (2026년 8월)</h2>
<table class="w-full text-sm">
<thead><tr><th>직종</th><th>하루 8시간</th><th>한 달이면</th><th>세후 월급</th></tr></thead>
<tbody>
${row(strong("생산직 평균"), strong(`${SME_DAILY_WAGE_2026.average.toLocaleString("ko-KR")}원`), won(dailyToMonth(SME_DAILY_WAGE_2026.average)), netMonth(dailyToMonth(SME_DAILY_WAGE_2026.average) * 12))}
${SME_DAILY_WAGE_2026.jobs.map(([job, day]) => row(job, `${day.toLocaleString("ko-KR")}원`, won(dailyToMonth(day)), netMonth(dailyToMonth(day) * 12))).join("\n")}
</tbody>
</table>
<p>중소기업중앙회가 직원 10명 이상, 매출 30억원 이상인 중소제조업체 1,500곳을 조사한 값입니다. 한 달 금액은 일급을 8로 나눠 209시간(주 40시간과 유급 주휴)을 곱한 저희 계산이고, 초과수당은 들어 있지 않습니다.</p>

<h2>사무직 월급 300만원이면 어디쯤인가요</h2>
<table class="w-full text-sm">
<thead><tr><th>월급</th><th>사무직</th><th>생산직</th><th>기능원</th><th>판매직</th></tr></thead>
<tbody>
${["200만원 미만", "200만원대", "300만원대", "400만원대", "500만원 이상"].map((band, i) => row(band, ...MONTHLY_BANDS_2026H1.slice(0, 4).map((cells) => pct(cells[i + 1] as number)))).join("\n")}
</tbody>
</table>
<p>2026년 상반기에 임시직과 일용직까지 모든 임금근로자를 조사한 비율이고, 월급은 세전입니다(국가데이터처). 사무직은 세 명 가운데 한 명(34.4%)이 300만원보다 적게 받고, 300만원대가 28.1%입니다.</p>

<h2>생산직의 학력별 단계 연봉</h2>
<table class="w-full text-sm">
<thead><tr><th>학력</th><th>1단계</th><th>2단계</th><th>3단계</th></tr></thead>
<tbody>
${PRODUCTION_GRADE_BY_SCHOOLING_2024.map(([schooling, ...pays]) => row(schooling, ...pays.map(annualCell))).join("\n")}
</tbody>
</table>
<p>본문의 큰 공장·작은 공장 표와 같은 2024년 추정치입니다. 직원 100명 이상인 일터만 있고 초과수당은 빠져 있습니다.</p>

<h2>2026년 임금협상에서 정해진 것</h2>
<ul>
<li><strong>현대자동차</strong>: 월 기본급 10만원 인상, 성과금 400%와 1,270만원, 주식 15주(${out(LINK.hyundaiWage, "세계일보 2026-08-25")}, 8월 31일 가결)</li>
<li><strong>기아</strong>: 월 기본급 10만원 인상, 성과금과 격려금을 합쳐 400%와 1,270만원, 주식 47주(${out(LINK.kiaWage, "머니투데이방송 2026-08-28")})</li>
<li><strong>HD현대중공업</strong>: 월 기본급 12만원 인상, 격려금 등 1,150만원과 200%(${out(LINK.hhiWage, "경향신문 2026-10-27")})</li>
</ul>
<p>노사가 합의해 조합원 투표로 가결한 내용입니다. 평균 연봉이 아니라 2026년에 더해지는 몫입니다.</p>

<h2>함께 볼 표</h2>
<ul>
<li>생산직이 많은 업종의 연봉 순위: ${industries(["automotive", "자동차 부품"], ["heavy-industry", "조선·중공업"], ["steel", "철강"], ["semiconductor", "반도체"], ["battery", "2차전지"], ["food-beverage", "식품"])}</li>
<li><a href="/guides/big-corp-vs-mid-2026">대기업·중견기업·중소기업 평균 연봉</a>: 회사 크기와 나이로 나눈 평균</li>
<li><a href="/salary-db/ranking">대기업 연봉 순위</a>, <a href="/new-employee-salary-2026">회사별 신입 초봉</a>: 회사 이름으로 찾기</li>
<li><a href="/career-stages-2026">연령별 평균 연봉</a>, <a href="/fun/salary-rank">내 연봉 순위 계산기</a>: 같은 나이와 전체 직장인 가운데 내 자리</li>
</ul>

<h2>자주 묻는 질문</h2>
<ul>
<li><strong>Q. 생산직 평균 연봉은 얼마인가요?</strong> — 2025년 상용직 기준으로 기계를 돌리거나 조립하는 생산직은 ${won(PAY["생산직"])}, 용접이나 정비처럼 손기술로 일하는 기능원은 ${won(PAY["기능원"])}입니다(고용노동부). 초과수당과 상여금이 들어 있습니다.</li>
<li><strong>Q. 고졸 생산직 연봉은 얼마인가요?</strong> — 모든 나이를 합친 평균은 ${won(HIGH_SCHOOL_PAY_2025.production)}, 25~29세는 ${won(LATE_TWENTIES_BY_WORK_2025[0][1])}입니다(고용노동부, 2025년).</li>
<li><strong>Q. 사무직 평균 연봉은 얼마인가요?</strong> — 2025년 상용직 평균은 ${won(PAY["사무직"])}입니다(고용노동부). 경력 1~3년은 ${won(OCCUPATION_PAY_BY_CAREER_2025[1][3])}, 10년 이상은 ${won(OCCUPATION_PAY_BY_CAREER_2025[4][3])}입니다.</li>
<li><strong>Q. 현대자동차 생산직 연봉은 얼마인가요?</strong> — 회사가 생산직 평균을 따로 공시하지 않습니다. 사무·연구직까지 합친 전 직원 평균이 2025년 ${won(wholeStaff("현대자동차"))}입니다.</li>
<li><strong>Q. SK하이닉스 생산직 초봉은 얼마인가요?</strong> — 회사가 밝힌 금액이 없습니다. 사업보고서에도 생산직을 따로 적지 않아 전 직원 평균(2025년 ${won(wholeStaff("SK하이닉스"))})만 알 수 있습니다.</li>
<li><strong>Q. 포스코·SK이노베이션·GS칼텍스 생산직 초봉은 얼마인가요?</strong> — 중앙일보가 2025년 1월에 견준 금액으로 포스코는 성과급까지 넣어 7,400만원입니다. SK이노베이션은 4,000만원 후반대, GS칼텍스는 4,000만원대, HD현대인프라코어는 5,500만원대이고 이 세 곳은 성과급을 뺀 값입니다.</li>
<li><strong>Q. 생산직과 사무직 가운데 누가 더 오래 일하나요?</strong> — 2025년 6월 한 달 평균으로 생산직이 176시간, 사무직이 157시간입니다.</li>
</ul>

<h2>출처</h2>
<ul>
<li>고용노동부 고용형태별근로실태조사(2025년 6월): ${out(LINK.occupation, "직종별")}, ${out(LINK.occupationCareer, "경력별")}, ${out(LINK.occupationSchooling, "학력·나이별")} 임금. 상여금은 2024년에 받은 금액입니다</li>
<li>고용노동부·한국고용정보원 ${out(LINK.grade, "임금직업포털 직급별 임금정보")}(2024년 기준 추정)</li>
<li>${out(LINK.dart, "금융감독원 전자공시")}의 2025년 사업보고서. 가운데 값은 머니샐러리가 셈했습니다</li>
<li>국가데이터처 ${out(LINK.bands, "지역별고용조사")}(2026년 상반기) · 중소기업중앙회 ${out(LINK.smeDaily, "중소제조업 직종별 임금조사")}(2026년 8월)</li>
<li>비관리직 평균: ${out(LINK.kiaReport, "기아")}와 ${out(LINK.hhiReport, "HD현대중공업")}이 2026년에 공시한 지속가능경영보고서</li>
<li>초봉: ${out(LINK.productionEntry, "중앙일보 2025-01-08")} · ${out(LINK.kaiHighSchool, "파이낸셜뉴스 2026-08-31")}</li>
</ul>
<p>모두 2026년 12월 26일에 확인했습니다. 세후 월급은 ${NET_BASIS}으로 셈한 머니샐러리의 계산입니다. 표마다 세는 사람과 해가 달라 서로 빼면 안 됩니다.</p>
`;

export const guideSupplementsPayStats: Record<string, string> = {
  "big-corp-vs-mid-2026": sizeSupplement,
  "career-change-mid-level": gradeSupplement,
  "industry-best-jobs-2026": workSupplement,
};
