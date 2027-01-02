// src/lib/guides/supplements-2026-10.ts
//
// 가이드 보강 섹션 2026-10 사실 정정 배치(guidesb) — supplements.ts 와 같은 규칙을 따른다.
// - guides/layout.tsx 의 PageFooterAds(레이아웃 마지막 광고) 아래에서만 렌더된다(GuideSupplement). 본문 정본은 건드리지 않는다.
// - "자주 묻는 질문" H2 는 src/lib/guideFaq.ts 추출 패턴(<h2>…자주 묻는 질문…</h2><ul><li><strong>Q. …</strong> — 답변</li></ul>)을
//   지켜 page.tsx 가 FAQPage 로 내보낸다(가시 내용과 1:1, 유효 항목 2개 이상일 때만).
// - 수치는 정본 상수(config/unemploymentBenefit·minimumWage)에서 끼워 넣거나, 커밋 메시지에 공식 출처를 적은 값만 쓴다.
// - 항목은 그 글의 쪽에만 실린다(병렬 라우트 @below). 항목당 상한은 guidesLayoutPayload.test.ts.
// supplements.ts 파일 끝에서 guideSupplements 에 합친다(guidesa 배치가 같은 파일의 맵·import 줄을 고치므로 줄 충돌을 피하려고 별도 모듈).

import { UNEMPLOYMENT_BENEFIT_2026, UNEMPLOYMENT_BENEFIT_2027, unemploymentDailyLowerBound } from "@/config/unemploymentBenefit";
import { MINIMUM_WAGE_2026, MINIMUM_WAGE_2027 } from "@/config/minimumWage";

/** 원 단위 천 단위 구분 — en-US 그룹핑은 ko-KR 과 같고 ICU 유무에 좌우되지 않는다 */
const won = (n: number): string => n.toLocaleString("en-US");

// ── unemployment-insurance-2026 (GB-06) ──
const UB_UPPER = won(UNEMPLOYMENT_BENEFIT_2026.DAILY_UPPER);
const UB_LOWER = won(unemploymentDailyLowerBound());
// 2027년 이직자 하한 = 2027년 최저시급 × 80% × 8시간. 상한은 고시가 아니라 고용보험법 시행령 제68조(기초일액 상한)에서 정한다
const UB_LOWER_2027 = won(Math.round(MINIMUM_WAGE_2027.hourly * 8 * 0.8));
const UB_UPPER_30 = Math.floor((UNEMPLOYMENT_BENEFIT_2026.DAILY_UPPER * 30) / 10000);
const UB_LOWER_30 = Math.floor((unemploymentDailyLowerBound() * 30) / 10000);
const UB_UPPER_2027 = won(UNEMPLOYMENT_BENEFIT_2027.DAILY_UPPER);
const UB_UPPER_30_2027 = Math.floor((UNEMPLOYMENT_BENEFIT_2027.DAILY_UPPER * 30) / 10000);
const UB_LOWER_30_2027 = Math.floor((MINIMUM_WAGE_2027.hourly * 8 * 0.8 * 30) / 10000);

const unemploymentInsurance2026Supplement = `
<h2>2026년 기준 확인 사항 — 구직급여 상·하한과 신청 창구</h2>
<p>본문의 금액과 절차를 공식 자료로 다시 확인했습니다(2026년 9월 29일). 2026년 이직자의 하루 구직급여는 퇴직 전 평균임금의 60%이며 아래 상한과 하한 사이에서 정해집니다. 2027년 1월 1일 이후 퇴사자는 하루 ${UB_LOWER_2027}원(8시간 기준)에서 ${UB_UPPER_2027}원 사이입니다(고용보험법 시행령 제68조, 2026년 12월 31일 공포).</p>
<table class="w-full text-sm">
<thead><tr><th>구분</th><th>2026년 이직자</th><th>2027년 이직자</th></tr></thead>
<tbody>
<tr><td>1일 상한액</td><td>${UB_UPPER}원 (30일 약 ${UB_UPPER_30}만원)</td><td>${UB_UPPER_2027}원 (30일 약 ${UB_UPPER_30_2027}만원)</td></tr>
<tr><td>1일 하한액 (8시간)</td><td>${UB_LOWER}원 (30일 약 ${UB_LOWER_30}만원)</td><td>${UB_LOWER_2027}원 (30일 약 ${UB_LOWER_30_2027}만원)</td></tr>
</tbody>
</table>
<ul>
<li><strong>재취업활동</strong> — 실업인정일마다 정해진 횟수 이상의 재취업활동을 증명해야 합니다. 내 차수의 요건은 고용24 실업인정 화면에서 확인하세요.</li>
<li><strong>신청 창구</strong> — 워크넷과 고용보험 누리집은 2024년 9월 고용24(work24.go.kr)로 통합됐습니다. 구직 등록, 수급자격 신청, 실업인정 모두 고용24에서 합니다.</li>
<li><strong>국민연금 실업크레딧</strong> — 구직급여 수급자가(재산·소득 요건 충족 시) 신청하면 연금보험료의 75%를 지원받아 가입기간을 이어 갈 수 있습니다(인정소득은 실직 전 3개월 평균소득의 50%, 최대 70만원, 생애 최대 12개월). 수급자격 신청이나 실업인정 때 고용센터·국민연금공단 지사에 신청합니다.</li>
<li><strong>일한 날 신고</strong> — 수급 기간에 아르바이트 등으로 일했다면 금액과 관계없이 실업인정 때 신고해야 합니다. 신고하지 않으면 부정수급으로 받은 돈을 반환하고 추가징수될 수 있습니다.</li>
<li><strong>내일배움카드</strong> — 훈련비 지원 비율은 과정과 대상에 따라 달라 자부담이 생길 수 있습니다. 수강 전에 고용24에서 과정별 지원액을 확인하세요.</li>
</ul>
<h2>실업급여 금액 관련 자주 묻는 질문</h2>
<ul>
<li><strong>Q. 2026년 실업급여는 하루 최대 얼마인가요?</strong> — 2026년에 이직했다면 하루 ${UB_UPPER}원이 상한이고, 30일이면 약 ${UB_UPPER_30}만원입니다. 2027년에 이직했다면 ${UB_UPPER_2027}원입니다.</li>
<li><strong>Q. 월급이 적어도 받는 최소 금액이 있나요?</strong> — 네. 이직 당시 최저시급의 80%에 1일 소정근로시간(최대 8시간)을 곱한 하한보다 적지 않습니다. 8시간 근무자는 2026년 하루 ${UB_LOWER}원, 2027년 ${UB_LOWER_2027}원입니다.</li>
</ul>
<p>내 평균임금과 가입기간으로 받을 금액은 <a href="/unemployment-benefit">실업급여 계산기</a>에서 바로 계산할 수 있습니다.</p>
<p><em>출처: 고용노동부 보도자료 2025-12-16(구직급여 상한액 ${UB_UPPER}원) · 고용보험법 제45조·제46조, 시행령 제68조(대통령령 제37052호, 2026-12-31) · 한국고용정보원 고용24 안내 · 정책브리핑 2024-07-08(국민연금 실업크레딧) · 정부24 실업크레딧 지원 안내(국민연금공단 접수) · 고용보험법 제47조(취업 신고)·제62조(반환명령·추가징수) · 고용24 국민내일배움카드 안내.</em></p>
`;

