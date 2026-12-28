// /calc/daily-pay(일당 계산기)의 마지막 광고 아래 글 (2026-12-27) — 일당별 세금, 여러 날 치를 한꺼번에 받을 때, 8일부터 붙는 보험료, 3.3%, 연봉별 하루치.
// 출처 원문(2026-12-27 확인):
//   소득세법 제47조 제2항·제59조 제3항·제86조·제129조 제1항 제4호·제134조 제3항 https://www.law.go.kr/법령/소득세법/(22151,20261222)
//   국세청 원천징수 개요(한꺼번에 줄 때 합계로 판단) https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=2289&cntntsId=7701
//   국민연금법 시행령 제2조(한 달 8일·60시간, 건설 현장은 8일) https://www.law.go.kr/법령/국민연금법시행령 · 고용보험법 시행령 제3조 제2항(일용근로자)
//   국민건강보험공단 해설(한 달 이상 이어서, 한 달 8일 이상) https://www.nhis.or.kr/lm/lmxsrv/data/commentaryDataRoomView.do?seqJomun=0&seqJomunData=67692
// 표의 금액은 계산기의 값을 적은 것이다 — y27CalcNameArticles.test.ts 가 한 칸씩 다시 셈한다.
import ArticleBody from "./ArticleBody";

export const html = `
<h2>일당에서 떼는 세금 (일용직)</h2>
<table class="ms-tight-table w-full text-sm">
<thead><tr><th>일당</th><th>소득세·지방소득세</th><th>고용보험료</th><th>받는 돈</th></tr></thead>
<tbody>
<tr><td>10만원</td><td>0원</td><td>900원</td><td>99,100원</td></tr>
<tr><td>12만원</td><td>0원</td><td>1,080원</td><td>118,920원</td></tr>
<tr><td>15만원</td><td>0원</td><td>1,350원</td><td>148,650원</td></tr>
<tr><td>18만원</td><td>0원</td><td>1,620원</td><td>178,380원</td></tr>
<tr><td>20만원</td><td>1,480원</td><td>1,800원</td><td>196,720원</td></tr>
<tr><td>25만원</td><td>2,970원</td><td>2,250원</td><td>244,780원</td></tr>
<tr><td>30만원</td><td>4,450원</td><td>2,700원</td><td>292,850원</td></tr>
</tbody>
</table>
<p>일용직은 하루 15만원까지 소득세를 매기지 않고, 넘는 돈에만 2.7%(6%에서 55%를 깎은 값)를 매깁니다. 떼는 소득세가 1,000원이 안 되면 떼지 않아 일당 18만 7,000원까지는 0원입니다. 이 세금으로 끝나므로 다음 해에 연말정산이나 종합소득세 신고를 하지 않습니다.</p>
<h2>여러 날 치를 한꺼번에 받으면</h2>
<p>1,000원이 안 되는지는 한 번에 주는 돈의 세금 합계로 봅니다. 일당 18만원을 10일 치 모아 받으면 하루 세금 810원이 열 번 쌓여 8,100원이 되므로 소득세를 뺍니다. 하루 15만원까지 빼 주는 것은 날마다 그대로입니다.</p>
<h2>한 회사에서 8일부터는 국민연금과 건강보험도</h2>
<p>한 달 이상 이어서 일하면서 한 달에 8일 이상 나가면 국민연금과 건강보험에도 들어갑니다. 국민연금은 건설 현장이 아니면 8일이 안 되어도 한 달 60시간 이상일 때 들어갑니다. 그때는 고용보험료 0.9%에 국민연금과 건강보험료가 더해져 받는 돈이 표보다 줄어듭니다. 산재보험료는 회사가 모두 냅니다.</p>
<h2>일당에서 3.3%를 뗐다면</h2>
<p>현장이나 가게에서 지시를 받아 하루 일하고 받은 돈은 일용 근로소득입니다. 3.3%(2027년 1월 1일 지급분부터 2.2%)는 스스로 맡은 일을 해 주고 받는 사업소득에서 떼는 세금입니다. 일당 15만원에서 3.3%를 떼면 4,950원, 일용직으로 바르게 떼면 고용보험료 1,350원뿐입니다. 어떤 일이 3.3%가 맞는지는 <a href="/calc/freelancer-yearly-quick">3.3% 계산기</a>에 적었습니다.</p>
<h2>연봉을 하루로 나누면</h2>
<table class="ms-tight-table w-full text-sm">
<thead><tr><th>연봉</th><th>일하는 날 하루</th><th>통상임금 1일분</th><th>통상시급</th></tr></thead>
<tbody>
<tr><td>3,000만원</td><td>120,000원</td><td>95,694원</td><td>11,962원</td></tr>
<tr><td>4,000만원</td><td>160,000원</td><td>127,592원</td><td>15,949원</td></tr>
<tr><td>5,000만원</td><td>200,000원</td><td>159,490원</td><td>19,936원</td></tr>
<tr><td>6,000만원</td><td>240,000원</td><td>191,388원</td><td>23,923원</td></tr>
<tr><td>8,000만원</td><td>320,000원</td><td>255,183원</td><td>31,898원</td></tr>
</tbody>
</table>
<p>일하는 날 하루는 연봉을 250일로 나눈 값이고, 통상임금 1일분은 월급을 209시간으로 나눠 8시간을 곱한 값입니다. 일당과 견줄 때는 앞의 것을, 연차수당이나 결근한 날을 셈할 때는 뒤의 것을 씁니다.</p>
<p><em>출처: <a href="https://www.law.go.kr/법령/소득세법/(22151,20261222)" target="_blank" rel="noopener noreferrer">소득세법</a> 제47조·제59조·제86조·제129조·제134조 · 국세청 <a href="https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=2289&amp;cntntsId=7701" target="_blank" rel="noopener noreferrer">원천징수 안내</a> · <a href="https://www.law.go.kr/법령/국민연금법시행령" target="_blank" rel="noopener noreferrer">국민연금법 시행령</a> 제2조 · 국민건강보험공단 <a href="https://www.nhis.or.kr/lm/lmxsrv/data/commentaryDataRoomView.do?seqJomun=0&amp;seqJomunData=67692" target="_blank" rel="noopener noreferrer">직장가입자 해설</a></em></p>
`;

export default function Article() {
  return <ArticleBody html={html} />;
}
