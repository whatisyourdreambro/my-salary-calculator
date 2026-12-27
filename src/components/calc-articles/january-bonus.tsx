// /calc/january-bonus 의 마지막 광고 아래 글(CalcArticle, 2026-12-26) — 영수증 읽기, 회사마다 다른 날짜, 통계, 이직·폐업.
// 갱신: 국세청이 2027년 환급금 지급 일정을 안내하면(2026년에는 3월 6일) 3월 18일·3월 23일·3월 31일이 있는 문장을, 국세통계가 2025년 귀속을 내면 통계 표를 바꾼다.
//   page.tsx 의 접힌 답에도 같은 날짜가 있다. 2월 5일 무렵 한 번 더 본다(설 연휴가 2월 6~9일이라 2월 10일 월급을 앞당기는 회사).
// 출처 원문(접힌 답의 사실도 같다):
//   국세청 2026-03-06 환급금 조기 지급(조회 메뉴, 회사가 안 줄 때, 직접 신청) https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1349564
//   국세청 2026년 귀속 근로자용 안내문(원천징수영수증 보기 -34,240 / -3,420) https://www.nts.go.kr/comm/nttFileDownload.do?fileKey=82e64c44b16dc190b1b013be62e93791
//   국세청 2026-12-16 연말정산 안내 https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1356780
//   국세청 2026-12 「2026년 연말정산 신고안내」(종전 근무지 결정세액, 분납) https://www.nts.go.kr/comm/nttFileDownload.do?fileKey=b90a370fd43876bc1cd981fcc66f2928
//   국세청 2026년 귀속 주요 용어(회사가 받은 환급금은 세무서에서 다시 받을 수 없음) https://www.nts.go.kr/comm/nttFileDownload.do?fileKey=83e513cfc409857b504d37f6740e4102
//   국세청 2026년 귀속 세법 문답(중도퇴직·이직 정산) https://www.nts.go.kr/comm/nttFileDownload.do?fileKey=6a4931731680cc5acb4cc633989fa686
//   소득세법 제137조·제143조(법률 제22151호) https://www.law.go.kr/법령/소득세법/(22151,20261222) · 근로기준법 제36조 https://www.law.go.kr/법령/근로기준법/제36조
//   대법원 2011-05-26 2009도2357 https://www.law.go.kr/판례/(2009도2357) · 고용노동부 2025-03 상담 https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202503100956530170277
//   서울신문 2026-10-06(2024년 귀속 환급·추가 납부) https://www.seoul.co.kr/news/economy/2026/10/06/20261006500108 · 한국경제 2025-12-22 http://v.daum.net/v/20251222103949266
import ArticleBody from "./ArticleBody";

export const html = `
<h2>국세청 보기로 영수증 읽기</h2>
<table class="ms-tight-table w-full text-sm sm:break-keep">
<thead><tr><th>세액명세 칸</th><th>소득세</th><th>지방소득세</th></tr></thead>
<tbody>
<tr><td>결정세액 (1년 세금)</td><td>200,000원</td><td>20,000원</td></tr>
<tr><td>기납부세액 (매달 뗀 세금)</td><td>234,240원</td><td>23,420원</td></tr>
<tr><td>차감징수세액</td><td>-34,240원</td><td>-3,420원</td></tr>
</tbody>
</table>
<p>국세청이 2026년 귀속 안내문에 실은 보기입니다. 두 칸을 더한 37,660원을 돌려받습니다. 지방소득세는 끝자리 때문에 소득세의 10%와 몇 원 다를 수 있습니다.</p>
<h2>회사마다 날짜가 다른 이유</h2>
<table class="ms-tight-table w-full text-sm sm:break-keep">
<thead><tr><th>회사가 주는 방식</th><th>들어오는 때</th></tr></thead>
<tbody>
<tr><td>회사 돈으로 먼저 줌</td><td>2월분 월급날</td></tr>
<tr><td>2월분 월급을 3월에 줌</td><td>3월 월급날</td></tr>
<tr><td>국세청에서 받은 뒤 줌</td><td>국세청이 회사에 준 다음. 2026년에 국세청이 안내한 날은 3월 18일, 늦게 신고한 회사는 3월 31일까지였습니다</td></tr>
</tbody>
</table>
<h2>다른 직장인은 얼마를 돌려받았나 (2024년 귀속)</h2>
<table class="ms-tight-table w-full text-sm sm:break-keep">
<thead><tr><th>결과</th><th>비율</th><th>한 사람 평균</th></tr></thead>
<tbody>
<tr><td>돌려받음</td><td>70.5% (약 1,485만명)</td><td>84만7,000원</td></tr>
<tr><td>더 냄</td><td>17.9% (약 377만명)</td><td>117만1,000원</td></tr>
</tbody>
</table>
<p>돌려받은 사람 넷 가운데 셋(74.6%)은 100만원 이하였고, 100만~300만원이 20.1%였습니다. 국세통계와 국세청의 국회 제출 자료를 한국경제(2025-12-22)와 서울신문(2026-10-06)이 보도한 값으로, 2025년 초에 정산한 결과입니다.</p>
<h2>전 직장 영수증이 마이너스일 때</h2>
<p>전 직장 원천징수영수증의 차감징수세액이 마이너스라면, 그 돈은 전 직장이 퇴직한 달에 정산해 돌려줬어야 할 돈입니다. 새 회사의 영수증에는 그 숫자가 아니라 전 직장의 <strong>결정세액</strong>이 '종(전)근무지' 칸에 옮겨집니다. 두 금액이 달라 보여도 잘못된 것이 아니니, 마이너스 금액을 받았는지만 전 직장에 확인하세요.</p>
<h2>회사가 문을 닫았거나 부도가 났을 때</h2>
<p>회사가 원천세를 밀리지 않고 냈고 지급명세서도 제출했다면 근로자가 홈택스에서 직접 신청할 수 있습니다. 부도나 폐업, 임금체불로 명단이 공개된 회사가 여기에 듭니다. 홈택스에서 '부도'를 검색하면 신청서가 나오고, 세무서에 종이로 내도 됩니다. 2026년에는 3월 23일까지 신청을 받아 3월 31일까지 근로자에게 바로 주는 일정이었습니다. 2027년 신청 기한은 국세청 안내를 확인하세요.</p>
<p>영수증 각 줄의 뜻과 세금을 더 내게 된 이유는 <a href="/year-end-tax-settlement-2026">연말정산 결과 보는 법</a>에, 공제 항목별 한도는 <a href="/guides/year-end-tax-2026">2026년 귀속 공제 한도표</a>에, 회사를 그만둔 해의 정산은 <a href="/year-end-tax-mid-resign">중도퇴사 연말정산</a>에 정리했습니다.</p>
<p><em>출처: 국세청 <a href="https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1349564" target="_blank" rel="noopener noreferrer">연말정산 환급금 조기 지급 안내</a>(2026-03-06), <a href="https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1356780" target="_blank" rel="noopener noreferrer">연말정산 안내</a>(2026-12-16), 2026년 귀속 근로자용 안내문 · <a href="https://www.law.go.kr/법령/소득세법/(22151,20261222)" target="_blank" rel="noopener noreferrer">소득세법</a> 제137조·제143조</em></p>
`;

export default function Article() {
  return <ArticleBody html={html} />;
}
