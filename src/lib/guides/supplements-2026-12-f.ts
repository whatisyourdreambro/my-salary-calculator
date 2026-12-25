// 짧은 가이드 보강 2026-12 (f: 노동) — 마지막 광고 아래에서만 그려진다(src/app/guides/@below/[slug]).
// 규칙: 숫자와 조건은 각 항목의 출처 줄에 적은 공식 자료의 값만 쓴다. 본문(광고 위)은 건드리지 않는다.
// supplements-2026-12.ts 가 모아서 supplements.ts 끝에서 합친다.
//
// 2026-12-25 국가법령정보센터 원문 확인: 근로기준법(법률 제21784호, 2026-12-10 시행분) 제11조·제17조~제20조·제23조·제26조~제28조·제30조·제31조·제33조·
// 제36조·제37조(법률 제20520호 부칙 제2조)·제43조의2·제43조의4·제49조·제54조·제56조·제57조·제60조·제61조·제63조·제107조(법률 제21533호, 2026-10-08 시행),
// 2027-06-10 시행 제60조 제5항·제9항(시간 단위 연차, 불이익 금지), 같은 법 시행령 제6조·제8조·제17조·제18조·제34조·별표 1,
// 남녀고용평등법(법률 제21700호, 2026-11-27 시행) 제12조~제14조의2·제19조·제26조·제29조의2·제30조·제37조·제39조, 같은 법 시행령 제2조·제22조,
// 국가인권위원회법 제32조, 근로자퇴직급여 보장법 제8조·제9조, 기간제법 제6조·제17조, 최저임금법 제5조·같은 법 시행령 제3조, 고용보험법 제40조~제46조·제50조·제58조
// (2027-01-01 시행본도 같은 내용), 같은 법 시행령 제26조, 시행규칙 제82조의2, 국민연금법 부칙(2027년 5.0%씩),
// 소득세법 제12조·제47조·제55조·제59조~제59조의4(2027년 시행 제22151호와 부칙 제2조·제10조), 같은 법 시행령 제12조·제17조~제17조의3·제38조·제49조·제118조의6,
// 조세특례제한법 제29조의8·제30조(제22152호, 부칙 제12조), 같은 법 시행령 제26조의3·제26조의8·제27조.
// 그 밖의 공식 자료: 고용노동부 노동포털 질의회시(각 출처 줄의 번호), 국세상담센터 자주 묻는 상담, 찾기쉬운 생활법령정보, 공공데이터포털, 여성경력온센터.
// 계산 가정: 월 통상임금은 209시간으로 나눔. 2026년 근로자 4대보험은 국민연금 4.75%(월 659만원까지)·건강 3.595%·장기요양 건보료의 13.14%·고용 0.9%,
// 2027년은 국민연금 5.0%·장기요양 13.90%. 소득세는 본인 공제와 4대보험, 근로소득세액공제만 넣은 결정세액에 지방소득세 10%를 더함(사이트 엔진 annualTax2026 과 같은 값).

import { MINIMUM_WAGE_2026, MINIMUM_WAGE_2027 } from "@/config/minimumWage";
import { unemploymentDailyLowerBound } from "@/config/unemploymentBenefit";

/** 실업급여 하루 하한(8시간) — 정본 상수에서 */
const FLOOR_2026 = unemploymentDailyLowerBound(8, MINIMUM_WAGE_2026);
const FLOOR_2027 = unemploymentDailyLowerBound(8, MINIMUM_WAGE_2027);
const won = (n: number) => Math.round(n).toLocaleString("ko-KR");

const annualLeaveRefundSupplement = `
<h2>근속 연수별로 생기는 연차</h2>
<table>
<thead><tr><th>근속</th><th>연차</th><th>조건</th></tr></thead>
<tbody>
<tr><td>1년 미만</td><td>한 달에 1일, 모두 11일까지</td><td>그달을 모두 출근</td></tr>
<tr><td>1년, 2년</td><td>15일</td><td>1년 동안 80% 이상 출근</td></tr>
<tr><td>3년, 4년</td><td>16일</td><td>2년마다 1일씩 늘어남</td></tr>
<tr><td>5년, 6년</td><td>17일</td><td>위와 같음</td></tr>
<tr><td>21년 이상</td><td>25일</td><td>법이 정한 가장 많은 일수</td></tr>
</tbody>
</table>
<p>1년 동안 80%보다 적게 출근했다면 빠짐없이 나온 달마다 1일이 생깁니다. 직원이 다섯 명보다 적은 회사, 한 주에 15시간보다 짧게 일하기로 한 사람에게는 법의 연차 규정이 적용되지 않습니다. 그래도 근로계약서에 연차를 주기로 적었다면 회사는 지켜야 합니다.</p>
<h2>하루치 수당은 얼마인가</h2>
<p>회사 규칙이 정한 통상임금이나 평균임금으로 계산하고, 규칙이 없으면 통상임금으로 계산합니다. 월 통상임금이 300만원이고 하루 8시간 일한다면 300만원을 209시간으로 나눈 14,354원에 8시간을 곱해 하루 약 11만 4,800원입니다. 5일이 남았다면 약 57만 4천원입니다.</p>
<h2>입사 1년이 안 된 사람은 촉구 날짜가 다릅니다</h2>
<p>회사가 남은 연차의 수당을 주지 않으려면 아래 순서를 모두 서면으로 밟아야 합니다. 하나라도 빠지면 쓰지 못한 날의 수당을 줘야 합니다.</p>
<ol>
<li>입사 1년이 되기 3개월 전을 기준으로 10일 안에 남은 일수를 알리고, 쓸 날짜를 정해 달라고 요청합니다. 그 뒤에 생긴 연차는 1개월 전을 기준으로 5일 안에 다시 요청합니다.</li>
<li>직원은 요청을 받은 때부터 10일 안에 쓸 날짜를 알립니다.</li>
<li>답이 없으면 회사가 날짜를 정해 입사 1년이 되기 1개월 전까지 알립니다. 나중에 생긴 연차는 10일 전까지입니다.</li>
</ol>
<h2>2027년 6월 10일부터 시간 단위로 나눠 쓸 수 있습니다</h2>
<p>근로기준법이 바뀌어 직원이 연차를 시간 단위로 나눠 달라고 하면 회사가 주어야 합니다. 몇 시간 단위로, 며칠까지 나눌 수 있는지는 시행령이 정합니다. 그 전에는 회사와 반차나 반반차를 쓰기로 정한 곳에서만 나눠 쓸 수 있습니다. 같은 날부터 연차를 썼다는 이유로 불이익을 주는 것도 법으로 금지됩니다.</p>
<h2>연차수당에 관해 자주 묻는 질문</h2>
<ul>
<li><strong>수당은 언제 받고, 언제까지 청구할 수 있나요?</strong> — 회사가 정한 날이 없으면 연차를 쓸 수 있는 기간이 끝난 뒤 첫 급여일에 받습니다. 청구할 수 있는 3년은 급여일이 아니라 그 기간이 끝난 다음 날부터 셉니다. 퇴사했다면 14일 안에 다른 임금과 함께 정산받습니다.</li>
<li><strong>딱 1년을 채우고 그만두면 15일치 수당을 받나요?</strong> — 365일째에 그만두면 받지 못합니다. 15일은 1년을 일한 다음 날에 생기므로 366일째에도 직원이어야 합니다. 첫해에 달마다 생긴 연차가 남았다면 그 수당은 받습니다.</li>
<li><strong>회사가 정한 휴가일에 출근해 일했다면 수당이 없나요?</strong> — 회사가 그날 일을 받지 않겠다고 분명히 알리지 않았다면 받을 수 있습니다. 일한 기록을 남겨 두세요.</li>
</ul>
<p><em>출처: <a href="https://www.law.go.kr/법령/근로기준법/제60조" target="_blank" rel="noopener noreferrer">근로기준법 제60조</a>, <a href="https://www.law.go.kr/법령/근로기준법/제61조" target="_blank" rel="noopener noreferrer">제61조</a>, 제18조·제36조·제49조(시간 단위 연차는 2026년 6월 9일 공포, 2027년 6월 10일 시행), 고용노동부 질의회시 <a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=20704" target="_blank" rel="noopener noreferrer">5인 미만 회사</a>·<a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=15052" target="_blank" rel="noopener noreferrer">수당 계산</a>·<a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=15663" target="_blank" rel="noopener noreferrer">지급 시기</a>·<a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=20934" target="_blank" rel="noopener noreferrer">1년 뒤 퇴사</a>·<a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=15698" target="_blank" rel="noopener noreferrer">휴가일 출근</a> — 2026년 12월 25일 확인</em></p>
`;

