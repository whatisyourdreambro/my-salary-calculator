// 공시 평균연봉을 사업보고서 '직원 등의 현황' 합계 줄의 1인평균으로 바로잡아 화면의 금액이 달라진 회사 쪽(2026-12-27)
// 왜: 전자공시 API 는 부문·성별 줄만 줘서 우리가 인원으로 묶어 왔는데, 회사가 적은 공식 합계와 다른 곳이 있었다(scripts/dart-filing-totals.py 로 원문과 대조).
//     크게 달라진 곳은 키움증권 1억 4,300만 → 1억 6,600만원, GS리테일 6,700만 → 7,700만원, 두산로보틱스 7,200만 → 6,800만원 등이다.
// 이 목록의 쪽만 수정일을 그날로 올린다(src/lib/pageModified.ts) — 값이 그대로인 회사의 날짜는 움직이지 않는다. 다음에 고칠 때는 그날의 목록을 새로 만든다.
export const COMPANY_AVERAGE_CORRECTED_IDS: ReadonlySet<string> = new Set([
  "cjcheiljedang", "kb-securities", "kolon-industry", "soulbrain", // 평균 근속만 바뀐 네 곳
  "amorepacific", "asiana", "bnk-financial", "cheil-worldwide", "com2us", "cuckoo", "daangn", "daesang", "daewoong", "dongkuk-steel",
  "doosan-bobcat", "doosan-robotics", "douzone", "gs-retail", "hanwha-general-ins", "hanwha-securities", "hd-hyundai",
  "hd-hyundai-infracore", "hyosung-tnc", "hyundai-card", "jb-financial", "jeju-air", "jyp", "jyp-entertainment", "kakao-mobility", "kb-financial",
  "kbank", "kiwoom", "kolmar", "kolmar-bnh", "korea-investment", "kt-skylife", "lf", "lg-hnh", "lg-innotek",
  "lock-lock", "lotte-card", "lotte-construction", "lotte-insurance", "lotte-shopping", "lotte-wellfood", "mirae-asset-life", "nano-materials",
  "nhn", "oci", "orion", "pearlabyss", "samsung-card", "samsung-heavy", "sbs", "seegene", "shinhan-securities",
  "shinsegae-inc", "sk-square", "sm-ent", "sm-entertainment", "snt-motiv", "socar", "sungeel-hitech", "thepinkfong-company", "visang-education",
  "webzen", "woori-card", "yg-entertainment",
]);

/** 회사 쪽은 그대로이고 위젯(/widget/company)의 금액만 달라진 곳 — 쪽은 손으로 적은 값(알리오·원문)이나 다른 주소를 쓴다 */
const WIDGET_ONLY: ReadonlySet<string> = new Set(["daangn-market", "hd-hyundai-heavy", "kangwon-land", "korea-southern-power", "lf-corp", "orion-corp"]);
export const COMPANY_AVERAGE_CORRECTED_ON = "2026-12-27";
/** 위젯의 갱신일을 그날로 적을 회사 */
export const isCompanyAverageCorrected = (id: string): boolean => WIDGET_ONLY.has(id) || COMPANY_AVERAGE_CORRECTED_IDS.has(id);
