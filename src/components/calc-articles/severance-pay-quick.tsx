// /calc/severance-pay-quick(퇴직금 계산기)의 마지막 광고 아래 글 (2026-12-27) — 월급·근속별 세후 금액, 받는 조건, 상여금과 연차수당, 받는 때와 계좌.
// 출처 원문(2026-12-27 확인): 근로자퇴직급여 보장법 제4조·제8조·제9조, 시행령 제3조의2 https://www.law.go.kr/법령/근로자퇴직급여보장법 · 300만원 이하: 고용노동부고시 제2026-65호와 법제처 안내 https://www.easylaw.go.kr/CSA/template/hwp/csm/2056/3-1-1-2/parsed/content.view.html · 고용노동부 퇴직금 계산 예제(상여금·연차수당 × 3/12) https://www.moel.go.kr/retirementpayCal.do · 근로기준법 제2조 제1항 제6호 https://www.law.go.kr/법령/근로기준법
//   소득세법 제48조·제55조 제2항(퇴직소득공제와 세액) https://www.law.go.kr/법령/소득세법/(22151,20261222)
// 표의 금액은 계산기의 값을 적은 것이다 — y27CalcNameArticles.test.ts 가 한 칸씩 다시 셈한다.
import ArticleBody from "./ArticleBody";

export const html = `
<h2>월급과 다닌 햇수별 퇴직금 (세금 떼고 받는 돈)</h2>
<table class="ms-tight-table w-full text-sm">
<thead><tr><th>평균 월급</th><th>1년</th><th>3년</th><th>5년</th><th>10년</th></tr></thead>
<tbody>
<tr><td>250만원</td><td>247만 8,000원</td><td>743만 4,000원</td><td>1,239<wbr>만원</td><td>2,491만 2,000원</td></tr>
<tr><td>300만원</td><td>296만 4,800원</td><td>889만 4,400원</td><td>1,482만 4,000원</td><td>2,978<wbr>만원</td></tr>
<tr><td>400만원</td><td>393만 8,400원</td><td>1,181만 5,200원</td><td>1,969만 2,000원</td><td>3,951만 6,000원</td></tr>
<tr><td>500만원</td><td>489만 5,500원</td><td>1,468만 6,500원</td><td>2,447만 7,500원</td><td>4,925만 2,000원</td></tr>
</tbody>
</table>
<p>퇴직소득세와 지방소득세를 뺀 금액이고, 표에서 세금은 퇴직금의 0.4~2.1%입니다. 5년을 넘기면 해마다 깎아 주는 금액이 커져 세금의 비율이 내려갑니다. IRP 계좌로 받으면 이 세금을 바로 내지 않고 나중에 찾을 때 냅니다.</p>
<h2>1년에서 하루만 모자라도 없다</h2>
<p>퇴직금은 1년 이상 이어서 일하고 4주 평균 주 15시간 이상 일한 사람이 받습니다. 정규직, 계약직, 알바를 가리지 않고 직원이 1명인 가게도 줘야 합니다. 수습 기간과 계약을 다시 한 기간도 모두 합쳐 셉니다. 1년을 넘긴 뒤의 몇 달은 날수만큼 더 받습니다.</p>
<h2>상여금과 연차수당도 넣는다</h2>
<p>평균임금은 퇴직하기 전 3개월 동안 받은 임금을 그 기간의 날수로 나눈 금액입니다. 1년 동안 받은 정기상여금과 연차수당은 12분의 3을 넣습니다. 예를 들어 월급 300만원에 정기상여금이 1년에 600만원이라면, 600만원의 12분의 3인 150만원을 석 달 월급 900만원에 더합니다. 위 칸에는 1,050만원을 3으로 나눈 350만원을 넣으면 됩니다.</p>
<h2>언제, 어디로 받나</h2>
<ul>
<li>퇴직한 날부터 14일 안에 받아야 합니다. 늦추려면 회사와 합의해야 합니다</li>
<li>본인 이름의 IRP 계좌로 받는 것이 원칙입니다. 55세 이후에 퇴직했거나 금액이 300만원 이하면 월급 통장으로 받을 수 있습니다</li>
<li>DC형 퇴직연금에 들어 있다면 회사가 해마다 넣어 준 돈과 그 운용 수익을 받으므로 이 계산과 다릅니다</li>
</ul>
<p>입사일과 퇴사일, 상여금과 연차수당까지 넣어 셈하려면 <a href="/tools/finance/severance">퇴직금 세금 계산기</a>를 쓰세요. 퇴사한 달의 월급은 <a href="/calc/unpaid-leave-budget">월급 일할계산기</a>에서 볼 수 있습니다.</p>
<p><em>출처: <a href="https://www.law.go.kr/법령/근로자퇴직급여보장법" target="_blank" rel="noopener noreferrer">근로자퇴직급여 보장법</a> 제4조·제8조·제9조와 시행령 제3조의2 · 고용노동부 <a href="https://www.moel.go.kr/retirementpayCal.do" target="_blank" rel="noopener noreferrer">퇴직금 계산 예제</a>(상여금·연차수당 12분의 3) · <a href="https://www.law.go.kr/행정규칙/개인형퇴직연금제도로의이전예외사유해당금액고시" target="_blank" rel="noopener noreferrer">고시 제2026-65호</a>(300만원 이하) · <a href="https://www.law.go.kr/법령/근로기준법" target="_blank" rel="noopener noreferrer">근로기준법</a> 제2조 · <a href="https://www.law.go.kr/법령/소득세법/(22151,20261222)" target="_blank" rel="noopener noreferrer">소득세법</a> 제48조·제55조</em></p>
`;

export default function Article() {
  return <ArticleBody html={html} />;
}
