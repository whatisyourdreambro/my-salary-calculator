// 짧은 가이드 보강 2026-12 (g: 청년·신혼·주거) — 마지막 광고 아래에서만 그려진다(src/app/guides/@below/[slug]).
// 규칙: 숫자와 조건은 각 항목의 출처 줄에 적은 공식 자료의 값만 쓴다. 본문(광고 위)은 건드리지 않는다.
// supplements-2026-12.ts 가 모아서 supplements.ts 끝에서 합친다.
//
// 2026-12-25 원문 확인
// - 국가법령정보센터: 조세특례제한법(현행 제21467호와 2027-01-01 시행 제22152호를 조문별 대조) 제87조·제91조의20·제91조의22·제91조의25·제91조의29·제92조·
//   제95조의2·제132조의2, 같은 법 시행령 제93조의6·제93조의8·제93조의11·제95조, 소득세법(제22151호) 제50조·제59조의4, 같은 법 시행령 제26조의2·제154조·제155조,
//   종합부동산세법 시행령 제1조의2, 농어촌특별세법 제4조, 주택공급에 관한 규칙(국토교통부령 제1635호, 2026-11-24) 제10조·제28조·제35조의3·제41조·제43조·제58조·별표 1,
//   은행업감독업무시행세칙(2026-12-16) 별표 18, 은행법 시행령 제18조의4, 예금자보호법 제32조·같은 법 시행령 제18조.
// - 주택도시기금 누리집: 신혼부부 전용 구입자금, 내집마련 디딤돌, 청년 주택드림 디딤돌, 신생아 특례(12월 25일 금리표), 청년 주택드림 청약통장(2026-11-30 기준),
//   공지 2026-10-16(신혼부부 소득요건)·2026-12-15(2027년 순자산 기준). 한국주택금융공사: 보금자리론 상품안내, 보도자료 2026-09-28·2026-12-02.
// - 금융위원회 보도자료 83729·86329·87106·87222·88309·88341, 정책브리핑(각 출처 줄), 복지로 청년월세 지원사업, 금융감독원 금융상품한눈에(2026-12-21 공시),
//   나이스평가정보·올크레딧 신용평가체계 공시, 국세상담센터 자주 묻는 상담(월세·의료비·신용카드).
// 계산 가정: 대출은 원리금균등 360개월, 적금과 청약통장은 월초 납입 단리, 지방소득세는 소득세의 10%, 이자 세금은 15.4%.

const youthMonthlyRentSupplement = `
<h2>2027년에는 월 소득 274만원까지 기준에 듭니다</h2>
<p>2026년 신청은 5월 29일에 끝났습니다. 국회를 통과한 2027년 예산에서는 소득 기준이 크게 넓어졌습니다. 2027년 신청 기간과 세부 조건은 국토교통부 공고로 정해집니다.</p>
<table>
<thead><tr><th>기준</th><th>2026년 모집</th><th>2027년</th></tr></thead>
<tbody>
<tr><td>혼자 사는 청년의 소득</td><td>월 154만원 이하</td><td>월 274만원 이하</td></tr>
<tr><td>월급을 세는 방법</td><td>70%만 셈</td><td>그대로 셈</td></tr>
<tr><td>나이</td><td>19~34세</td><td>18세 추가, 군 복무 기간만큼 37세까지</td></tr>
<tr><td>지원 기간</td><td>24개월</td><td>24개월, 차상위 이하는 48개월</td></tr>
</tbody>
</table>
<p>금액은 두 해 모두 월 20만원까지입니다. 2027년 나이 기준은 2026년 9월에 나온 예산안 설명에 적힌 값입니다.</p>
<h2>월급 250만원이라 떨어졌던 사람</h2>
<p>2026년 기준으로는 250만원의 70%인 175만원이라 154만원을 넘습니다. 2027년에는 250만원을 그대로 두고 274만원과 견주므로 본인 소득 기준에 듭니다. 2026년에는 월급 220만원까지가 기준 안이었습니다.</p>
<p>서른 살이 안 된 미혼 청년은 부모를 포함한 가구의 소득도 봅니다. 2026년 기준은 부모와 본인 세 식구면 월 약 536만원, 네 식구면 약 649만원 이하이고 부모 월급도 70%만 셉니다. 재산은 4억 7,000만원 이하입니다. 30세 이상이거나 결혼했다면 부모 소득은 보지 않습니다. 본인 재산은 1억 2,200만원 이하여야 합니다. 2027년의 부모 가구 기준은 공고에서 확인하세요.</p>
<h2>보증금 액수보다 누구에게 빌린 집인지가 중요합니다</h2>
<p>보증금과 월세의 상한은 2024년 4월에 없어졌습니다. 대신 아래에 들면 소득이 맞아도 받지 못합니다.</p>
<ul>
<li>부모, 조부모, 형제자매처럼 2촌 안의 가족에게 빌린 집은 안 됩니다. 배우자 쪽 가족도 같습니다.</li>
<li>공공임대주택에 살거나 분양권, 입주권을 갖고 있으면 빠집니다.</li>
<li>지자체의 월세 지원을 받고 있으면 그 지원이 끝난 뒤에 신청할 수 있습니다.</li>
</ul>
<h2>공고가 나오기 전에 모아 둘 것</h2>
<p>임대차계약서, 최근 3개월 동안 월세를 보낸 이체 내역, 통장 사본, 가족관계증명서가 필요합니다. 월세를 현금으로 내고 있다면 계좌 이체로 바꿔 두세요. 2026년에는 9월에 대상자를 알리고 5월분 월세부터 거슬러 주었습니다.</p>
<p>받는 중에 이사하면 새 계약서로 변경 신청을 해야 이어집니다. 군에 입대하거나 부모와 다시 함께 살거나 90일 넘게 외국에 머물면 지급이 멈춥니다. 2026년에 뽑힌 사람은 2028년 12월까지 최대 24번 받습니다.</p>
<h2>청년월세에 관해 자주 묻는 질문</h2>
<ul>
<li><strong>2026년에 떨어진 사람도 다시 신청할 수 있나요?</strong> — 해마다 새로 뽑는 사업이라 2027년 공고가 나오면 다시 신청할 수 있습니다. 예전 청년월세 특별지원에서 24개월을 모두 받은 사람은 안 됩니다.</li>
<li><strong>주거급여를 받고 있는데 함께 받을 수 있나요?</strong> — 받을 수 있지만 주거급여에 들어 있는 월세 몫을 뺀 나머지만 나옵니다.</li>
</ul>
<p>지원을 받지 못했다면 <a href="/rent-tax-credit-2026">월세 세액공제</a>를 확인하세요. 2027년 1월 1일 이후에 낸 월세는 공제 한도가 연 1,400만원으로 늘어납니다.</p>
<p><em>출처: <a href="https://www.bokjiro.go.kr/ssis-tbu/twataa/wlfareInfo/moveTWAT52011M.do?wlfareInfoId=WLF00004661&amp;wlfareInfoReldBztpCd=01" target="_blank" rel="noopener noreferrer">복지로 「청년월세 지원사업」</a>, 국토교통부 <a href="https://www.korea.kr/news/policyNewsView.do?newsId=148961039" target="_blank" rel="noopener noreferrer">2026년 사업 주요 내용(3월 18일)</a>, 정책브리핑 <a href="https://www.korea.kr/multi/visualNewsView.do?newsId=148977868" target="_blank" rel="noopener noreferrer">2027년 예산</a>·<a href="https://www.korea.kr/multi/visualNewsView.do?newsId=148978698" target="_blank" rel="noopener noreferrer">지원 기간</a>·<a href="https://www.korea.kr/multi/visualNewsView.do?newsId=148971987" target="_blank" rel="noopener noreferrer">예산안 설명</a>·<a href="https://www.korea.kr/multi/visualNewsView.do?newsId=148936246" target="_blank" rel="noopener noreferrer">보증금·월세 요건 폐지</a>, 조세특례제한법 제95조의2 — 2026년 12월 25일 확인</em></p>
`;

