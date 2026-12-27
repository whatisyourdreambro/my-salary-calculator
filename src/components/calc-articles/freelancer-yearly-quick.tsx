// /calc/freelancer-yearly-quick(3.3% 계산기)의 마지막 광고 아래 글 (2026-12-27) — 금액표, 언제부터 2.2%인지, 3.3% 그대로인 사람, 8.8%, 알바인데 3.3%, 5월 환급, 영수증.
// 표의 금액은 계산기와 같은 식(lib/withholding.ts)이 만든다. 환급 보기의 셈은 y27CalcNameArticles.test.ts 가 다시 해 본다.
// 갱신: ① 의료보건 용역의 범위를 정하는 소득세법 시행령이 공포되면 셋째 묶음 ② 2026년 귀속 경비율 고시(2025년 귀속은 2026-03-30 고시)가 나오면 환급 표
// 출처 원문(접힌 답의 사실도 같다, 2026-12-27 확인):
//   소득세법(법률 제22151호, 2026-12-22 공포, 2027-01-01 시행) 제14조 제3항 제8호·제84조·제86조·제129조 제1항 제3호·제144조·제164조의3, 부칙 제16조 https://www.law.go.kr/법령/소득세법/(22151,20261222)
//   소득세법 시행령 제87조(필요경비 60%)·제149조의3(1,000원 미만도 뗌)·제184조 제3항(떼는 사람은 사업자·법인·국가 등) https://www.law.go.kr/법령/소득세법시행령 · 국고금 관리법 제47조, 지방회계법 제55조(10원 미만)
//   국세청 원천징수 개요 https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=2289&cntntsId=7701
//   국세청 2025년 귀속 경비율 고시(제2026-14호, 940903 학원강사 단순경비율 기본율 61.7%) https://nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1350024
//   국세청 2026-03-11 환급금 안내(수수료 없음, 연 2회, 최대 5년 치, 1544-9944) https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1349690
//   SBS Biz 2025-03-31(민간 환급 서비스 수수료 10~20%) https://biz.sbs.co.kr/amp/article/20000225720
//   국세청 소득자료 안내(홈택스 본인 소득내역 조회) https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=41003&cntntsId=239047
//   대법원 2006. 12. 7. 선고 2004다29736 https://www.law.go.kr/LSW/precInfoP.do?evtNo=2004다29736
//   고용노동부 2026-11-13(가짜 3.3 기획감독) https://moel.go.kr/news/enews/report/enewsView.do?news_seq=20248
import { grossFor, withheld } from "@/lib/withholding";
import ArticleBody from "./ArticleBody";

const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
const plain = (n: number) => n.toLocaleString("ko-KR");
const AMOUNTS = [10, 20, 30, 50, 70, 100, 150, 200, 250, 300, 400, 500, 700, 1000];
const rows = AMOUNTS.map((man) => {
  const gross = man * 10_000, before = withheld(gross, 33), after = withheld(gross, 22);
  return `<tr><td>${plain(man)}만원</td><td>${plain(before.net)}</td><td>${plain(after.net)}</td><td>${plain(after.net - before.net)}</td></tr>`;
}).join("\n");

