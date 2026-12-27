// 연봉협상 철(1~3월) 가이드 네 편의 광고 아래 보강 (2026-12-26) — 마지막 광고 아래에서만 그려진다(src/app/guides/@below/[slug]).
// supplements.ts 가 모아서 합친다. 본문(광고 위)은 짧은 답과 첫 표만 두고, 나머지 표와 예외, 출처는 여기에 둔다.
//
// 규칙
//  - 이직 통계의 숫자는 src/data/payRaiseStats.ts 와 같다(y27RaisePages.test.ts 가 견준다).
//  - 법의 답에는 조문과 예외를 함께 적는다. 한 사람의 사건을 판단해 주지 않고, 마지막에 물어볼 곳을 적는다.
//  - 고용노동부 인터넷상담 답변은 법적 효력이 있는 결정이 아니다. '…라고 답했습니다'로 쓴다.
//  - 평가로 연봉을 깎은 판결(서울고등법원 2020나2048391)은 변호사의 신문 기고로만 확인했다. '그렇게 본 판결이 있다'까지만 쓴다.
//
// 2026-12-26 국가법령정보센터에서 다시 읽은 조문: 근로기준법 제2조·제4조·제11조·제17조·제19조·제20조·제23조·제26조~제28조·제36조·제37조·
// 제43조·제43조의8·제49조·제94조·제95조·제97조·제107조·제114조, 같은 법 시행령 제8조·제8조의2·제17조·제18조·별표 1, 고용보험법 제10조·
// 제40조·제41조·제45조·제46조·제48조·제58조·제62조·제116조·별표 1, 같은 법 시행규칙 별표 2, 기간제법 제4조·제17조·제24조와 시행령 별표 1,
// 채용절차법 제3조·제4조·제17조, 최저임금법 제5조·제6조, 민법 제110조·제660조~제662조.
// 다시 볼 날: 2027-01 초(고용보험법 시행규칙 별표 2, 실업급여 개편안) · 2027-06(2025년 일자리이동통계).

import { MINIMUM_WAGE_2027 } from "@/config/minimumWage";

const won = (n: number) => Math.round(n).toLocaleString("ko-KR");
/** 1년 이상 계약한 수습 직원의 하한 — 최저임금의 90% */
const PROBATION_2027 = won(MINIMUM_WAGE_2027.hourly * 0.9);

