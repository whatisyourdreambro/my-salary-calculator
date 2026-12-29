// /calc/hourly-to-yearly(시급 계산기)의 마지막 광고 아래 글 (2026-12-27) — 주 근무시간별·시급별 월급, 주휴수당 조건, 야간수당, 3.3%와 4대보험, 수습.
// 표의 금액은 계산기 엔진(lib/hourlyPay.ts)의 값을 적은 것이다 — y27CalcNameArticles.test.ts 가 한 칸씩 다시 셈한다. 최저시급이 바뀌는 해(2028년분은 2027년 8월 고시)에 표를 새로 뽑는다.
// 출처 원문(접힌 답의 사실도 같다, 2026-12-27 확인):
//   근로기준법 제11조·제18조 제3항·제55조·제56조 제3항, 시행령 제7조·별표 1·제30조 https://www.law.go.kr/법령/근로기준법
//   최저임금법 제5조 제2항, 시행령 제3조(수습 10%)·제5조(월 환산) https://www.law.go.kr/법령/최저임금법 · 연도별 최저시급 고시 https://www.minimumwage.go.kr/minWage/policy/decisionMain.do
//   고용보험법 제10조·시행령 제3조(월 60시간, 3개월 이상 계속) https://www.law.go.kr/법령/고용보험법 — 2027-01-01 부터 시간 대신 월 보수로 가르지만
//   3개월 이상 이어서 일하는 사람은 그대로 든다(법률 제21473호로 고친 제10조 제2항 제2호, 2026-12-28 확인)
//   소득세법 제129조·부칙 제16조 https://www.law.go.kr/법령/소득세법/(22151,20261222)
import { MINIMUM_WAGE_2026, MINIMUM_WAGE_2027 } from "@/config/minimumWage";
import ArticleBody from "./ArticleBody";

const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
const [A, B] = [MINIMUM_WAGE_2026, MINIMUM_WAGE_2027];