const businessTripSupplement = `
<h2>같은 출장비라도 주는 방식에 따라 세금이 갈립니다</h2>
<table>
<thead><tr><th>회사가 준 돈</th><th>세금</th><th>확인할 것</th></tr></thead>
<tbody>
<tr><td>영수증대로 정산한 교통비와 숙박비</td><td>없음</td><td>영수증, 카드 내역</td></tr>
<tr><td>사내 지급 규정에 따른 출장 일비</td><td>실제 드는 비용 정도면 없음</td><td>규정과 출장 기록</td></tr>
<tr><td>출장과 상관없이 매달 같은 금액</td><td>있음</td><td>이름이 출장비여도 급여</td></tr>
<tr><td>내 차로 외근할 때 받는 월정액</td><td>월 20만원까지 없음</td><td>아래 네 가지 조건</td></tr>
</tbody>
</table>
<h2>자가운전보조금 20만원의 조건</h2>
<ol>
<li>직원 이름으로 된 차이거나 직원 이름으로 빌린 차입니다. 부부 공동명의도 됩니다. 배우자만의 이름이거나 부모, 자녀와 공동명의인 차는 안 됩니다.</li>
<li>직원이 직접 운전해 회사 일에 씁니다. 출퇴근에만 쓰는 차는 해당하지 않습니다.</li>
<li>시내 외근에 든 기름값과 교통비를 따로 받지 않습니다.</li>
<li>회사 규칙에 지급 기준이 적혀 있습니다.</li>
</ol>
<p>조건을 갖추면 기름값 영수증을 모으지 않아도 월 20만원까지 세금이 없습니다. 반대로 시내 외근비를 영수증으로 정산받으면서 월 20만원도 받으면, 20만원은 과세되는 급여입니다. 다른 지역으로 간 출장비는 따로 정산받아도 괜찮습니다.</p>
<h2>한 번 출장으로 계산해 보면</h2>
<p>2박 3일 출장에 기차 요금 11만원, 숙박비 18만원을 영수증으로 정산하고 규정에 따라 하루 3만원씩 일비 9만원을 받았다고 가정합니다. 하루 3만원이 밥값과 시내 교통비로 쓰는 정도라면 모두 38만원이 비과세이고 급여명세서의 과세 급여에는 들어가지 않습니다. 같은 38만원을 출장 증빙 없이 '격려금'으로 받으면 전부 급여로 과세됩니다.</p>
<p>영수증을 잃어버렸다면 카드 매출전표나 승차권 구매 내역으로 대신할 수 있는지 회사에 먼저 물어보세요. 해외 출장도 같은 방식으로 봅니다. 하루에 얼마까지 비과세라고 정해 둔 한도는 법에 없습니다.</p>
<p>매달 급여에 섞여 나오는 항목이 궁금하면 <a href="/guides/tax-free-meal-commute-2026">비과세 급여 항목</a>을 함께 보세요.</p>
<p><em>출처: <a href="https://www.law.go.kr/법령/소득세법시행령/제12조" target="_blank" rel="noopener noreferrer">소득세법 시행령 제12조 제3호</a>·<a href="https://www.law.go.kr/법령/소득세법시행령/제38조" target="_blank" rel="noopener noreferrer">제38조 제1항 제10호</a>, 소득세법 제12조 제3호 자목, 국세상담센터 <a href="https://call.nts.go.kr/call/qna/selectQnaInfo.do?mi=1318&amp;ctgId=CTG11893" target="_blank" rel="noopener noreferrer">자기차량운전보조금 상담 사례</a> — 2026년 12월 25일 확인</em></p>
`;

const careerGapSupplement = `
<h2>세금 감면에서 말하는 경력단절</h2>
<p>같은 회사에서 1년 이상 이어서 일하며 근로소득세를 원천징수한 기록이 있고, 아래 이유로 그만둔 날부터 2년이 지났으며 15년은 되지 않은 사람입니다.</p>
<table>
<thead><tr><th>그만둔 이유</th><th>인정되는 경우</th></tr></thead>
<tbody>
<tr><td>결혼</td><td>그만두고 1년 안에 혼인신고</td></tr>
<tr><td>임신</td><td>그만두고 2년 안에 임신하거나 난임시술</td></tr>
<tr><td>출산</td><td>그만둘 때 임신 중</td></tr>
<tr><td>육아</td><td>그만둘 때 8세 이하 자녀가 있음</td></tr>
<tr><td>자녀교육</td><td>그만둘 때 초·중·고에 다니는 자녀가 있음</td></tr>
<tr><td>가족돌봄</td><td>그만둘 때 등록 장애인 자녀가 있거나, 70세 이상이거나 등록 장애인인 부모(배우자 부모 포함)를 한집에서 모심</td></tr>
</tbody>
</table>
<p>2025년 3월 14일 이후에 취업한 사람부터는 남성도 같은 조건으로 받습니다. 새 회사는 중소기업이어야 하고 병원, 금융, 법무·회계처럼 대상에서 빠진 업종이 있습니다. 임원과 일용직, 사업주나 최대주주의 가족은 받지 못합니다.</p>
<h2>2027년에 취업하면 일하는 지역에 따라 달라집니다</h2>
<table>
<thead><tr><th>취업한 때</th><th>감면율</th><th>기간과 한도</th></tr></thead>
<tbody>
<tr><td>2026년 12월 31일까지</td><td>70%</td><td>3년, 해마다 200만원까지</td></tr>
<tr><td>2027년 1월 1일부터 2029년 말까지</td><td>70~90%</td><td>3년, 해마다 200만원까지</td></tr>
</tbody>
</table>
<p>전국을 네 권역으로 나누어 1권역은 70%, 2권역은 75%, 3권역은 80%, 4권역은 90%를 적용합니다. 어느 시·군이 몇 권역인지는 시행령이 정합니다. 2026년까지 취업해 감면을 받고 있던 사람도 남은 기간의 2027년 이후 소득에는 새 기준을 씁니다.</p>
<h2>신청서를 늦게 내도 받을 수 있습니다</h2>
<p>취업한 달의 다음 달 말일까지 '중소기업 취업자 소득세 감면신청서'를 회사에 냅니다. 이 날짜를 넘겨도 취업한 날부터 감면됩니다. 연말정산이 끝난 해의 세금은 경정청구로 돌려받고, 이미 퇴사했다면 주소지 세무서에 신청합니다. 예전 회사의 근로소득 원천징수영수증과 가족관계증명서를 준비하고, 임신이 이유였다면 병원 확인서도 챙기세요. 얼마나 줄어드는지는 <a href="/calc/smb-income-tax-break">중소기업 감면 계산기</a>에서 볼 수 있습니다.</p>
<h2>일자리를 찾는 동안</h2>
<ul>
<li>여성새로일하기센터는 2026년 12월부터 이름이 여성경력온센터로 바뀌었습니다. 전화는 1544-1199입니다. 국비 직업교육, 이력서 쓰기, 모의 면접을 돕습니다.</li>
<li>이 센터를 거쳐 여성인턴으로 3개월 일하고 정규직이나 상용직이 되어 6개월을 채우면 본인에게 60만원이 나옵니다(2026년 12월 안내 기준).</li>
<li>회사가 고용촉진장려금을 받으려면 구직자가 입사 전에 구직등록을 하고 취업지원 프로그램을 마쳐야 합니다. 여성 가장과 중증장애인은 프로그램 없이도 대상이 될 수 있습니다. 순서는 고용노동부 1350에 먼저 물어보세요.</li>
</ul>
<p><em>출처: <a href="https://www.law.go.kr/법령/조세특례제한법/(22152,20261222)" target="_blank" rel="noopener noreferrer">조세특례제한법(법률 제22152호) 제29조의8·제30조, 부칙 제12조</a>, <a href="https://www.law.go.kr/법령/조세특례제한법시행령/제27조" target="_blank" rel="noopener noreferrer">같은 법 시행령 제27조</a>·제26조의3·제26조의8, 국세상담센터 <a href="https://call.nts.go.kr/call/qna/selectQnaInfo.do?mi=1318&amp;ctgId=CTG11902" target="_blank" rel="noopener noreferrer">중소기업 취업자 감면 상담 사례</a>, <a href="https://saeil.mogef.go.kr/hom/jobOffer/jobOfferInternIntro.do" target="_blank" rel="noopener noreferrer">여성경력온센터 여성인턴 안내</a>, 고용보험법 시행령 제26조 — 2026년 12월 25일 확인</em></p>
`;

