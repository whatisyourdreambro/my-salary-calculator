// src/lib/salary-data/industryWords.ts
//
// 업종 순위 28쪽(/salary-db/listed/industry/[industryId])에서 쓰는 말 — 제목·h1 맨 앞에 두는 '사람들이 치는 말'과 범위 설명 (2026-12-26).
//
// 업종은 사업보고서의 업종 코드(KSIC)로 나눠서 이름이 검색하는 말과 어긋난다. '증권·자산운용'이 아니라 '증권사 연봉 순위'를 친다.
// 말은 목록에 실제로 든 회사와 맞아야 한다. 그래서 세 곳은 업종 이름을 그대로 옮기지 않았다.
//   - fashion-beauty: 화장품 회사가 한 곳도 없다(업종 코드가 화학) → 패션회사
//   - travel-leisure: 여행사가 한 곳도 없고 카지노·리조트·골프장이다 → 카지노·리조트
//   - consulting: 컨설팅 회사가 한 곳도 없고 광고대행사와 시험·분석 회사다 → 광고·서비스 회사
// 순수 자료 — 회사 자료를 import 하지 않는다. elsewhere 의 이름은 dartDisclosed 의 공시 이름이고, 시험(y27RankingPages)이 하나씩 찾아본다.

export interface IndustryWord {
  /** 제목·h1·첫 문단의 업종 이름 */
  word: string;
  /** 첫 문장의 주어 — 치는 말로 쓰면 틀린 말이 되는 업종만. SK하이닉스도 제조업이라 '제조업 1위는 브이엠'은 틀린다 */
  subject?: string;
  /** 목록의 범위 — 첫 문단의 마지막 문장. 광고 위라 짧게(320~1442px 에서 재어 확인) */
  scope?: string;
  /** 1위가 치는 말과 성격이 다른 업종: 이 이름의 회사 가운데 1위를 따로 답한다. ksic 은 업종 코드의 앞자리 */
  focus?: { label: string; ksic: string };
  /** 치는 말이 focus 의 회사만 뜻할 때 — focus 의 1위를 먼저 답하고, 이 말 뒤에 표의 1위를 적는다 */
  focusFirst?: string;
  /** 두 집계가 달라 뺐지만 들어 있으면 1위였을 회사(화면 이름) — 검색 설명과 인용문에 '제외'라고 적는다 */
  without?: string;
  /** 이 말로 찾을 만한데 순위에 없는 회사(공시 이름). 까닭은 자료에서 읽는다: 다른 업종 · 두 집계의 차이 · 비상장 */
  elsewhere: readonly string[];
  /** 가장 먼저 찾을 만한데 공시 자료에 없는 회사 — 까닭을 손으로 적은 한 문장 */
  missing?: string;
}