const jobChangeSupplement = `
<h2>해마다 월급이 올라 옮긴 사람의 비율</h2>
<table class="sm:break-keep">
<thead><tr><th>해</th><th>오른 사람</th><th>줄어든 사람</th></tr></thead>
<tbody>
<tr><td>2024년</td><td>57.8%</td><td>41.3%</td></tr>
<tr><td>2023년</td><td>60.7%</td><td>38.4%</td></tr>
<tr><td>2022년</td><td>65.1%</td><td>34.0%</td></tr>
<tr><td>2021년</td><td>62.4%</td><td>36.5%</td></tr>
<tr><td>2020년</td><td>59.2%</td><td>39.8%</td></tr>
<tr><td>2019년</td><td>67.2%</td><td>32.0%</td></tr>
<tr><td>2018년</td><td>62.5%</td><td>36.3%</td></tr>
<tr><td>2017년</td><td>59.6%</td><td>38.9%</td></tr>
</tbody>
</table>
<p>앞 해 12월과 견준 값입니다. 2024년은 통계가 시작된 2017년 뒤로 오른 사람의 비율이 가장 낮습니다. 2025년 결과는 2027년 6월 무렵에 나옵니다.</p>
<h2>어디에서 어디로 옮겼나</h2>
<table class="sm:break-keep">
<thead><tr><th>떠난 곳</th><th>대기업으로</th><th>중소기업으로</th><th>비영리로</th></tr></thead>
<tbody>
<tr><td>중소기업</td><td>11.8%</td><td>81.4%</td><td>6.8%</td></tr>
<tr><td>대기업</td><td>37.0%</td><td>56.6%</td><td>6.4%</td></tr>
<tr><td>비영리기업</td><td>6.1%</td><td>30.5%</td><td>63.5%</td></tr>
</tbody>
</table>
<p>대기업을 떠난 사람도 절반 넘게 중소기업으로 갔습니다. 2024년에 회사를 옮긴 등록취업자 384만 8천 명을 센 값입니다.</p>
<h2>한 해에 몇 명이 회사를 옮기나</h2>
<table class="sm:break-keep">
<thead><tr><th>나이</th><th>옮긴 사람</th><th>비율</th></tr></thead>
<tbody>
<tr><td>전체</td><td>384만 8천 명</td><td>14.7%</td></tr>
<tr><td>15~29세</td><td>77만 8천 명</td><td>21.4%</td></tr>
<tr><td>30대</td><td>82만 2천 명</td><td>15.7%</td></tr>
<tr><td>40대</td><td>70만 2천 명</td><td>12.3%</td></tr>
<tr><td>50대</td><td>78만 8천 명</td><td>13.0%</td></tr>
<tr><td>60세 이상</td><td>75만 9천 명</td><td>13.5%</td></tr>
</tbody>
</table>
<p>2024년에는 세는 사람의 범위가 바뀌어 앞 해의 비율과 견주지 않습니다. 한 해 뒤에도 일하고 있는 사람만 보면, 다닌 지 1년이 안 됐던 사람은 39.0%가, 10년 넘게 다닌 사람은 2.8%가 다른 회사로 옮겨 있었습니다.</p>
<h2>자주 묻는 질문</h2>
<ul>
<li><strong>이직 연봉을 10% 올려 받으면 많이 받는 건가요?</strong> — 공식 평균이 없어 많다 적다를 말할 수 없습니다. 월급이 300만원이면 10%는 30만원입니다. 2024년에 옮긴 사람 가운데 한 달 25만원 이상 오른 사람은 열에 넷쯤(40.6%)입니다.</li>
<li><strong>중소기업에서 대기업으로 옮기면 월급이 얼마나 오르나요?</strong> — 규모를 옮긴 사람의 월급 변화를 낸 공식 통계는 없습니다. 2024년 12월 평균 월급은 대기업 613만원, 중소기업 307만원이지만 하는 일과 경력이 다른 사람들의 평균입니다. 옮긴다고 그만큼 오르는 것은 아닙니다.</li>
<li><strong>이직 연봉협상이 결렬되면 합격도 취소되나요?</strong> — 연봉과 입사일을 구체적으로 정하기 전이면 보호받기 어렵습니다. 정한 뒤에 회사가 취소하면 해고로 보아 다툴 수 있습니다(직원 5명 이상 회사).</li>
</ul>
<p>희망연봉을 묻는 메일에는 <a href="/guides/salary-negotiation-script-2026">처우협의 메일 예시</a>를 고쳐 답장하세요. 지금 회사에 남기로 했다면 <a href="/guides/salary-negotiation-real-scripts-2026">연봉협상이 결렬된 뒤의 연봉과 계약</a>을, 새 회사의 계약서를 받았다면 <a href="/guides/work-contract-check-7-2026">서명하기 전에 볼 것</a>을 이어서 보세요.</p>
<p><em>출처: <a href="https://mods.go.kr/board.es?mid=a10301010000&amp;bid=11113&amp;act=view&amp;list_no=445347" target="_blank" rel="noopener noreferrer">국가데이터처 2024년 일자리이동통계(2026년 6월 4일)</a>, 국가통계포털 <a href="https://kosis.kr/statHtml/statHtml.do?orgId=101&amp;tblId=DT_1JTJ_B010" target="_blank" rel="noopener noreferrer">임금수준간 이동</a>·<a href="https://kosis.kr/statHtml/statHtml.do?orgId=101&amp;tblId=DT_1JTJ_B002" target="_blank" rel="noopener noreferrer">기업규모간 이동</a>, <a href="https://mods.go.kr/board.es?act=view&amp;bid=11113&amp;list_no=443648&amp;mid=a10301030500" target="_blank" rel="noopener noreferrer">2024년 임금근로일자리 소득</a>, <a href="https://repository.kli.re.kr/handle/2021.oak/12192" target="_blank" rel="noopener noreferrer">한국노동연구원 노동리뷰 2026년 9월호</a>, <a href="https://biz.heraldcorp.com/article/10771085" target="_blank" rel="noopener noreferrer">헤럴드경제 2026년 6월 14일</a>, <a href="https://www.law.go.kr/법령/근로기준법/제23조" target="_blank" rel="noopener noreferrer">근로기준법 제23조·제28조</a>, <a href="https://www.law.go.kr/법령/채용절차의공정화에관한법률/제4조" target="_blank" rel="noopener noreferrer">채용절차법 제3조·제4조</a>, 고용노동부 답변 <a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202606291053054400816" target="_blank" rel="noopener noreferrer">합격 취소</a>. 2026년 12월 26일 확인</em></p>
`;