const childTuitionSupplement = `
<h2>세금과 교육비 공제를 함께 봐야 합니다</h2>
<table>
<thead><tr><th>학자금을 준 곳</th><th>소득세</th><th>교육비 세액공제</th></tr></thead>
<tbody>
<tr><td>회사가 직접</td><td>급여로 과세</td><td>등록금을 냈다면 받을 수 있음</td></tr>
<tr><td>사내근로복지기금</td><td>과세하지 않음</td><td>그 금액만큼은 받을 수 없음</td></tr>
<tr><td>학교 장학금</td><td>과세하지 않음</td><td>그 금액만큼은 받을 수 없음</td></tr>
</tbody>
</table>
<p>회사가 직접 준 돈에는 세금이 붙지만, 그 돈으로 낸 등록금은 15% 세액공제를 받습니다. 그래서 두 방식의 차이는 세율만 곱한 금액보다 작습니다.</p>
<h2>연봉 8,000만원인 직원이 500만원을 받으면</h2>
<p>회사가 직접 줄 때 늘어나는 부담을 차례로 셈하면 이렇습니다.</p>
<ol>
<li>소득세와 지방소득세가 약 118만 8천원 늘어납니다.</li>
<li>교육비 공제로 82만 5천원이 줄어듭니다. 500만원의 15%에 지방소득세 몫을 더한 금액입니다.</li>
<li>건강보험료(장기요양 포함)와 고용보험료가 약 24만 8천원 늘어납니다. 월급이 659만원을 넘어서 국민연금은 더 늘지 않습니다.</li>
</ol>
<p>모두 합치면 약 61만원입니다. 연봉 5,000만원인 직원은 같은 방식으로 약 36만원입니다. 사내근로복지기금이 줄 때는 늘어나는 세금과 보험료가 없습니다. 대학생 자녀의 등록금이고 본인 공제와 4대보험만 있다고 가정해 2026년 요율로 계산했습니다.</p>
<h2>교육비 공제에서 놓치기 쉬운 것</h2>
<ul>
<li>대학생은 한 사람에 해마다 900만원, 초·중·고등학생과 취학 전 아동은 300만원까지 15%를 공제합니다. 자녀의 대학원 등록금은 대상이 아닙니다.</li>
<li>등록금 800만원 가운데 500만원을 복지기금에서 받았다면 직접 낸 300만원만 공제합니다.</li>
<li>공제를 먼저 받고 다음 해에 기금에서 학자금을 받았다면, 그만큼 공제를 빼고 세금을 다시 정산해야 합니다.</li>
<li>2026년에 낸 교육비부터는 자녀가 아르바이트로 번 돈이 많아도 공제를 받습니다.</li>
</ul>
<h2>입사 전에 물어볼 말</h2>
<p>"학자금을 회사에서 주나요, 사내근로복지기금에서 주나요?" 한 문장이면 됩니다. 학기마다 받는지, 성적 조건이 있는지, 자녀 수에 한도가 있는지도 함께 물어보세요.</p>
<p><em>출처: <a href="https://www.law.go.kr/법령/소득세법시행령/제38조" target="_blank" rel="noopener noreferrer">소득세법 시행령 제38조</a>, <a href="https://www.law.go.kr/법령/소득세법시행령/제118조의6" target="_blank" rel="noopener noreferrer">제118조의6 제2항</a>, <a href="https://www.law.go.kr/법령/소득세법/제59조의4" target="_blank" rel="noopener noreferrer">소득세법 제59조의4 제3항</a>, 국세상담센터 <a href="https://call.nts.go.kr/call/qna/selectQnaInfo.do?mi=1318&amp;ctgId=CTG11910" target="_blank" rel="noopener noreferrer">교육비 세액공제 상담 사례</a> — 2026년 12월 25일 확인</em></p>
`;

const decemberVsJanuarySupplement = `
<h2>두 해의 연봉이 같으면 차이가 거의 없습니다</h2>
<p>성과급 1,000만원을 2026년 12월에 받을 때와 2027년 1월에 받을 때, 두 해의 소득세와 지방소득세를 더해 비교했습니다. 본인 공제와 4대보험만 있다고 가정하고 해마다 그해 보험료율로 계산한 값입니다. 고용보험료율은 두 해 모두 0.9%로 두었습니다.</p>
<table>
<thead><tr><th>2026년과 2027년 연봉</th><th>12월 지급</th><th>1월 지급</th></tr></thead>
<tbody>
<tr><td>5,000만원, 5,000만원</td><td>약 752만원</td><td>약 751만원</td></tr>
<tr><td>5,000만원, 6,500만원</td><td>약 962만원</td><td>약 1,004만원</td></tr>
</tbody>
</table>
<p>이듬해 연봉이 크게 오르는 사람은 1월에 받을 때 약 42만원을 더 냅니다. 성과급의 일부가 15% 구간에서 24% 구간으로 올라가고, 총급여가 7,000만원을 넘으면서 근로소득세액공제 한도도 66만원에서 50만원으로 줄기 때문입니다. 반대로 이듬해에 휴직하거나 연봉이 줄어들면 1월에 받는 쪽이 적게 냅니다.</p>
<h2>통장에 들어온 날과 세금이 붙는 해는 다를 수 있습니다</h2>
<ul>
<li>실적 평가로 정하는 성과급은 개인별 금액이 확정된 해의 소득으로 볼 수 있습니다. 12월에 확정하고 1월에 입금했다면 12월이 속한 해의 소득일 수 있다는 뜻입니다.</li>
<li>이익 처분으로 주는 상여는 주주총회 등에서 처분을 결의한 날의 소득입니다.</li>
</ul>
<p>회사가 어느 해의 급여로 신고했는지는 원천징수영수증에서 확인합니다. 자세한 구분은 <a href="/guides/bonus-payout-timing-2026">성과급 귀속연도 글</a>에 있습니다.</p>
<h2>12월에 받았다면 연말까지 할 수 있는 일</h2>
<ul>
<li>연금저축과 IRP는 12월 31일까지 넣은 금액만 그해 공제 대상입니다. 연금저축은 600만원, IRP까지 합치면 900만원이 한 해 한도입니다.</li>
<li>총급여가 5,500만원을 넘으면 연금계좌 공제율이 16.5%에서 13.2%로 내려갑니다. 900만원을 넣은 사람이라면 돌려받는 돈이 29만 7천원 줄어드니, 성과급 때문에 이 선을 넘는지 미리 계산해 보세요.</li>
<li>2027년에 넣는 돈부터는 시행령이 정하는 청년이 IRP 같은 퇴직연금계좌에 넣은 금액에 연봉과 상관없이 16.5%를 적용합니다.</li>
<li>신용카드 공제는 총급여의 25%를 넘게 쓴 금액부터 시작합니다. 성과급을 받으면 이 기준 금액도 함께 올라갑니다.</li>
</ul>
<p><em>출처: <a href="https://www.law.go.kr/법령/소득세법시행령/제49조" target="_blank" rel="noopener noreferrer">소득세법 시행령 제49조</a>, <a href="https://www.law.go.kr/법령/소득세법/제55조" target="_blank" rel="noopener noreferrer">소득세법 제55조</a>·제59조, <a href="https://www.law.go.kr/법령/소득세법/(22151,20261222)" target="_blank" rel="noopener noreferrer">2027년 시행 소득세법(법률 제22151호) 제59조의3</a>, <a href="https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7869&amp;mi=2315" target="_blank" rel="noopener noreferrer">국세청 근로소득 수입시기 안내</a> — 2026년 12월 25일 확인</em></p>
`;