// ── minimum-wage-impact-2026 (GB-08) ──
const MW_HOURLY = won(MINIMUM_WAGE_2026.hourly);
const MW_MONTHLY = won(MINIMUM_WAGE_2026.monthly);
const MW_YEARLY = won(MINIMUM_WAGE_2026.yearly);
const MW27_H = won(MINIMUM_WAGE_2027.hourly);
const MW27_M = won(MINIMUM_WAGE_2027.monthly);
const MW27_Y = won(MINIMUM_WAGE_2027.yearly);
const MW_DIFF = won(MINIMUM_WAGE_2027.hourly - MINIMUM_WAGE_2026.hourly);
const MW_PCT = ((MINIMUM_WAGE_2027.hourly / MINIMUM_WAGE_2026.hourly - 1) * 100).toFixed(1);

const minimumWageImpactSupplement = `
<h2>2027년 최저임금 확정 — 2027년 1월부터 바뀌는 기준선</h2>
<p>2027년 최저임금은 시급 ${MW27_H}원으로 확정됐습니다(최저임금위원회 2026년 7월 14일 의결, 고용노동부 2026년 8월 5일 고시). 2026년 ${MW_HOURLY}원보다 ${MW_DIFF}원(${MW_PCT}%) 오르며 2027년 1월 1일부터 적용됩니다.</p>
<table class="w-full text-sm">
<thead><tr><th>구분</th><th>2026년</th><th>2027년</th></tr></thead>
<tbody>
<tr><td>시급</td><td>${MW_HOURLY}원</td><td>${MW27_H}원</td></tr>
<tr><td>월 환산(주휴 포함 209시간)</td><td>${MW_MONTHLY}원</td><td>${MW27_M}원</td></tr>
<tr><td>연 환산</td><td>${MW_YEARLY}원</td><td>${MW27_Y}원</td></tr>
</tbody>
</table>
<p>본문의 자가진단(월급 ÷ 209)은 2027년 1월 급여부터 ${MW27_H}원과 비교하면 됩니다. 2027년 환산표와 결정 경과는 <a href="/minimum-wage-2027">2027 최저임금 페이지</a>, 주휴수당 요건은 <a href="/weekly-holiday-allowance-2026">주휴수당 계산기</a>에서 확인하세요.</p>
<p><em>출처: 고용노동부 2027년 적용 최저임금 고시(2026-08-05) · 최저임금위원회.</em></p>
`;

