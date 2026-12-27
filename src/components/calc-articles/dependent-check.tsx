// /calc/dependent-check 의 마지막 광고 아래 글(CalcArticle, 2026-12-26) — 보기 일곱, 그 밖의 소득 여덟 가지, '소득기준 초과' 표시, 자주 하는 실수, 나이와 함께 사는 조건.
// 갱신: 국민연금 2027년 귀속 기준 금액이 국세청이나 국민연금공단 안내에 나오면 마지막 문단에 더한다(식으로는 812만5,000원이지만 확인 전이라 쓰지 않았다).
//   2027년 3월 11일 뒤 귀속연도를 넘길 때 표의 연도와 100만원·500만원을 300만원·750만원으로 함께 바꾼다(dependentEligibility.ts 갱신 슬롯).
// 출처 원문(접힌 답의 사실도 같다):
//   국세청 국세상담센터 부양가족 소득 문답(2026-12-26 확인) https://call.nts.go.kr/call/qna/selectQnaInfo.do?mi=1318&ctgId=CTG11934
//   국세청 2026년 귀속 세법 문답 52~58쪽 https://www.nts.go.kr/comm/nttFileDownload.do?fileKey=6a4931731680cc5acb4cc633989fa686
//   국세청 2026년 귀속 계산사례(부양가족 소득금액) https://www.nts.go.kr/comm/nttFileDownload.do?fileKey=a9a1582d69469eb67ee8161d06003d92
//   국세청 2026년 귀속 간소화·일괄제공 문답('소득기준 초과' 표시) https://www.nts.go.kr/comm/nttFileDownload.do?fileKey=5baab4b609cad5571b92ed3473f85777
//   국세청 2026-12-16 연말정산 안내(자주 하는 실수) https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1356780
//   국세청 2026-12-02 일괄제공 안내(판정 기간) https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1356610
//   국세청 2026년 귀속 주요 용어(일용근로자) https://www.nts.go.kr/comm/nttFileDownload.do?fileKey=83e513cfc409857b504d37f6740e4102
//   소득세법 제12조·제14조·제20조의3·제47조·제47조의2·제50조·제53조·제59조의4, 부칙 제20조(법률 제22151호) https://www.law.go.kr/법령/소득세법/(22151,20261222)
import ArticleBody from "./ArticleBody";