const dismissalSupplement = `
<h2>직원이 다섯 명보다 적은 회사는 다릅니다</h2>
<table>
<thead><tr><th>보호</th><th>5인 이상</th><th>5인 미만</th></tr></thead>
<tbody>
<tr><td>30일 전 예고 또는 예고수당</td><td>있음</td><td>있음</td></tr>
<tr><td>정당한 이유가 있어야 해고</td><td>있음</td><td>없음</td></tr>
<tr><td>서면 통지</td><td>있음</td><td>없음</td></tr>
<tr><td>노동위원회 구제신청</td><td>있음</td><td>없음</td></tr>
</tbody>
</table>
<p>일하다 다쳐서 쉬는 기간과 출산휴가 기간, 그 뒤 30일, 그리고 육아휴직 기간에는 회사 크기와 상관없이 해고할 수 없습니다. 회사가 사업을 계속할 수 없게 된 때처럼 예외가 있습니다.</p>
<h2>예고수당은 하루 임금의 30배입니다</h2>
<p>한 달 치 월급이 아니라 하루 통상임금에 30일을 곱합니다. 하루 8시간 일하고 월 통상임금이 250만원이면 이렇게 계산합니다.</p>
<ol>
<li>시간급: 250만원 ÷ 209시간 = 약 11,962원</li>
<li>하루: 11,962원 × 8시간 = 약 95,700원</li>
<li>30일: 약 287만원</li>
</ol>
<p>일한 지 3개월이 안 되었거나, 재해처럼 어쩔 수 없는 일로 회사가 사업을 계속할 수 없거나, 일부러 회사에 큰 손해를 끼친 경우에는 예고수당이 없습니다.</p>
<h2>해고 통지를 받은 날부터 할 일</h2>
<ul>
<li>해고 이유와 날짜가 적힌 문서를 요구합니다. 5인 이상 회사가 말로만 한 해고는 효력이 없습니다. 이메일은 이유와 날짜가 자세히 적혀 있으면 문서로 인정한 판결이 있습니다.</li>
<li>사직서에 서명하지 않습니다. 서명하면 회사가 스스로 그만둔 것이라고 주장할 수 있습니다.</li>
<li>해고일부터 3개월 안에 회사가 있는 지역의 지방노동위원회에 구제를 신청합니다. 말로 한 해고도 3개월이 지나면 신청할 수 없습니다. 정부24에서도 낼 수 있고, 월평균 임금이 300만원보다 적으면 무료 노무사를 신청할 수 있습니다.</li>
<li>결과에 불복하면 통지를 받은 날부터 10일 안에 중앙노동위원회에 재심을, 그 뒤에는 15일 안에 행정소송을 냅니다.</li>
<li>돌아가고 싶지 않으면 복직 대신 그동안의 임금 이상을 돈으로 받게 해 달라고 신청할 수 있습니다. 심문회의 날짜를 통보받기 전에 신청서를 내야 합니다.</li>
</ul>
<p>회사가 명령을 따르지 않으면 한 번에 3,000만원까지 이행강제금이 나옵니다.</p>
<h2>해고된 사람의 실업급여</h2>
<p>해고되기 전 18개월 동안 고용보험에 들어 임금을 받은 날이 180일 이상이면 받습니다. 횡령이나 긴 무단결근처럼 큰 잘못으로 해고된 경우는 빠집니다. 금액은 <a href="/unemployment-benefit">실업급여 계산기</a>로 확인하세요.</p>
<p><em>출처: <a href="https://www.law.go.kr/법령/근로기준법/제26조" target="_blank" rel="noopener noreferrer">근로기준법 제23조·제26조~제28조</a>, <a href="https://www.law.go.kr/법령/근로기준법/제31조" target="_blank" rel="noopener noreferrer">제30조·제31조·제33조</a>, 남녀고용평등법 제19조 제3항, 고용노동부 질의회시 <a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=14726" target="_blank" rel="noopener noreferrer">해고예고수당 계산</a>, 찾기쉬운 생활법령정보 <a href="https://www.easylaw.go.kr/CSP/csp1/lifeLawDetail/getLifeLawDetail.do?csmfldSeq=514&amp;csmfldClsfSeq=12&amp;itrfldNo=1&amp;itritmNo=1&amp;itrrlNo=2" target="_blank" rel="noopener noreferrer">5인 미만 회사의 적용 범위</a>·<a href="https://www.easylaw.go.kr/CSP/csp1/lifeLawDetail/getLifeLawDetail.do?csmfldSeq=514&amp;csmfldClsfSeq=12&amp;itrfldNo=4&amp;itritmNo=2&amp;itrrlNo=2" target="_blank" rel="noopener noreferrer">서면 통지</a>·<a href="https://www.easylaw.go.kr/CSP/csp1/lifeLawDetail/getLifeLawDetail.do?csmfldSeq=514&amp;csmfldClsfSeq=12&amp;itrfldNo=5&amp;itritmNo=2&amp;itrrlNo=1" target="_blank" rel="noopener noreferrer">구제신청 방법</a>·<a href="https://www.easylaw.go.kr/CSP/csp1/lifeLawDetail/getLifeLawDetail.do?csmfldSeq=514&amp;csmfldClsfSeq=12&amp;itrfldNo=5&amp;itritmNo=1&amp;itrrlNo=1" target="_blank" rel="noopener noreferrer">무료 노무사</a>, 고용보험법 제40조·제58조 — 2026년 12월 25일 확인</em></p>
`;