const brokenTalksSupplement = `
<h2>결렬된 뒤 해고 통보를 받았다면</h2>
<table class="sm:break-keep">
<thead><tr><th>회사가 지켜야 할 것</th><th>직원 5명 이상</th><th>4명 이하</th></tr></thead>
<tbody>
<tr><td>정당한 이유(근로기준법 제23조)</td><td>필요</td><td>적용 안 됨</td></tr>
<tr><td>이유와 때를 서면으로 알림(제27조)</td><td>필요</td><td>적용 안 됨</td></tr>
<tr><td>30일 전 예고나 30일분 통상임금(제26조)</td><td>필요</td><td>필요</td></tr>
<tr><td>노동위원회 구제신청(제28조)</td><td>3개월 안</td><td>할 수 없음</td></tr>
</tbody>
</table>
<p>일한 지 3개월이 안 됐거나, 천재지변 같은 부득이한 사유로 사업을 이어 갈 수 없거나, 근로자가 일부러 큰 손해를 끼친 경우에는 30일 예고를 하지 않아도 됩니다. 구제신청의 기한은 해고된 날부터 3개월입니다. 순서는 <a href="/guides/dismissal-procedure-2026">부당해고 구제신청 글</a>에 있습니다.</p>
<h2>계약직이 재계약을 앞두고 알아 둘 것</h2>
<ul>
<li>회사가 제시한 조건이 맞지 않는다면, 어떤 조건에서 의견이 달랐는지를 메일로 남깁니다. 고용노동부는 재계약 과정에서 임금 같은 조건에 의견이 달라 계약이 안 된 때를 정당한 이직 사유로 인정한다고 답했습니다(2026년 1월과 10월)</li>
<li>갱신될 것으로 믿을 만한 사정이 있었다면, 갱신을 거절한 이유가 합리적이라는 것은 회사가 증명해야 합니다(대법원 2015두44493)</li>
<li>2년을 넘겨 일하면 원칙적으로 기간을 정하지 않은 근로자로 봅니다(기간제법 제4조, 직원 5명 이상). 고령자나 전문직처럼 예외가 있습니다</li>
</ul>
<h2>실업급여에서 자주 걸리는 조건</h2>
<ul>
<li>다른 회사로 옮기거나 가게를 차리려고 그만두면 받을 수 없습니다(고용보험법 제58조제2호)</li>
<li>전에 실업급여를 받았다면 그때까지 일한 기간은 다시 세지 않습니다(제41조제2항)</li>
<li>65세가 지나 새로 취업한 사람은 대상이 아닙니다. 65세 전부터 이어서 가입한 사람은 받을 수 있습니다(제10조)</li>
<li>하루 금액은 그만두기 전 평균임금의 60%이고 위아래 한도가 있습니다(제45조, 제46조)</li>
<li>18개월보다 긴 기간을 보는 예외가 있습니다. 아프거나 다쳐 30일 이상 이어서 보수를 못 받았으면 그만큼 늘려 보고, 일주일에 15시간 미만이고 이틀 이하로 일하던 사람은 24개월을 볼 수 있습니다(제40조제2항)</li>
<li>임신·출산·육아 같은 사유로 일을 구할 수 없을 때는 고용센터에 신고하면 12개월을 최대 4년까지 늘릴 수 있습니다(제48조제2항)</li>
</ul>
<p>회사가 그만두라고 권했다면 <a href="/guides/voluntary-vs-recommended-resignation-2026">권고사직 절차</a>를 먼저 보세요.</p>
<h2>합의가 됐다면 남겨 둘 네 가지</h2>
<ul>
<li>세금 떼기 전 연봉과 그 안에 든 항목(기본급, 고정 수당, 정해진 상여금)</li>
<li>적용 시작 달. 1월분부터 거슬러 받는지도 함께</li>
<li>다시 논의하기로 한 날과 목표</li>
<li>바뀐 내용을 적은 서면을 언제 주는지. 받을 문서는 <a href="/guides/work-contract-check-7-2026">연봉 계약서와 근로계약서의 차이</a>에서 확인합니다</li>
</ul>
<p>한 번 더 요청하거나 거절하는 글은 <a href="/guides/salary-negotiation-script-2026">연봉협상 메일 예시</a>를 고쳐 쓰면 됩니다.</p>
<p><em>출처: <a href="https://www.law.go.kr/법령/고용보험법/제58조" target="_blank" rel="noopener noreferrer">고용보험법 제10조·제40조·제41조·제45조·제46조·제48조·제58조·제62조·제116조</a>, 같은 법 시행규칙 별표 2, <a href="https://www.law.go.kr/법령/근로기준법/제23조" target="_blank" rel="noopener noreferrer">근로기준법 제23조·제26조·제27조·제28조·제36조</a>, <a href="https://www.law.go.kr/법령/민법/제660조" target="_blank" rel="noopener noreferrer">민법 제660조·제661조</a>, 고용노동부 답변 <a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202005121324016531000" target="_blank" rel="noopener noreferrer">결렬과 실업급여</a>·<a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202601270353441870304" target="_blank" rel="noopener noreferrer">계약직 재계약(1월)</a>·<a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202610160516503910192" target="_blank" rel="noopener noreferrer">계약직 재계약(10월)</a>·<a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202507081056582100894" target="_blank" rel="noopener noreferrer">사직과 권고사직</a>·<a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202408270423041710854" target="_blank" rel="noopener noreferrer">말로 한 합의</a>·<a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202603090222013720951" target="_blank" rel="noopener noreferrer">인상분 미지급</a>·<a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202407100437282080517" target="_blank" rel="noopener noreferrer">퇴사 뒤 소급분</a>·<a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202604231231097420283" target="_blank" rel="noopener noreferrer">이직 사유 정정</a>, 고용노동부 질의회시 <a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=15576" target="_blank" rel="noopener noreferrer">근로기준과-476</a>·<a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=15434" target="_blank" rel="noopener noreferrer">근기 68207-2328</a>·<a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=15794" target="_blank" rel="noopener noreferrer">근로기준팀-973</a>, 대법원 <a href="https://www.law.go.kr/판례/(98두625)" target="_blank" rel="noopener noreferrer">98두625</a>·<a href="https://www.law.go.kr/판례/(2007두1729)" target="_blank" rel="noopener noreferrer">2007두1729</a>·<a href="https://www.law.go.kr/판례/(2015두44493)" target="_blank" rel="noopener noreferrer">2015두44493</a>, 국가통계포털 <a href="https://kosis.kr/statHtml/statHtml.do?orgId=118&amp;tblId=DT_118019_A004" target="_blank" rel="noopener noreferrer">월별 임금결정률</a>·<a href="https://kosis.kr/statHtml/statHtml.do?orgId=336&amp;tblId=DT_336003N_CH9_F002" target="_blank" rel="noopener noreferrer">사업체패널조사</a>, <a href="https://v.daum.net/v/20260303095704484" target="_blank" rel="noopener noreferrer">이투데이 2026년 3월 3일(인크루트 설문, 95% 신뢰수준에서 ±2.25%p)</a>. 2026년 12월 26일 확인. 고용노동부 답변은 법적 효력이 있는 결정이 아니며, 내 경우는 고용센터나 1350에 물어보세요.</em></p>
`;