const newlywedLoanLimitSupplement = `
<h2>은행은 더 높은 금리를 넣어 한도를 잽니다</h2>
<p>금리가 바뀌는 대출은 앞으로 오를 때를 생각해 스트레스 금리를 더해서 계산합니다. 실제로 내는 이자는 그대로이고 빌릴 수 있는 금액만 줄어듭니다. 연 4%로 30년 동안 똑같이 갚고 다른 빚이 없는 부부라면 DSR 40% 한도는 이렇습니다.</p>
<table>
<thead><tr><th>집이 있는 곳과 금리</th><th>합산 연 8,000만원</th><th>합산 연 1억 2,000만원</th></tr></thead>
<tbody>
<tr><td>수도권·규제지역, 변동금리(7.0%로 계산)</td><td>약 4.0억원</td><td>약 6.0억원</td></tr>
<tr><td>수도권·규제지역, 5년마다 바뀌는 금리(5.2%로 계산)</td><td>약 4.9억원</td><td>약 7.3억원</td></tr>
<tr><td>그 밖의 지방, 변동금리(4.75%로 계산)</td><td>약 5.1억원</td><td>약 7.7억원</td></tr>
</tbody>
</table>
<p>수도권·규제지역은 3.0%p, 그 밖의 지방은 0.75%p를 더했습니다. 지방의 낮은 기준은 2027년 6월 30일까지입니다. 5년마다 바뀌는 상품에는 3.0%p의 40%만 더합니다.</p>
<h2>집값 때문에 먼저 막히기도 합니다</h2>
<table>
<thead><tr><th>집이 있는 곳</th><th>집값 대비 한도</th><th>살 때 빌리는 상한</th></tr></thead>
<tbody>
<tr><td>규제지역</td><td>40%, 생애최초 70%</td><td>15억원 이하 집은 6억원, 25억원 이하는 4억원, 더 비싸면 2억원</td></tr>
<tr><td>그 밖의 수도권</td><td>70%</td><td>위와 같음</td></tr>
<tr><td>그 밖의 지방</td><td>70%, 생애최초 80%</td><td>따로 없음</td></tr>
</tbody>
</table>
<p>합산 1억 2,000만원인 부부가 서울에서 9억원짜리 집을 산다고 가정하겠습니다. 생애최초라면 집값의 70%인 6억 3,000만원이 아니라 상한인 6억원까지입니다. 전에 집을 가진 적이 있으면 40%인 3억 6,000만원까지입니다. 규제지역은 서울 전역과 경기도의 여러 시·구이고, 2026년 7월 1일에 화성 동탄구, 용인 기흥구, 구리시가 더해졌습니다.</p>
<h2>배우자 소득을 합치면 배우자 빚도 함께 셉니다</h2>
<p>한 사람 소득으로 신청하면 그 사람의 빚만 봅니다. 두 사람 소득을 더하면 배우자 이름의 대출도 모두 들어갑니다. 쓰지 않는 마이너스통장도 한도 전체를 빌린 것으로 보고 5년 동안 나눠 갚는다고 계산합니다.</p>
<p>배우자에게 한도 3,000만원짜리 마이너스통장이 있고 금리가 연 6%라고 가정하면 한 해 부담이 780만원으로 잡힙니다. 원금 600만원과 이자 180만원입니다. 위 표 첫 줄의 한도는 두 부부 모두 약 9,800만원 줄어듭니다. 쓰지 않는 통장이라면 신청하기 전에 정리하는 것만으로 그만큼 돌아옵니다.</p>
<h2>2027년부터 갑자기 오른 연봉은 평균으로 봅니다</h2>
<p>2027년 1월 1일부터는 소득이 한 해 사이에 20% 넘게 늘었으면 최근 2년 평균을, 30% 넘게 늘었으면 최근 3년 평균을 씁니다. 성과급이 붙어 연봉이 5,000만원에서 6,300만원이 된 사람은 5,650만원으로 계산될 수 있습니다.</p>
<h2>부부 대출 한도에 관해 자주 묻는 질문</h2>
<ul>
<li><strong>지금 사는 집의 전세대출도 빚으로 세나요?</strong> — 원금은 빼고 이자만 셉니다. 2억원을 연 4%로 빌렸다고 가정하면 한 해 이자 800만원이 빚 부담에 들어갑니다. 예금이나 적금을 담보로 한 대출과 보험계약대출도 이자만 셉니다.</li>
<li><strong>모자란 돈을 신용대출로 채워도 되나요?</strong> — 만기에 한꺼번에 갚는 신용대출은 5년 동안 나눠 갚는다고 계산해서 한도를 크게 줄입니다. 신용대출이 1억원을 넘으면 빌린 날부터 1년 동안 규제지역에서 집을 살 수 없습니다.</li>
</ul>
<p>모든 대출의 한 해 원금과 이자를 더해 <a href="/tools/real-estate/dsr">DSR 계산기</a>에 넣으면 40%를 넘는지 바로 보입니다. 집값이 6억원 이하라면 <a href="/guides/newlywed-didimdol-bomgijari-2026">디딤돌과 보금자리론</a>도 함께 견줘 보세요.</p>
<p><em>출처: 금융위원회 <a href="https://www.fsc.go.kr/no010101/88341" target="_blank" rel="noopener noreferrer">2027년 상반기 스트레스 DSR 운영방안(2026년 12월 10일)</a>·<a href="https://www.fsc.go.kr/no010101/87222" target="_blank" rel="noopener noreferrer">규제지역 추가 지정(6월 30일)</a>, 정책브리핑 <a href="https://www.korea.kr/multi/visualNewsView.do?newsId=148970085" target="_blank" rel="noopener noreferrer">금융 종합대책(8월 13일)</a>·<a href="https://www.korea.kr/multi/visualNewsView.do?newsId=148977685" target="_blank" rel="noopener noreferrer">생애최초 한도</a>, <a href="https://www.law.go.kr/행정규칙/은행업감독업무시행세칙" target="_blank" rel="noopener noreferrer">은행업감독업무시행세칙 별표 18</a> — 2026년 12월 25일 확인</em></p>
`;

const subscriptionPointsSupplement = `
<h2>식구 수가 점수의 천장을 정합니다</h2>
<table>
<thead><tr><th>함께 사는 식구</th><th>부양가족 점수</th><th>받을 수 있는 최고점</th></tr></thead>
<tbody>
<tr><td>혼자</td><td>5점</td><td>54점</td></tr>
<tr><td>부부</td><td>10점</td><td>59점</td></tr>
<tr><td>부부와 자녀 1명</td><td>15점</td><td>64점</td></tr>
<tr><td>부부와 자녀 2명</td><td>20점</td><td>69점</td></tr>
</tbody>
</table>
<p>무주택과 통장을 모두 15년 넘게 채웠을 때의 점수입니다. 부부 둘이서는 아무리 오래 기다려도 60점이 되지 않습니다. 네 식구는 무주택과 통장이 둘 다 12년이면 60점이고, 세 식구는 무주택 14년에 통장 13년이 있어야 합니다.</p>
<h2>나이와 결혼 시점으로 계산한 세 사람</h2>
<p>무주택 기간은 만 30세가 된 날부터 세고, 그 전에 결혼했다면 혼인신고한 날부터 셉니다. 1년이 지날 때마다 무주택은 2점, 통장은 1점씩 오릅니다. 세 사람 모두 집을 가진 적이 없다고 가정했습니다.</p>
<table>
<thead><tr><th>사례</th><th>무주택 + 가족 + 통장</th><th>합계</th></tr></thead>
<tbody>
<tr><td>34세 미혼, 통장 10년</td><td>10 + 5 + 12</td><td>27점</td></tr>
<tr><td>36세, 29세에 결혼, 자녀 1명, 통장 10년</td><td>16 + 15 + 12</td><td>43점</td></tr>
<tr><td>42세, 30세 지나 결혼, 자녀 2명, 통장 14년</td><td>26 + 20 + 16</td><td>62점</td></tr>
</tbody>
</table>
<p>배우자도 통장을 2년 넘게 갖고 있었다면 3점을 더합니다. 통장 점수는 합쳐서 17점까지입니다. 미성년자 때 넣은 기간은 5년까지만 인정합니다.</p>
<p>부모님을 등본에 올린다고 바로 점수가 되지는 않습니다. 본인이 세대주이고 3년 넘게 계속 같은 등본에 있어야 하며, 부모 가운데 한 분이라도 집이 있으면 두 분 모두 빠집니다.</p>
<h2>점수가 낮을 때 볼 자리</h2>
<table>
<thead><tr><th>민영주택</th><th>점수로 뽑음</th><th>추첨</th></tr></thead>
<tbody>
<tr><td>투기과열지구·청약과열지역, 전용 60㎡ 이하</td><td>40%</td><td>60%</td></tr>
<tr><td>같은 지역, 60㎡ 초과 85㎡ 이하</td><td>70%</td><td>30%</td></tr>
<tr><td>투기과열지구, 85㎡ 초과</td><td>80%</td><td>20%</td></tr>
</tbody>
</table>
<p>투기과열지구와 청약과열지역, 수도권과 광역시에서는 추첨 물량의 75%를 무주택 세대에게 먼저 돌립니다.</p>
<p>특별공급은 이 점수를 쓰지 않고 소득과 재산을 봅니다. 85㎡ 이하 민영주택에서 신혼부부에게 15%, 2세 미만 자녀가 있는 가구에 10%까지 따로 줍니다. 생애최초는 공공택지 17%, 그 밖의 땅은 7%까지이고 추첨으로 뽑습니다. 세대 모두 집을 가진 적이 없고 5년 넘게 소득세를 냈다면 혼자 사는 사람도 신청할 수 있지만 전용 60㎡ 이하만 됩니다.</p>
<h2>점수를 잘못 적어 당첨되면</h2>
<p>당첨이 취소되고 수도권은 당첨일부터 1년, 그 밖의 지역은 6개월 동안 다른 분양에 당첨될 수 없습니다. 투기과열지구와 청약과열지역은 지방이라도 1년입니다. 다시 계산한 점수로도 당첨선에 들면 당첨은 유지됩니다. 신청하기 전에 주민등록등본과 통장 가입일을 놓고 한 번 더 세어 보세요. 1순위가 되는 납입 조건은 <a href="/guides/subscription-account-tips">청약 통장 글</a>에 있습니다.</p>
<p><em>출처: <a href="https://www.law.go.kr/법령/주택공급에관한규칙" target="_blank" rel="noopener noreferrer">주택공급에 관한 규칙 별표 1(2026년 11월 24일 개정)</a>, <a href="https://www.law.go.kr/법령/주택공급에관한규칙/제28조" target="_blank" rel="noopener noreferrer">제28조</a>, <a href="https://www.law.go.kr/법령/주택공급에관한규칙/제43조" target="_blank" rel="noopener noreferrer">제43조</a>, 제10조·제35조의3·제41조·제58조 — 2026년 12월 25일 확인</em></p>
`;