export const html = `
<h2>주 몇 시간 일하면 한 달에 얼마인가</h2>
<p>최저시급으로 일하고 그 주를 빠지지 않았을 때의 세전 월급입니다. 주 14시간과 15시간 사이에서 주휴수당이 생겨 월급이 크게 달라집니다.</p>
<table class="ms-tight-table w-full text-sm">
<thead><tr><th>주 근무</th><th>주휴</th><th>2026년(${won(A.hourly)})</th><th>2027년(${won(B.hourly)})</th></tr></thead>
<tbody>
<tr><td>10시간</td><td>없음</td><td>449,350원</td><td>465,896원</td></tr>
<tr><td>14시간</td><td>없음</td><td>629,090원</td><td>652,254원</td></tr>
<tr><td>15시간</td><td>3시간</td><td>808,830원</td><td>838,613원</td></tr>
<tr><td>20시간</td><td>4시간</td><td>1,078,440원</td><td>1,118,150원</td></tr>
<tr><td>25시간</td><td>5시간</td><td>1,348,050원</td><td>1,397,688원</td></tr>
<tr><td>30시간</td><td>6시간</td><td>1,617,660원</td><td>1,677,225원</td></tr>
<tr><td>40시간</td><td>8시간</td><td>${won(A.monthly)}</td><td>${won(B.monthly)}</td></tr>
</tbody>
</table>
<h2>시급별 월급과 연봉 (주 40시간, 주휴 포함)</h2>
<table class="ms-tight-table w-full text-sm">
<thead><tr><th>시급</th><th>월급(세전)</th><th>연봉(세전)</th></tr></thead>
<tbody>
<tr><td>${won(B.hourly)}</td><td>${won(B.monthly)}</td><td>${won(B.yearly)}</td></tr>
<tr><td>11,000원</td><td>2,299,000원</td><td>27,588,000원</td></tr>
<tr><td>12,000원</td><td>2,508,000원</td><td>30,096,000원</td></tr>
<tr><td>13,000원</td><td>2,717,000원</td><td>32,604,000원</td></tr>
<tr><td>15,000원</td><td>3,135,000원</td><td>37,620,000원</td></tr>
<tr><td>20,000원</td><td>4,180,000원</td><td>50,160,000원</td></tr>
</tbody>
</table>
<p>주 15시간 이상 일하는 자리를 '주휴수당 포함 시급'으로 공고했다면 최저시급에 1.2를 곱한 금액 이상이어야 합니다. 2027년은 12,840원, 2026년은 12,384원입니다.</p>
<h2>주휴수당은 언제 받나</h2>
<ul>
<li><strong>주 15시간 이상 일하기로 한 사람</strong>: 계약한 시간으로 봅니다. 4주를 평균해 15시간이 안 되면 주휴일이 없습니다</li>
<li><strong>그 주에 일하기로 한 날을 모두 나온 사람</strong>: 하루라도 빠지면 그 주는 받지 못합니다. 지각이나 조퇴는 결근이 아닙니다</li>
<li><strong>5명 미만인 가게도 줘야 합니다</strong>: 주휴일은 근로자 수와 관계없이 적용됩니다</li>
</ul>
<p>금액은 주 근무시간의 5분의 1에 시급을 곱한 값이고, 주 40시간 이상이면 8시간분입니다. 주마다 시간이 다르면 4주 동안의 시간을 더해 4로 나눈 값으로 셈합니다. 못 받았을 때 할 일은 <a href="/weekly-holiday-allowance-2026">주휴수당 계산기</a>에 적었습니다.</p>
<h2>밤 10시 뒤에는 시급의 50%를 더</h2>
<p>밤 10시부터 다음 날 아침 6시까지 일한 시간에는 시급의 50%를 더 줍니다. 2027년 최저시급이면 그 시간은 16,050원입니다. 하루 8시간을 넘긴 시간과 겹치면 50%가 한 번 더 붙어 21,400원입니다. 근로자가 5명 이상인 곳에서만 의무라 작은 편의점은 주지 않아도 됩니다.</p>
<h2>3.3%와 4대보험, 받는 돈의 차이</h2>
<p>2027년 최저시급으로 일할 때 한 달에 받는 돈입니다.</p>
<table class="ms-tight-table w-full text-sm">
<thead><tr><th>떼는 것</th><th>주 40시간</th><th>주 20시간</th></tr></thead>
<tbody>
<tr><td>없음(세전)</td><td>${won(B.monthly)}</td><td>1,118,150원</td></tr>
<tr><td>2.2% (사업소득)</td><td>2,187,110원</td><td>1,093,560원</td></tr>
<tr><td>4대보험과 소득세 (2027년 요율)</td><td>1,983,210원</td><td>1,004,430원</td></tr>
</tbody>
</table>
<p>4대보험을 떼면 통장에 찍히는 돈은 더 적습니다. 위의 '떼는 것'에서 4대보험을 고르면 내 금액을 볼 수 있습니다. 대신 회사가 보험료를 함께 내 주고, 회사 사정으로 그만두면 실업급여를, 일하다 다치면 산재보험을 받을 수 있습니다. 회사 지시를 받아 일하는 알바라면 3.3%나 2.2%가 아니라 4대보험이 맞습니다. 구별하는 법은 <a href="/calc/freelancer-yearly-quick">3.3% 계산기</a>에 적었습니다.</p>
<h2>수습이라고 덜 줘도 되나</h2>
<p>1년 이상으로 계약하고 수습을 시작한 지 3개월 안이라면 최저시급의 10%까지 덜 줄 수 있습니다. 2027년은 9,630원입니다. 1년보다 짧게 계약한 알바와, 고용노동부가 정한 단순노무 업무(주방 보조, 패스트푸드 준비, 청소, 배달 등)는 수습이어도 최저시급을 다 받습니다.</p>
<p><em>출처: <a href="https://www.law.go.kr/법령/근로기준법" target="_blank" rel="noopener noreferrer">근로기준법</a> 제11조·제18조·제55조·제56조와 시행령 제30조·별표 1 · <a href="https://www.law.go.kr/법령/최저임금법" target="_blank" rel="noopener noreferrer">최저임금법</a> 제5조와 시행령 제3조·제5조 · <a href="https://www.minimumwage.go.kr/minWage/policy/decisionMain.do" target="_blank" rel="noopener noreferrer">최저임금위원회 결정현황</a> · <a href="https://www.law.go.kr/법령/고용보험법" target="_blank" rel="noopener noreferrer">고용보험법</a> 제10조와 시행령 제3조</em></p>
`;

export default function Article() {
  return <ArticleBody html={html} />;
}