const freezeAndCutSupplement = `
<h2>널리 퍼진 말과 실제</h2>
<table class="sm:break-keep">
<thead><tr><th>이런 말</th><th>실제</th></tr></thead>
<tbody>
<tr><td>연봉 동결은 불법이다</td><td>아닙니다. 최저임금보다 적거나, 정해진 인상을 멈추거나, 합의한 인상분을 안 줄 때 위법입니다</td></tr>
<tr><td>삭감은 무조건 불법이다</td><td>본인 동의, 단체협약, 정당한 절차로 바꾼 규정으로는 할 수 있습니다</td></tr>
<tr><td>통보하면 그대로 깎인다</td><td>계약으로 정한 연봉은 본인 동의가 원칙이고, 위에 적은 세 가지 예외가 있습니다</td></tr>
<tr><td>말없이 받으면 동의한 것이다</td><td>그것만으로는 아닙니다. 평가로 연봉을 정해 온 회사에서는 다르게 본 판결도 있습니다</td></tr>
<tr><td>평가로 깎아도 10%까지다</td><td>10분의 1 한도는 징계 감봉의 규정입니다</td></tr>
<tr><td>20% 깎이면 무조건 실업급여를 받는다</td><td>2개월 이상, 본인이 따로 동의하지 않은 삭감, 보수를 받은 180일 같은 요건이 더 있습니다</td></tr>
</tbody>
</table>
<h2>회사 규정이나 단체협약으로 깎을 때의 한계</h2>
<ul>
<li>근로자 과반수가 든 노동조합이 있으면 그 노동조합, 없으면 근로자 과반수의 동의를 받아야 합니다(근로기준법 제94조제1항, 직원 5명 이상)</li>
<li>근로자 과반수의 동의는 회사의 간섭 없이 모여 의견을 나누고 찬반을 모으는 방식이어야 합니다. 사내 전산망에서 한 사람씩 받은 78%의 동의는 인정되지 않았습니다(대법원 2026년 6월 25일 2025다215010)</li>
<li>동의를 받지 않았다면 내용이 합리적이라는 이유만으로 유효해지지 않습니다(대법원 전원합의체 2017다35588). 동의권을 남용한 특별한 경우만 예외입니다</li>
<li>임금을 낮추는 단체협약도 합리성을 크게 잃어 노동조합의 목적을 벗어났다면 효력이 없습니다(대법원 99다67536)</li>
<li>개인 계약이 회사 규정이나 단체협약의 기준보다 낮으면 그 부분은 무효이고, 규정이나 협약의 기준이 적용됩니다(근로기준법 제97조, 노동조합법 제33조)</li>
<li>이미 받을 임금을 회사에 돌려주는 '반납'은 각자의 자유로운 뜻으로만 할 수 있습니다(고용노동부 근기 68207-843)</li>
</ul>
<h2>실업급여의 20%를 셈하는 법</h2>
<table class="sm:break-keep">
<thead><tr><th>깎이기 전 한 달</th><th>20% 줄어든 금액</th></tr></thead>
<tbody>
<tr><td>250만원</td><td>200만원 이하</td></tr>
<tr><td>300만원</td><td>240만원 이하</td></tr>
<tr><td>400만원</td><td>320만원 이하</td></tr>
<tr><td>500만원</td><td>400만원 이하</td></tr>
</tbody>
</table>
<ul>
<li>통상임금에, 규정이나 계약으로 정해 둔 상여금을 더해 견줍니다. 일하기로 정한 시간이 20% 이상 달라진 경우도 봅니다(고용노동부 2026년 12월 답변)</li>
<li>단체협약, 회사 규정, 근로계약으로 2개월 이상 낮아지는 것이 확정됐다면 두 달이 지나기 전에 그만둬도 됩니다. 그 서류로 증명합니다(2026년 11월 답변)</li>
<li>하루 실업급여는 그만두기 전 3개월의 평균임금으로 셈합니다. 깎인 월급을 오래 받다가 나가면 금액도 줄어들 수 있습니다(고용보험법 제45조). 2028년 1월 1일부터 그만두는 사람은 그만두기 전 1년의 보수로 셈합니다</li>
</ul>
<h2>덜 받은 임금을 청구할 때</h2>
<ul>
<li><strong>기한</strong>: 받을 날부터 3년입니다(근로기준법 제49조). 퇴직하면 14일 안에 모두 받아야 하고, 특별한 사정이 있으면 합의해 늦출 수 있습니다(제36조)</li>
<li><strong>이자</strong>: 늦게 주면 연 20%가 붙습니다(제37조). 회사를 다니는 동안 밀린 임금은 2025년 10월 23일부터 생긴 것에만 붙습니다. 회생·파산 절차나 법원에서 다투는 동안에는 붙지 않을 수 있습니다(시행령 제18조)</li>
<li><strong>3배 청구</strong>: 회사가 일부러 주지 않았거나, 한 해에 석 달 이상 밀렸거나, 밀린 돈이 석 달 치 통상임금 이상이면 밀린 임금의 3배까지 법원에 청구할 수 있습니다(제43조의8, 2025년 10월 23일부터). 퇴직금은 빠집니다</li>
<li><strong>처벌</strong>: 임금을 주지 않으면 5년 이하 징역이나 5천만원 이하 벌금입니다(제107조, 2026년 10월 8일부터). 피해자가 처벌을 원하지 않으면 기소하지 않는 것이 원칙이고, 체불로 이름이 공개된 회사는 예외입니다</li>
</ul>
<p>신고 순서와 대지급금은 <a href="/guides/wage-delayed-claim-2026">임금체불 신고 글</a>에 있습니다.</p>
<p><em>출처: <a href="https://www.law.go.kr/법령/근로기준법/제4조" target="_blank" rel="noopener noreferrer">근로기준법 제4조·제36조·제37조·제43조·제43조의8·제49조·제94조·제95조·제97조·제107조</a>, <a href="https://www.law.go.kr/법령/최저임금법/제6조" target="_blank" rel="noopener noreferrer">최저임금법 제6조</a>, 고용보험법 시행규칙 별표 2, 대법원 <a href="https://www.law.go.kr/판례/(2018다200709)" target="_blank" rel="noopener noreferrer">2018다200709</a>·<a href="https://www.law.go.kr/판례/(2020다232136)" target="_blank" rel="noopener noreferrer">2020다232136</a>·<a href="https://www.law.go.kr/판례/(2025다215010)" target="_blank" rel="noopener noreferrer">2025다215010</a>·<a href="https://www.law.go.kr/판례/(99다67536)" target="_blank" rel="noopener noreferrer">99다67536</a>·<a href="https://www.law.go.kr/판례/(98다22185)" target="_blank" rel="noopener noreferrer">98다22185</a>·<a href="https://www.law.go.kr/판례/(2017다35588,35595)" target="_blank" rel="noopener noreferrer">2017다35588</a>, 고용노동부 답변 <a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202412101156567680570" target="_blank" rel="noopener noreferrer">연봉 동결</a>·<a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202511071114430800408" target="_blank" rel="noopener noreferrer">임금 삭감</a>·<a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202612090215423360049" target="_blank" rel="noopener noreferrer">2할 기준</a>·<a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202611260338068530785" target="_blank" rel="noopener noreferrer">두 달 전 퇴사</a>·<a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202612230907226300669" target="_blank" rel="noopener noreferrer">개별 동의</a>, 고용노동부 질의회시 <a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=15538" target="_blank" rel="noopener noreferrer">정기승급 동결</a>·<a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=15820" target="_blank" rel="noopener noreferrer">평가와 감봉</a>·<a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=11164" target="_blank" rel="noopener noreferrer">임금 반납</a>, <a href="https://www.hankyung.com/article/202603305327i" target="_blank" rel="noopener noreferrer">한국경제 2026년 3월 31일 변호사 기고(평가로 깎은 판결)</a>, <a href="https://mods.go.kr/board.es?mid=a10301010000&amp;bid=213&amp;act=view&amp;list_no=448189" target="_blank" rel="noopener noreferrer">국가데이터처 2026년 11월 소비자물가</a>, <a href="https://v.daum.net/v/20260303095704484" target="_blank" rel="noopener noreferrer">이투데이 2026년 3월 3일(인크루트 설문)</a>. 2026년 12월 26일 확인. 단체협약이 개인 계약으로 더 높게 정한 연봉까지 낮출 수 있는지는 경우마다 다를 수 있으니 관할 노동청에 물어보세요.</em></p>
`;