const didimdolBogeumSupplement = `
<h2>맞벌이라 떨어졌다면 다시 볼 만합니다</h2>
<p>2026년 10월 19일 신청분부터는 부부 소득을 합쳐 기준을 넘어도 한 사람의 소득이 기준 안이면 빌릴 수 있습니다. 혼인신고한 지 7년이 안 되었거나 3개월 안에 결혼할 부부가 대상입니다.</p>
<table>
<thead><tr><th>부부의 연소득</th><th>디딤돌</th><th>보금자리론</th></tr></thead>
<tbody>
<tr><td>합쳐서 8,500만원 이하</td><td>가능</td><td>가능</td></tr>
<tr><td>합산은 넘고, 한 명이 6,000만원 이하</td><td>가능. 가장 높은 금리에 0.3%p를 더함</td><td>가능</td></tr>
<tr><td>둘 다 6,000만원 초과, 한 명이 7,000만원 이하</td><td>안 됨</td><td>가능</td></tr>
<tr><td>둘 다 7,000만원 초과</td><td>안 됨</td><td>안 됨</td></tr>
</tbody>
</table>
<p>이때는 기준에 맞는 한 사람이 대출을 신청합니다. 디딤돌은 그 사람이 매매계약서의 매수인이어야 하고, 순자산은 부부를 합쳐서 봅니다. 보금자리론은 미성년 자녀가 한 명이면 합산 9,000만원, 두 명 이상이면 1억원까지도 됩니다.</p>
<h2>3억원을 빌리면 한 달에 24만원 넘게 벌어집니다</h2>
<p>생애최초로 집을 사는 신혼부부이고 합산 연소득이 6,000만원이며, 30년 동안 똑같이 갚는다고 가정했습니다.</p>
<table>
<thead><tr><th>상품</th><th>금리</th><th>매달 갚는 돈</th></tr></thead>
<tbody>
<tr><td>신혼부부 전용 디딤돌</td><td>연 3.50%</td><td>약 134만 7천원</td></tr>
<tr><td>보금자리론</td><td>연 4.9%(가정)</td><td>약 159만 2천원</td></tr>
</tbody>
</table>
<p>디딤돌은 2026년 12월 25일 금리입니다. 보금자리론의 12월 금리는 만기 10년 5.00%부터 50년 5.30%까지라서, 30년을 5.2%로 잡고 신혼가구 우대 0.3%p를 뺐습니다. 보금자리론이 필요한 때는 디딤돌 조건에서 벗어났거나, 3억 2,000만원보다 더 빌리거나, 30년보다 길게 나눠 갚아야 할 때입니다.</p>
<h2>소득 말고 걸리는 조건</h2>
<table>
<thead><tr><th>조건</th><th>디딤돌</th><th>보금자리론</th></tr></thead>
<tbody>
<tr><td>집 크기</td><td>전용 85㎡ 이하(지방 읍·면은 100㎡)</td><td>따로 적힌 기준 없음</td></tr>
<tr><td>부부 순자산</td><td>2027년 신청분부터 5억 3,900만원 이하</td><td>따로 적힌 기준 없음</td></tr>
<tr><td>이사</td><td>1개월 안에 들어가 2년 넘게 거주</td><td>수도권·규제지역은 6개월 안에 전입</td></tr>
<tr><td>만기</td><td>10~30년</td><td>10~50년(40년과 50년은 조건이 더 있음)</td></tr>
</tbody>
</table>
<p>2026년에 신청한 디딤돌의 순자산 기준은 5억 1,100만원입니다. 두 상품 모두 수도권에서 생애최초로 사는 아파트는 집값의 70%까지라서 4억원짜리면 2억 8,000만원이 천장입니다. 디딤돌은 여기에서 세입자에게 먼저 돌려줄 소액 보증금 몫까지 빼므로 실제로 빌리는 돈은 더 적을 수 있습니다.</p>
<h2>2027년에 확인할 두 가지</h2>
<ul>
<li>보금자리론은 2027년 1월 25일 신청분부터 소득을 심사하는 방법이 바뀝니다. 서류를 내기 전에 주택금융공사 안내를 다시 읽어 보세요.</li>
<li>만 39세 이하가 아파트가 아닌 4억원 이하 집을 생애최초로 살 때 쓰는 청년미래보금자리론이 새로 나옵니다. 연소득 7,000만원 이하이고 신혼부부는 한 사람만 맞으면 됩니다. 정부는 2027년 1월 출시를 예고했습니다.</li>
</ul>
<p>2년 안에 아이를 낳은 부부라면 금리가 연 1.8%부터인 <a href="/guides/newborn-special-loan-application-2026">신생아 특례대출</a>을 먼저 보세요.</p>
<p><em>출처: 주택도시기금 <a href="https://nhuf.molit.go.kr/FP/FP05/FP0503/FP05030601.jsp" target="_blank" rel="noopener noreferrer">신혼부부 전용 구입자금</a>·<a href="https://nhuf.molit.go.kr/FP/FP08/FP0804/FP080402.jsp?id=3&amp;mode=S&amp;currentPage=1&amp;articleId=1316" target="_blank" rel="noopener noreferrer">신혼부부 소득요건 안내</a>·<a href="https://nhuf.molit.go.kr/FP/FP08/FP0804/FP080402.jsp?id=3&amp;mode=S&amp;currentPage=1&amp;articleId=1325" target="_blank" rel="noopener noreferrer">2027년 순자산 기준</a>·<a href="https://nhuf.molit.go.kr/FP/FP05/FP0503/FP05030801.jsp" target="_blank" rel="noopener noreferrer">신생아 특례 디딤돌</a>, 한국주택금융공사 <a href="https://bank.hf.go.kr/IBPD01M001" target="_blank" rel="noopener noreferrer">보금자리론 안내</a>·<a href="https://corp.hf.go.kr/ko/sub05/KO5_0201_01S.do?mode=view&amp;articleNo=600963" target="_blank" rel="noopener noreferrer">12월 금리</a>·<a href="https://corp.hf.go.kr/ko/sub05/KO5_0201_01S.do?mode=view&amp;articleNo=600594" target="_blank" rel="noopener noreferrer">신혼 소득기준 개선(9월 28일)</a>, 정책브리핑 <a href="https://www.korea.kr/multi/visualNewsView.do?newsId=148977685" target="_blank" rel="noopener noreferrer">청년미래보금자리론</a> — 2026년 12월 25일 확인</em></p>
`;

