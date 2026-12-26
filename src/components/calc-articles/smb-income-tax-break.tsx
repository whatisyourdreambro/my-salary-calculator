// /calc/smb-income-tax-break 의 마지막 광고 아래 글(CalcArticle, 2026-12-26) — 회사가 안 내 줄 때, 되는 곳과 안 되는 곳, 국세청 보기.
//   그 아래 '2027년 소득부터 적용되는 권역별 감면' 표(CalcAfterAdsLink)는 그대로 이어진다.
// 갱신: 조세특례제한법 시행령이 공포돼 권역별 지역이 정해지면 그 표의 설명과 page.tsx 첫째 답을 고친다. 126 번호는 2027년 1월에 바뀔 수 있다.
// 출처 원문(접힌 답의 사실도 같다):
//   조세특례제한법 제30조(법률 제22152호) https://www.law.go.kr/법령/조세특례제한법/(22152,20261222)
//   조세특례제한법 시행령 제27조(③ 업종, ⑤·⑥ 신청과 명세서, ⑨ 근로소득세액공제를 감면 비율만큼 줄이는 식) https://www.law.go.kr/법령/조세특례제한법시행령/제27조
//   국세청 2026-11 「중소기업 취업자 소득세 감면제도 안내」(문답, 105% 추징 14쪽, 계산 보기 16~17쪽) https://www.nts.go.kr/comm/nttFileDownload.do?fileKey=a9e6a534f03cdf6f1a5716602d013959
//   국세청 2026-12-16 연말정산 안내(34만5,000명 카카오톡 안내) https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1356780
//   국세청 2026-12-23 청년 안내(이직했을 때 기간 세는 법) https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1356871
//   국세청 2026-12 「2026년 연말정산 신고안내」 https://www.nts.go.kr/comm/nttFileDownload.do?fileKey=b90a370fd43876bc1cd981fcc66f2928 · 국세기본법 제45조의2 https://www.law.go.kr/법령/국세기본법
//   통계청(국가데이터처) 한국표준산업분류 제11차 해설서(56221 커피 전문점, 9611 이용·미용, 9691 세탁)
import ArticleBody from "./ArticleBody";

export const html = `
<h2>회사가 안 내 주거나 그만뒀을 때</h2>
<ul>
<li><strong>다니는 중</strong>: 신청은 회사를 거칩니다. 회사가 대상이 아니라고 하면 아래 표와 맞춰 보고, 그래도 내 주지 않으면 국세상담센터 126(2번 → 3번)에 물어보세요. 2027년 1월에는 누르는 번호가 바뀔 수 있습니다(국세청 2026-12-16 안내)</li>
<li><strong>퇴직한 뒤</strong>: 감면신청서를 붙여 내 주소지 세무서에 직접 경정청구합니다</li>
<li><strong>회사가 문을 닫음</strong>: 주소지 세무서에 감면신청서를 냅니다</li>
<li><strong>잘못 받은 경우</strong>: 덜 낸 세금의 105%를 다시 냅니다. 안내를 받았어도 업종과 나이는 직접 확인하세요</li>
</ul>
<h2>안 될 것 같은데 되는 곳, 될 것 같은데 안 되는 곳</h2>
<table class="ms-tight-table w-full text-sm">
<thead><tr><th>일하는 곳</th><th>감면</th></tr></thead>
<tbody>
<tr><td>아파트 관리사무소</td><td>됨. 부동산 관리업입니다</td></tr>
<tr><td>사회복지시설, 비영리법인</td><td>됨. 중소기업 기준과 업종이 맞을 때</td></tr>
<tr><td>컴퓨터 학원, 직업훈련 학원</td><td>됨. 다른 학원은 안 됩니다</td></tr>
<tr><td>대상이 아닌 일을 하는 지점</td><td>됨. 본사의 주된 업종으로 봅니다</td></tr>
<tr><td>중소기업에서 막 벗어난 회사</td><td>됨. 벗어난 다음 해부터 최대 5년은 중소기업으로 봅니다. 큰 회사와 합친 경우는 빠집니다</td></tr>
<tr><td>커피 전문점, 주점</td><td>안 됨. 다른 음식점은 됩니다</td></tr>
<tr><td>미용실, 세탁소</td><td>안 됨. 기타 개인 서비스업입니다</td></tr>
</tbody>
</table>
<h2>국세청 보기: 연말정산 결과가 이렇게 달라집니다</h2>
<table class="ms-tight-table w-full text-sm">
<thead><tr><th>총급여 3,600만원, 배우자 1명</th><th>결정세액</th><th>정산 결과(소득세)</th></tr></thead>
<tbody>
<tr><td>감면 없음</td><td>916,500원</td><td>234,300원 더 냄</td></tr>
<tr><td>70% 감면</td><td>183,950원</td><td>498,250원 돌려받음</td></tr>
<tr><td>청년 90% 감면</td><td>0원</td><td>682,200원 돌려받음</td></tr>
</tbody>
</table>
<p>매달 56,850원씩 682,200원을 미리 뗐고, 국민연금 120만원과 건강보험 100만원을 냈다고 본 국세청의 2026년 귀속 보기입니다. 돌려받는 돈이 월급에 들어오는 때는 <a href="/calc/january-bonus">환급금 안내</a>에서 확인하세요. 국세청은 2026년 12월 16일 34만5,000명에게 카카오톡으로 이 감면을 안내했습니다. 안내를 못 받았어도 요건이 맞으면 신청할 수 있습니다.</p>
<p><em>출처: 국세청 「중소기업 취업자 소득세 감면제도 안내」(2026년 11월), <a href="https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1356780" target="_blank" rel="noopener noreferrer">연말정산 안내</a>(2026-12-16) · <a href="https://www.law.go.kr/법령/조세특례제한법/(22152,20261222)" target="_blank" rel="noopener noreferrer">조세특례제한법</a> 제30조, <a href="https://www.law.go.kr/법령/조세특례제한법시행령/제27조" target="_blank" rel="noopener noreferrer">같은 법 시행령 제27조</a> · 통계청 한국표준산업분류</em></p>
`;

export default function Article() {
  return <ArticleBody html={html} />;
}