export const html = `
<h2>보기로 확인하기 (2026년 귀속)</h2>
<table class="ms-tight-table w-full text-sm sm:break-keep">
<thead><tr><th>가족이 2026년에 받은 돈</th><th>셈</th><th>소득 기준</th></tr></thead>
<tbody>
<tr><td>배우자: 1~2월 월급 480만원, 그 뒤 실업급여</td><td>총급여 480만원만 봅니다</td><td>맞음</td></tr>
<tr><td>배우자: 월급 200만원, 퇴직금 200만원</td><td>60만원 + 200만원 = 260만원</td><td>넘음</td></tr>
<tr><td>배우자: 알바 200만원, 사업소득금액 50만원</td><td>60만원 + 50만원 = 110만원</td><td>넘음</td></tr>
<tr><td>자녀: 알바 총급여 520만원</td><td>500만원을 넘습니다</td><td>넘음</td></tr>
<tr><td>어머니: 국민연금 월 40만원</td><td>1년 480만원, 516만6,667원 이하</td><td>맞음</td></tr>
<tr><td>아버지: 국민연금 월 50만원</td><td>1년 600만원. 과세되는 몫을 공단에 물어봅니다</td><td>확인 필요</td></tr>
<tr><td>어머니: 예금 이자 1,900만원</td><td>2,000만원 이하</td><td>맞음</td></tr>
</tbody>
</table>
<p>실업급여를 받은 배우자는 퇴직금을 함께 보세요. 실업급여는 세지 않아도 퇴직금이 100만원을 넘으면 올릴 수 없습니다.</p>
<h2>그 밖의 소득은 이렇게 봅니다 (2026년 귀속)</h2>
<table class="ms-tight-table w-full text-sm sm:break-keep">
<thead><tr><th>가족이 받은 돈</th><th>소득에 넣나</th></tr></thead>
<tbody>
<tr><td>예금 이자, 배당</td><td>세금을 떼고 받은 이자와 배당은 합쳐서 한 해 2,000만원까지 넣지 않습니다. 넘으면 전액을 넣습니다</td></tr>
<tr><td>연금저축, IRP에서 받는 연금</td><td>한 해 1,500만원까지는 분리과세를 고르면 넣지 않습니다. 종합과세를 고르면 700만원을 받아도 소득금액이 210만원이라 안 됩니다</td></tr>
<tr><td>강연료, 공모전 상금 같은 기타소득</td><td>경비를 뺀 금액이 300만원까지는 분리과세를 고르면 넣지 않습니다</td></tr>
<tr><td>집 월세</td><td>부부 합쳐 1주택이고 기준시가 12억원 이하면 비과세라 넣지 않습니다. 연 2,000만원까지는 분리과세로 신고하면 넣지 않습니다</td></tr>
<tr><td>상가 월세</td><td>경비를 뺀 금액을 넣습니다</td></tr>
<tr><td>부동산·해외주식을 판 이익</td><td>기본공제 250만원을 빼기 전 금액을 넣습니다. 소액주주가 증권시장에서 판 국내 상장주식은 넣지 않습니다</td></tr>
<tr><td>산재 급여, 병사 월급</td><td>비과세라 넣지 않습니다</td></tr>
<tr><td>쌀·보리 같은 식량작물 농사</td><td>세금을 매기지 않아 넣지 않습니다</td></tr>
</tbody>
</table>
<h2>간소화에 '소득기준 초과'라고 뜨면</h2>
<p>국세청이 근로, 사업, 기타, 양도, 퇴직소득 다섯 가지로 셈해 보니 100만원을 넘었다는 뜻입니다. 근로소득은 2026년 상반기, 나머지는 10월까지 신고된 금액만 보고, 1년 치로 늘려 잡지 않습니다. 카드나 기부금 자료는 보이지 않고, 의료비와 교육비, 보험료 자료는 그대로 나옵니다. 2026년 귀속은 소득 기준을 넘은 가족에게 쓴 의료비와 교육비도 공제되지만(부모님 학비는 제외), 보험료는 보인다고 모두 공제되는 것은 아닙니다(국세청 2026-12-16 안내).</p>
<ul>
<li><strong>표시가 없는데도 안 되는 경우</strong>: 하반기 월급, 국민연금, 이자·배당, 주식을 판 이익은 이 표시에 잡히지 않습니다. 1년 치 소득을 가족에게 직접 확인하세요</li>
<li><strong>잘못 나온 경우</strong>: 내 관할이나 가족 관할 세무서에 문의하면 자료를 볼 수 있게 해 줍니다. 가족이 직접 간소화 파일을 내려받아 건네도 됩니다</li>
<li><strong>소득을 확인하는 곳</strong>: 가족 본인이 홈택스에 로그인해 본인 소득내역과 지급명세서를 조회합니다</li>
</ul>
<h2>국세청이 꼽은 부양가족 실수</h2>
<ul>
<li><strong>형제가 부모님을 둘 다 올림</strong>: 한 사람만 올릴 수 있습니다. 부모님 의료비도 올린 사람이 낸 것만 공제되고, 다른 형제가 낸 의료비는 아무도 공제받지 못합니다. 누가 올릴지는 <a href="/guides/parent-support-deduction-integration-2026">부모님 공제 나누기</a>에서 견주어 보세요</li>
<li><strong>돌아가신 가족</strong>: 2026년에 돌아가셨다면 2026년 귀속까지 되고, 2025년 12월 31일 이전이면 안 됩니다</li>
<li><strong>이혼했거나 혼인신고를 안 한 배우자</strong>: 2026년 12월 31일에 법률상 배우자여야 합니다</li>
<li><strong>프리랜서 가족을 미리 올림</strong>: 사업소득금액은 2027년 5월 신고 때 정해집니다. 연말정산에서는 빼고, 100만원 이하로 나오면 내가 5월에 신고하면서 넣습니다</li>
</ul>
<h2>나이와 함께 사는 조건 (2026년 귀속)</h2>
<table class="ms-tight-table w-full text-sm sm:break-keep">
<thead><tr><th>관계</th><th>나이</th><th>따로 살면</th></tr></thead>
<tbody>
<tr><td>부모·조부모, 배우자의 부모</td><td>만 60세 이상 (1966년 이전 출생)</td><td>생활비를 대며 부양하면 됩니다</td></tr>
<tr><td>배우자</td><td>보지 않음</td><td>됩니다</td></tr>
<tr><td>자녀·손자녀</td><td>만 20세 이하 (2006년 이후 출생)</td><td>됩니다</td></tr>
<tr><td>형제자매</td><td>만 20세 이하나 만 60세 이상</td><td>학교, 치료, 직장, 사업 때문일 때만 됩니다</td></tr>
</tbody>
</table>
<p>장애인은 나이를 보지 않지만 소득 기준은 같습니다. 2027년에 번 소득부터는 기준이 소득금액 300만원(근로소득만 있으면 총급여 750만원)으로 오르고, 2028년 초 연말정산부터 적용됩니다(소득세법 제50조, 법률 제22151호 부칙 제20조).</p>
<p><em>출처: 국세청 국세상담센터 부양가족 문답, 2026년 귀속 세법 문답·간소화 문답·계산사례, <a href="https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1356610" target="_blank" rel="noopener noreferrer">일괄제공 서비스 안내</a>(2026-12-02), <a href="https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1356780" target="_blank" rel="noopener noreferrer">연말정산 안내</a>(2026-12-16) · <a href="https://www.law.go.kr/법령/소득세법/(22151,20261222)" target="_blank" rel="noopener noreferrer">소득세법</a> 제12조·제14조·제47조·제47조의2·제50조·제53조</em></p>
`;

export default function Article() {
  return <ArticleBody html={html} />;
}