const youthLeapSupplement = `
<h2>정부 기여금은 소득에 따라 다릅니다</h2>
<table>
<thead><tr><th>총급여</th><th>월 70만원을 넣을 때</th><th>60개월 합계</th></tr></thead>
<tbody>
<tr><td>2,400만원 이하</td><td>3만 3,000원</td><td>198만원</td></tr>
<tr><td>3,600만원 이하</td><td>2만 9,000원</td><td>174만원</td></tr>
<tr><td>4,800만원 이하</td><td>2만 5,200원</td><td>151만 2천원</td></tr>
<tr><td>6,000만원 이하</td><td>2만 1,000원</td><td>126만원</td></tr>
<tr><td>7,500만원 이하</td><td>없음</td><td>비과세만 적용</td></tr>
</tbody>
</table>
<p>2025년 1월에 넣은 돈부터 이 금액입니다. 그 전에 넣은 달은 소득에 따라 40만~60만원까지만 기여금이 붙어 합계가 조금 적습니다. 가입한 날부터 1년마다 소득을 다시 확인하는 제도라서 연봉이 오르면 기여금이 줄 수 있습니다.</p>
<h2>3년에 그만두면 잃는 것은 기여금의 40%입니다</h2>
<p>총급여 4,000만원인 사람이 2025년 1월부터 매달 70만원을 넣었다고 가정합니다. 이자는 연 4.5%로 두고, 기여금에 붙는 이자는 뺐습니다.</p>
<table>
<thead><tr><th>항목</th><th>3년 뒤 해지</th><th>5년 만기</th></tr></thead>
<tbody>
<tr><td>넣은 돈</td><td>2,520만원</td><td>4,200만원</td></tr>
<tr><td>이자(비과세)</td><td>약 174만 8천원</td><td>약 480만 4천원</td></tr>
<tr><td>받는 기여금</td><td>약 54만 4천원</td><td>151만 2천원</td></tr>
<tr><td>합계</td><td>약 2,749만원</td><td>약 4,832만원</td></tr>
</tbody>
</table>
<p>3년을 채웠다면 이자에 세금이 없고, 이율도 은행별 기본금리인 3.8~4.5%를 씁니다. 받지 못하는 것은 쌓인 기여금의 40%이고 이 예에서는 약 36만원입니다. 하루라도 모자라면 비과세와 기여금이 모두 없어지니, 은행 앱에서 가입한 날부터 확인하세요.</p>
<h2>해지하지 않고 돈을 꺼내는 방법</h2>
<ul>
<li>2년 넘게 유지했다면 넣은 원금의 40%까지 한 번 꺼낼 수 있습니다. 월 70만원씩 2년을 넣은 사람은 672만원까지입니다. 꺼낸 돈에는 중도해지한 때와 같은 이율과 세금을 적용합니다.</li>
<li>퇴직, 폐업, 결혼, 출산, 3개월 이상 입원, 생애최초 주택 구입이 해지 전 6개월 안에 있었다면 3년이 안 되었어도 비과세와 기여금을 받습니다. 집은 전용 85㎡ 이하이고 기준시가 5억원 이하여야 합니다.</li>
</ul>
<h2>청년미래적금으로 옮기는 순서</h2>
<ol>
<li>미래적금 가입을 신청하고 심사 결과를 기다립니다.</li>
<li>가입할 수 있다는 안내를 받으면 미래적금 계좌부터 엽니다. 이보다 먼저 도약계좌를 해지하면 옮길 수 없습니다.</li>
<li>계좌를 여는 기간 안에 도약계좌 은행 앱에서 '청년미래적금 가입 목적의 특별중도해지'를 신청합니다. 그때까지 쌓인 기여금과 비과세는 그대로 받습니다.</li>
</ol>
<p>돌려받은 돈을 미래적금에 한꺼번에 넣을 수는 없고 월 50만원씩만 넣습니다. 2026년 6월과 10월 모집에서는 이렇게 옮길 수 있었고, 도약계좌를 5년 만기까지 채운 사람은 미래적금에 들 수 없었습니다. 3차 모집은 2027년 1분기에 열릴 예정이고, 갈아타기를 또 받는지는 공고에서 확인해야 합니다. 2027년부터 미래적금은 소득 기준이 없어지고 기여금은 6%, 우대형 15%, 지방 중소기업 재직자 25%입니다.</p>
<h2>만기 돈을 옮겨 담을 수 있는 통장</h2>
<p>청년주택드림 청약통장은 도약계좌 만기금을 5,000만원까지 한 번에 받아 줍니다. 2027년에 생기는 생산적금융 ISA에도 만기로 해지한 달의 다음 달 말일까지 연간 한도와 별도로 넣을 수 있습니다. 어느 계좌를 함께 쓸지는 <a href="/guides/youth-3account-combination-2026">청년 계좌 조합 글</a>에서 이어집니다.</p>
<p><em>출처: 금융위원회 <a href="https://www.fsc.go.kr/no010101/83729" target="_blank" rel="noopener noreferrer">청년도약계좌 기여금 확대(2024년 12월 27일)</a>·<a href="https://www.fsc.go.kr/no010101/87106" target="_blank" rel="noopener noreferrer">청년미래적금 갈아타기 절차(2026년 6월)</a>·<a href="https://www.fsc.go.kr/no010101/88309" target="_blank" rel="noopener noreferrer">2차 모집 결과와 2027년 계획(12월 3일)</a>, 정책브리핑 <a href="https://www.korea.kr/news/policyNewsView.do?newsId=148912500" target="_blank" rel="noopener noreferrer">해마다 소득 확인</a>·<a href="https://www.korea.kr/news/policyNewsView.do?newsId=148929941" target="_blank" rel="noopener noreferrer">중도해지 이율</a>·<a href="https://www.korea.kr/multi/visualNewsView.do?newsId=148929519" target="_blank" rel="noopener noreferrer">특별중도해지 사유</a>·<a href="https://www.korea.kr/news/reporterView.do?newsId=148945837" target="_blank" rel="noopener noreferrer">부분 인출</a>, <a href="https://www.law.go.kr/법령/조세특례제한법시행령/제93조의8" target="_blank" rel="noopener noreferrer">조세특례제한법 시행령 제93조의8</a>, <a href="https://www.law.go.kr/법령/조세특례제한법/(22152,20261222)" target="_blank" rel="noopener noreferrer">2027년 시행 조세특례제한법 제91조의25·제91조의29</a> — 2026년 12월 25일 확인</em></p>
`;

const youthAccountsSupplement = `
<h2>2027년에 새로 열 수 있는 조합</h2>
<p>도약계좌와 장기펀드는 새로 들 수 없지만 그 자리를 채울 계좌가 있습니다.</p>
<table>
<thead><tr><th>계좌</th><th>들 수 있는 청년</th><th>혜택</th></tr></thead>
<tbody>
<tr><td>청년미래적금</td><td>19~34세. 2027년부터 소득 기준 없음</td><td>월 50만원, 3년. 기여금 6%(우대형 15~25%), 이자 비과세</td></tr>
<tr><td>청년주택드림 청약통장</td><td>19~34세, 연소득 7,000만원 이하, 본인 무주택</td><td>2년을 넘기면 연 4.5%. 세대주는 납입액 40% 소득공제</td></tr>
<tr><td>생산적금융 ISA</td><td>19세 이상</td><td>국내 주식과 펀드의 배당 비과세. 청년은 납입액 10% 소득공제</td></tr>
</tbody>
</table>
<p>미래적금 3차 모집은 2027년 1분기에 열릴 예정입니다. 직전 3년 가운데 한 번이라도 금융소득종합과세 대상이었다면 들 수 없습니다. 생산적금융 ISA는 2027년 1월 1일에 시행되는 법으로 생기는 계좌라서 언제부터 열 수 있는지는 증권사 안내를 봐야 합니다. 이 계좌의 소득공제는 직전 해 총급여가 7,500만원 이하인 청년만 받고, 청년의 나이는 시행령으로 정합니다.</p>
<h2>월 125만원을 나눠 넣으면 한 해에 얼마인가</h2>
<p>총급여 4,000만원이고 혼자 사는 무주택 세대주라고 가정합니다. 세금은 소득세 15%에 지방소득세를 더한 16.5%로 셈했고, 이자와 투자 손익은 뺐습니다.</p>
<table>
<thead><tr><th>넣는 곳</th><th>한 해 납입액</th><th>한 해에 얻는 돈</th></tr></thead>
<tbody>
<tr><td>미래적금 월 50만원</td><td>600만원</td><td>기여금 36만원</td></tr>
<tr><td>청약통장 월 25만원</td><td>300만원</td><td>줄어드는 세금 19만 8천원</td></tr>
<tr><td>생산적금융 ISA 월 50만원</td><td>600만원</td><td>줄어드는 세금 9만 9천원</td></tr>
</tbody>
</table>
<p>모두 65만 7천원입니다. 청약통장은 300만원의 40%인 120만원을, ISA는 600만원의 10%인 60만원을 소득에서 빼 줍니다. 부모 집에 함께 살아 세대주가 아니라면 청약통장의 소득공제는 받지 못합니다.</p>
<h2>중간에 깨면 돌려줘야 하는 것</h2>
<table>
<thead><tr><th>계좌</th><th>지킬 기간</th><th>그 전에 해지하면</th></tr></thead>
<tbody>
<tr><td>미래적금</td><td>3년</td><td>비과세가 취소되어 이자에 세금이 붙음</td></tr>
<tr><td>청약통장</td><td>금리 2년, 소득공제 5년</td><td>4.5%를 못 받고, 공제받은 납입액의 6%를 냄</td></tr>
<tr><td>생산적금융 ISA</td><td>3년</td><td>비과세가 취소됨. 소득공제를 받았다면 납입액의 2.4%도 냄</td></tr>
</tbody>
</table>
<p>생산적금융 ISA에서 소득공제를 받은 청년은 계약이 끝나기 전에 일부만 꺼내도 꺼낸 돈의 2.4%를 냅니다. 미래적금을 일찍 깼을 때 기여금이 어떻게 되는지는 해지하기 전에 청년금융콜센터 1397에 물어보세요. 퇴직이나 긴 입원처럼 법이 정한 사유가 있거나 85㎡ 이하 주택에 당첨되어 청약통장을 해지하면 돌려주지 않아도 되는 때가 있습니다.</p>
<h2>이미 들고 있는 계좌는 어떻게 하나</h2>
<ul>
<li>도약계좌와 미래적금은 함께 가질 수 없습니다. 옮기는 순서와 기여금 차이는 <a href="/guides/youth-leap-account-2026">청년도약계좌 글</a>에 정리했습니다.</li>
<li>장기펀드는 계약한 기간이 끝날 때까지 소득공제를 계속 받습니다. 해마다 확인할 조건은 <a href="/guides/youth-investment-savings-tax-free-2026">장기펀드 글</a>에 있습니다.</li>
<li>도약계좌나 미래적금 만기금은 청약통장에 5,000만원까지 한 번에 넣을 수 있습니다. 적금으로 모은 돈을 집 마련으로 이어 갈 때 쓰는 길입니다.</li>
</ul>
<p><em>출처: <a href="https://www.law.go.kr/법령/조세특례제한법/(22152,20261222)" target="_blank" rel="noopener noreferrer">2027년 시행 조세특례제한법(법률 제22152호) 제87조·제91조의25·제91조의29</a>, 금융위원회 <a href="https://www.fsc.go.kr/no010101/88309" target="_blank" rel="noopener noreferrer">청년미래적금 2027년 모집 계획(2026년 12월 3일)</a>·<a href="https://www.fsc.go.kr/no010101/87106" target="_blank" rel="noopener noreferrer">도약계좌와 중복 가입 제한(6월)</a>, 주택도시기금 <a href="https://nhuf.molit.go.kr/FP/FP07/FP0701/FP07010301.jsp" target="_blank" rel="noopener noreferrer">청년 주택드림 청약통장(11월 30일 기준)</a> — 2026년 12월 25일 확인</em></p>
`;

