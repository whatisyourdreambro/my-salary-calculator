// 마지막 광고 아래에 급여 사실(below.ts)을 싣는 회사 — 이름만 따로 둔다. 쪽 수정일(src/lib/pageModified.ts)은 글 전체를 읽지 않고 이 목록만 읽는다.
// below01~06.ts 와 같은 집합인지는 y27CompanyPayNotes.test.ts 가 본다.
export const COMPANY_PAY_BELOW_IDS: ReadonlySet<string> = new Set([
  "lg-display", "lg-innotek", "lnf", "posco-future-m", "sk-siltron", "db-hitek", "samsung-research", "samsung-sds", "sk-square", "sk-energy",
  "sk-innovation", "s-oil", "gs-caltex", "lotte-chemical", "hanwha-ocean", "hanwha-aerospace", "hanwha-systems", "hyundai-rotem", "lig-nex1",
  "doosan-enerbility", "doosan-bobcat", "hd-hyundai", "hd-hyundai-electric", "ls-electric", "hyundai-steel", "posco", "gm-korea", "hyundai-transys",
  "hanon-system", "hl-mando", "oci", "kumho-petro", "kcc", "hanssem", "korea-zinc", "hanwha-solutions", "spc-samlip", "hyundai-greenfood",
  "starbucks-korea", "gs-retail", "cj-logistics", "hanjin", "kakao", "naver-cloud", "woowabros", "ohou", "toss", "coupang", "nexon", "krafton",
  "smilegate", "douzone", "kt-cloud", "amazon", "tesla", "kakaobank", "kolmar-bnh", "kolmar", "cosmax", "amorepacific", "lg-hnh", "huons",
  "daewoong", "dentium", "jwpharm", "dongkook-pharm", "korea-pharma", "gc-greencross", "kwangdong-pharm", "celltrion", "kaia-space", "keti",
  "korea-env-corp", "kepco-kps", "korea-western-power", "kotra", "severance-hospital", "goryeo-university-hospital", "bae-kim-lee", "yulchon", "fnh",
  "hyundai-motor-securities", "mirae-asset", "samsung-card",
]);