// ── financial-income-tax (GB-15) — 세율 구간·적용 기한·ETF 제외 여부는 조문 원문 확인 전이라 싣지 않는다(판정 기본안) ──
const financialIncomeTaxSupplement = `
<h2>2026년부터 달라진 배당 과세 — 고배당기업 배당 분리과세</h2>
<p>2026년 1월 1일 시행된 조세특례제한법 제104조의27(고배당기업 주식 배당소득 과세특례)로, 요건을 갖춘 고배당 상장사에서 받은 배당은 금융소득 종합과세에 합산하지 않고 분리과세하는 특례를 받을 수 있습니다. 예금 이자, 일반 배당, 해외 배당은 지금도 본문의 연 2,000만원 기준 종합과세 규칙을 따릅니다.</p>
<h2>배당 분리과세 자주 묻는 질문</h2>
<ul>
<li><strong>Q. 배당이 2,000만원을 넘으면 무조건 종합과세인가요?</strong> — 원칙은 종합과세지만, 2026년부터 요건을 갖춘 고배당기업 배당은 분리과세 특례를 받을 수 있습니다.</li>
<li><strong>Q. 내가 받은 배당이 특례 대상인지 어떻게 확인하나요?</strong> — 대상 기업은 정기주주총회에서 배당을 결의한 다음 날까지 특례요건 충족 사실을 담은 기업가치 제고계획을 한국거래소에 공시해야 합니다(금융위원회 2026-02-24). 해당 회사의 공시를 확인하세요.</li>
</ul>
<p>세후 배당은 <a href="/calc/dividend-tax-quick">배당 세금 계산기</a>로, 2026년에 시작된 다른 세금은 <a href="/tax-reform-2026#already-2026">2027년 달라지는 제도</a>에서 확인하세요.</p>
<p><em>출처: 조세특례제한법 제104조의27 · 금융위원회 2026-02-24 보도자료(배당소득 과세특례 대상기업의 기업가치 제고계획 공시 안내).</em></p>
`;

// ── gap-investment-risk (GB-17) — 지정 기간 연장(2027-06-30 까지)은 2026-12-18 국토교통부 발표 보도 기준 ──
// 2026-11-02 재확인(게시 전): 9/17 국토교통부 발표(10/1 시행)로 실거주 유예 신청 기한이 2027-12-31 로 늘고 갱신계약(1회, 최대 2년)도
// 유예 대상이 됐다(정책브리핑 148972092). 매수자 요건(5/12 부터 계속 무주택)·입주 후 2년 거주 의무는 그대로.
const gapInvestmentRiskSupplement = `
<h2>2026년 기준 확인 사항 — 토지거래허가구역과 2년 실거주 의무</h2>
<p>본문 표의 대출 규제 외에 갭투자를 가장 직접 막는 장치는 토지거래허가구역입니다. 2025년 10월 15일 주택시장 안정화 대책으로 서울 전역과 경기 12곳(과천, 광명, 성남 분당·수정·중원, 수원 영통·장안·팔달, 안양 동안, 용인 수지, 의왕, 하남)이 규제지역과 함께 토지거래허가구역으로 지정됐습니다.</p>
<ul>
<li><strong>허가 대상</strong> — 지정 기간 중 계약하는 아파트(아파트가 포함된 연립·다세대 포함) 거래는 관할 관청의 허가를 받아야 합니다(2025년 10월 20일 계약분부터).</li>
<li><strong>2년 실거주 의무</strong> — 허가를 받아 산 주택은 매수자가 2년 동안 직접 살아야 하므로, 세입자 보증금을 끼고 사는 갭투자는 할 수 없습니다. 예외로 세입자가 있는 집을 2026년 5월 12일부터 계속 무주택인 사람이 사면 기존 임대차와 그 계약의 1회 갱신분(최대 2년)이 끝날 때까지 입주를 미룰 수 있지만(2027년 12월 31일 신청분까지 한시 조치), 입주한 뒤 2년 실거주 의무는 그대로입니다.</li>
<li><strong>확인할 곳</strong> — 서울 전역·경기 12곳 지정은 2027년 6월 30일까지 연장됐습니다(국토교통부 2026-12-18). 대상 주택 유형, 해제·재지정 여부는 매수 전에 국토교통부·해당 지자체 공고와 토지이음(eum.go.kr)에서 확인하세요.</li>
</ul>
<p>대출 여력은 <a href="/calc/ltv-quick">LTV 계산기</a>와 <a href="/home-loan">주택담보대출 계산기</a>로 먼저 확인해 보세요.</p>
<p><em>출처: 국토교통부 「주택시장 안정화 대책」(2025-10-15 보도자료) · 정책브리핑 2025-10-15 「주택시장 안정화 대책」 보도자료(토지거래허가 효력 10월 20일 계약분부터·실거주 의무) · 정책브리핑 2026-05-12·2026-09-17(토지거래허가구역 실거주 유예).</em></p>
`;