const yearlyContractSupplement = `
<h2>서명하지 않으면 생기는 일</h2>
<table class="sm:break-keep">
<thead><tr><th>나는</th><th>서명하지 않으면</th></tr></thead>
<tbody>
<tr><td>정규직</td><td>근로계약은 이어지고, 연봉은 작년 조건이 이어지는 것이 원칙</td></tr>
<tr><td>계약직</td><td>근로계약기간이 끝나면 함께 끝나는 것이 원칙. 갱신될 것으로 믿을 만한 사정이 있었다면 다툴 수 있음</td></tr>
<tr><td>연봉을 단체협약이나 회사 규정대로 받는 사람</td><td>협약이나 규정이 정당한 절차로 바뀌면 서명이 없어도 적용될 수 있음(대법원 99다67536, 2020다232136)</td></tr>
<tr><td>평가로 연봉을 정하는 제도가 이미 있는 회사</td><td>서명이 없어도 연봉을 깎은 것을 인정한 판결이 있음(서울고등법원 2020나2048391)</td></tr>
</tbody>
</table>
<p>다만 합리적인 이유가 없는 거부는 작년 연봉계약이 끝난 뒤 계약을 끝낼 사유가 될 수 있다는 고용노동부 답도 있습니다(근로기준팀-973). 이때도 해고의 규칙은 같습니다. 직원 5명 이상 회사는 정당한 이유가 있어야 하고, 그 이유와 때를 서면으로 알려야 합니다(근로기준법 제23조, 제27조).</p>
<p>서명하면 적힌 대로 효력이 생깁니다. 속거나 강요받아 서명했다면 취소를 주장할 수 있습니다(민법 제110조). 그런 사정은 본인이 밝혀야 하고, 상담은 대한법률구조공단(132)이 합니다.</p>
<h2>해마다 다시 써야 하나</h2>
<p>연봉이 바뀌면 바뀐 내용을 적은 서면을 늦어도 그 연봉이 적용되는 때까지 받아야 합니다. 전자문서나 사내 사이트에서 뽑는 확인서도 필요한 내용이 다 있으면 됩니다. 바뀐 것이 없으면 다시 쓰지 않아도 됩니다. 단체협약이나 회사 규정이 바뀌어 연봉이 달라진 때에는 직원이 달라고 해야 줍니다(근로기준법 제17조제2항).</p>
<h2>서명하기 전에 볼 다섯 줄</h2>
<ul>
<li><strong>근로계약기간</strong>: '연봉 적용 기간'과 따로 적혀 있는지 봅니다. 정규직인데 근로계약기간을 정해 서명하면 계약직이 될 수 있습니다</li>
<li><strong>연봉의 구성</strong>: 기본급, 고정 수당, 상여금이 금액으로 나뉘어 있는지 봅니다. 법은 임금의 구성항목과 계산방법을 적어 주라고 합니다</li>
<li><strong>연장수당</strong>: 연봉에 들어 있다고 적혀 있으면 한 달 몇 시간분인지 확인합니다. 직원 5명 이상 회사는 그 시간을 넘긴 연장·야간·휴일근로에 수당을 따로 줘야 합니다</li>
<li><strong>퇴직금</strong>: 연봉에 퇴직금을 나눠 넣는 약속은 원칙적으로 무효입니다(대법원 전원합의체 2007다90760). 퇴직금 몫으로 따로 받은 돈은 돌려줘야 할 수 있습니다</li>
<li><strong>적용 시작일</strong>: 1월분부터인지, 서명한 달부터인지 봅니다</li>
</ul>
<h2>문서로 받아야 하는 내용</h2>
<table class="sm:break-keep">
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
<p>계약직과 시간제의 서면을 주지 않은 회사에는 500만원 이하 과태료도 있습니다(기간제법 제24조). 직원이 4명 이하인 회사도 근로계약서를 줘야 합니다. 그런 회사의 계약직이면 계약 기간, 임금, 휴일, 쉬는 시간, 일하는 장소와 업무가 적혀 있어야 합니다(기간제법 시행령 별표 1). 4대보험 가입 여부와 비밀유지는 법이 꼭 적으라고 한 항목이 아닙니다.</p>
<h2>서명했어도 효력이 없는 문장</h2>
<ul>
<li>"1년 안에 그만두면 300만원을 물어낸다." 그만둘 때 낼 돈을 미리 정하는 약속은 법이 금지합니다(근로기준법 제20조). 다만 회사가 교육비를 내주고 정해진 기간을 일하면 갚지 않아도 되게 한 약속은 여기에 들지 않습니다</li>
<li>"수습 석 달은 최저임금의 80%." 1년 이상 계약한 수습 직원에게만 석 달 동안 90%까지 줄일 수 있습니다(최저임금법 제5조). 2027년은 시간당 ${PROBATION_2027}원이 가장 낮은 금액이고, 단순 노무직은 줄일 수 없습니다</li>
</ul>
<p>계약서에 적힌 임금이나 시간이 실제와 다르면 바로 계약을 끝낼 수 있고 손해배상도 청구할 수 있습니다(근로기준법 제19조).</p>
<h2>계약서를 못 받았다면</h2>
<p>회사에 "계약서 사본을 보내 주세요"라고 문자나 메일로 요청해 기록을 남깁니다. 그래도 주지 않으면 노동포털이나 회사가 있는 곳의 노동청에 진정할 수 있습니다. 채용 공고, 합격 문자, 급여 입금 내역을 모아 두면 약속한 조건을 보여 줄 수 있습니다. 월급이 약속과 맞는지는 <a href="/calc/2026-year">연봉 실수령액 계산기</a>로 확인하세요.</p>
<p>깎인 연봉이 적힌 계약서를 받았다면 <a href="/guides/salary-negotiation-secret">연봉 동결·삭감이 되는 경우와 안 되는 경우</a>를, 새 연봉이 적당한지 보려면 <a href="/salary-raise-2026">업종별 연봉 인상률</a>을 이어서 보세요.</p>
<p><em>출처: <a href="https://www.law.go.kr/법령/근로기준법/제17조" target="_blank" rel="noopener noreferrer">근로기준법 제17조·제19조·제20조·제23조·제27조·제114조</a>, 같은 법 시행령 제8조·제8조의2·별표 1, <a href="https://www.law.go.kr/법령/기간제및단시간근로자보호등에관한법률/제17조" target="_blank" rel="noopener noreferrer">기간제법 제17조·제24조</a>, <a href="https://www.law.go.kr/법령/최저임금법/제5조" target="_blank" rel="noopener noreferrer">최저임금법 제5조</a>, 고용노동부 답변 <a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202605181105501510834" target="_blank" rel="noopener noreferrer">연봉계약서</a>·<a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202601291044175540611" target="_blank" rel="noopener noreferrer">근로계약기간과 연봉 적용 기간</a>·<a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202604100417066960812" target="_blank" rel="noopener noreferrer">서면을 주는 때</a>·<a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202505231108211060566" target="_blank" rel="noopener noreferrer">다시 쓸 의무</a>, 고용노동부 질의회시 <a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=15794" target="_blank" rel="noopener noreferrer">근로기준팀-973</a>·<a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=15426" target="_blank" rel="noopener noreferrer">연봉확인서</a>·<a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=20735" target="_blank" rel="noopener noreferrer">문서 이름과 내용</a>·<a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=15431" target="_blank" rel="noopener noreferrer">교육비 약속</a>, 대법원 <a href="https://www.law.go.kr/판례/(2007다90760)" target="_blank" rel="noopener noreferrer">2007다90760</a>·<a href="https://www.law.go.kr/판례/(99다67536)" target="_blank" rel="noopener noreferrer">99다67536</a>·<a href="https://www.law.go.kr/판례/(2020다232136)" target="_blank" rel="noopener noreferrer">2020다232136</a>, <a href="https://www.hankyung.com/article/202603305327i" target="_blank" rel="noopener noreferrer">한국경제 2026년 3월 31일 변호사 기고(평가로 깎은 판결)</a>. 2026년 12월 26일 확인. 내 경우가 헷갈리면 고용노동부 고객상담센터 1350에 물어보세요.</em></p>
`;

export const guideSupplementsRaise2027: Record<string, string> = {
  "job-change-salary-jump-2026": jobChangeSupplement,
  "salary-negotiation-real-scripts-2026": brokenTalksSupplement,
  "salary-negotiation-secret": freezeAndCutSupplement,
  "work-contract-check-7-2026": yearlyContractSupplement,
};