const employerCheckSupplement = `
<h2>국민연금 자료로 평균 월급을 어림하는 법</h2>
<p>공공데이터포털에는 회사별 국민연금 가입자 수와 그달에 고지한 보험료가 매달 올라옵니다. 가입자가 3명 이상인 법인과 10명 이상인 개인사업장만 나옵니다. 로그인 없이 내려받는 CSV 파일이라 컴퓨터에서 여는 편이 낫습니다.</p>
<ol>
<li>고지한 금액을 가입자 수로 나눕니다.</li>
<li>그 값을 보험료율로 나눕니다. 회사 몫과 직원 몫을 합친 요율로, 2026년은 9.5%, 2027년 1월 고지분부터 10%입니다.</li>
</ol>
<p>예를 들어 2026년 11월 자료에서 가입자가 40명이고 고지 금액이 1,900만원이면 한 사람에 47만 5천원, 9.5%로 나누면 월 500만원입니다. 2027년 6월까지 보험료는 월급 659만원까지만 매기므로 임금이 높은 회사는 실제보다 낮게 나옵니다.</p>
<p>새로 들어온 사람과 나간 사람의 수도 함께 나옵니다. 휴직으로 보험료를 쉬는 사람도 나간 수에 들어갈 수 있으니, 한 달만 보지 말고 여러 달을 견줘 보세요.</p>
<h2>체불 명단에 없다고 안심할 수는 없습니다</h2>
<table>
<thead><tr><th>구분</th><th>기준</th><th>볼 수 있는 곳</th></tr></thead>
<tbody>
<tr><td>체불사업주 명단 공개</td><td>3년 안에 체불로 유죄가 두 번 이상 확정되고, 1년 안의 체불이 3,000만원 이상</td><td><a href="https://www.moel.go.kr/info/defaulter/defaulterList.do" target="_blank" rel="noopener noreferrer">고용노동부 누리집</a>에 3년 동안 공개</td></tr>
<tr><td>상습체불사업주</td><td>한 해에 석 달 치 이상 체불하거나, 다섯 번 이상 모두 3,000만원 이상 체불</td><td>누구나 보는 명단은 아님. 정부 지원과 공공 입찰에서 불이익</td></tr>
</tbody>
</table>
<p>기준이 높아서 임금을 밀린 적이 있는 회사도 명단에 없을 수 있습니다. 명단에는 사업주 이름과 회사 이름이 함께 나오므로 대표자 이름으로도 찾아보세요. 없으면 다른 자료를 더 봐야 합니다.</p>
<h2>면접에서 확인할 네 가지</h2>
<ul>
<li>급여일이 며칠이고 지난 1년 동안 밀린 적이 있는지</li>
<li>연봉에 야근수당이나 퇴직금이 들어 있는지</li>
<li>수습 기간의 임금과 4대보험 가입일</li>
<li>근로계약서를 출근 첫날 주는지</li>
</ul>
<p>상장사라면 사업보고서의 직원 현황에 평균 근속연수와 1인 평균 급여가 있습니다. <a href="/salary-db/listed">상장사 공시 연봉</a>에서 회사별로 찾아볼 수 있습니다.</p>
<p><em>출처: <a href="https://www.law.go.kr/법령/근로기준법/제43조의2" target="_blank" rel="noopener noreferrer">근로기준법 제43조의2</a>·<a href="https://www.law.go.kr/법령/근로기준법/제43조의4" target="_blank" rel="noopener noreferrer">제43조의4</a>, <a href="https://www.data.go.kr/data/15083277/fileData.do" target="_blank" rel="noopener noreferrer">공공데이터포털 「국민연금 가입 사업장 내역」</a>, 국민연금법 부칙 — 2026년 12월 25일 확인</em></p>
`;

const overtimeNightHolidaySupplement = `
<h2>월급 300만원이면 야근 두 시간에 얼마인가</h2>
<p>하루 8시간, 주 5일 일한다면 월 통상임금을 209시간으로 나눈 값이 시간급입니다. 300만원이면 약 14,354원입니다. 아침 9시에 출근해 저녁 6시에 퇴근하는 회사라면 이렇게 됩니다.</p>
<table>
<thead><tr><th>일한 시간</th><th>계산</th><th>받을 돈</th></tr></thead>
<tbody>
<tr><td>평일 저녁 6~8시</td><td>2시간 × 1.5배</td><td>43,062원</td></tr>
<tr><td>평일 밤 10~12시 야근</td><td>2시간 × 2배</td><td>57,416원</td></tr>
<tr><td>휴일 8시간</td><td>8시간 × 1.5배</td><td>172,248원</td></tr>
<tr><td>휴일 10시간</td><td>8시간 × 1.5배 + 2시간 × 2배</td><td>229,664원</td></tr>
</tbody>
</table>
<p>통상임금에는 기본급과 매달 정해진 수당이 들어갑니다. 정기상여금도 들어갈 수 있으니 <a href="/calc/ordinary-wage">통상임금 계산기</a>로 시간급부터 구해 보세요.</p>
<h2>회사와 사람에 따라 달라지는 규정</h2>
<ul>
<li>직원이 다섯 명보다 적은 회사는 50%를 더할 의무가 없습니다. 일한 시간만큼의 임금은 줘야 합니다.</li>
<li>같은 일을 하는 다른 직원보다 짧게 일하기로 한 시간제 직원은 약속한 시간을 넘긴 때부터 50%를 더 받습니다. 모든 직원이 똑같이 하루 6시간씩 일하는 회사라면 8시간까지는 더하지 않아도 됩니다.</li>
<li>근로조건을 정하는 권한이 있고 출퇴근이 자유로운 관리자에게는 연장·휴일 가산이 없습니다. 팀장 같은 직함만으로 정하지 않습니다.</li>
<li>노사가 서면으로 합의한 보상휴가제라면 돈 대신 휴가를 줍니다. 야근 2시간은 3시간 휴가로 세고, 쓰지 못한 휴가는 돈으로 받습니다.</li>
</ul>
<h2>야근수당에 세금이 없는 직종</h2>
<p>공장 생산직, 운전·운송, 돌봄, 미용, 숙박·조리, 매장 판매, 청소·경비 같은 직종이고 전년 총급여가 3,700만원 이하인 사람입니다. 월정액급여가 260만원 이하인 달에 받은 연장·야간·휴일수당이 한 해 240만원까지 비과세입니다. 월정액급여를 셀 때 식대는 넣고 야근수당과 부정기 상여는 뺍니다. 같은 직종의 일용직은 한도 없이 비과세이지만, 건설 현장 일용직은 해당하지 않습니다.</p>
<h2>야근수당에 관해 자주 묻는 질문</h2>
<ul>
<li><strong>야근 신청서를 내지 않으면 수당을 못 받나요?</strong> — 회사가 시켰거나 승인한 일이라면 신청서가 없어도 근로시간입니다. 지시한 메시지와 일한 기록을 남기세요.</li>
<li><strong>토요일에 일하면 휴일수당인가요?</strong> — 회사가 토요일을 휴일로 정했으면 휴일근로입니다. 따로 정한 것이 없으면 휴일이 아닌 휴무일이라서, 하루 8시간이나 한 주 40시간을 넘긴 시간만 연장근로가 됩니다.</li>
</ul>
<p><em>출처: <a href="https://www.law.go.kr/법령/근로기준법/제56조" target="_blank" rel="noopener noreferrer">근로기준법 제56조·제57조·제63조</a>, 기간제법 제6조, 고용노동부 질의회시 <a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=16285" target="_blank" rel="noopener noreferrer">시간제 가산</a>·<a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=14780" target="_blank" rel="noopener noreferrer">관리자</a>·<a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=20927" target="_blank" rel="noopener noreferrer">보상휴가</a>·<a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=11983" target="_blank" rel="noopener noreferrer">토요일</a>, <a href="https://www.law.go.kr/법령/소득세법시행령/제17조" target="_blank" rel="noopener noreferrer">소득세법 시행령 제17조</a>, 국세상담센터 <a href="https://call.nts.go.kr/call/qna/selectQnaInfo.do?mi=1318&amp;ctgId=CTG11917" target="_blank" rel="noopener noreferrer">생산직 연장수당 상담 사례</a> — 2026년 12월 25일 확인</em></p>
`;