// ── social-insurance-reduction (GB-33) — 본문 비과세 항목의 법정 한도·요건 (본문 정정은 GB-02) ──
const socialInsuranceReductionSupplement = `
<h2>2026년 비과세 근로소득 한도 한눈에</h2>
<p>본문 항목 가운데 한도와 요건이 법령에 정해진 것만 모았습니다. 비과세 급여는 소득세뿐 아니라 국민연금·건강보험·고용보험 보험료를 매기는 보수에서도 빠집니다.</p>
<table class="w-full text-sm">
<thead><tr><th>항목</th><th>비과세 한도</th><th>요건</th></tr></thead>
<tbody>
<tr><td>식사대</td><td>월 20만원</td><td>회사가 식사를 따로 제공하지 않을 때(2023년 1월부터 20만원)</td></tr>
<tr><td>자가운전보조금</td><td>월 20만원</td><td>본인 명의(임차 포함) 차량을 직접 운전해 업무에 쓰고, 출장여비 대신 회사 기준에 따라 받는 금액</td></tr>
<tr><td>연구보조비</td><td>월 20만원</td><td>교원, 정부출연연구기관 연구원, 중소·벤처기업 연구소 연구원 등</td></tr>
<tr><td>생산직 연장·야간·휴일근로수당</td><td>연 240만원</td><td>월정액급여 260만원 이하이고 직전 연도 총급여 3,700만원 이하인 생산직</td></tr>
<tr><td>출산·보육수당</td><td>자녀 1명당 월 20만원</td><td>6세 이하 자녀(2026년부터 자녀별 한도)</td></tr>
<tr><td>출산지원금</td><td>전액</td><td>자녀 출생일 이후 2년 이내에 회사에서 받는 최대 2회분</td></tr>
</tbody>
</table>
<p>고용보험 회사 부담 1.25~1.85%는 실업급여 1.0%에 고용안정·직업능력개발 0.25~0.85%(기업 규모별)를 더한 값입니다.</p>
<p>내 연봉의 4대보험료와 실수령액은 <a href="/">연봉 계산기</a>에서, 요율 전체는 <a href="/social-insurance-rates-2026">2026 4대보험 요율표</a>에서 확인하세요.</p>
<p><em>출처: 국세청 「비과세 근로소득」 안내 · 소득세법 시행령 제12조·제17조 · 정책브리핑(식대 20만원, 2023-01-01 시행) · 재정경제부 2026년 달라지는 제도(보육수당 자녀별 한도) · 고용보험료징수법 시행령 제12조(사업주 고용안정·직업능력개발 보험료율).</em></p>
`;