const housingDreamAccountSupplement = `
<h2>연소득 7,000만원까지 들 수 있습니다</h2>
<p>2026년 11월 30일부터 가입 소득 기준이 연 5,000만원에서 7,000만원으로 올랐습니다. 총급여나 종합소득금액으로 따집니다. 소득이 넘어서 일반 청약통장을 들고 있던 사람도 만 19~34세이고 본인 집이 없으면 바꿀 수 있습니다. 군 복무 기간은 6년까지 나이에서 빼 줍니다. 입사한 지 1년이 안 되어 신고된 소득이 없으면 급여명세표로 한 해 소득을 셈합니다.</p>
<h2>혜택마다 '무주택'의 뜻이 다릅니다</h2>
<table>
<thead><tr><th>혜택</th><th>집이 없어야 하는 사람</th><th>소득 기준</th></tr></thead>
<tbody>
<tr><td>연 4.5% 금리</td><td>본인</td><td>가입할 때 연 7,000만원 이하</td></tr>
<tr><td>소득공제 40%</td><td>본인, 배우자, 함께 사는 가족 모두</td><td>그해 총급여 7,000만원 이하</td></tr>
<tr><td>이자 비과세</td><td>위와 같음(가입할 때)</td><td>가입 전 해 총급여 3,600만원 이하</td></tr>
</tbody>
</table>
<p>소득공제와 비과세는 본인이 세대주이거나 세대주의 배우자여야 합니다. 집이 있는 부모님과 함께 산다면 금리 혜택만 받습니다. 소득공제는 따로 나와 세대주가 된 뒤에 받을 수 있고, 무주택 확인서를 다음 해 2월 말까지 은행에 내야 합니다. 줄어드는 세금은 <a href="/calc/housing-subscription">청약저축 소득공제 계산기</a>에서 볼 수 있습니다.</p>
<h2>2년을 넘겨야 4.5%가 됩니다</h2>
<table>
<thead><tr><th>가입한 기간</th><th>일반 청약통장</th><th>청년주택드림</th></tr></thead>
<tbody>
<tr><td>1년 미만</td><td>2.3%</td><td>2.3%</td></tr>
<tr><td>1년 이상 2년 미만</td><td>2.8%</td><td>2.8%</td></tr>
<tr><td>2년 이상 10년까지</td><td>3.1%</td><td>4.5%</td></tr>
<tr><td>10년이 지난 뒤</td><td>3.1%</td><td>3.1%</td></tr>
</tbody>
</table>
<p>월 25만원씩 3년을 넣으면 세금을 떼기 전 이자가 일반 통장은 약 43만원, 청년 통장은 약 62만 4천원입니다. 2년이 안 되었어도 당첨되어 해지하면 1년 미만 3.7%, 2년 미만 4.2%를 줍니다. 4.5%는 원금 5,000만원까지, 집이 없는 동안에만 붙습니다. 금리는 정부 고시로 바뀔 수 있습니다.</p>
<h2>쓰던 청약통장을 바꿀 때</h2>
<ol>
<li>홈택스에서 '소득확인증명서(청년우대형 주택청약종합저축 가입 및 과세특례 신청용)'를 뗍니다. 병역 기간을 빼려면 병적증명서도 준비합니다.</li>
<li>그달 치를 먼저 넣습니다. 바꾼 달에는 더 넣을 수 없어서 순서를 바꾸면 한 회를 놓칩니다.</li>
<li>은행에서 전환을 신청합니다. 가입 기간과 인정 회차, 납입 원금은 이어집니다.</li>
</ol>
<p>옮긴 원금에는 일반 통장 금리가 그대로 붙고 새로 넣는 돈부터 청년 통장 금리를 씁니다. 이미 당첨된 통장은 바꿀 수 없습니다. 당첨된 뒤에는 계약금을 내려고 한 번 일부를 꺼낼 수 있습니다.</p>
<h2>청년주택드림 청약통장에 관해 자주 묻는 질문</h2>
<ul>
<li><strong>가입한 뒤 연봉이 7,000만원을 넘으면 어떻게 되나요?</strong> — 가입 조건의 소득은 가입할 때 봅니다. 소득공제는 해마다 그해 총급여로 따지므로 7,000만원을 넘은 해에는 받지 못합니다.</li>
<li><strong>결혼했는데 배우자에게 집이 있으면 어떻게 되나요?</strong> — 금리는 본인 이름의 집만 봅니다. 소득공제는 따로 살더라도 배우자의 집까지 함께 보므로 받을 수 없습니다.</li>
</ul>
<p>청약에 당첨된 다음 이어서 받을 수 있는 대출의 조건은 <a href="/guides/youth-housing-dream-1eok-2026">청년주택드림 대출 글</a>에 있습니다.</p>
<p><em>출처: 주택도시기금 <a href="https://nhuf.molit.go.kr/FP/FP07/FP0701/FP07010301.jsp" target="_blank" rel="noopener noreferrer">청년 주택드림 청약통장(2026년 11월 30일 기준)</a>·<a href="https://nhuf.molit.go.kr/FP/FP07/FP0701/FP07010101.jsp" target="_blank" rel="noopener noreferrer">주택청약종합저축</a>, 국토교통부 <a href="https://www.korea.kr/multi/visualNewsView.do?newsId=148976849" target="_blank" rel="noopener noreferrer">가입 소득기준 완화</a>, <a href="https://www.law.go.kr/법령/조세특례제한법/제87조" target="_blank" rel="noopener noreferrer">조세특례제한법 제87조</a> — 2026년 12월 25일 확인</em></p>
`;