const overtimeProofSupplement = `
<h2>청구가 늦어질수록 앞 달부터 사라집니다</h2>
<p>임금은 급여일부터 3년이 지나면 청구할 수 없습니다. 달마다 따로 셉니다. 급여일이 25일인 회사라면 이렇습니다.</p>
<table>
<thead><tr><th>소송이나 지급명령을 낸 때</th><th>받을 수 있는 가장 오래된 급여</th></tr></thead>
<tbody>
<tr><td>2027년 1월 말</td><td>2024년 2월 급여일 분</td></tr>
<tr><td>2027년 6월 말</td><td>2024년 7월 급여일 분</td></tr>
</tbody>
</table>
<p>회사에 내용증명으로 청구했다면 6개월 안에 소송이나 지급명령 신청까지 해야 청구한 날을 인정받습니다. 3년이 지나기 전에 회사가 밀린 금액을 인정하는 문서를 써 주면 그때부터 3년을 새로 셉니다.</p>
<h2>늦게 주면 1년에 20% 이자가 붙습니다</h2>
<p>예전에는 퇴사한 사람만 받던 지연이자를 다니고 있는 직원도 받습니다. 2025년 10월 23일 이후의 급여일에 밀린 임금부터이고, 급여일 다음 날부터 하루 단위로 계산합니다. 밀린 수당이 100만원이고 182일 늦었다면 약 99,700원입니다.</p>
<p>수당을 줘야 하는지를 법원이나 노동위원회에서 다툴 만하다고 인정되는 동안에는 이 이자가 붙지 않을 수 있습니다.</p>
<h2>벌칙도 무거워졌습니다</h2>
<p>연장·야간·휴일수당을 주지 않은 사업주는 2026년 10월 8일부터 5년 이하의 징역 또는 5,000만원 이하의 벌금 대상입니다. 그 전에는 3년 이하의 징역 또는 3,000만원 이하의 벌금이었습니다. 직원이 처벌을 원하지 않는다고 밝히면 기소하지 않으므로, 돈을 받기 전에 처벌불원서부터 써 주면 불리합니다. 체불로 명단이 공개된 사업주가 공개 기간에 또 밀리면 직원의 뜻과 상관없이 기소할 수 있습니다.</p>
<h2>진정서에 붙일 표 만들기</h2>
<ol>
<li>날짜, 약속한 퇴근 시각, 실제로 일을 끝낸 시각, 한 일을 한 줄에 적습니다.</li>
<li>각 줄에 증거 이름을 붙입니다. 예: 메신저 1, 출입기록 3.</li>
<li>달마다 시간을 더해 시간급과 1.5배를 곱하고, 이미 받은 수당을 뺍니다.</li>
<li>급여일을 함께 적으면 이자와 3년 기한을 바로 계산할 수 있습니다.</li>
</ol>
<p>회사에 알려질까 걱정되면 노동포털 신고센터에 익명으로 제보할 수 있습니다. 다만 본인이 못 받은 돈을 돌려받으려면 진정서를 내야 합니다. 접수부터 대지급금까지의 순서는 <a href="/guides/wage-delayed-claim-2026">임금체불 신고 글</a>에 이어집니다.</p>
<p><em>출처: <a href="https://www.law.go.kr/법령/근로기준법/제37조" target="_blank" rel="noopener noreferrer">근로기준법 제37조</a>(2024년 10월 22일 개정 부칙 제2조), <a href="https://www.law.go.kr/법령/근로기준법/제107조" target="_blank" rel="noopener noreferrer">제107조(2026년 4월 7일 개정)</a>, 제49조, 같은 법 시행령 제17조·제18조, 찾기쉬운 생활법령정보 <a href="https://www.easylaw.go.kr/CSP/csp1/lifeLawDetail/getLifeLawDetail.do?csmfldSeq=1694&amp;csmfldClsfSeq=12&amp;itrfldNo=2&amp;itritmNo=4&amp;itrrlNo=1" target="_blank" rel="noopener noreferrer">임금의 시효와 중단</a>, 고용노동부 <a href="https://labor.moel.go.kr/anmtDclrCntr/main.do" target="_blank" rel="noopener noreferrer">노동포털 상담·신고센터</a> — 2026년 12월 25일 확인</em></p>
`;

const harassmentSupplement = `
<h2>어디에 신고할 수 있나</h2>
<table>
<thead><tr><th>기관</th><th>할 수 있는 일</th><th>기한</th></tr></thead>
<tbody>
<tr><td>고용노동부 1350</td><td>회사가 조사나 조치를 하지 않은 것을 신고. 노동포털에서 익명 신고도 가능</td><td>빠를수록 좋습니다</td></tr>
<tr><td>노동위원회</td><td>조치를 안 하거나 불이익을 준 회사에 시정 신청</td><td>그런 일이 있은 날부터 6개월</td></tr>
<tr><td>국가인권위원회 1331</td><td>조사와 권고</td><td>일이 있은 날부터 1년이 원칙</td></tr>
<tr><td>경찰 112</td><td>강제추행, 스토킹, 불법 촬영 고소</td><td>죄에 따라 다릅니다</td></tr>
</tbody>
</table>
<p>같은 일로 경찰 수사나 다른 구제 절차가 이미 시작되었거나 끝났으면 국가인권위원회는 진정을 받아 주지 않습니다. 인권위원회의 조사를 원하면 어디부터 갈지 1331에 먼저 물어보세요.</p>
<p>남녀고용평등법은 함께 사는 가족끼리만 일하는 곳을 빼면 직원이 한 명인 회사에도 적용됩니다. 피해자가 아니어도 알게 된 사람은 누구나 회사에 신고할 수 있습니다.</p>
<h2>회사가 지켜야 하는 순서</h2>
<ol>
<li>신고를 받으면 바로 조사합니다. 조사하는 동안에도 필요하면 피해자의 근무 장소를 바꾸거나 유급휴가를 줘야 합니다. 피해자가 원하지 않는 조치는 하지 못합니다.</li>
<li>사실로 확인되면 피해자가 요청한 조치를 하고, 가해자를 징계하거나 자리를 옮깁니다. 징계하기 전에 피해자의 의견을 들어야 합니다.</li>
<li>조사하며 알게 된 내용을 피해자의 뜻과 달리 다른 사람에게 말하면 안 됩니다.</li>
</ol>
<p>고객이나 거래처 사람에게 당했을 때도 근무 장소를 바꾸거나 유급휴가를 달라고 회사에 요청할 수 있습니다.</p>
<h2>어겼을 때의 제재</h2>
<ul>
<li>조사하지 않거나, 사실로 확인하고도 조치하지 않거나, 비밀을 새어 나가게 하면 500만원 이하 과태료입니다.</li>
<li>신고한 사람이나 피해자를 해고, 전보, 낮은 평가로 괴롭히면 3년 이하의 징역 또는 3,000만원 이하의 벌금입니다.</li>
<li>사업주가 직접 저지르면 1,000만원 이하 과태료입니다. 2026년 11월 27일부터는 법인의 대표자, 그리고 사업주나 대표자의 배우자와 4촌 안 친척인 상급자·직원도 같은 과태료 대상입니다.</li>
<li>노동위원회는 손해를 배상하라고 명할 수 있습니다. 고의가 뚜렷하거나 되풀이된 일이면 손해액의 3배까지입니다. 이 절차에서 증명할 책임은 회사에 있습니다.</li>
</ul>
<h2>그만두게 되었다면</h2>
<p>성희롱을 당해 스스로 그만둔 경우도 실업급여를 받을 수 있는 이유로 인정됩니다. 회사에 낸 신고서나 조사 결과를 고용센터에 내세요. 고용보험에 든 기간 같은 다른 조건은 그대로 갖춰야 합니다.</p>
<h2>기록은 이렇게 남기세요</h2>
<p>날짜와 시간, 장소, 들은 말을 그대로 적고, 함께 있던 사람의 이름을 덧붙입니다. 메시지는 화면을 저장하고 원본도 지우지 않습니다. 가까운 사람에게 그날 털어놓은 대화도 도움이 됩니다. 회사에 신고할 때는 이메일처럼 날짜가 남는 방법을 쓰세요.</p>
<p><em>출처: <a href="https://www.law.go.kr/법령/남녀고용평등과일ㆍ가정양립지원에관한법률/제14조" target="_blank" rel="noopener noreferrer">남녀고용평등법 제12조~제14조의2·제26조·제29조의2·제30조·제37조·제39조(2026년 5월 26일 개정)</a>, 같은 법 시행령 제22조, <a href="https://www.law.go.kr/법령/국가인권위원회법/제32조" target="_blank" rel="noopener noreferrer">국가인권위원회법 제32조</a>, 고용노동부 <a href="https://labor.moel.go.kr/anmtDclrCntr/main.do" target="_blank" rel="noopener noreferrer">노동포털 상담·신고센터</a>, 찾기쉬운 생활법령정보 <a href="https://www.easylaw.go.kr/CSP/csp1/lifeLawDetail/getLifeLawDetail.do?csmfldSeq=722&amp;csmfldClsfSeq=12&amp;itrfldNo=2&amp;itritmNo=1&amp;itrrlNo=1" target="_blank" rel="noopener noreferrer">실업급여를 받을 수 있는 퇴사 사유</a> — 2026년 12월 25일 확인</em></p>
`;

