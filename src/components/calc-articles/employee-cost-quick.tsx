// /calc/employee-cost-quick(인건비 계산기)의 마지막 광고 아래 글 (2026-12-27) — 월급별 회사 부담, 알바 한 명, 3.3% 계약, 줄이는 제도는 링크로.
// 출처 원문(2026-12-27 확인): 국민연금법 제88조, 국민건강보험법 제76조, 고용보험 및 산업재해보상보험의 보험료징수 등에 관한 법률 제13조, 근로자퇴직급여 보장법 제4조·제8조 https://www.law.go.kr
//   고용노동부 2026-11-13(가짜 3.3 기획감독) https://moel.go.kr/news/enews/report/enewsView.do?news_seq=20248
// 표의 금액은 계산기의 값을 적은 것이다 — y27CalcNameArticles.test.ts 가 한 칸씩 다시 셈한다.
import ArticleBody from "./ArticleBody";

export const html = `
<h2>월급별로 회사가 쓰는 돈 (2027년 요율)</h2>
<table class="ms-tight-table w-full text-sm">
<thead><tr><th>월급</th><th>4대보험 회사 몫</th><th>퇴직금 적립</th><th>한 달 합계</th></tr></thead>
<tbody>
<tr><td>223만 6,300원</td><td>264,212원</td><td>186,358원</td><td>2,686,871원</td></tr>
<tr><td>250만원</td><td>295,368원</td><td>208,333원</td><td>3,003,701원</td></tr>
<tr><td>300만원</td><td>354,441원</td><td>250,000원</td><td>3,604,441원</td></tr>
<tr><td>400만원</td><td>472,588원</td><td>333,333원</td><td>4,805,922원</td></tr>
<tr><td>500만원</td><td>590,735원</td><td>416,667원</td><td>6,007,402원</td></tr>
</tbody>
</table>
<p>223만 6,300원은 2027년 최저임금의 월급입니다. 산재보험료율은 업종마다 달라 전체 평균인 1.47%(2026년 고시)로 넣었습니다. 실제로는 음식점과 도소매업이 0.8%, 건설업이 3.5%이고 모든 업종에 출퇴근재해 0.06%를 더합니다.</p>
<h2>합계에 들지 않은 돈</h2>
<ul>
<li>연차수당(상시 근로자 5명 이상): 1년에 15일을 쓰지 않으면 통상임금 15일분</li>
<li>야근·휴일수당: 시급의 1.5배. <a href="/calc/overtime-pay-quick">야근수당 계산기</a></li>
<li>식대, 명절 상여금, 교육비와 채용 비용</li>
</ul>
<h2>알바 한 명을 쓰면</h2>
<p>주 15시간 이상이면 주휴수당과 퇴직금(1년 이상)이 생깁니다. 주 15시간 미만이면 주휴수당과 퇴직금, 연차가 없고, 한 달 60시간 미만이면 대개 국민연금과 건강보험도 들지 않습니다. 산재보험은 하루만 써도 들어야 합니다. 알바의 한 달 월급은 <a href="/calc/hourly-to-yearly">시급 계산기</a>에서 볼 수 있습니다.</p>
<h2>3.3%로 계약하면 싸진다는 말</h2>
<p>정해진 시간에 나와 지시를 받아 일하는 사람을 프리랜서로 적고 3.3%(2027년부터 2.2%)만 떼면, 나중에 4대보험료와 주휴수당, 퇴직금을 한꺼번에 물 수 있습니다. 고용노동부는 이런 '가짜 3.3 계약'을 찾아 2026년에 고용·산재보험료 5억 2,000만원을 다시 걷었고, 11월 16일부터 두 달 동안 140여 곳을 감독한다고 밝혔습니다. 가입을 신고하지 않은 회사에는 과태료도 매깁니다. 어떤 때 3.3%가 맞는지는 <a href="/calc/freelancer-yearly-quick">3.3% 계산기</a>에 적었습니다.</p>
<p><em>출처: <a href="https://www.law.go.kr/법령/국민연금법" target="_blank" rel="noopener noreferrer">국민연금법</a> 제88조 · <a href="https://www.law.go.kr/법령/국민건강보험법" target="_blank" rel="noopener noreferrer">국민건강보험법</a> 제76조 · 고용노동부 <a href="https://www.data.go.kr/data/15068737/fileData.do" target="_blank" rel="noopener noreferrer">2026년 산재보험료율</a>, <a href="https://moel.go.kr/news/enews/report/enewsView.do?news_seq=19599" target="_blank" rel="noopener noreferrer">2026-07-01</a>, <a href="https://moel.go.kr/news/enews/report/enewsView.do?news_seq=20248" target="_blank" rel="noopener noreferrer">2026-11-13</a></em></p>
`;

export default function Article() {
  return <ArticleBody html={html} />;
}