const housingDreamLoanSupplement = `
<h2>대출을 신청하는 날 갖춰야 할 것</h2>
<table>
<thead><tr><th>항목</th><th>기준</th></tr></thead>
<tbody>
<tr><td>통장</td><td>입주자모집공고일 전부터 있었고, 가입 1년 이상에 1,000만원 이상 납입</td></tr>
<tr><td>나이</td><td>당첨되었을 때 만 39세 이하</td></tr>
<tr><td>연소득</td><td>미혼 7,000만원, 신혼부부 합산 1억원 이하. 합산이 넘으면 신청인 한 명이 7,000만원 이하</td></tr>
<tr><td>순자산</td><td>2027년 신청분부터 부부 합산 5억 3,900만원 이하(2026년은 5억 1,100만원)</td></tr>
<tr><td>집</td><td>전용 85㎡ 이하, 평가액 6억원 이하</td></tr>
<tr><td>식구</td><td>본인이 세대주이고 세대원 모두 무주택</td></tr>
</tbody>
</table>
<p>통장은 본인만 집이 없으면 들 수 있지만 대출은 함께 사는 식구가 모두 무주택이어야 합니다. 집이 있는 부모님과 한 세대로 산다면 신청하기 전에 은행에서 세대 조건부터 확인하세요.</p>
<h2>1,000만원을 채우는 데 걸리는 시간</h2>
<p>한 달에 100만원까지만 인정하므로 처음부터 모으면 열 달이 걸립니다. 가입 1년도 함께 채워야 하는데, 일반 청약통장을 바꾼 사람은 바꾼 날부터 1년을 셉니다. 아래 돈은 한꺼번에 인정합니다.</p>
<ul>
<li>일반 청약통장을 바꿨다면 옮긴 잔액 가운데 500만원까지 인정합니다. 옛 청년우대형에서 넘어온 통장은 잔액을 모두 인정합니다.</li>
<li>청년도약계좌, 청년희망적금, 군 적금의 만기금을 넣었다면 500만원까지 인정합니다.</li>
<li>후분양이라 열 달을 채울 수 없으면 모자란 금액을 대출 신청 전에 한 번에 넣을 수 있습니다.</li>
</ul>
<p>계약금을 내려고 통장에서 돈을 꺼냈다면 신청하는 날 잔액이 1,000만원 이상이어야 합니다.</p>
<h2>소득별 금리와 매달 갚는 돈</h2>
<table>
<thead><tr><th>연소득</th><th>10년 만기</th><th>30년 만기</th></tr></thead>
<tbody>
<tr><td>2,000만원 이하</td><td>2.40%</td><td>2.70%</td></tr>
<tr><td>4,000만원 이하</td><td>2.80%</td><td>3.10%</td></tr>
<tr><td>7,000만원 이하</td><td>3.20%</td><td>3.50%</td></tr>
<tr><td>신혼부부 8,500만원 이하</td><td>3.55%</td><td>3.85%</td></tr>
<tr><td>신혼부부 1억원 이하</td><td>3.90%</td><td>4.15%</td></tr>
</tbody>
</table>
<p>2026년 12월 25일 금리입니다. 지방에 있는 집은 0.2%p 낮습니다. 대출을 받은 뒤 첫아이를 낳으면 5년 동안 0.5%p를 더 깎아 줍니다. 합산 1억원을 넘어 한 사람 소득으로 신청한 부부에게는 가장 높은 금리에 0.3%p가 붙습니다.</p>
<p>연소득 5,000만원인 미혼 청년이 3억원을 30년 동안 똑같이 갚는다면 매달 약 134만 7천원입니다. 같은 돈을 2026년 10월 은행 주택담보대출 평균인 연 4.98%로 빌리면 약 160만 7천원이라서 한 달에 약 26만원이 차이 납니다.</p>
<p>3억원을 모두 빌리려면 집값도 맞아야 합니다. 수도권에서 생애최초로 사면 70%까지이므로 분양가가 약 4억 2,900만원은 되어야 합니다. 금액을 바꿔 보려면 <a href="/home-loan">주택담보대출 계산기</a>를 쓰세요.</p>
<h2>받은 다음에 지킬 것</h2>
<p>대출받은 날부터 1개월 안에 이사하고 2년 넘게 살아야 합니다. 다른 시·도로 직장을 옮기거나 병을 치료해야 하는 때는 3년까지 미룰 수 있습니다. 갚는 동안 다른 집을 사면 6개월 안에 팔아야 하고, 어기면 남은 대출을 한꺼번에 갚아야 합니다.</p>
<p><em>출처: 주택도시기금 <a href="https://nhuf.molit.go.kr/FP/FP05/FP0503/FP05030901.jsp" target="_blank" rel="noopener noreferrer">청년 주택드림 디딤돌 대출</a>·<a href="https://nhuf.molit.go.kr/FP/FP08/FP0804/FP080402.jsp?id=3&amp;mode=S&amp;currentPage=1&amp;articleId=1325" target="_blank" rel="noopener noreferrer">순자산 기준 변경(2026년 12월 15일)</a>, 금융위원회 <a href="https://www.fsc.go.kr/no010101/88341" target="_blank" rel="noopener noreferrer">11월 가계대출 동향(은행 평균금리)</a> — 2026년 12월 25일 확인</em></p>
`;

const newlywedTaxSupplement = `
<h2>혼인신고 날짜로 갈리는 돈</h2>
<table>
<thead><tr><th>받는 것</th><th>날짜</th><th>금액과 조건</th></tr></thead>
<tbody>
<tr><td>혼인 세액공제</td><td>2026년 12월 31일까지 신고</td><td>한 사람 50만원. 낼 소득세가 있어야 받음</td></tr>
<tr><td>혼인지원금</td><td>2027년 1월 1일 이후 신고</td><td>한 사람 50만원, 부부 100만원. 2027년 7월부터 시행 예정</td></tr>
<tr><td>혼인 증여공제</td><td>신고일 앞뒤 2년</td><td>부모와 조부모에게 받은 재산 1억원까지. 10년에 5,000만원인 기본 공제와 별도</td></tr>
</tbody>
</table>
<p>2026년에 신고한 부부는 2027년 1~2월 연말정산에서 각자 회사에 신청합니다. 맞벌이라면 둘이 합쳐 100만원입니다. 소득이 없거나 낼 세금이 0원인 배우자의 몫은 사라지고, 다른 배우자가 대신 받을 수 없습니다.</p>
<h2>집이 한 채씩 있는 두 사람이 결혼하면 10년</h2>
<p>혼인한 날부터 10년 안에 먼저 파는 집은 1세대 1주택으로 보고 양도세 비과세를 따집니다. 종합부동산세도 10년 동안은 부부를 각각 다른 세대로 봅니다. 이 두 세금만 보면 결혼 전에 서둘러 한 채를 팔 까닭은 없습니다. 다만 파는 집은 2년 넘게 갖고 있었어야 하고, 살 때 조정대상지역이었다면 2년 거주도 채워야 합니다. 판 값이 12억원을 넘으면 넘는 부분에는 세금이 붙습니다.</p>
<h2>의료비는 연봉이 낮은 쪽이 내면 더 돌려받습니다</h2>
<p>맞벌이는 배우자의 병원비를 실제로 낸 사람이 공제받습니다. 총급여의 3%를 넘은 금액에만 15%를 돌려주므로 연봉이 낮은 쪽이 문턱을 넘기 쉽습니다. 부부의 병원비가 한 해 200만원이라고 가정하면 이렇습니다.</p>
<table>
<thead><tr><th>모두 낸 사람</th><th>3% 문턱</th><th>돌려받는 소득세</th></tr></thead>
<tbody>
<tr><td>연봉 6,000만원인 배우자</td><td>180만원</td><td>3만원</td></tr>
<tr><td>연봉 4,000만원인 배우자</td><td>120만원</td><td>12만원</td></tr>
</tbody>
</table>
<p>신용카드는 다릅니다. 가족카드라도 카드에 이름이 적힌 사람이 공제받고, 맞벌이 부부의 사용액을 한쪽에 몰 수 없습니다. 연봉과 지출을 넣어 견주려면 <a href="/calc/dual-income-year-end">맞벌이 연말정산 계산기</a>를 쓰세요.</p>
<h2>주말부부와 외벌이 부부가 챙길 것</h2>
<ul>
<li>다른 시·군·구에 살며 각자 월세를 내는 맞벌이 부부는 2026년에 낸 월세부터 두 사람 모두 월세 세액공제를 받습니다. 부부 합계 한도는 2026년 1,000만원, 2027년 1,400만원입니다. 각자 총급여가 8,000만원 이하이고 집이 없어야 합니다.</li>
<li>배우자 기본공제 150만원은 배우자의 그해 소득금액이 100만원 이하일 때 받습니다. 근로소득만 있다면 총급여 500만원까지입니다. 2027년 소득부터는 300만원, 총급여로는 750만원까지로 올라갑니다.</li>
</ul>
<p>공동명의로 살지는 집값에 따라 답이 달라집니다. 공시가격별 비교는 <a href="/guides/newlywed-joint-ownership-2026">공동명의와 단독명의 글</a>에 있습니다.</p>
<p><em>출처: <a href="https://www.law.go.kr/법령/조세특례제한법/제92조" target="_blank" rel="noopener noreferrer">조세특례제한법 제92조</a>·제95조의2, 인구전략위원회 <a href="https://www.korea.kr/briefing/pressReleaseView.do?newsId=156794927" target="_blank" rel="noopener noreferrer">2027년 꼭 챙겨야 할 인구정책 22선(2026년 12월 22일)</a>, <a href="https://www.law.go.kr/법령/상속세및증여세법/제53조의2" target="_blank" rel="noopener noreferrer">상속세 및 증여세법 제53조의2</a>, <a href="https://www.law.go.kr/법령/소득세법시행령/제155조" target="_blank" rel="noopener noreferrer">소득세법 시행령 제155조</a>·제154조, 종합부동산세법 시행령 제1조의2, 국세상담센터 <a href="https://call.nts.go.kr/call/qna/selectQnaInfo.do?mi=1318&amp;ctgId=CTG11909" target="_blank" rel="noopener noreferrer">의료비</a>·<a href="https://call.nts.go.kr/call/qna/selectQnaInfo.do?mi=1318&amp;ctgId=CTG11898" target="_blank" rel="noopener noreferrer">신용카드</a>·<a href="https://call.nts.go.kr/call/qna/selectQnaInfo.do?mi=1318&amp;ctgId=CTG11906" target="_blank" rel="noopener noreferrer">월세</a> 상담 사례, <a href="https://www.law.go.kr/법령/소득세법/(22151,20261222)" target="_blank" rel="noopener noreferrer">2027년 시행 소득세법 제50조·제89조</a> — 2026년 12월 25일 확인</em></p>
`;