const taxFreePaySupplement = `
<h2>세금을 떼지 않는 급여 항목과 한도</h2>
<table>
<thead><tr><th>항목</th><th>한도</th><th>놓치기 쉬운 조건</th></tr></thead>
<tbody>
<tr><td>식대</td><td>월 20만원</td><td>회사 밥을 먹으면 식대는 과세</td></tr>
<tr><td>자가운전보조금</td><td>월 20만원</td><td>본인 이름 차로 외근할 때만</td></tr>
<tr><td>보육수당</td><td>자녀 한 명에 월 20만원</td><td>2026년 급여는 2020년 이후 출생, 2027년 급여는 2021년 이후 출생</td></tr>
<tr><td>출산지원금</td><td>전액</td><td>출생 뒤 2년 안에 받은 두 번까지</td></tr>
<tr><td>직무발명보상금</td><td>연 700만원</td><td>사내 발명 규정에 따른 돈</td></tr>
<tr><td>생산직 등 야근수당</td><td>연 240만원</td><td>월정액 260만원, 전년 총급여 3,700만원 이하</td></tr>
</tbody>
</table>
<p>보육수당은 그해 1월 1일에 여섯 번째 생일이 이미 지났는지를 봅니다. 그래서 2019년에 태어난 자녀의 수당에는 2026년 급여부터 세금이 붙습니다. 출산지원금은 2027년 1월 1일 이후에 받는 돈부터 임신 중에 받은 것도 비과세입니다.</p>
<h2>같은 연봉이라도 식대가 따로 있으면 덜 뗍니다</h2>
<p>연봉 4,000만원 안에 식대 월 20만원이 들어 있는 사람과 전부 기본급인 사람을 견주면, 식대가 있는 쪽이 해마다 약 55만원을 덜 냅니다. 소득세와 지방소득세가 약 32만원, 4대보험료가 약 23만원 줄어듭니다. 본인 공제만 넣고 2026년 요율로 계산한 값입니다.</p>
<p>보험료가 줄면 국민연금 기준 소득도 조금 낮아져 나중에 받을 연금이 그만큼 줄어듭니다.</p>
<h2>명세서에서 확인할 것</h2>
<ul>
<li>식대가 '비과세'로 적혀 있는지 봅니다. 연봉계약서나 급여 규정에 식대가 정해져 있지 않으면 비과세로 처리할 수 없습니다.</li>
<li>보육수당은 자녀 수만큼 받습니다. 대상 자녀가 둘이면 월 40만원까지입니다. 부부가 각자 회사에서 받아도 됩니다.</li>
<li>식대와 회사 식당을 함께 쓰면 식대에 세금이 붙습니다. 야근할 때 먹는 저녁밥은 따로 봅니다.</li>
<li>두 회사에 다니면 식대와 보육수당은 두 곳을 합쳐 한도를 세고, 자가운전보조금은 회사마다 셉니다.</li>
</ul>
<p>빠진 비과세 항목은 연말정산 때 회사에 말하거나 나중에 경정청구로 바로잡습니다. 식대를 넣고 뺀 실수령액은 <a href="/calc/2026-year">연봉 계산기</a>에서 비교해 보세요.</p>
<p><em>출처: <a href="https://www.law.go.kr/법령/소득세법/제12조" target="_blank" rel="noopener noreferrer">소득세법 제12조 제3호</a>, <a href="https://www.law.go.kr/법령/소득세법/(22151,20261222)" target="_blank" rel="noopener noreferrer">2027년 시행 소득세법(법률 제22151호) 부칙 제2조</a>, <a href="https://www.law.go.kr/법령/소득세법시행령/제17조" target="_blank" rel="noopener noreferrer">같은 법 시행령 제12조·제17조·제17조의2·제17조의3</a>, 국세상담센터 <a href="https://call.nts.go.kr/call/qna/selectQnaInfo.do?mi=1318&amp;ctgId=CTG11918" target="_blank" rel="noopener noreferrer">식대</a>·<a href="https://call.nts.go.kr/call/qna/selectQnaInfo.do?mi=1318&amp;ctgId=CTG11919" target="_blank" rel="noopener noreferrer">출산·보육수당</a> 상담 사례 — 2026년 12월 25일 확인</em></p>
`;

const resignationSupplement = `
<h2>해고, 권고사직, 자진퇴사는 받는 돈이 다릅니다</h2>
<table>
<thead><tr><th>그만두는 방식</th><th>실업급여</th><th>해고예고수당과 구제신청</th></tr></thead>
<tbody>
<tr><td>해고</td><td>큰 잘못이 없으면 받음</td><td>예고수당은 회사 크기와 무관, 구제신청은 5인 이상</td></tr>
<tr><td>권고사직</td><td>회사 사정이면 받음</td><td>없음. 스스로 동의한 것이므로</td></tr>
<tr><td>자진퇴사</td><td>원칙은 못 받음</td><td>없음</td></tr>
</tbody>
</table>
<p>실업급여를 받으려면 그만두기 전 18개월 동안 고용보험에 들어 임금을 받은 날이 180일 이상이어야 합니다. 무급인 토요일은 세지 않으므로 여섯 달만 다니고 그만두면 모자랄 수 있습니다.</p>
<p>권고사직은 회사의 제안에 직원이 동의하는 일입니다. 동의하지 않아도 됩니다. 거절했는데도 나가라고 하면 그때부터는 해고입니다. 회사는 30일 전에 알리거나 예고수당을 줘야 하고, 5인 이상 회사라면 정당한 이유와 서면 통지도 있어야 합니다.</p>
<h2>실업급여가 걸린 서류는 이직확인서입니다</h2>
<p>고용센터는 회사가 낸 이직확인서로 이직 사유와 임금을 확인합니다. 직원이 발급요청서를 내면 회사는 10일 안에 내주거나 고용센터에 보내야 합니다. 10일이 지나도 주지 않으면 이직확인서 없이 고용센터에 신청하세요. 고용센터가 회사에 요구합니다.</p>
<ol>
<li>이직확인서에 적힌 이직 사유와 마지막 석 달 임금을 봅니다.</li>
<li>'개인 사정'으로 되어 있으면 회사에 고쳐 달라고 문자나 이메일로 요청합니다.</li>
<li>고쳐 주지 않으면 고용센터에 권고사직을 제안받은 메시지, 면담 녹음, 사직서 사본을 냅니다.</li>
</ol>
<h2>잃을 수 있는 금액</h2>
<p>고용보험에 3년 이상 5년 미만 든 50세 미만은 180일을 받습니다. 하루 8시간 일한 사람의 가장 낮은 하루 금액은 2026년에 그만두면 ${won(FLOOR_2026)}원, 2027년 1월 1일 이후에 그만두면 ${won(FLOOR_2027)}원입니다. 180일이면 약 ${won((FLOOR_2026 * 180) / 10_000)}만원과 약 ${won((FLOOR_2027 * 180) / 10_000)}만원입니다. 본인의 날짜와 임금은 <a href="/unemployment-benefit">실업급여 계산기</a>에 넣어 보세요.</p>
<h2>서명하기 전에</h2>
<ul>
<li>위로금, 지급일, 남은 연차의 수당을 합의서에 숫자로 적습니다. 위로금은 법으로 정해진 금액이 없어 적지 않으면 받기 어렵습니다.</li>
<li>'앞으로 어떤 이의도 제기하지 않는다'는 문장이 있으면 밀린 수당과 퇴직금이 모두 계산되었는지 먼저 확인합니다.</li>
<li>횡령이나 긴 무단결근 같은 큰 잘못 때문에 권고받은 사직이면 실업급여를 받지 못합니다.</li>
<li>그 자리에서 답하지 말고 며칠 생각할 시간을 달라고 하세요.</li>
</ul>
<p><em>출처: <a href="https://www.law.go.kr/법령/고용보험법/제58조" target="_blank" rel="noopener noreferrer">고용보험법 제40조~제46조·제50조·제58조</a>, <a href="https://www.law.go.kr/법령/고용보험법시행규칙/제82조의2" target="_blank" rel="noopener noreferrer">같은 법 시행규칙 제82조의2</a>, 찾기쉬운 생활법령정보 <a href="https://www.easylaw.go.kr/CSP/csp1/lifeLawDetail/getLifeLawDetail.do?csmfldSeq=722&amp;csmfldClsfSeq=12&amp;itrfldNo=2&amp;itritmNo=1&amp;itrrlNo=1" target="_blank" rel="noopener noreferrer">구직급여 수급자격</a>, 근로기준법 제23조·제26조·제27조 — 2026년 12월 25일 확인</em></p>
`;