export const html = `
<h2>10만원부터 1,000만원까지 받는 돈</h2>
<table class="ms-tight-table w-full text-sm">
<thead><tr><th>대금</th><th>3.3% 떼면(원)</th><th>2.2% 떼면(원)</th><th>차이(원)</th></tr></thead>
<tbody>
${rows}
</tbody>
</table>
<p>2026년 12월 31일까지 받는 대금은 3.3%, 2027년 1월 1일부터 받는 대금은 2.2%를 뺍니다. 소득세와 지방소득세를 따로 셈하고 10원 미만은 버립니다. 통장에 100만원을 받으려면 3.3%일 때 ${won(grossFor(1_000_000, 33))}, 2.2%일 때 ${won(grossFor(1_000_000, 22))}으로 계약하면 됩니다.</p>
<h2>2.2%는 언제 받는 돈부터인가</h2>
<p>일한 날이 아니라 회사가 돈을 주는 날로 정합니다. 개정된 소득세법은 2027년 1월 1일 이후 지급하는 소득부터 새 세율을 쓰도록 정했습니다.</p>
<ul>
<li>12월에 끝낸 일의 대금을 2027년 1월 10일에 받으면 <strong>2.2%</strong></li>
<li>같은 대금을 2026년 12월 31일에 받으면 <strong>3.3%</strong></li>
<li>1월에 할 일의 선금을 2026년 12월에 받으면 <strong>3.3%</strong></li>
</ul>
<p>한 해에 내야 하는 세금이 줄어든 것은 아닙니다. 미리 떼는 돈이 줄었으므로 5월에 돌려받는 돈도 줄고, 소득이 많으면 5월에 더 내는 돈이 늘 수 있습니다.</p>
<h2>2027년에도 3.3%인 사람</h2>
<ul>
<li><strong>의료보건 용역</strong>: 병원에서 근로자가 아니라 사업소득으로 돈을 받는 의사, 간호사 등입니다. 자세한 범위는 소득세법 시행령에서 정합니다</li>
<li><strong>보험 모집인</strong>: 실적에 따라 모집수당을 받는 사람</li>
<li><strong>방문판매원, 후원방문판매원</strong>: 실적에 따라 판매수당이나 후원수당을 받는 사람</li>
<li><strong>음료 배달원</strong>: 가게 없이 음료를 배달하고 실적에 따라 수당을 받는 사람</li>
</ul>
<p>사업자가 아닌 개인은 세금을 떼지 않고 줍니다. 학부모에게 직접 받는 과외비가 그렇습니다. 뗀 세금이 없어도 5월 종합소득세 신고에는 넣어야 합니다.</p>
<h2>강연료와 원고료는 8.8%</h2>
<p>직업으로 계속하는 일이 아니라 가끔 받은 강연료와 원고료는 기타소득입니다. 받은 돈의 60%를 경비로 빼고 남은 40%에 20%를 매겨 소득세가 8%, 지방소득세까지 8.8%입니다. 한 번에 받는 돈이 12만 5,000원까지면 세금이 없습니다. 같은 일을 계속해서 하면 사업소득이라 3.3%나 2.2%를 뺍니다.</p>
<p>경비를 뺀 기타소득금액이 한 해 300만원, 받은 돈으로 750만원을 넘지 않으면 5월 신고에 넣지 않고 8.8%로 끝낼 수 있습니다. 다른 소득이 적다면 신고하는 쪽이 세금을 돌려받아 유리할 수 있습니다.</p>
<h2>알바인데 3.3%를 뗐다면</h2>
<p>회사가 일하는 시간과 곳을 정하고 시급을 준다면, 계약서 이름이 프리랜서 계약이어도 근로자일 수 있습니다. 대법원은 학원 강사 사건에서 사업소득세를 떼고 지역 건강보험에 들어 있었더라도 근로자라고 판단했습니다(2004다29736). 근로자라면 이런 것을 받을 수 있습니다.</p>
<ul>
<li>주 15시간 이상 일하면 주휴수당과 4대보험, 1년 이상이면 퇴직금</li>
<li>근로자가 5명 이상인 곳이면 밤 10시 뒤, 하루 8시간 뒤, 휴일에 일한 시간의 가산수당</li>
<li>다치면 산재보험, 요건이 맞으면 실업급여</li>
</ul>
<p>고용노동부는 이런 '가짜 3.3 계약'을 감독해 72곳에서 1,070명이 못 받은 연장·야간·휴일수당 약 6억 8,500만원을 찾아냈고, 2026년 11월 16일부터 두 달 동안 140여 곳을 다시 감독한다고 밝혔습니다. 상담은 국번 없이 1350입니다. 내 시급과 근무시간으로 받아야 할 월급은 <a href="/calc/hourly-to-yearly">시급 계산기</a>에서 확인하세요.</p>
<h2>뗀 세금은 5월에 얼마나 돌려받나</h2>
<p>떼는 3.3%는 다음 해 5월 종합소득세를 미리 내는 돈입니다. 학원 강사가 달마다 200만원씩 한 해 2,400만원을 받았을 때를 2025년 귀속 단순경비율(61.7%)로 셈하면 이렇습니다.</p>
<table class="ms-tight-table w-full text-sm">
<thead><tr><th>항목</th><th>3.3%를 뗀 해</th><th>2.2%를 뗀 해</th></tr></thead>
<tbody>
<tr><td>미리 뗀 세금</td><td>792,000원</td><td>528,000원</td></tr>
<tr><td>경비를 뺀 소득</td><td>9,192,000원</td><td>9,192,000원</td></tr>
<tr><td>5월에 정해지는 세금</td><td>430,670원</td><td>430,670원</td></tr>
<tr><td>돌려받는 돈</td><td>361,330원</td><td>97,330원</td></tr>
</tbody>
</table>
<p>본인 기본공제 150만원과 표준세액공제 7만원만 넣었습니다. 부양가족이나 국민연금 보험료를 넣으면 더 돌려받습니다. 업종마다 경비율이 다르고 수입이 많으면 단순경비율을 쓸 수 없으니, 내 금액은 <a href="/tools/finance/freelance-tax">프리랜서 세금 계산기</a>로 셈하고 신고 순서는 <a href="/guides/freelancer-tax-essentials">프리랜서 세금 안내</a>를 보세요.</p>
<p>홈택스와 손택스에서 하는 신고와 환급 신청은 무료입니다. 국세청은 2026년부터 3월과 9월에 환급 대상자에게 안내를 보내고, 최대 5년 치를 한 번에 신청할 수 있습니다(전화 1544-9944). 민간 환급 서비스는 환급금의 10~20%를 수수료로 받습니다.</p>
<h2>원천징수영수증 받는 법</h2>
<p>돈을 준 회사는 원천징수영수증을 발급해야 합니다(소득세법 제144조). 받지 못했다면 홈택스의 본인 소득내역 조회에서 회사가 신고한 금액과 뗀 세금을 볼 수 있습니다. 회사는 돈을 준 달의 다음 달 말일까지 신고하므로 그 뒤에 확인하세요. 받은 돈과 다르면 회사에 고쳐 달라고 하고, 고쳐 주지 않으면 홈택스에서 직접 신고합니다.</p>
<p>프리랜서 소득이 생기면 지역 건강보험료나 피부양자 자격도 달라질 수 있습니다. <a href="/health-insurance-fee-2026">건강보험료 계산기</a>에서 함께 확인하세요.</p>
<p><em>출처: <a href="https://www.law.go.kr/법령/소득세법/(22151,20261222)" target="_blank" rel="noopener noreferrer">소득세법</a> 제84조·제129조·제144조와 부칙 제16조, 시행령 제87조·제184조 · 국세청 <a href="https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=2289&amp;cntntsId=7701" target="_blank" rel="noopener noreferrer">원천징수 안내</a>, <a href="https://nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1350024" target="_blank" rel="noopener noreferrer">2025년 귀속 경비율 고시</a>, <a href="https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1349690" target="_blank" rel="noopener noreferrer">환급금 안내</a>(2026-03-11) · <a href="https://biz.sbs.co.kr/amp/article/20000225720" target="_blank" rel="noopener noreferrer">SBS Biz</a>(2025-03-31, 수수료) · <a href="https://www.law.go.kr/LSW/precInfoP.do?evtNo=2004다29736" target="_blank" rel="noopener noreferrer">대법원 2004다29736</a> · <a href="https://moel.go.kr/news/enews/report/enewsView.do?news_seq=20248" target="_blank" rel="noopener noreferrer">고용노동부 2026-11-13</a></em></p>
`;

export default function Article() {
  return <ArticleBody html={html} />;
}