// ── year-end-tax-2026 (GB-32) — 연말정산 기둥 글의 가시 FAQ(FAQPage)와 2027 허브 링크. 수치는 본문·현행 법령과 같다 ──
const yearEndTax2026Supplement = `
<h2>표에 없는 항목의 한도</h2>
<table class="w-full text-sm break-keep">
<thead><tr><th>항목</th><th>한도</th><th>공제율과 조건</th></tr></thead>
<tbody>
<tr><td>본인·부양가족</td><td>1명 150만원</td><td>소득공제. 70세 이상 100만원, 장애인 200만원을 더합니다</td></tr>
<tr><td>전세대출 원리금</td><td>공제액이 청약저축과 합쳐 400만원</td><td>갚은 돈의 40% 소득공제. 무주택 세대</td></tr>
<tr><td>주택담보대출 이자</td><td>600만~2,000만원</td><td>소득공제. 2024년 이후 산 집은 기준시가 6억원 이하, 한도는 상환 기간과 방식에 따라 다릅니다</td></tr>
<tr><td>도서·공연·헬스장</td><td>전통시장·대중교통과 합쳐 300만원</td><td>30% 소득공제. 총급여 7,000만원 이하만</td></tr>
<tr><td>기부금</td><td>종교단체는 근로소득금액의 10%, 그 밖의 일반기부금은 30%</td><td>세액공제 15%, 1,000만원 초과분 30%</td></tr>
<tr><td>혼인</td><td>1명 50만원</td><td>세액공제, 평생 한 번. 2024~2026년 혼인신고가 대상이고, 신고한 해의 정산에서 공제합니다</td></tr>
<tr><td>출산·입양</td><td>첫째 30만원, 둘째 50만원, 셋째부터 70만원</td><td>세액공제. 2026년에 태어나거나 입양한 자녀</td></tr>
<tr><td>중소기업 취업자</td><td>세금 200만원</td><td>청년 90%. 60세 이상, 장애인, 경력단절은 70%. <a href="/calc/smb-income-tax-break">연봉별로 줄어드는 세금</a></td></tr>
</tbody>
</table>
<h2>내 총급여에서 공제가 시작되는 금액</h2>
<p>카드와 의료비는 문턱을 넘은 금액부터 공제됩니다. 마지막 칸은 본인 1명이고 4대보험료 말고 공제가 없을 때의 2026년 귀속 세금(지방소득세 포함)입니다. 표준세액공제 13만원을 고르는 쪽이 적은 3,000만원 줄은 그 금액을 적었습니다. 서류를 아무리 더해도 줄일 수 있는 세금은 이 금액까지입니다.</p>
<table class="w-full text-sm break-keep">
<thead><tr><th>총급여</th><th>카드 25%</th><th>의료비 3%</th><th>서류 내기 전 세금</th></tr></thead>
<tbody>
<tr><td>3,000만원</td><td>750만원</td><td>90만원</td><td>약 53만원</td></tr>
<tr><td>4,000만원</td><td>1,000만원</td><td>120만원</td><td>약 172만원</td></tr>
<tr><td>5,000만원</td><td>1,250만원</td><td>150만원</td><td>약 307만원</td></tr>
<tr><td>6,000만원</td><td>1,500만원</td><td>180만원</td><td>약 447만원</td></tr>
<tr><td>8,000만원</td><td>2,000만원</td><td>240만원</td><td>약 818만원</td></tr>
</tbody>
</table>
<p>내 금액은 <a href="/credit-card-deduction-2026">신용카드 공제 계산기</a>, <a href="/medical-tax-credit-2026">의료비 세액공제 계산기</a>, <a href="/rent-tax-credit-2026">월세 세액공제 계산기</a>에서 바로 나옵니다.</p>

<h2>2026년 귀속부터 달라진 점</h2>
<ul>
<li><strong>월세</strong> — 주소가 다른 무주택 맞벌이 부부는 각자 공제받을 수 있습니다(부부 합산 연 1,000만원). 기본공제 자녀가 3명 이상이면 대상 주택이 전용 100㎡ 이하로 넓어졌습니다.</li>
<li><strong>신용카드</strong> — 기본공제를 받는 자녀 1명마다 한도가 50만원(총급여 7,000만원 초과 25만원) 늘고, 2명분까지 더합니다.</li>
<li><strong>교육비</strong> — 9세 미만이거나 초등 2학년 이하인 자녀의 예능 학원비와 체육시설 교육비가 새로 들어갑니다. 대학생 자녀는 소득이 100만원을 넘어도 등록금을 공제받을 수 있습니다.</li>
<li><strong>보육수당 비과세</strong> — 근로자 1명당 월 20만원에서 6세 이하 자녀 1명당 월 20만원으로 바뀌었습니다.</li>
<li><strong>고향사랑기부금</strong> — 10만원 초과 20만원 이하 구간의 공제율이 15%에서 40%로 올랐습니다.</li>
<li><strong>자녀세액공제 나이</strong> — 8세 이상에서 9세 이상으로 올랐습니다. 2017년생은 아동수당을 계속 받아 빠집니다. 장애인 자녀는 20세가 넘어도 소득 기준이 맞으면 셉니다.</li>
</ul>
<p>부양가족 소득요건 300만원과 월세 공제 한도 1,400만원은 2027년분부터입니다. 2026년 귀속 정산은 100만원·1,000만원 기준입니다.</p>

<h2>2026년 귀속 연말정산 자주 묻는 질문</h2>
<ul>
<li><strong>Q. 2026년 귀속 연말정산은 언제 하나요?</strong> — 2026년 1~12월 소득을 2027년 1~2월에 회사에서 정산합니다. 간소화 자료는 2027년 1월 15일부터 조회할 수 있고, 환급이나 추가 납부는 보통 2~3월 급여에 반영됩니다(국세청 2026-12-16 안내).</li>
<li><strong>Q. 2027년 1월에 넣은 연금저축도 2026년 귀속에 들어가나요?</strong> — 아니요. 2026년 귀속은 2026년 12월 31일까지 넣은 돈만 공제합니다. 2027년 1월에 넣은 돈은 2027년 귀속이라 2028년 초 연말정산에 들어갑니다.</li>
<li><strong>Q. 월세 공제 한도가 1,400만원으로 오른 것 아닌가요?</strong> — 2027년 1월 1일 이후에 낸 월세부터입니다. 2026년에 낸 월세는 1,000만원까지 공제합니다(조세특례제한법 제95조의2, 법률 제22152호 부칙 제55조).</li>
<li><strong>Q. 회사 마감일까지 서류를 못 냈으면 공제를 못 받나요?</strong> — 받을 수 있습니다. 2027년 5월에 홈택스나 주소지 세무서에 종합소득세를 신고하면서 넣거나, 정산한 해의 3월 10일부터 5년 안에 경정청구를 하면 됩니다. 원천징수영수증의 결정세액이 0원이면 더 돌려받을 세금이 없어 신고하지 않아도 됩니다.</li>
</ul>
<p>공제 항목별 조건은 <a href="/guides/year-end-tax-13-tips-2026">연말정산 공제 조건 13가지</a>, 일정과 준비물은 <a href="/year-end-tax-2027">2027 연말정산(2026년 귀속) 총정리</a>에서 이어서 확인하세요.</p>
<p><em>출처: 국세청 「연말정산 꼼꼼하게 챙겨서 혜택으로 돌려받으세요」(2026-12-16) · 소득세법 제50조~제52조·제59조의2~제59조의4 · 조세특례제한법 제30조·제58조·제87조·제92조·제95조의2·제126조의2 · 국세기본법 제45조의2(경정청구).</em></p>
`;

// ── 2026-09-29 광고 위치 스윕(1,123폭) 수정분 — 광고 위에서 같은 폭을 못 만든 정정(moved-below) ──
// 본문 해당 줄은 프로덕션 문구로 되돌렸고(숫자 글리프 폭 차이로 광고가 움직였다), 정정 내용을 여기 마지막 광고 아래에 둔다.
// FAQ 헤더는 넣지 않는다(본문 FAQPage 항목 수 불변). 수치 출처는 각 원 정정 커밋 메시지의 공식 출처와 같다.

// ── career-break-financial-plan (GB-23·MISSED-gb-2) ──
const careerBreakFinancialPlanSupplement = `
<h2>휴직과 퇴사의 4대보험 차이</h2>
<ul>
<li><strong>건강보험</strong> — 휴직 중에는 직장가입자 자격이 유지되고 회사를 통해 보험료 납입고지 유예를 신청할 수 있습니다. 퇴사하면 지역가입자가 되어 소득·재산으로 보험료를 매깁니다. 지역 보험료의 자동차 부과는 2024년 2월분부터 폐지됐고, 예금 원금은 재산에 들어가지 않습니다.</li>
<li><strong>고용보험</strong> — 휴직 중에도 자격이 유지되며, 실업급여는 퇴사한 뒤에만 신청할 수 있습니다.</li>
</ul>
<p><em>출처: 보건복지부·정책브리핑(2024년 2월분부터 자동차 보험료 폐지·재산 기본공제 1억원) · 국민건강보험법 시행규칙 별지 제30호서식(휴직자등 직장가입자 보험료 납입고지 유예신청서).</em></p>
`;