const workContractSupplement = `
<h2>문서로 받아야 하는 내용</h2>
<table>
<thead><tr><th>적혀 있어야 할 것</th><th>정규직</th><th>계약직, 시간제</th></tr></thead>
<tbody>
<tr><td>임금의 항목, 계산 방법, 지급 방법</td><td>예</td><td>예</td></tr>
<tr><td>일하는 시간</td><td>예</td><td>예, 쉬는 시간까지</td></tr>
<tr><td>휴일과 연차</td><td>예</td><td>예</td></tr>
<tr><td>일하는 장소와 업무</td><td>알려 주면 됨</td><td>예</td></tr>
<tr><td>계약 기간</td><td>해당 없음</td><td>예</td></tr>
<tr><td>일하는 요일과 요일별 시간</td><td>해당 없음</td><td>시간제만 예</td></tr>
</tbody>
</table>
<p>일을 시작하기 전, 계약할 때 받는 것이 원칙입니다. 이메일이나 앱으로 보낸 전자문서도 되니 내려받아 두세요. 계약을 바꿔 임금이나 시간이 달라지면 바뀐 내용도 문서로 받습니다. 취업규칙이나 단체협약이 바뀌어 달라진 때에는 직원이 요구해야 내줍니다. 직원이 다섯 명보다 적은 회사는 연차 규정이 적용되지 않아 그 칸이 없을 수 있습니다.</p>
<h2>서명했어도 효력이 없는 문장</h2>
<ul>
<li>"1년 안에 그만두면 300만원을 물어낸다." 일을 그만둘 때 낼 돈을 미리 정하는 약속은 법이 금지합니다. 다만 회사가 교육비를 내주고 정해진 기간을 일하면 갚지 않아도 되게 한 약속은 여기에 들지 않습니다.</li>
<li>"퇴직금은 월급에 포함한다." 1년 이상 일했다면 그만둘 때 퇴직금을 따로 받을 수 있습니다. 다만 퇴직금 몫이 월급과 나뉘어 적혀 있었다면 이미 받은 그 금액은 돌려줘야 할 수 있습니다.</li>
<li>"수습 석 달은 최저임금의 80%." 1년 이상 계약한 수습 직원에게만 석 달 동안 90%까지 줄일 수 있습니다. 2026년은 시간당 9,288원, 2027년은 9,630원이 가장 낮은 금액입니다. 단순 노무직은 줄일 수 없습니다.</li>
</ul>
<h2>적힌 조건과 실제가 다르면</h2>
<p>계약서에 적힌 임금이나 시간이 실제와 다르면 바로 계약을 끝낼 수 있고 손해배상도 청구할 수 있습니다. 직원이 다섯 명 이상인 회사라면 손해배상을 노동위원회에 신청할 수 있고, 취업하려고 이사한 사람에게는 돌아갈 여비도 줘야 합니다.</p>
<h2>4시간만 일하는 날의 쉬는 시간</h2>
<p>4시간을 일하면 30분, 8시간이면 1시간을 쉬게 해야 합니다. 2026년 12월 10일부터는 4시간 일하는 직원이 쉬지 않고 일찍 끝내겠다고 분명히 요청하면 30분을 주지 않아도 됩니다. 회사가 먼저 없앨 수는 없습니다.</p>
<h2>계약서를 못 받았다면</h2>
<p>채용 공고, 합격 문자, 급여 입금 내역을 모아 두면 약속한 조건을 보여 줄 수 있습니다. 회사에 문자로 "계약서 사본을 보내 주세요"라고 요청한 기록도 도움이 됩니다. 월급이 약속과 맞는지는 <a href="/calc/2026-year">연봉 실수령액 계산기</a>로 확인하세요.</p>
<p><em>출처: <a href="https://www.law.go.kr/법령/근로기준법/제17조" target="_blank" rel="noopener noreferrer">근로기준법 제17조·제19조·제20조·제54조</a>, 같은 법 시행령 별표 1, <a href="https://www.law.go.kr/법령/기간제및단시간근로자보호등에관한법률/제17조" target="_blank" rel="noopener noreferrer">기간제법 제17조</a>, <a href="https://www.law.go.kr/법령/최저임금법/제5조" target="_blank" rel="noopener noreferrer">최저임금법 제5조</a>, 고용노동부 질의회시 <a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=20729" target="_blank" rel="noopener noreferrer">계약서를 주는 때</a>·<a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=15431" target="_blank" rel="noopener noreferrer">교육비 약속</a>, 찾기쉬운 생활법령정보 <a href="https://www.easylaw.go.kr/CSP/csp1/lifeLawDetail/getLifeLawDetail.do?csmfldSeq=999&amp;csmfldClsfSeq=12&amp;itrfldNo=3&amp;itritmNo=2&amp;itrrlNo=1" target="_blank" rel="noopener noreferrer">월급에 넣은 퇴직금</a> — 2026년 12월 25일 확인</em></p>
`;

export const guideSupplements202612F: Record<string, string> = {
  "annual-leave-refund-2026": annualLeaveRefundSupplement,
  "business-trip-expense-tax-2026": businessTripSupplement,
  "career-gap-rehire-benefit-2026": careerGapSupplement,
  "child-tuition-tax-free-2026": childTuitionSupplement,
  "december-vs-january-bonus-2026": decemberVsJanuarySupplement,
  "dismissal-procedure-2026": dismissalSupplement,
  "employer-blacklist-check-2026": employerCheckSupplement,
  "overtime-night-holiday-pay-2026": overtimeNightHolidaySupplement,
  "overtime-proof-claim-2026": overtimeProofSupplement,
  "sexual-harassment-protection-2026": harassmentSupplement,
  "tax-free-meal-commute-2026": taxFreePaySupplement,
  "voluntary-vs-recommended-resignation-2026": resignationSupplement,
  "work-contract-check-7-2026": workContractSupplement,
};
