// 기관별 연봉 쪽 164곳을 사람들이 부르는 다른 이름 (2027-01-02). 서버에서만 쓴다(검색 목록은 searchIndex.generated.json 으로 나간다).
//   called  널리 쓰는 줄임말 — 제목(60자 안일 때)과 첫 문장에 괄호로 한 번 적고 검색에도 싣는다("경북대병원"·"산단공")
//   search  검색에만 쓰는 말 — 옛 이름과 그 기관을 떠올리고 치는 말. 화면에는 적지 않는다
// 영문 머리글자(KOTI·KISTEP)는 주소(slug)와 같아 여기에 적지 않는다(publicInstitutionAliases 가 더한다).
export interface InstitutionNickname {
  called?: string;
  search?: string;
}

export const INSTITUTION_NICKNAMES: Readonly<Record<string, InstitutionNickname>> = {
  knuh: { called: "경북대병원" },
  pnuh: { called: "부산대병원" },
  "chungnam-nuh": { called: "충남대병원" },
  "chonnam-nuh": { called: "전남대병원" },
  cbnuh: { called: "충북대병원" },
  gnuh: { called: "경상국립대병원", search: "경상대병원" },
  jejunuh: { called: "제주대병원" },
  kwnuh: { called: "강원대병원" },
  kicox: { called: "산단공" },
  lx: { called: "LX", search: "LX공사|지적공사|대한지적공사" },
  kosmes: { called: "중진공" },
  semas: { called: "소진공" },
  kinfa: { called: "서금원" },
  hrdkorea: { called: "산인공" },
  kosha: { search: "안전보건공단|산업안전공단" },
  koreg: { called: "신보중앙회" },
  kofic: { called: "영진위" },
  kocca: { called: "콘진원" },
  kised: { called: "창진원" },
  dtaq: { called: "기품원" },
  ekape: { called: "축평원" },
  bohun: { called: "보훈공단", search: "보훈병원|중앙보훈병원" },
  redcross: { called: "적십자", search: "적십자사" },
  kirams: { search: "원자력병원" },
  kice: { search: "평가원" },
  reb: { search: "한국감정원|감정원" },
  kr: { search: "한국철도시설공단|철도시설공단" },
  knps: { search: "국립공원관리공단" },
  sh: { called: "SH", search: "SH공사" },
  gh: { called: "GH", search: "GH공사|경기도시공사" },
  ih: { called: "iH", search: "iH공사|인천도시개발공사" },
  "seoul-metro": { called: "서교공", search: "서울지하철|서울메트로" },
  humetro: { search: "부산지하철" },
  ictr: { search: "인천지하철" },
  dtro: { search: "대구지하철|대구도시철도공사" },
  djtc: { search: "대전지하철|대전도시철도공사" },
  grtc: { search: "광주지하철|광주도시철도공사" },
};