// ── comprehensive-income-tax-2026 (GB-03) ──
const comprehensiveIncomeTax2026Supplement = `
<h2>분납 기한과 납부지연 가산세 확인</h2>
<ul>
<li><strong>분납 기한</strong> — 납부할 세액이 1,000만원을 넘으면 납부기한이 지난 뒤 2개월 안에 나눠 낼 수 있습니다. 5월 31일 기한이면 7월 31일까지이고, 6월 30일까지 신고하는 성실신고확인 대상자는 8월 31일까지입니다.</li>
<li><strong>납부지연 가산세</strong> — 미납 세액에 하루 0.022%(연 약 8.0%)가 붙습니다.</li>
</ul>
<p><em>출처: 소득세법 제70조의2·제77조 · 국세기본법 시행령 제27조의4(1일 10만분의 22).</em></p>
`;

// ── crypto-tax-2026 (GB-04) — 본문은 같은 폭 문구로 고쳤고 날짜·취득가 기준만 여기 ──
// 2026-12-25: 12월 22일 공포된 소득세법(법률 제22151호) 기준 — 과세 시작 2029-01-01, 시행 전 보유분은 2028-12-31 시가와 비교(분류표 RL-21 마감).
const cryptoTax2026Supplement = `
<h2>가상자산 과세 시작일과 시행 전 보유분 취득가액</h2>
<ul>
<li><strong>시작일</strong> — 2026년 12월 22일 공포된 소득세법에 따라 2029년 1월 1일 이후 양도·대여하는 가상자산부터 과세합니다. 그 전에 판 분은 과세 대상이 아닙니다.</li>
<li><strong>시행 전 보유분</strong> — 2028년 12월 31일 시가와 실제 취득가액 중 큰 금액을 취득가액으로 봅니다. 2029년 이후 생긴 손실은 3년간 이월해 뺄 수 있습니다.</li>
</ul>
<p><em>출처: 소득세법 제37조·제46조의3, 부칙(법률 제22151호, 2026-12-22 공포).</em></p>
`;

// ── isa-account-guide (GB-12) ──
const isaAccountGuideSupplement = `
<h2>2027년 신설되는 생산적금융 ISA</h2>
<p>2026년 12월 국회를 통과한 개정 조세특례제한법이 2027년 1월 1일 시행돼 <strong>생산적금융 ISA</strong>가 새로 생겼습니다. 국내 상장주식·국내 주식형 펀드 등 국내 자산에 투자하는 계좌로, 납입 한도는 연 2,000만원·총 2억원이고 3년 이상 유지하면 이자·배당에 세금이 없습니다. 총급여 7,500만원 이하 청년은 납입액의 10%(연 200만원 한도)를 소득공제받습니다. 일반 ISA 납입 한도(연 2,000만원·총 1억원)는 그대로입니다. 정부는 2027년 상반기에 상품이 나온다고 안내했습니다.</p>
<p><em>출처: 조세특례제한법 제91조의29(법률 제22152호) · 국회예산정책처 2026-12-18 · <a href="https://www.econedu.go.kr/mec/ots/dif/view.do?difSer=b684c2a3-5188-43ec-a072-0224626ffeff&amp;temp=2027&amp;temp2=HALF001" target="_blank" rel="noopener noreferrer">「2027년부터 이렇게 달라집니다」</a> 21쪽(재정경제부, 2026-12-31).</em></p>
`;

// ── n-job-tax-2026 (GB-03·MISSED-gb-4·MISSED-gb-6a) ──
const nJobTax2026Supplement = `
<h2>노란우산공제 한도와 간이과세 기준 확인</h2>
<ul>
<li><strong>노란우산공제</strong> — 2025년 납입분부터 사업소득금액 4,000만원 이하는 연 600만원까지 소득공제됩니다. 본문의 연 500만원은 개정 전 한도입니다.</li>
<li><strong>간이과세 기준</strong> — 직전 연도 공급대가(매출)가 1억 400만원 미만이면 간이과세를 적용받을 수 있습니다(일부 업종 제외).</li>
<li><strong>부가세 일정</strong> — 개인 일반과세자는 1월·7월에 확정신고하고, 4월·10월에는 세무서가 고지한 예정고지 세액을 냅니다.</li>
</ul>
<p><em>출처: 정책브리핑(노란우산 소득공제 확대, 2025-01-01 납입분부터) · 국세청 1인 미디어 창작자 세무 안내(간이과세 기준) · 부가가치세법 제48조.</em></p>
`;

