// 설 상여금 받고 퇴사, 통상임금, 지급일과 지급 기준, 안 줄 때, 평균, 세금, 연휴 근무 — /calc/holiday-bonus 의 마지막 광고 아래 글
// (CalcArticle, 2026-12-26. 2026-12-27 에 퇴사·통상임금·지급 기준을 더하고, 여름휴가비와 일용직 세금을 접힌 질문에서 옮김).
// 갱신: 2027년 설 조사(경총·중소기업중앙회, 2026년에는 2월 8일·10일)가 나오면 '평균' 절과 '2026년 12월 27일까지' 문장, 맨 끝 출처를 함께 고친다.
//   설(2월 7일)이 지나면 날짜가 있는 문장(2월 5일, 2월 6~9일, 1월 23일~2월 22일)을 추석(9월 15일)에 맞춘다.
//   통상임금의 뜻을 근로기준법에 넣는 개정안 4건이 국회에 있다(매일노동뉴스 2026-12-24). 통과되면 통상임금 절을 다시 본다.
//   2027년 고용보험료율(입법예고: 근로자 0.9% → 1.0%)이 공포되면 이 글과 page.tsx 위쪽 표의 세후 금액이 0.1~0.2만원 달라지는 칸이 있다 — y27SeollalBonus.test.ts 가 알린다.
//   5인 미만 사업장에 공휴일 유급을 넓히는 시점은 정부 목표가 2027년 상반기다(설에는 아직 적용되지 않음). 시행되면 연휴 근무 절을 고친다.
// 연장수당 표는 src/lib/ordinaryWage.ts, 세후 금액은 src/lib/bonusTaxCalc.ts 로 셈했다(y27SeollalBonus.test.ts·y27SeasonBonusArticles.test.ts 가 대조).
// 출처 원문(접힌 답의 사실도 같다):
//   재직 조건: 대법원 2025-01-23 2019다204876 https://www.scourt.go.kr/sjudge/1738730670644_134430.pdf (한국수력원자력 2025-08-14 2023다216777 도 같다)
//     재직 조건과 일할 규정이 함께 있으면 '전혀 안 준다'로 단정할 수 없다: 2020-04-29 2018다303417 https://www.law.go.kr/판례/(2018다303417)
//     기준일이 설날인 곳: 공무원수당 등에 관한 규정 제18조의3, 경기도교육청 교육공무직('명절일 기준 … 재직자'), 현대자동차(설날 전일까지)
//   통상임금: 대법원 전원합의체 2024-12-19 2020다247190 https://www.law.go.kr/LSW/precInfoP.do?precSeq=600537 · 2023다302838 https://www.law.go.kr/LSW/precInfoP.do?precSeq=600539
//     명절휴가비: 대법원 2025-02-20 2021다216957(서울 강남구 환경미화원) https://www.law.go.kr/판례/(2021다216957)
//     고용노동부 개정 통상임금 노사지도 지침 2025-02-06 (10쪽 재직 조건, 15쪽 명절귀향비) https://www.moel.go.kr/local/tongyeong/news/notice/noticeView.do?bbs_seq=20250200626
//   퇴직자 몫: 대법원 1981-11-24 81다카174 https://www.law.go.kr/판례/(81다카174) · 2021-12-16 2016다7975 https://www.law.go.kr/판례/(2016다7975)
//     고용노동부 2006-01-13 임금근로시간정책팀-117 https://www.nodong.kr/interpretation/2128706 — 상여금마다 '그 상여금의' 지난번 지급 기준일(한 해 전 같은 명절) 다음 날부터 퇴직일까지로 나눈다.
//       물은 사람은 4월 30일에 그만두고 추석·연말 상여금을 청구했다 · 2026-08-27 상담(재직자만 준다는 규정) inetDcssMngId=202608271114118190307
//   돌려주기로 한 약정: 대법원 2008-10-23 2006다37274 · 2022-03-11 2017다202272 / 임금에서 빼기: 대법원 전원합의체 2010-05-20 2007다90760, 직원의 동의 2001-10-23 2001다25184
//   퇴직일 상담 2026-01-26 inetDcssMngId=202601260516109170305 · 앞당긴 퇴직일 상담 2026-12-01 inetDcssMngId=202612010442284240568 · 퇴직금 상담 2026-04-02 inetDcssMngId=202604020108528760922
//   공무원: 공무원수당 등에 관한 규정 제18조의3·제21조(그 달 1일자 정년·명예퇴직은 빠진다), 인사혁신처 예규 제226호 441~442쪽 https://www.mpm.go.kr/mpm/info/resultPay/payBoard/?mode=view&cntId=695
//   교육공무직: 2026년 경기도교육청 교육공무직원 임금 지급기준 14쪽(주 15시간 이상 단시간 근로자는 전액) (2027년 금액은 2026년 12월 14일까지 교섭 중)
//   휴직자: 고용노동부 2026-12-21 상담 inetDcssMngId=202612210244214520983 · 부산지방법원 2024-06-12 2023나65822(대법원 2024-10-08 2024다259443 상고 기각) https://www.shinkim.com/kor/media/lawinfo/222
//   계약직: 고용노동부 2025-03-12 https://www.moel.go.kr/news/enews/report/enewsView.do?news_seq=17604 (붙임 B사) · 기간제 및 단시간근로자 보호 등에 관한 법률 시행 2026-12-08
//   단시간: 대법원 2026-03-12 2025다219688(판결문은 공개 전이라 보도로 확인 — 한국경제 2026-09-24, 월간노동법률 2026-04-10) · 시간 비례 고용차별개선과-934(2014-05-12)
//   조사: 경총 2026-02-08 https://www.kefplaza.com/web/pages/gc79582b.do?bbsFlag=View&bbsId=0001&nttId=19213 · 중소기업중앙회 2026-02-10(더퍼블릭 — 조사 기간 1월 19~27일까지 있다)
//     중소기업중앙회 추석 2026-09-17 https://news.tf.co.kr/read/economy/2367170.htm · 인크루트 2026-02-05 · 사람인 2025-01-21 (한경매거진)
//   안 줄 때·근속: 고용노동부 빠른인터넷상담 2020-09-01 inetDcssMngId=202009011343334621000
//   연휴: 우주항공청 2027년 월력요항 2026-06-29 · 고용노동부 2027년 최저임금 고시 2026-08-05 · 고용노동부 임금근로시간과-743 2020-03-30 · 상담 2025-04, 2023-01 · 관공서의 공휴일에 관한 규정 시행 2026-05-11
//     주 15시간 미만: 근로기준법 제18조 제3항, 고용노동부 2025-06-16 상담 inetDcssMngId=202506160204598520329 · 5인 미만: 시행령 별표 1(2026-12-08 시행본도 공휴일 유급과 휴일 가산은 빠짐)
//   신입: 대법원 2019-11-14 2018다200709(취업규칙보다 유리한 근로계약이 먼저) · 2022-01-13 2020다232136(근로계약에 따로 정했을 때만) https://www.law.go.kr/판례/(2020다232136)
//   근로기준법 시행 2026-12-10(제14조·제36조·제43조·제49조·제56조·제93조·제97조) · 소득세법 제47조·제59조·제86조(일용직)·제137조(퇴직하는 달의 정산)
import ArticleBody from "./ArticleBody";