const youthFundSupplement = `
<h2>한 해에 실제로 줄어드는 세금</h2>
<table>
<thead><tr><th>한 해 납입액</th><th>세율 15% 구간</th><th>세율 24% 구간</th></tr></thead>
<tbody>
<tr><td>300만원(공제 120만원)</td><td>19만 8천원</td><td>31만 6,800원</td></tr>
<tr><td>600만원(공제 240만원)</td><td>39만 6천원</td><td>63만 3,600원</td></tr>
</tbody>
</table>
<p>지방소득세 10%까지 더한 금액입니다. 이 공제에는 농어촌특별세가 붙지 않고, 소득공제 종합한도 2,500만원을 셀 때도 들어가지 않습니다. 대신 총급여가 8,000만원을 넘은 해와 과세되는 소득이 없는 해에는 돈을 넣었어도 공제가 없습니다. 공제를 받으려면 펀드를 판 금융회사의 납입증명서를 연말정산 때 회사에 내야 합니다.</p>
<h2>해지한 해에 넣은 돈은 공제받지 못합니다</h2>
<p>3년을 채운 뒤에는 해지해도 돌려줄 세금이 없습니다. 다만 해지한 해부터는 소득공제가 없습니다. 12월에 해지하면 그해 열두 달 치 공제를 잃고, 해를 넘겨 1월에 해지하면 지킵니다.</p>
<table>
<thead><tr><th>가입한 해</th><th>추징 없이 해지</th><th>5년 계약이 끝나는 해</th></tr></thead>
<tbody>
<tr><td>2023년</td><td>2026년 가입일부터</td><td>2028년</td></tr>
<tr><td>2024년</td><td>2027년 가입일부터</td><td>2029년</td></tr>
<tr><td>2025년</td><td>2028년 가입일부터</td><td>2030년</td></tr>
</tbody>
</table>
<h2>3년 전에 해지하면 넣은 돈의 6%를 냅니다</h2>
<p>월 50만원씩 2년 동안 1,200만원을 넣고 해지하면 72만원을 떼고 돌려받습니다. 펀드가 손실을 보고 있어도 넣은 돈을 기준으로 셈합니다. 실제로 줄어든 세금이 더 적다는 것을 증명하면 그 금액만 냅니다. 3년이 되기 전에는 일부만 꺼내도 해지한 것으로 봅니다.</p>
<p>퇴직, 폐업, 3개월 이상 입원이나 요양이 필요한 병이 해지 전 6개월 안에 생겼거나 외국으로 이주한다면 떼지 않습니다. 금융회사에 특별해지사유신고서를 내세요.</p>
<h2>펀드만 바꾸고 싶을 때</h2>
<p>같은 금융회사에서 다른 청년형 장기펀드로 옮기면 앞뒤 기간을 이어서 3년을 셉니다. 해지한 달의 다음 달 말일까지 새 펀드에 들고, 받은 돈을 모두 넣어야 합니다. 옮긴 돈은 다시 공제받지 못하고 새로 넣는 돈만 공제 대상입니다.</p>
<p>국내에 상장된 주식을 사고팔아 생긴 펀드 이익은 과세하는 이익에 넣지 않습니다. 배당과 이자, 해외 자산에서 생긴 이익에는 15.4%가 붙습니다.</p>
<h2>새로 시작하려는 청년에게 남은 길</h2>
<p>2027년에 시행되는 생산적금융 ISA가 총급여 7,500만원 이하 청년에게 소득공제를 줍니다. 공제율은 납입액의 10%, 한도는 연 200만원입니다. 한 해 600만원을 넣었을 때 소득에서 빼 주는 돈은 장기펀드가 240만원, 이 ISA가 60만원입니다. 대신 ISA는 배당과 이자에 세금이 없습니다. 다른 계좌와 나눠 넣는 예는 <a href="/guides/youth-3account-combination-2026">청년 3종 조합 글</a>에 있습니다.</p>
<p><em>출처: <a href="https://www.law.go.kr/법령/조세특례제한법/제91조의20" target="_blank" rel="noopener noreferrer">조세특례제한법 제91조의20</a>·제132조의2, <a href="https://www.law.go.kr/법령/조세특례제한법시행령/제93조의6" target="_blank" rel="noopener noreferrer">같은 법 시행령 제93조의6</a>, <a href="https://www.law.go.kr/법령/농어촌특별세법/제4조" target="_blank" rel="noopener noreferrer">농어촌특별세법 제4조</a>, <a href="https://www.law.go.kr/법령/소득세법시행령/제26조의2" target="_blank" rel="noopener noreferrer">소득세법 시행령 제26조의2</a>, <a href="https://www.law.go.kr/법령/조세특례제한법/(22152,20261222)" target="_blank" rel="noopener noreferrer">2027년 시행 조세특례제한법 제91조의29</a> — 2026년 12월 25일 확인</em></p>
`;