// ── p2p-investment-risk (GB-21) ──
const p2pInvestmentRiskSupplement = `
<h2>온투업 P2P 이자 세금 — 15.4% 원천징수</h2>
<p>온라인투자연계금융업자(온투업 등록 플랫폼)를 통해 받는 이자는 소득세 14%와 지방소득세 1.4%를 더해 15.4%가 원천징수됩니다. 이자·배당 등 금융소득이 연 2,000만원을 넘으면 넘는 부분은 종합과세됩니다.</p>
<p>15.4%로 본문 표를 다시 계산하면 광고 수익률 10%에서 수수료 1~2%, 세금 약 1.5%, 부도 손실 5~10%를 뺀 실 수익률은 약 -3.5%~+2.5%입니다.</p>
<p><em>출처: 소득세법 제129조 제1항 제1호 나목 단서(온라인투자연계금융업자를 통해 받는 이자소득 100분의 14).</em></p>
`;

// ── retirement-planning-30s (GB-24) ──
const retirementPlanning30sSupplement = `
<h2>숫자 다시 확인 — 10억 목표의 월 적립액</h2>
<ul>
<li><strong>월 50만원이면 얼마</strong> — 연 7%(월복리)로 30년(360개월) 쌓으면 월 50만원은 약 6.1억원, 월 80만원은 약 9.8억원입니다. 60세에 10억원을 모으려면 월 약 82만원이 필요합니다.</li>
</ul>
<p><em>출처: 산술 계산(월복리 7%/12, 360개월 적립 미래가치).</em></p>
`;

// ── 반도체 성과급 뉴스 4편 (GB-09) — 2026-01-02 이후 코스피 증권거래세 0.05% + 농특세 0.15% ──
const securitiesTax2026Supplement = `
<h2>2026년 증권거래세 확인</h2>
<p>2026년 1월 2일부터 코스피 상장주식을 팔 때 증권거래세 0.05%와 농어촌특별세 0.15%를 더해 0.20%가 붙습니다. 2025년에 판 주식은 0.15%였습니다.</p>
<p><em>출처: 증권거래세법 시행령 제5조(유가증권시장 1만분의 5, 2026-01-02 시행) · 농어촌특별세법 제5조.</em></p>
`;

// ── sk-hynix-stock-2026 (MISSED-gb-7) ──
const skHynixStock2026Supplement = `
<h2>HBM4 양산 체제 — 2025년 9월 구축</h2>
<p>SK하이닉스는 2025년 9월 세계 최초로 HBM4 개발을 마치고 양산 체제를 구축했다고 발표했습니다.</p>
<p><em>출처: SK하이닉스 뉴스룸 「세계 최초 HBM4 개발 완료하고 양산 체제 구축」(2025-09).</em></p>
`;

// ── tax-refund-mistakes-2026 (GB-26) ──
const taxRefundMistakes2026Supplement = `
<h2>공제로 늘어나는 환급액은 결정세액까지입니다</h2>
<p>공제를 더 챙겨 늘어나는 환급액은 그해 원래 내야 할 세금(결정세액)보다 클 수 없습니다. 본문 결론의 50만·100만원은 예시일 뿐 평균 통계가 아니며, 실제 환급액은 소득과 공제 항목에 따라 사람마다 다릅니다.</p>
<p>본문은 2026년 귀속(2027년 1~2월 정산) 기준입니다. 2027년 귀속부터 월세 공제 한도는 연 1,400만원, 부양가족 소득요건은 300만원(근로소득만 있으면 총급여 750만원)으로 오르고 대중교통 40% 별도 공제는 없어집니다.</p>
<p><em>출처: 소득세법 제50조·제137조, 조세특례제한법 제95조의2·제126조의2(2026-12-22 공포).</em></p>
`;