export const html = `
<p><strong>바로 찾기</strong>: <a href="#leave">받고 퇴사</a>, <a href="#ordinary-wage">통상임금</a>, <a href="#payday">지급일과 지급 기준</a>, <a href="#civil">공무원·교사</a>, <a href="#part-time">계약직·단시간 근로자</a>, <a href="#unpaid">안 줄 때</a>, <a href="#average">평균</a>, <a href="#holiday-work">연휴 근무 수당</a></p>
<h2 id="leave">명절 상여금 받고 퇴사해도 되나</h2>
<p>됩니다. '지급일에 재직 중인 사람에게만 준다'는 규정이면 지급일에 직원이었던 사람은 조건을 채웠으므로, 그 뒤에 그만둬도 돌려줄 필요가 없습니다. 2월 말에 나가기로 이미 말해 둔 사람도 같습니다. 규정에 퇴직 예정자를 뺀다는 말이 따로 있는지만 확인하세요. 받을 사람을 정하는 날(기준일)이 지급일이 아니라 설날(2월 7일)인 회사라면 설날까지 재직해야 합니다.</p>
<p>기준일 전에 그만두면 못 받는 것이 원칙입니다. 대법원은 이런 조건이 특별한 사정이 없는 한 유효하다고 봅니다(2024년 12월 19일 2020다247190 전원합의체, 2025년 1월 23일 2019다204876).</p>
<table class="ms-tight-table w-full text-sm sm:break-keep">
<thead><tr><th>급여규정에 적힌 말</th><th>지급일 전에 퇴사</th><th>지급일 뒤에 퇴사</th></tr></thead>
<tbody>
<tr><td>지급일에 재직 중인 사람에게만 준다</td><td>못 받음</td><td>돌려줄 필요 없음</td></tr>
<tr><td>설날에 재직 중인 사람에게만 준다</td><td>못 받음</td><td>설날 전에 퇴사하면 돌려줘야 할 수 있음</td></tr>
<tr><td>퇴직자에게도 일한 날만큼 준다</td><td>일한 날만큼 받음</td><td>돌려줄 필요 없음</td></tr>
<tr><td>금액과 시기만 있고 퇴직자 이야기가 없다</td><td>일한 날만큼 청구할 수 있음</td><td>돌려줄 필요 없음</td></tr>
<tr><td>받고 몇 달 안에 퇴사하면 돌려준다</td><td>위 네 줄과 같음</td><td>임금인 상여금이면 효력 없음</td></tr>
</tbody>
</table>
<p>재직 중인 사람에게만 준다고 적혀 있어도, 같은 규정에 '근무일수가 부족하면 일한 날로 계산한다'는 말이 함께 있으면 퇴직자에게 한 푼도 안 준다는 뜻으로 단정할 수 없습니다(2018다303417). 퇴직자에게 일한 날만큼 준다는 규정을 두고도 준 적이 없던 현대중공업 사건에서는, 대법원이 그 규정이 없어졌다고 볼 수 없다고 했습니다(2016다7975).</p>
<p>퇴직자 이야기가 없는 규정이면 이미 일한 기간만큼 청구할 수 있습니다(81다카174). 고용노동부는 이런 명절 상여금을 한 해 전 같은 명절의 지급 기준일 다음 날부터 퇴직일까지의 날수로 나눠 주는 것이 합리적이라고 답했습니다(2006년 1월 13일). 그래서 이런 회사에서 2월 말에 나가면 추석 상여금도 일한 날만큼 청구할 수 있습니다.</p>
<h3>회사가 돌려 달라고 하면</h3>
<p>규정이나 관행에 따라 해마다 주는 상여금은 임금입니다. 대법원은 정한 기간보다 먼저 퇴직했다는 이유로 줘야 할 임금을 돌려받기로 한 약정은 효력이 없다고 봅니다(2006다37274). 다음 두 가지는 다를 수 있습니다.</p>
<ul>
<li><strong>기준일 전에 미리 받은 돈</strong>: 기준일이 설날인 회사에서 1월 월급날에 받고 1월 말에 나갔다면, 조건을 채우지 못한 것이라 돌려줘야 할 수 있습니다.</li>
<li><strong>한 번 특별히 준 돈</strong>: 회사가 팔릴 때 준 위로금을 8개월 안에 그만두면 달수로 나눠 돌려주기로 한 약정은 법에 어긋난다고 단정하기 어렵다고 했습니다(2017다202272).</li>
</ul>
<p>월급이나 퇴직금에서 회사가 그만큼 빼는 것도 원칙적으로 안 됩니다. 임금은 전액을 줘야 하고, 법이나 단체협약에 정한 공제, 계산을 잘못해 더 준 돈, 직원이 자유로운 뜻으로 동의한 경우 같은 예외만 있습니다(근로기준법 제43조, 2007다90760, 2001다25184). 공제에 동의한다는 서류는 내용을 확인하고 서명하세요.</p>
<h3>퇴사 예정자가 사직서를 내기 전에 볼 것</h3>
<ul>
<li><strong>규정</strong>: 취업규칙과 급여규정에서 '지급일 현재 재직', '설날 현재 재직', '퇴직 예정자', '반환'이라는 말을 찾으세요. 사직서를 냈어도 퇴직일 전까지는 재직 중이지만, 퇴직 예정자를 뺀다고 따로 적은 회사라면 못 받을 수 있습니다. 취업규칙은 직원이 언제든 볼 수 있게 두어야 하고, 10명 이상이 일하는 회사는 상여 기준도 적어야 합니다(근로기준법 제14조·제93조).</li>
<li><strong>퇴직일</strong>: 회사와 합의한 날이고, 따로 정하지 않았다면 마지막으로 일한 날의 다음 날입니다. 상여금이 2월 5일(금)에 나오고 그날이 기준일이면 퇴직일은 2월 6일이나 그 뒤여야 합니다. 기준일이 설날이면 2월 8일이나 그 뒤여야 합니다. 남은 연차를 쓰고 나간다면 연차가 끝난 다음 날을 퇴직일로 합의해 두세요.</li>
<li><strong>회사가 날짜를 앞당길 때</strong>: 합의한 날보다 먼저 일방적으로 내보내면 해고에 해당할 수 있습니다. 이의 없이 월급과 퇴직금을 받으면 합의한 것으로 볼 수 있으니, 동의하지 않는다면 문자나 메일로 남기세요.</li>
<li><strong>퇴직금</strong>: 퇴직 전 12개월에 받은 명절 상여금(임금인 것)의 12분의 3을 평균임금 계산에 더합니다. <a href="/tools/finance/severance">퇴직금 계산기</a>의 연간 상여금 칸에 넣으세요. 회사는 남은 임금과 퇴직금을 퇴직 뒤 14일 안에 줘야 하고(제36조), 넘기면 <a href="/guides/wage-delayed-claim-2026">임금체불 진정</a>을 낼 수 있습니다.</li>
</ul>
<h2 id="ordinary-wage">명절 상여금도 통상임금인가</h2>
<p>네. 일한 대가로, 정해진 때마다, 대상 직원 모두에게 주기로 한 명절 상여금이면 통상임금입니다. '지급일에 재직 중인 사람에게만 준다'거나 '15일 이상 일해야 준다'는 조건이 붙어도 그렇습니다(대법원 전원합의체 2024년 12월 19일, 2020다247190·2023다302838). 대법원은 2025년 2월에 서울 강남구 환경미화원의 명절휴가비도 통상임금이라고 봤습니다(2021다216957).</p>
<p>한 해에 받는 명절 상여금을 12로 나눠 월 기본급에 더하고, 209시간으로 나누면 시급이 나옵니다. 설과 추석에 기본급의 50%씩 받으면 연장근로 한 시간의 수당(시급의 1.5배)은 이렇게 달라집니다.</p>
<table class="ms-tight-table w-full text-sm">
<thead><tr><th>월 기본급</th><th>상여금 빼고</th><th>상여금 넣고</th><th>한 시간 차이</th></tr></thead>
<tbody>
<tr><td>250만원</td><td>17,943원</td><td>19,438원</td><td>1,495원</td></tr>
<tr><td>300만원</td><td>21,531원</td><td>23,325원</td><td>1,794원</td></tr>
<tr><td>400만원</td><td>28,708원</td><td>31,100원</td><td>2,392원</td></tr>
</tbody>
</table>
<p>주 40시간 일하고 다른 고정수당이 없는 5인 이상 사업장의 예입니다. 기본급 300만원인 사람이 한 달에 20시간 연장근로를 하면 35,885원 차이가 납니다. 정액으로 받는다면 한 해 명절 상여금 100만원마다 연장근로 한 시간에 약 598원이 더해집니다. 야간·휴일근로수당과 통상임금으로 셈하는 연차수당도 함께 오르니 <a href="/calc/ordinary-wage">통상임금 계산기</a>에 내 금액을 넣어 보세요.</p>
<ul>
<li><strong>언제부터</strong>: 2024년 12월 19일 이후에 한 연장·야간·휴일근로부터입니다. 그 전에 일한 몫은 당시 재판 중이던 사건이 아니면 예전 기준으로 셈합니다. 덜 받은 수당은 3년이 지나면 시효로 없어집니다(근로기준법 제49조).</li>
<li><strong>상여금을 못 받고 퇴사해도</strong>: 그동안의 연장수당은 상여금을 넣은 시급으로 셈합니다. 대법원은 상여금을 받을 수 있는지와 통상임금인지를 따로 봅니다.</li>
<li><strong>들어가지 않는 돈</strong>: 사장이 그때그때 정해 주는 떡값과 실적에 따라 달라지는 성과급입니다. 실적과 상관없이 최소로 보장한 금액은 들어갑니다(고용노동부 통상임금 노사지도 지침, 2025년 2월 6일).</li>
</ul>
<h2 id="payday">설 상여금 지급일과 지급 기준</h2>
<p>지급일은 취업규칙이나 급여규정에 적힌 날이고, 법으로 정한 날은 없습니다. '설 전에 준다'고 적힌 회사라면 연휴 전 마지막 평일인 2027년 2월 5일(금)까지입니다. 지난 설과 추석 급여명세서의 날짜를 보면 우리 회사가 언제 주는지 짐작할 수 있습니다.</p>
<p>누가 받는지도 규정이 정합니다. 공개된 규정과 판결문에 적힌 기준은 이렇게 다릅니다.</p>
<table class="ms-tight-table w-full text-sm sm:break-keep">
<thead><tr><th>어디</th><th>설에 주는 금액</th><th>받는 사람</th></tr></thead>
<tbody>
<tr><td>공무원, 국공립 교사</td><td>월봉급액의 60%</td><td>설날에 재직 중인 사람. 설날까지 임용되면 전액</td></tr>
<tr><td>교육공무직 (경기도교육청 2026년)</td><td>107만2,250원</td><td>설날까지 한 달 이상 이어서 일한 재직자. 단시간도 주 15시간 이상이면 전액</td></tr>
<tr><td>현대자동차 (2024년 판결문)</td><td>통상임금의 50%</td><td>직전 추석부터 설 전날까지 15일 이상 일한 사람</td></tr>
<tr><td>현대중공업 (2021년 판결문)</td><td>상여금 50%</td><td>직전 추석 지급일 뒤에 일한 날만큼. 퇴직자도 같음</td></tr>
</tbody>
</table>
<p>판결문의 기준은 소송 당시 규정이라 지금과 다를 수 있습니다.</p>
<ul>
<li id="civil" class="scroll-mt-28"><strong>공무원·교사 명절휴가비</strong>: 월급날이나 설 앞뒤 15일(1월 23일~2월 22일) 안에서 기관장이 정한 날에 나옵니다. 1월에 임용됐어도 설날에 재직 중이면 60%를 모두 받습니다. 지급기준일이 설날이라 2월 7일까지 퇴직하면 대상이 아니고(월급날에 먼저 받았어도 같습니다), 8일부터 퇴직하면 대상입니다. 정년·명예퇴직은 2월 1일자만 빼고 설날 전이어도 받습니다. 출산휴가 중이면 나오고 육아휴직 중이면 나오지 않습니다. 연봉제 공무원은 연봉에 들어 있습니다. 금액은 <a href="/calc/civil-servant-net-pay#holiday-table">급수·호봉별 명절휴가비 표</a>에, 교사의 입금액은 <a href="/teacher-pay-2027">2027 교사 월급</a>에 있습니다.</li>
<li><strong>신입</strong>: 입사한 지 얼마가 지나야 주는지 규정에서 찾아보세요. 근로계약서에 입사 기간과 상관없이 준다고 따로 정했다면, 취업규칙에 '6개월 미만은 뺀다'고 되어 있어도 더 유리한 근로계약이 먼저입니다(대법원 2018다200709). 근로계약서에 구체적인 말이 없으면 취업규칙을 따릅니다(2020다232136).</li>
<li id="part-time" class="scroll-mt-28"><strong>계약직과 단시간 근로자</strong>: 5인 이상 사업장에서 같은 일을 하는 정규직에게 주는 명절 상여금을 합리적인 이유 없이 덜 주거나 빼면 차별입니다. 짧게 일하는 만큼 시간에 비례해 줄이는 것은 합리적인 이유로 볼 수 있지만(근로기준법 제18조), 단시간이라는 이유로 아예 안 주면 안 됩니다. 병원에서 주 3일 환자를 옮기던 단시간 근로자에게 상여금과 명절상품권을 안 준 회사는 손해를 배상하라는 판결이 2026년 3월 확정됐습니다(대법원 2025다219688). 고용노동부도 건설 현장에서 정규직에게 연 150만원을 주면서 같은 일을 하는 기간제에게는 <span class="whitespace-nowrap">연 40만~60만원</span>만 준 회사를 적발해 바로잡게 했습니다(2025년 3월 발표). 차별을 받은 날부터 6개월 안에 노동위원회에 신청할 수 있습니다(기간제 및 단시간근로자 보호 등에 관한 법률 제2조·제8조·제9조).</li>
<li><strong>휴직자</strong>: 규정에 휴직자 이야기가 없으면 답이 갈립니다. 고용노동부는 '지급일에 재직 중인 사람'에 휴직자가 들어간다고 보기 어려워 안 줄 수 있다고 답했습니다(2026년 12월 21일). 법원은 버스 회사의 성과상여금 사건에서 휴직자를 뺀다는 말이 없으면 병가휴직자에게도 줘야 한다고 봤고, 이 판결은 2024년 10월 확정됐습니다(부산지방법원 2023나65822). 상여금을 근속연수로 정하는 회사라면 육아휴직 기간도 근속에 넣어야 합니다.</li>
</ul>
<h2 id="unpaid">설 상여금을 안 주면 위법인가</h2>
<p>규정이나 굳어진 관행이 있는데 안 주면 임금체불이고, 둘 다 없으면 위법이 아닙니다. 근로기준법에 상여금을 주라는 조항이 없어서 고용노동부도 회사 규정을 먼저 보고, 규정이 없으면 관행을 봅니다.</p>
<ul>
<li><strong>규정에 적혀 있다</strong>: 취업규칙, 단체협약, 근로계약에 명절 상여금의 시기와 금액이 있으면 임금입니다. 안 주면 관할 노동청에 진정할 수 있습니다.</li>
<li><strong>규정은 없지만 해마다 받았다</strong>: 모든 직원에게 같은 방식으로 이어져 굳어진 관행이면 청구할 수 있습니다. 지난 몇 해의 급여명세서와 공지가 증거가 됩니다.</li>
<li><strong>사장이 형편에 따라 줬다</strong>: 금액도 대상도 그때그때 달랐다면 안 줘도 위법이 아닙니다.</li>
</ul>
<h2 id="average">설 상여금 평균과 없는 회사 비율</h2>
<p>상여금을 주는 회사의 한 사람 평균은 78만원(사람인, 2025년 설)이고, 중소기업은 정액이면 59만3,000원, 비율이면 기본급의 50.0%(중소기업중앙회, 2026년 설)로 조사됐습니다. 2026년 설에 안 준다고 답한 중소기업은 열 곳 가운데 네 곳(40.2%)이었습니다. 2027년 설 조사는 2026년 12월 27일까지 나오지 않았습니다.</p>
<ul>
<li><strong>중소기업중앙회</strong>: 중소기업 819곳, 2026년 1월 19~27일. 준다 46.8%, 안 준다 40.2%, 못 정했다 13.0%. 2026년 추석(1,000곳)에는 정액 66만5,000원, 비율 37.7%였습니다.</li>
<li><strong>한국경영자총협회</strong>: 5인 이상 기업 447곳, 2026년 2월 8일 발표. 준다 58.7%(300인 이상 71.1%, 300인 미만 57.3%). 주는 회사의 66.3%는 규정에 적힌 정기상여금으로만 준다고 했습니다.</li>
<li><strong>인크루트</strong>: 직장인 4,362명, 2026년 1월 22~29일. 받는다 40.9%(대기업 62.7%, 중소기업 32.3%).</li>
<li><strong>사람인</strong>: 기업 1,194곳, 2025년 1월 발표. 평균 78만원(300인 이상 138만원, 100~299인 84만원, 100인 미만 74만원).</li>
</ul>
<p>59만3,000원은 연봉 4,000만원이면 세후 약 45.5만원입니다. 30만원을 받으면 연봉 3,000만원은 25.3만원, 4,000만원은 23.0만원, 5,000만~6,000만원은 22.8만원이 남습니다. 기본급의 50%를 받는다면 세후는 이렇습니다.</p>
<table class="ms-tight-table w-full text-sm">
<thead><tr><th>월 기본급</th><th>상여금(50%)</th><th>세후</th></tr></thead>
<tbody>
<tr><td>250만원(연봉 3,000만원)</td><td>125만원</td><td>105.4만원</td></tr>
<tr><td>300만원(연봉 3,600만원)</td><td>150만원</td><td>115.0만원</td></tr>
<tr><td>400만원(연봉 4,800만원)</td><td>200만원</td><td>152.0만원</td></tr>
<tr><td>500만원(연봉 6,000만원)</td><td>250만원</td><td>189.7만원</td></tr>
</tbody>
</table>
<h2>세금이 표보다 더 빠졌다면</h2>
<p>받는 달에는 회사가 세금을 미리 떼므로 표보다 더 빠져 보일 수 있고, 남거나 모자란 세금은 연말정산에서 맞춰집니다. 2027년 2월에 받은 상여금이라면 2028년 초에 맞춰집니다. 그 전에 퇴사하면 회사가 퇴직하는 달에 먼저 정산합니다(<a href="/year-end-tax-mid-resign">중도퇴사 연말정산</a>). 연봉이 더 높으면 남는 비율도 줄어, 100만원을 받을 때 연봉 8,000만원은 약 71.2만원, 1억원은 약 70.4만원입니다.</p>
<p>계약직과 아르바이트도 명절 상여금에 똑같이 소득세가 붙습니다. 일용직은 일당 15만원까지는 근로소득공제(소득세법 제47조 제2항)로 세금이 없고, 초과분에 6%를 곱한 뒤 55%를 세액공제(제59조 제3항)해 실제 2.7%(지방소득세 0.27% 별도)를 원천징수하며 분리과세로 끝납니다. 원천징수세액이 1천원 미만이면 떼지 않아(제86조) 일당 약 18만7천원 이하는 실제 원천징수가 없습니다(여러 날 일당을 한꺼번에 받으면 합친 세액으로 판단).</p>
<h2 id="holiday-work">2월 6~9일에 8시간 일하면 받는 설 연휴 수당</h2>
<p>2027년 최저시급 10,700원으로 셈한 세전 금액입니다. 설날(2월 7일)이 일요일이라 화요일인 9일이 대체공휴일입니다.</p>
<table class="ms-fit-360 w-full text-sm">
<thead><tr><th>일한 날</th><th>5인 이상, 시급제</th><th>5인 이상, 월급제(월급과 별도)</th><th>5인 미만</th></tr></thead>
<tbody>
<tr><td>2월 7일(일), 8일(월), 9일(화)</td><td>214,000원</td><td>128,400원</td><td>85,600원</td></tr>
<tr><td>2월 6일(토), 원래 일하는 날인 회사</td><td>214,000원</td><td>128,400원</td><td>85,600원</td></tr>
<tr><td>2월 6일(토), 원래 쉬는 날(무급)인 회사</td><td>128,400원</td><td>128,400원</td><td>85,600원</td></tr>
</tbody>
</table>
<p>214,000원은 쉬어도 받는 하루치(85,600원)에 일한 몫과 휴일 가산 50%(128,400원)를 더한 금액입니다. 월급제는 하루치가 월급에 이미 들어 있습니다. 토요일을 무급으로 쉬는 회사는 그날이 공휴일이어도 유급으로 쳐 줄 의무가 없다는 것이 고용노동부의 해석입니다. 그날 나와 일하면 일한 몫에 휴일 가산 50%를 더해 준다고 2025년 4월에 답했습니다. 다만 2023년 1월에는 회사가 휴일로 정하지 않은 토요일이면 주 40시간을 넘긴 시간에만 가산이 붙는다고 답한 적도 있으니, 취업규칙에 토요일이 무엇으로 적혀 있는지 먼저 보세요.</p>
<p>5인 이상 사업장에서 8시간을 넘겨 일한 시간은 가산이 100%로 오릅니다. 내 시급으로는 <a href="/calc/weekend-pay-quick">휴일근로수당 계산기</a>에서 볼 수 있습니다. 다음 경우에는 휴일 가산이 붙지 않습니다.</p>
<ul>
<li><strong>5인 미만 사업장</strong>: 공휴일 유급도 적용되지 않아 일한 시간만큼 받습니다. 다만 2월 7일이 주휴일이면 주휴수당은 따로 받습니다(주 15시간 이상 일하기로 하고 그 주를 개근했을 때).</li>
<li><strong>주 15시간 미만으로 일하기로 한 사람</strong>: 5인 이상 사업장이라도 공휴일 유급과 휴일 가산이 적용되지 않습니다(근로기준법 제18조 제3항, 고용노동부 2025년 6월 16일 답변).</li>
<li><strong>휴일을 바꾼 회사</strong>: 근로자대표와 서면으로 합의해 연휴 대신 다른 근무일을 유급으로 쉬게 했다면, 연휴에 일한 날은 보통 근무일로 칩니다(제55조 제2항).</li>
</ul>
<h2>여름휴가비도 세금이 똑같이 붙습니다</h2>
<p>여름휴가비(하계휴가비)도 근로소득이라 소득세와 4대보험료가 빠집니다. 이 페이지의 계산기에 금액을 넣으면 실수령액이 나옵니다. 법으로 정한 돈은 아니어서 취업규칙, 단체협약, 근로계약에 적혀 있거나 해마다 모든 직원에게 줘 온 경우에 청구할 수 있습니다.</p>
<p><em>출처: 대법원 <a href="https://www.scourt.go.kr/sjudge/1738730670644_134430.pdf" target="_blank" rel="noopener noreferrer">2019다204876</a>, <a href="https://www.law.go.kr/LSW/precInfoP.do?precSeq=600537" target="_blank" rel="noopener noreferrer">2020다247190</a>, <a href="https://www.law.go.kr/LSW/precInfoP.do?precSeq=600539" target="_blank" rel="noopener noreferrer">2023다302838</a>, <a href="https://www.law.go.kr/판례/(2021다216957)" target="_blank" rel="noopener noreferrer">2021다216957</a>, <a href="https://www.law.go.kr/판례/(2018다303417)" target="_blank" rel="noopener noreferrer">2018다303417</a>, <a href="https://www.law.go.kr/판례/(2016다7975)" target="_blank" rel="noopener noreferrer">2016다7975</a>, <a href="https://www.law.go.kr/판례/(81다카174)" target="_blank" rel="noopener noreferrer">81다카174</a>, <a href="https://www.law.go.kr/판례/(2006다37274)" target="_blank" rel="noopener noreferrer">2006다37274</a>, <a href="https://www.law.go.kr/판례/(2017다202272)" target="_blank" rel="noopener noreferrer">2017다202272</a>, <a href="https://www.law.go.kr/판례/(2007다90760)" target="_blank" rel="noopener noreferrer">2007다90760</a>, <a href="https://www.law.go.kr/판례/(2001다25184)" target="_blank" rel="noopener noreferrer">2001다25184</a>, <a href="https://www.law.go.kr/판례/(2018다200709)" target="_blank" rel="noopener noreferrer">2018다200709</a>, <a href="https://www.law.go.kr/판례/(2020다232136)" target="_blank" rel="noopener noreferrer">2020다232136</a>, 2025다219688(<a href="https://www.hankyung.com/article/202609244511i" target="_blank" rel="noopener noreferrer">한국경제 2026-09-24</a>, <a href="https://www.worklaw.co.kr/main2022/view/view.asp?in_cate=122&amp;in_cate2=0&amp;bi_pidx=39051" target="_blank" rel="noopener noreferrer">월간노동법률 2026-04-10</a>) · <a href="https://www.shinkim.com/kor/media/lawinfo/222" target="_blank" rel="noopener noreferrer">부산지방법원 2023나65822 해설</a> · 법령 <a href="https://www.law.go.kr/법령/근로기준법" target="_blank" rel="noopener noreferrer">근로기준법</a>, <a href="https://www.law.go.kr/법령/기간제및단시간근로자보호등에관한법률" target="_blank" rel="noopener noreferrer">기간제법</a>, <a href="https://www.law.go.kr/법령/소득세법" target="_blank" rel="noopener noreferrer">소득세법</a></em></p>
<p><em>고용노동부: <a href="https://www.moel.go.kr/local/tongyeong/news/notice/noticeView.do?bbs_seq=20250200626" target="_blank" rel="noopener noreferrer">통상임금 노사지도 지침</a>, <a href="https://www.nodong.kr/interpretation/2128706" target="_blank" rel="noopener noreferrer">임금근로시간정책팀-117</a>, <a href="https://www.moel.go.kr/news/enews/report/enewsView.do?news_seq=17604" target="_blank" rel="noopener noreferrer">비정규직 차별 감독 결과</a>, <a href="https://www.law.go.kr/LSW/cgmExpcInfoP.do?cgmExpcDatSeq=16834&amp;mode=2&amp;ofiClsCd=350101" target="_blank" rel="noopener noreferrer">임금근로시간과-743</a>, <a href="https://www.law.go.kr/LSW/cgmExpcInfoP.do?cgmExpcDatSeq=15952&amp;mode=2&amp;ofiClsCd=350101" target="_blank" rel="noopener noreferrer">고용차별개선과-934</a>, 빠른인터넷상담(<a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202608271114118190307" target="_blank" rel="noopener noreferrer">재직 조건</a>, <a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202601260516109170305" target="_blank" rel="noopener noreferrer">퇴직일</a>, <a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202612010442284240568" target="_blank" rel="noopener noreferrer">앞당긴 퇴직일</a>, <a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202604020108528760922" target="_blank" rel="noopener noreferrer">퇴직금</a>, <a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202612210244214520983" target="_blank" rel="noopener noreferrer">휴직자</a>, <a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202009011343334621000" target="_blank" rel="noopener noreferrer">규정과 관행</a>, <a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202506160204598520329" target="_blank" rel="noopener noreferrer">주 15시간 미만</a>, 토요일 근무 <a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202504161100500020947" target="_blank" rel="noopener noreferrer">2025년 4월</a>·<a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202301031721448021000" target="_blank" rel="noopener noreferrer">2023년 1월</a>)</em></p>
<p><em>지급 기준: <a href="https://www.law.go.kr/법령/공무원수당등에관한규정" target="_blank" rel="noopener noreferrer">공무원수당 등에 관한 규정</a> 제18조의3, <a href="https://www.mpm.go.kr/mpm/info/resultPay/payBoard/?mode=view&amp;cntId=695" target="_blank" rel="noopener noreferrer">공무원보수 등의 업무지침</a>(인사혁신처 예규 제226호), <a href="https://www.goe.go.kr/resource/goe/na/bbs_2675/2026/04/e3f7c303-9ceb-4442-bb78-9e8d3e7dc38d.pdf" target="_blank" rel="noopener noreferrer">경기도교육청 교육공무직원 임금 지급기준</a> · 조사: <a href="https://www.thepublic.kr/news/articleView.html?idxno=293963" target="_blank" rel="noopener noreferrer">중소기업중앙회 설</a>(더퍼블릭 2026-02-10), <a href="https://news.tf.co.kr/read/economy/2367170.htm" target="_blank" rel="noopener noreferrer">추석</a>(더팩트 2026-09-17), <a href="https://www.kefplaza.com/web/pages/gc79582b.do?bbsFlag=View&amp;bbsId=0001&amp;nttId=19213" target="_blank" rel="noopener noreferrer">한국경영자총협회</a>(2026-02-08), <a href="https://magazine.hankyung.com/job-joy/article/202602055410d" target="_blank" rel="noopener noreferrer">인크루트</a>(한경매거진 2026-02-05), <a href="https://magazine.hankyung.com/business/article/202501219009b" target="_blank" rel="noopener noreferrer">사람인</a>(한경매거진 2025-01-21) · 연휴와 시급: <a href="https://www.kasa.go.kr/prog/plcyBrf/brief/kor/sub01_01_04/view.do?plcyBrfNo=431" target="_blank" rel="noopener noreferrer">2027년 월력요항</a>(우주항공청), <a href="https://www.moel.go.kr/news/enews/report/enewsView.do?news_seq=19744" target="_blank" rel="noopener noreferrer">2027년 최저임금</a>(고용노동부)</em></p>
`;

export default function Article() {
  return <ArticleBody html={html} />;
}