const creditScoreSupplement = `
<h2>850점은 어느 정도 위치인가</h2>
<table>
<thead><tr><th>나이스 점수</th><th>전체에서 차지하는 비율</th></tr></thead>
<tbody>
<tr><td>900점 이상</td><td>47.9%</td></tr>
<tr><td>800점대</td><td>21.6%</td></tr>
<tr><td>700점대</td><td>24.7%</td></tr>
<tr><td>700점 미만</td><td>5.8%</td></tr>
</tbody>
</table>
<p>2025년 12월에 점수가 있는 약 4,969만명을 나눈 값입니다. 850점은 800점대의 한가운데이고, 절반에 가까운 사람이 900점을 넘습니다.</p>
<h2>며칠 밀리면 점수에 남나</h2>
<table>
<thead><tr><th>밀린 금액과 기간</th><th>점수</th><th>갚은 뒤</th></tr></thead>
<tbody>
<tr><td>10만원 미만이거나 5영업일 미만</td><td>반영하지 않음</td><td>남지 않음</td></tr>
<tr><td>10만원 이상을 5영업일 이상</td><td>내려감</td><td>최장 3년 반영</td></tr>
<tr><td>100만원 넘게 3개월 이상</td><td>보통 350점 이하(나이스)</td><td>최장 5년 반영</td></tr>
</tbody>
</table>
<p>다른 연체 기록이 없는 사람이 30만원 미만을 30일이 되기 전에 갚았다면 나이스와 올크레딧 모두 갚은 뒤에는 그 기록을 쓰지 않습니다. 올크레딧은 8영업일이 되기 전에만 갚아도 기록을 쓰지 않습니다. 자동이체가 빠져나가지 않은 것을 알았다면 그날 바로 내는 것이 가장 낫습니다.</p>
<h2>신용점수에 관해 자주 묻는 질문</h2>
<ul>
<li><strong>카드를 해지하거나 여러 장 만들면 점수가 내려가나요?</strong> — 나이스는 카드 발급과 재발급, 해지가 점수에 영향을 주지 않는다고 밝힙니다. 카드사가 심사하면서 신용을 조회해도 마찬가지입니다. 할부를 습관처럼 많이 쓰는 것은 불리합니다.</li>
<li><strong>통신비 낸 내역은 한 번만 내면 되나요?</strong> — 나이스는 길어도 1년까지만 씁니다. 국민연금과 건강보험료 내역도 같으니 해마다 다시 내야 가점이 이어집니다.</li>
<li><strong>저축도 점수에 보탬이 되나요?</strong> — 마이데이터로 예금과 적금 내역을 연결하면 가점을 받을 수 있습니다. 청년도약계좌를 2년 넘게 유지하면서 800만원 이상 넣은 사람은 5~10점 이상을 자동으로 받습니다.</li>
</ul>
<h2>점수가 올랐다면 은행에 알리세요</h2>
<p>은행은 평가회사 점수를 참고만 하고, 소득과 직장, 거래 내역을 넣은 자체 점수로 금리를 정합니다. 그래서 점수가 올라도 이미 받은 대출의 이자가 저절로 내려가지는 않습니다. 취업, 승진, 재산 증가, 점수 상승이 있으면 금리를 내려 달라고 요구할 수 있고 은행은 10영업일 안에 답해야 합니다.</p>
<p>2026년 2월 26일부터는 마이데이터 앱에 한 번 동의하면 앱이 한 달에 한 번까지 대신 요구합니다. 2025년 상반기에는 요구한 100건 가운데 약 29건이 받아들여졌습니다. 거절되면 이유를 알려 주니 다음에 무엇을 고칠지 알 수 있습니다.</p>
<p>여러 빚 가운데 무엇부터 갚을지 정하기 어렵다면 <a href="/guides/personal-loan-vs-debt-consolidation">다중 대출 정리 글</a>을 함께 보세요.</p>
<p><em>출처: 나이스평가정보 <a href="https://www.niceinfo.co.kr/creditrating/cb_score_3.nice" target="_blank" rel="noopener noreferrer">점수별 인원수</a>·<a href="https://www.niceinfo.co.kr/creditrating/cb_score_1_4_1.nice" target="_blank" rel="noopener noreferrer">평가 요소</a>·<a href="https://www.niceinfo.co.kr/creditrating/cb_score_1_4_2.nice" target="_blank" rel="noopener noreferrer">활용 기간</a>·<a href="https://www.niceinfo.co.kr/creditrating/cb_score_1_4_3.nice" target="_blank" rel="noopener noreferrer">연체와 카드 기준</a>, 올크레딧 <a href="https://www.allcredit.co.kr/ADFCommonSvl?SCRN_ID=s08072402058" target="_blank" rel="noopener noreferrer">평가 기준</a>, <a href="https://www.law.go.kr/법령/은행법시행령/제18조의4" target="_blank" rel="noopener noreferrer">은행법 시행령 제18조의4</a>, 금융위원회 <a href="https://www.fsc.go.kr/no010101/86329" target="_blank" rel="noopener noreferrer">마이데이터 금리인하요구(2026년 2월 25일)</a>·<a href="https://www.fsc.go.kr/no010101/83729" target="_blank" rel="noopener noreferrer">청년도약계좌 가점</a> — 2026년 12월 25일 확인</em></p>
`;

const internetBankSavingsSupplement = `
<h2>2026년 12월에 올라온 세 은행의 금리</h2>
<table>
<thead><tr><th>적금</th><th>기본 → 최고</th><th>최고 금리를 받는 조건</th></tr></thead>
<tbody>
<tr><td>카카오뱅크 AI 목표적금, 1년</td><td>3.00% → 5.00%</td><td>매달 넣고 만기에 목표 금액도 채우기</td></tr>
<tr><td>카카오뱅크 26주적금, 6개월</td><td>2.00% → 5.00%</td><td>26주 자동이체를 빠짐없이 성공</td></tr>
<tr><td>케이뱅크 주거래우대, 1년</td><td>3.70% → 4.30%</td><td>급여이체나 통신비 자동이체, 체크카드</td></tr>
<tr><td>카카오뱅크 자유적금, 1년</td><td>3.85% → 4.05%</td><td>절반 이상의 달을 자동이체</td></tr>
<tr><td>케이뱅크 코드K, 1년</td><td>3.80%</td><td>없음. 월 30만원까지</td></tr>
<tr><td>토스뱅크 자유 적금, 1년</td><td>3.25% → 3.75%</td><td>절반 이상의 달을 자동이체</td></tr>
</tbody>
</table>
<p>은행이 금융감독원 비교공시에 2026년 12월 21일 올린 값입니다. 적금 금리는 자주 바뀌므로 가입하는 날 은행 앱에서 다시 확인하세요. 카카오뱅크와 토스뱅크의 우대금리는 만기까지 유지해야 받습니다.</p>
<h2>월 30만원씩 1년이면 약 2만원 차이입니다</h2>
<table>
<thead><tr><th>받는 금리</th><th>세금 떼기 전</th><th>15.4%를 뗀 이자</th></tr></thead>
<tbody>
<tr><td>3.80%, 조건 없음</td><td>7만 4,100원</td><td>약 6만 2,700원</td></tr>
<tr><td>4.30%</td><td>8만 3,850원</td><td>약 7만 900원</td></tr>
<tr><td>5.00%</td><td>9만 7,500원</td><td>약 8만 2,500원</td></tr>
</tbody>
</table>
<p>적금은 첫 달에 넣은 돈만 1년 치 이자를 받고 마지막 달에 넣은 돈은 한 달 치만 받습니다. 그래서 360만원의 5%인 18만원이 아니라 9만 7,500원입니다. 우대 조건을 맞추려고 카드를 더 쓰거나 주거래은행을 옮긴다면 이 2만원과 견줘 보세요.</p>
<h2>26주적금은 마지막 주에 큰돈이 들어갑니다</h2>
<p>첫 주에 1만원을 고르면 둘째 주는 2만원, 마지막 주는 26만원이고 모두 351만원을 넣게 됩니다. 만기까지 가져갔을 때 세금 떼기 전 이자는 이렇습니다.</p>
<ul>
<li>처음 7주 안에 자동이체를 한 번이라도 놓치면 기본 2%만 받아 약 1만 2,600원입니다.</li>
<li>7주까지 성공하고 그 뒤에 놓쳤다면 3%가 되어 약 1만 8,900원입니다.</li>
<li>26주를 모두 성공하면 5%로 약 3만 1,500원입니다.</li>
</ul>
<p>통장 잔액이 모자라 한 주를 놓치면 나중에 '빈자리 채우기'로 메워도 성공으로 치지 않습니다. 마지막 8주 동안에만 180만원이 나가니 잔액을 미리 챙기세요.</p>
<h2>여러 은행에 나눠도 되는 까닭</h2>
<p>은행이 문을 닫아도 원금과 이자를 합쳐 한 은행에 한 사람 1억원까지는 예금보험공사가 돌려줍니다. 은행마다 따로 셉니다.</p>
<p>만 19~34세라면 이자에 세금이 없고 정부가 돈을 보태는 <a href="/guides/youth-3account-combination-2026">청년미래적금</a>을 먼저 보세요. 세 번째 모집이 2027년 1분기로 예정되어 있습니다. 금액과 기간을 바꾼 이자는 <a href="/savings-interest-2026">적금·예금 이자 계산기</a>로 확인할 수 있습니다.</p>
<p><em>출처: 금융감독원 <a href="https://finlife.fss.or.kr/finlife/svings/fdrmEnty/list.do?menuNo=700003" target="_blank" rel="noopener noreferrer">금융상품한눈에 적금 비교공시(2026년 12월 21일)</a>, <a href="https://www.law.go.kr/법령/예금자보호법시행령/제18조" target="_blank" rel="noopener noreferrer">예금자보호법 시행령 제18조</a>, 금융위원회 <a href="https://www.fsc.go.kr/no010101/88309" target="_blank" rel="noopener noreferrer">청년미래적금 2027년 모집 계획</a> — 2026년 12월 25일 확인</em></p>
`;

export const guideSupplements202612G: Record<string, string> = {
  "credit-score-850-strategy-2026": creditScoreSupplement,
  "internet-bank-savings-5percent-2026": internetBankSavingsSupplement,
  "newlywed-asset-tax-saving-2026": newlywedTaxSupplement,
  "newlywed-didimdol-bomgijari-2026": didimdolBogeumSupplement,
  "newlywed-loan-limit-2x-2026": newlywedLoanLimitSupplement,
  "youth-3account-combination-2026": youthAccountsSupplement,
  "youth-housing-dream-1eok-2026": housingDreamLoanSupplement,
  "youth-housing-dream-account-detail-2026": housingDreamAccountSupplement,
  "youth-investment-savings-tax-free-2026": youthFundSupplement,
  "youth-leap-account-2026": youthLeapSupplement,
  "youth-monthly-rent-support-2026": youthMonthlyRentSupplement,
  "youth-subscription-60points-2026": subscriptionPointsSupplement,
};