// ── 2026-12-25 광고 아래 보강 4건 — 본문은 광고 위라 한 줄로만 적은 새 규칙을 자세히 적는다. 원문 대조 끝(각 출처 줄).
const jeonseScamPreventionSupplement = `
<h2>2026년 10월 30일부터 달라진 전세반환보증</h2>
<ul>
<li><strong>이름</strong> — 전세보증금반환보증이 전세반환보증으로 바뀌었습니다.</li>
<li><strong>이사 전 심사</strong> — 이사하기 전에 주택가격과 임대인의 보증금지 여부를 먼저 심사받고, 이사 뒤에는 대항력을 확인해 보증을 받습니다.</li>
<li><strong>전액 보증</strong> — 보증한도 안에서 전세보증금 전부를 보증합니다. 일부만 골라 가입할 수 없습니다.</li>
<li><strong>미성년 임대인</strong> — 보증을 신청한 날 임대인이 만 19세 미만이면 부모 등 법정대리인이 연대보증을 서야 합니다.</li>
<li><strong>다른 기관의 미반환 임대인</strong> — 한국주택금융공사나 SGI서울보증이 대신 보증금을 돌려준 임대인도 갚기 전까지는 가입할 수 없습니다(2026년 10월 1일 이후 계약하고 신청한 경우).</li>
</ul>
<p><em>출처: <a href="https://www.khug.or.kr/khmb/m/cc/nn/ccnn000002.jsp?idx=38384" target="_blank" rel="noopener noreferrer">주택도시보증공사 「전세보증 제도개선 사전 안내」(2026년 9월 9일)</a></em></p>
`;
const subscriptionAccountTipsSupplement = `
<h2>30세 이상 자녀를 부양가족에 넣으려면 — 2027년 11월 25일부터</h2>
<p>청약 가점에서 30세 이상 미혼 자녀를 부양가족으로 인정받으려면 같은 주민등록표에 함께 올라 있어야 하는 기간이 최근 1년에서 3년으로 길어집니다. 해외에 90일 넘게 이어서 머문 적이 있는지도 최근 3년을 보고, 있으면 부양가족에서 뺍니다. 2027년 11월 25일 이후 입주자 모집공고부터 적용하고, 그 전에 나온 공고는 종전 기준을 그대로 씁니다.</p>
<p><em>출처: <a href="https://www.law.go.kr/법령/주택공급에관한규칙" target="_blank" rel="noopener noreferrer">주택공급에 관한 규칙(국토교통부령 제1635호, 2026년 11월 24일 공포)</a> 별표 1, 부칙 제1조·제2조</em></p>
`;
const marriageTaxBenefitsSupplement = `
<h2>2027년부터 달라지는 결혼·출산 공제</h2>
<ul>
<li><strong>혼인세액공제</strong> — 2026년 12월 31일까지 혼인신고한 경우만 받습니다.</li>
<li><strong>출산·입양 세액공제</strong> — 2026년에 출산·입양한 자녀까지만 받고 2027년 귀속부터 없어집니다.</li>
<li><strong>부양가족 소득요건</strong> — 2027년 귀속부터 소득금액 300만원(근로소득만 있으면 총급여 750만원) 이하입니다. 2026년 귀속은 100만원(총급여 500만원)입니다.</li>
</ul>
<p><em>출처: 2026년 12월 22일 공포된 <a href="https://www.law.go.kr/법령/소득세법/(22151,20261222)" target="_blank" rel="noopener noreferrer">소득세법(법률 제22151호)</a>·<a href="https://www.law.go.kr/법령/조세특례제한법/(22152,20261222)" target="_blank" rel="noopener noreferrer">조세특례제한법(법률 제22152호)</a></em></p>
`;
const realEstateTaxComprehensiveSupplement = `
<h2>2027년분 종부세에서 달라지는 것</h2>
<ul>
<li><strong>1주택 기본공제</strong> — 거주하면 14억원, 거주하지 않으면 12억원입니다. 공시가격이 14억원 이하면 거주하지 않아도 종부세를 내지 않습니다. 부부 공동명의 1주택은 한 사람에 거주 시 9억원, 비거주 시 6억원입니다.</li>
<li><strong>공정시장가액비율</strong> — 법의 범위가 60~100%에서 70~100%로 올랐고, 정확한 비율은 시행령이 정합니다.</li>
<li><strong>장기보유 공제</strong> — 거주 기간 기준으로 바뀌고 공제 금액에 한도가 생깁니다.</li>
</ul>
<p><em>출처: <a href="https://www.law.go.kr/법령/종합부동산세법/(22153,20261222)" target="_blank" rel="noopener noreferrer">종합부동산세법(법률 제22153호)</a> 제8조·제9조</em></p>
`;

// 2026-10-05 재기반: individual-vs-corporate-tax(GB-01)·personal-loan-vs-debt-consolidation(GB-22)·us-treasury-bond(GB-13)·
// samsung-special-bonus-q3-preview-2027(GB-09) 보강은 10/4 배포(352451886)가 본문에서 같은 사실을 먼저 고쳐 뺐다
// (보강이 가리키던 본문 문장이 사라짐). retirement-planning-30s 는 국민연금 평균액 줄만 같은 이유로 뺐다.
/** 슬러그 → 보강 HTML (2026-10 guidesb 배치, 알파벳 순). supplements.ts 가 guideSupplements 에 합친다. */
export const guideSupplements202610: Record<string, string> = {
  "career-break-financial-plan": careerBreakFinancialPlanSupplement,
  "comprehensive-income-tax-2026": comprehensiveIncomeTax2026Supplement,
  "crypto-tax-2026": cryptoTax2026Supplement,
  "financial-income-tax": financialIncomeTaxSupplement,
  "gap-investment-risk": gapInvestmentRiskSupplement,
  "isa-account-guide": isaAccountGuideSupplement,
  "jeonse-scam-prevention": jeonseScamPreventionSupplement,
  "marriage-tax-benefits-2026": marriageTaxBenefitsSupplement,
  "minimum-wage-impact-2026": minimumWageImpactSupplement,
  "n-job-tax-2026": nJobTax2026Supplement,
  "p2p-investment-risk": p2pInvestmentRiskSupplement,
  "real-estate-tax-comprehensive": realEstateTaxComprehensiveSupplement,
  "retirement-planning-30s": retirementPlanning30sSupplement,
  "samsung-bonus-treasury-stock-15-trillion-2026": securitiesTax2026Supplement,
  "samsung-vs-sk-hynix-stock-bonus-2026": securitiesTax2026Supplement,
  "sk-hynix-ps-cash-vs-stock-scenarios-2026": securitiesTax2026Supplement,
  "sk-hynix-stock-2026": skHynixStock2026Supplement,
  "social-insurance-reduction": socialInsuranceReductionSupplement,
  "subscription-account-tips": subscriptionAccountTipsSupplement,
  "tax-refund-mistakes-2026": taxRefundMistakes2026Supplement,
  "unemployment-insurance-2026": unemploymentInsurance2026Supplement,
  "year-end-tax-2026": yearEndTax2026Supplement,
};
