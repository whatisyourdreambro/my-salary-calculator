// /calc/unpaid-leave-budget(월급 일할계산기)의 마지막 광고 아래 글 (2026-12-27) — 입사일별 금액, 정해진 방법이 없는 까닭, 최저임금, 첫 달과 마지막 달의 4대보험.
// 표의 금액은 계산기 엔진(lib/proratedPay.ts)의 값을 적은 것이다 — y27CalcNameArticles.test.ts 가 한 칸씩 다시 셈한다.
// 출처 원문(접힌 답의 사실도 같다, 2026-12-27 확인):
//   고용노동부 빠른인터넷상담 2024-04-30(역일수·소정근로일, 최저임금 보기) https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202404300256431510306
//   고용노동부 빠른인터넷상담 2024-08-19(근기 1455-24422, 1981.8.11. 자체 규정이 먼저) https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202408190924565620970
//   고용노동부 빠른인터넷상담 2013-12-02(결근하면 그 주의 주휴일도 공제될 수 있음) https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=201312020026251411000
//   국민연금법 제12조·제17조 https://www.law.go.kr/법령/국민연금법 · 국민건강보험법 제10조·제69조 https://www.law.go.kr/법령/국민건강보험법 · 근로기준법 제17조·제36조·제46조 https://www.law.go.kr/법령/근로기준법
import ArticleBody from "./ArticleBody";

export const html = `
<h2>월급 300만원, 2027년 1월에 입사했다면</h2>
<table class="ms-tight-table w-full text-sm">
<thead><tr><th>첫 출근일</th><th>달력 날짜로</th><th>근무일로</th><th>209시간으로</th></tr></thead>
<tbody>
<tr><td>4일(월)</td><td>2,709,677원</td><td>2,769,231원</td><td>2,755,981원</td></tr>
<tr><td>11일(월)</td><td>2,032,258원</td><td>2,076,923원</td><td>2,066,986원</td></tr>
<tr><td>18일(월)</td><td>1,354,839원</td><td>1,384,615원</td><td>1,377,990원</td></tr>
<tr><td>25일(월)</td><td>677,419원</td><td>692,308원</td><td>688,995원</td></tr>
</tbody>
</table>
<p>세 방법의 차이는 수만원입니다. 어느 쪽이 유리한지는 입사한 요일과 그 달의 날수에 따라 달라집니다. 같은 하루라도 31일인 달은 96,774원, 28일인 2월은 107,143원입니다.</p>
<h2>왜 회사마다 금액이 다른가</h2>
<p>근로기준법에는 월급을 날짜로 나누는 방법이 없습니다. 고용노동부는 이렇게 답합니다.</p>
<ul>
<li>회사 규정에 나누는 방법이 있으면 그 방법을 따릅니다</li>
<li>규정이 없으면 <strong>월급 ÷ 그 달의 날수(28~31일) × 다닌 날</strong>이 일반적입니다. 이때 다닌 날에는 주말도 들어갑니다</li>
<li><strong>월급 ÷ 그 달의 근무일 × 다닌 근무일</strong>로 나눠도 됩니다. 일요일의 주휴일처럼 유급인 날은 두 쪽 모두에 넣습니다</li>
</ul>
<p>월급을 209시간으로 나눈 시급에 일한 시간을 곱하는 회사도 있습니다. 어느 방법인지는 취업규칙이나 근로계약서의 임금 계산 방법에서 찾고, 없으면 인사팀에 물어보세요. 회사는 임금의 계산 방법을 근로계약서에 적어 줘야 합니다(근로기준법 제17조).</p>
<h2>최저임금보다 적으면 다시 계산해야 한다</h2>
<p>나눈 금액을 일한 시간으로 나눴을 때 최저시급보다 적으면 최저임금법 위반입니다. 고용노동부가 든 보기는 이렇습니다. 월 2,010,580원을 받는 사람이 2024년 1월 2일부터 11일까지 일하면 달력으로 나눈 금액은 648,574원입니다. 일한 8일과 주휴일 하루를 합친 72시간으로 나누면 시간당 9,008원이라 그해 최저시급 9,860원보다 적습니다. 최저임금을 받는 사람은 달력으로만 나누면 모자라는 달이 많습니다.</p>
<h2>첫 달과 마지막 달의 4대보험</h2>
<table class="ms-tight-table w-full text-sm">
<thead><tr><th>보험료</th><th>1일에 입사</th><th>2일 이후 입사</th><th>퇴사한 달</th></tr></thead>
<tbody>
<tr><td>국민연금</td><td>그 달부터</td><td>다음 달부터</td><td>한 달 치</td></tr>
<tr><td>건강보험·장기요양</td><td>그 달부터</td><td>다음 달부터</td><td>한 달 치</td></tr>
<tr><td>고용보험</td><td>받은 월급만큼</td><td>받은 월급만큼</td><td>받은 월급만큼</td></tr>
</tbody>
</table>
<p>자격을 잃는 날은 마지막 근무일의 다음 날이고, 보험료는 그 전날이 있는 달까지 냅니다. 그래서 3월 5일까지만 다녀도 3월분 국민연금과 건강보험료는 한 달 치가 빠집니다. 달 중간에 입사했더라도 국민연금은 원하면 첫 달부터 낼 수 있습니다.</p>
<h2>무급휴가와 결근은 주휴일도 본다</h2>
<p>주휴일은 그 주에 일하기로 한 날을 모두 나온 사람에게 유급으로 주는 날입니다. 결근하면 그날뿐 아니라 그 주의 주휴일도 빠질 수 있다고 고용노동부는 답합니다. 그 주를 모두 무급으로 쉬었다면 무급 근무일에 하루를 더해 계산해 보세요. 연차가 남아 있으면 연차를 쓰는 날은 월급이 줄지 않습니다. 지금까지 생긴 연차는 <a href="/calc/annual-leave-days">연차 개수 계산기</a>에서 셀 수 있습니다.</p>
<h2>퇴사했다면 함께 확인할 것</h2>
<ul>
<li>마지막 월급과 퇴직금은 퇴사한 날부터 14일 안에 받아야 합니다(근로기준법 제36조)</li>
<li>쓰지 못한 연차는 <a href="/calc/vacation-pay">연차수당</a>으로 받습니다</li>
<li>1년 넘게 일했다면 <a href="/calc/severance-pay-quick">퇴직금 계산기</a>에서 세금을 뗀 금액까지 확인하세요</li>
</ul>
<p><em>출처: 고용노동부 빠른인터넷상담 <a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202404300256431510306" target="_blank" rel="noopener noreferrer">2024년 4월</a>, <a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202408190924565620970" target="_blank" rel="noopener noreferrer">2024년 8월</a>, <a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=201312020026251411000" target="_blank" rel="noopener noreferrer">2013년 12월</a> · <a href="https://www.law.go.kr/법령/국민연금법" target="_blank" rel="noopener noreferrer">국민연금법</a> 제17조 · <a href="https://www.law.go.kr/법령/국민건강보험법" target="_blank" rel="noopener noreferrer">국민건강보험법</a> 제69조 · <a href="https://www.law.go.kr/법령/근로기준법" target="_blank" rel="noopener noreferrer">근로기준법</a> 제17조·제36조</em></p>
`;

export default function Article() {
  return <ArticleBody html={html} />;
}