export const INDUSTRY_WORDS: Readonly<Record<string, IndustryWord>> = {
  securities: {
    word: "증권사",
    scope: "결제 회사도 들어 있습니다.",
    elsewhere: ["한국투자증권", "하나증권"],
  },
  bank: {
    word: "은행",
    scope: "저축은행도 한 곳 들어 있습니다.",
    elsewhere: ["KB금융", "신한지주", "하나금융지주", "우리금융지주"],
  },
  insurance: {
    word: "보험사",
    scope: "보험대리점도 들어 있습니다.",
    elsewhere: ["메리츠화재해상보험", "한화손해보험", "흥국화재", "교보생명보험"],
  },
  "pharma-bio": {
    word: "제약회사",
    subject: "제약·바이오",
    scope: "의료기기도 있습니다.",
    elsewhere: ["녹십자홀딩스", "동아쏘시오홀딩스", "삼성메디슨"],
  },
  construction: {
    word: "건설사",
    scope: "설계와 정비, 부동산 회사도 들어 있습니다.",
    elsewhere: ["삼성물산", "포스코이앤씨", "롯데건설"],
  },
  automotive: {
    word: "자동차 부품사",
    focus: { label: "부품사", ksic: "303" },
    focusFirst: "완성차까지 넣으면",
    elsewhere: ["한온시스템", "한국타이어앤테크놀로지", "서연이화", "현대트랜시스"],
  },
  semiconductor: {
    word: "반도체 회사",
    scope: "디스플레이와 전자부품 회사도 들어 있고, 삼성전자는 전자회사 순위에 있습니다.",
    elsewhere: ["삼성전자", "HPSP", "원익IPS", "한미반도체"],
  },
  game: {
    word: "게임회사",
    scope: "크래프톤은 공시 값이 서로 달라 뺐고, 엔씨소프트는 IT 기업 순위에 있습니다.",
    without: "크래프톤",
    elsewhere: ["NC", "넥슨게임즈", "크래프톤"],
  },
  "food-beverage": {
    word: "식품회사",
    scope: "술과 사료 회사도 들어 있습니다.",
    elsewhere: ["케이티앤지", "동원산업", "CJ프레시웨이", "신세계푸드"],
  },
  "fashion-beauty": {
    word: "패션회사",
    scope: "섬유 회사도 들어 있고 화장품 회사는 없습니다.",
    elsewhere: ["영원무역", "미스토홀딩스", "신세계인터내셔날", "LG생활건강", "아모레퍼시픽"],
  },
  chemical: {
    word: "화학회사",
    scope: "화장품과 페인트, 비료 회사도 들어 있습니다.",
    elsewhere: ["SK이노베이션", "아모레퍼시픽", "한국콜마", "에이피알"],
  },
  energy: {
    word: "에너지·전력 회사",
    scope: "정유사와 도시가스, 폐기물 회사도 들어 있습니다.",
    elsewhere: ["E1", "SK가스", "GS칼텍스", "한국수력원자력"],
  },
  steel: {
    word: "철강회사",
    scope: "비철금속도 들어 있습니다.",
    elsewhere: ["포스코인터내셔널", "포스코퓨처엠", "포스코DX"],
    missing: "포스코는 상장사가 아니라서, 지주회사인 포스코홀딩스만 순위에 있습니다.",
  },
  "heavy-industry": {
    word: "조선·중공업 회사",
    scope: "철도차량 회사도 들어 있습니다.",
    focus: { label: "조선사", ksic: "311" },
    elsewhere: ["HD한국조선해양", "두산에너빌리티", "한화엔진"],
  },
  logistics: {
    word: "물류·해운·항공사",
    scope: "고속버스도 들어 있습니다.",
    focus: { label: "항공사", ksic: "511" },
    elsewhere: ["에어부산", "롯데렌탈"],
  },
  "media-entertainment": {
    word: "방송·엔터 회사",
    scope: "출판사와 음원 회사도 들어 있습니다.",
    elsewhere: ["케이티알파", "JYP Ent.", "와이지엔터테인먼트"],
  },
  "retail-commerce": {
    word: "유통회사",
    scope: "LPG 회사와 종합상사도 들어 있습니다.",
    focus: { label: "백화점과 마트", ksic: "471" },
    elsewhere: ["GS리테일", "BGF리테일", "신세계인터내셔날", "무신사", "컬리"],
  },
  telecom: {
    word: "통신사",
    scope: "카드 결제망과 알뜰폰 회사도 들어 있습니다.",
    elsewhere: ["케이티스카이라이프", "LG헬로비전", "케이티알파"],
  },
  "it-software": {
    word: "IT 기업",
    scope: "포털과 소프트웨어, 시스템 구축 회사입니다.",
    elsewhere: ["카카오페이", "포스코DX", "비바리퍼블리카"],
  },
  electronics: {
    word: "전자회사",
    scope: "전선 회사도 들어 있습니다.",
    elsewhere: ["SK하이닉스", "삼성전기", "LG이노텍", "LS전선"],
  },
  battery: {
    word: "2차전지 회사",
    scope: "소재와 부품 회사도 들어 있습니다.",
    elsewhere: ["에코프로", "LG화학", "SK이노베이션"],
  },
  "defense-aerospace": {
    word: "방산업체",
    scope: "위성과 발사체, 항공기 부품 회사도 들어 있습니다.",
    elsewhere: ["LIG디펜스앤에어로스페이스", "한화시스템", "현대로템", "풍산"],
  },
  education: {
    word: "교육회사",
    scope: "학원과 학습지, 직장인 교육 회사입니다.",
    elsewhere: ["비상교육", "메가스터디교육", "웅진씽크빅", "크레버스"],
  },
  "travel-leisure": {
    word: "카지노·리조트",
    scope: "호텔과 골프장 회사도 들어 있고, 여행사는 없습니다.",
    elsewhere: ["호텔신라", "하나투어", "모두투어"],
  },
  "consumer-goods": {
    word: "가구·소비재",
    scope: "KT&G만 담배 회사입니다.",
    focus: { label: "가구회사", ksic: "32" },
    elsewhere: ["한샘", "LG생활건강", "코웨이"],
  },
  manufacturing: {
    word: "제조업",
    subject: "전자·자동차 등을 뺀 제조업",
    elsewhere: ["삼성전자", "현대자동차", "LG화학"],
  },
  consulting: {
    word: "광고·서비스 회사",
    scope: "시험기관도 있습니다.",
    focus: { label: "광고회사", ksic: "713" },
    elsewhere: ["한전기술", "도화엔지니어링"],
  },
  finance: {
    word: "금융·지주회사",
    scope: "일반 지주회사도 들어 있습니다.",
    elsewhere: ["신한카드", "현대카드", "우리카드"],
  },
};
