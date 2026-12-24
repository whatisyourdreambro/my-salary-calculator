// src/data/companyAliases.ts
//
// 회사별 검색 표기 변형(별칭).
// name.ko / name.en 외에 사용자가 실제 검색창에 입력하는 변형 — 옛 사명,
// 영문↔한글 표기 차이, 줄임말 등. Search Console 키워드 데이터 기반.
// CompanyRepository가 회사 객체에 aliases로 주입하며, 검색 매칭·메타 키워드·
// JSON-LD alternateName·본문 노출에 함께 쓰인다.
// 화면에 내지 않을 표기는 파일 아래 companySearchAliases(검색 전용)에 둔다.

/** 회사 id → 검색 별칭 목록 */
export const companyAliases: Record<string, string[]> = {
  // ── 사명 변경: 옛 이름으로도 많이 검색됨 ──
  "sk-cc": ["SK C&C", "SK씨앤씨", "에스케이씨앤씨"],
  "ls-electric": ["LS일렉트릭", "엘에스일렉트릭", "LS산전"],
  hmm: ["에이치엠엠", "현대상선"],
  "hanwha-ocean": ["대우조선해양", "대우조선"],
  "dl-enc": ["디엘이앤씨", "DL E&C", "대림산업"],
  // 2026-08-30 중복 정본화: posco-holdings id 제거 → 별칭을 posco로 이관
  // (toss·ohou는 아래쪽 기존 키에 병합 — 중복 키 금지, 2026-08-16 etri 사건 참조)
  posco: ["포스코", "POSCO", "포스코 홀딩스"],
  "cj-oliveyoung": ["올리브영", "올영"],

  // ── 영문↔한글 표기 차이 ──
  lgensol: ["엘지에너지솔루션", "엘지엔솔", "LG엔솔", "LG에너지"],
  "lg-cns": ["엘지씨엔에스", "엘지CNS"],
  "hd-hyundai-heavy": ["현대중공업", "HD중공업", "에이치디현대중공업"],
  "korean-air": ["코리안에어", "KAL"],
  lgelectronics: ["엘지전자", "LG Electronics", "엘지 전자"],

  // ── 줄임말·통칭 ──
  "samsung-biologics": ["삼성바이오", "삼바"],
  "samsung-electronics": ["삼전"],
  // GSC "삼성메디슨 연봉" 쿼리(순위권·저CTR) 매칭 보강 — 표기 변형만, 추정 수치 아님
  "samsung-medison": ["메디슨", "삼성 메디슨"],

  // ── GSC Round 1 (2026-08-16, 3개월 전체 쿼리 데이터 기반) ──
  // 실제 유입 쿼리에 등장했으나 별칭 미등록이던 표기 변형
  // (etri는 기존 항목이 있어 아래쪽 원본에 병합 — 중복 키 금지)
  kai: ["카이", "한국항공우주산업", "한국항공우주"],
  "hl-mando": ["만도", "HL 만도"],
  "megazone-cloud": ["메가존", "메가존 클라우드"],
  "housing-finance": ["주금공", "한국주택금융공사"],
  "hyosung-tns": ["효성 TNS", "효성티앤에스"],
  dunamu: ["업비트"],
  cjcheiljedang: ["씨제이제일제당", "제일제당"],
  "hyundai-dept": ["현대백화점그룹", "현백"],
  celltrion: ["쎌트리온"],

  // ── 최상위 트래픽 회사 검색 변형 (전체 점검 2026-06, 핫 키워드 — 실제 검색어 기반) ──
  // "SK" 없이 "하이닉스 연봉", "현대차/현차 연봉", "배그 회사 연봉" 등 변형 검색 매칭 보강.
  "sk-hynix": ["하이닉스", "하닉", "에스케이하이닉스", "SK Hynix"],
  hyundai: ["현대차", "현차", "현대자동차"],
  kia: ["기아차", "기아자동차"],
  krafton: ["크래프톤", "배틀그라운드", "배그", "PUBG"],
  "lg-chem": ["엘지화학", "LG Chem"],

  // ── Search Console 노출 키워드 기반 추가 (2026-05) ──
  cosmax: ["Cosmax"],
  "wonik-ips": ["원익 IPS", "원익아이피에스", "Wonik IPS", "원익 아이피에스"],
  "kb-securities": ["케이비증권", "KB Securities", "KB 증권"],
  hanmi: ["Hanmi", "Hanmi Pharm", "한미약품그룹"],
  "kumho-petro": ["금호석화", "금호석유", "Kumho Petrochemical"],
  ohou: ["오늘의 집", "버킷플레이스", "Ohou", "Ohouse", "Bucketplace"],

  // ── GSC CTR 0% 회사 별칭 추가 (7차 점검, 노출은 받는데 클릭 0인 회사들) ──
  // CM-18 (2026-09-30): 별칭은 본문 '모두 같은 회사' 문장·meta keywords·JSON-LD alternateName 에 그대로 나간다 —
  // 다른 법인(SKC 솔믹스 = 현 SK엔펄스, SKC 코오롱 = 현 PI첨단소재)·직무명·검색어(…신입, …연봉계약직, 테슬라 어드바이저)는 뺀다.
  // SKC 동박(동박 사업은 별도 법인 SK넥실리스)·SKC 화학(공식명·통칭 아님)도 뺀다 — 검색 전용 목록 규칙(공식명·통칭만)도
  // 통과하지 못해 어디에도 두지 않는다 (CM-18 승인서 원문: 타 법인명은 어디에도 두지 않는다).
  skc: ["에스케이씨"],
  "sk-innovation": [
    "에스케이이노베이션",
    "SK Innovation",
    "SK이노",
    "SKI",
  ],
  "naver-cloud": [
    "네이버 클라우드",
    "NAVER Cloud",
    "NCloud",
    "NCP",
    "Naver Cloud Platform",
    "네이버클라우드플랫폼",
  ],
  // ── 글로벌 회사 한국어 표기 ──
  // (구 tesla_kr 키의 직무명 별칭 3종은 2026-08-30 tesla 로 병합 — tesla_kr id 는
  //  회사 데이터에 존재하지 않아 죽은 키였음. 중복/유령 키 금지, etri 사건 참조)
  tesla: [
    "Tesla",
    "테슬라코리아",
    "Tesla Korea",
    "테슬라 한국지사",
  ],
  amazon: ["Amazon", "아마존코리아", "Amazon Korea"],

  // ── 한국 IT 대표 회사 영문 표기 ──
  // 토스뱅크·토스증권(별도 회사 페이지 toss-bank·toss-securities), 쿠팡풀필먼트서비스·쿠팡로지스틱스서비스는 별도 법인 (CM-18)
  toss: ["Toss", "토스", "비바리퍼블리카"],
  coupang: ["Coupang"],

  // ── 사명 변경 (기존 등록 회사 — 새 사명으로도 검색됨) ──
  "lotte-data-comm": ["롯데이노베이트", "롯데정통"],
  // 2026-03-31 상호 변경. 공식 변경일·근거는 회사 데이터의 nameChange에 보존.
  "lig-nex1": ["LIG디펜스앤에어로스페이스", "엘아이지디펜스앤에어로스페이스 주식회사"],

  // ── Batch29~32 신규 회사 별칭 ──
  "db-hitek": ["동부하이텍", "디비하이텍"],
  skiet: ["SKIET", "에스케이아이이테크놀로지"],
  "ligachem-bio": ["레고켐바이오", "레고켐"],
  "ecopro-bm": ["에코프로BM", "에코프로비엠"],
  "shinhan-securities": ["신한금융투자", "신한금투"],
  "hana-securities": ["하나금융투자", "하나대투증권"],
  "hyundai-motor-securities": ["HMC투자증권"],
  "kb-insurance": ["LIG손해보험", "케이비손해보험"],
  "shinhan-life": ["신한생명", "오렌지라이프"],
  "kb-kookmin-card": ["국민카드", "KB카드"],
  "bc-card": ["비씨카드"],
  kamco: ["캠코", "KAMCO"],
  khug: ["HUG", "허그"],
  // GSC Round 1(2026-08-16): "에트리"/"에트 리" 한글 표기 쿼리 확인 → 병합
  etri: ["ETRI", "전자통신연구원", "에트리", "한국전자통신연구원"],
  kbs: ["한국방송공사", "케이비에스"],
  "gm-korea": ["GM코리아", "한국GM", "지엠코리아", "쉐보레"],
  "kepco-kps": ["케이피에스"],
  "kepco-engineering": ["한전기술", "KEPCO E&C"],
  "spc-samlip": ["삼립", "삼립식품"],
  "hyundai-autoever": ["오토에버"],
  "korea-east-west-power": ["동서발전"],
  "korea-south-east-power": ["남동발전"],
  "korea-southern-power": ["남부발전"],
  "korea-western-power": ["서부발전"],
  "korea-midland-power": ["중부발전"],
};

/**
 * 회사 id → 검색 전용 별칭 (NAVER-05 — 2026-09-26 배관, 2026-11-02 RL-03 재착지).
 * 사이트 검색(/salary-db)·메타 keywords 꼬리·JSON-LD alternateName 전용 — 화면에는 절대 렌더하지 않는다.
 * (위 companyAliases 는 CompanyNarrative 본문 문장(Display2Ad 와 InArticleAd 사이)과 지역 페이지 대표 기업
 *  매칭에도 쓰이지만 이 목록은 아니다 — 본문 문장이 길어지면 InArticleAd 가 밀린다.) CompanyRepository 가
 *  회사 객체에 searchAliases 로 주입한다.
 * 규칙: 실제 공식명·통칭만(키워드 나열 금지) · 회사 id 는 CompanyRepository 실존 · 중복 키 금지
 * (2026-08-16 etri 사건) · 회사명(name.ko·name.en)·위 companyAliases·다른 회사 이름과 같은 표기 금지 ·
 * 키는 항상 따옴표로 쓴다 — scripts/dart-etl.mjs 별칭 정규식이 따옴표 친 키만 읽는다(companyAliases.test 가드).
 * 항목을 바꾼 회사 id 는 회사 판독 비교에서 별칭 공변량으로 빠진다(docs/analytics-measurement.md L10' 절 ②).
 */
export const companySearchAliases: Record<string, string[]> = {
  // ── W3-F (2026-09-26 준비, 2026-11-02 재착지): 운영자 네이버 검색어 보고 기반 — 회사명과 다른 공식명·통칭만 ──
  // KOTRA 국문 공식 명칭(대한무역투자진흥공사법)과 한글 통칭. 제목의 '코트라'(titleName, B34)와 같은 표기를 검색·keywords·
  // alternateName 쪽에도 싣는다. 화면 별칭(aliases)은 계속 두지 않는다 — 본문 문단이 생기면 InArticleAd 위 줄이 는다.
  "kotra": ["코트라", "대한무역투자진흥공사"],
  // 삼정KPMG 의 법인명
  "kpmg-korea": ["삼정회계법인"],

  // ── R6-09 사명 변경 (2026-09-27 준비, 2026-11-02 재착지): 사이트 회사명은 그대로 두고 새 사명·옛 사명으로도 찾게 한다 ──
  // 공식 공시·회사 발표로 확인한 실제 사명만 (10월 확인, 2026-11-02 주요 보도로 다시 확인):
  // LIG넥스원 → 2026-03-31 제24기 정기주총에서 엘아이지디펜스앤에어로스페이스로 변경, 약칭 LIG D&A (뉴시스 2026-04-03).
  //   새 상장명 LIG디펜스앤에어로스페이스와 국문 법인명은 이미 위 화면 별칭이라 겹치지 않게 약칭만 둔다.
  "lig-nex1": ["LIG D&A"],
  // HDC현대산업개발 → 2026-03-26 제8기 정기주총에서 아이파크현대산업개발(IPARK현대산업개발)로 변경
  //   (KIND 2025 사업보고서 정관 변경 안건, DART 공시 회사명 IPARK현대산업개발, 한국경제·뉴데일리 보도)
  "hdc-hyundai": ["IPARK현대산업개발", "아이파크현대산업개발"],
  // 엔씨소프트 → 2026-03-26 제29기 정기주총에서 주식회사 엔씨로 변경 (회사 발표 about.ncsoft.com, SBS Biz 보도)
  "ncsoft": ["엔씨"],
  // 한글과컴퓨터 → 2026-07-02 주주총회에서 한컴으로 변경, 7/24 종목명 변경 완료 (디지털데일리 2026-07-24 보도)
  "hancom": ["한컴"],
  // SBI저축은행 → 2026-11-01 교보SBI저축은행으로 변경 (CEO스코어데일리 보도)
  "sbi-savings-bank": ["교보SBI저축은행"],
  // 도로교통공단 → 2024-07-31 한국도로교통공단으로 변경 (경북매일 보도)
  "koroad": ["한국도로교통공단"],
  // 두산에너빌리티의 옛 사명 — 2022-03-29 정기주총에서 두산중공업에서 변경 (KIND 두산에너빌리티 사업보고서)
  "doosan-enerbility": ["두산중공업"],

  // ── B3 (2026-10-06 준비, 2026-11-02 재착지): GSC 3개월 쿼리에 회사명 대신 이 표기로 들어온 검색어 ──
  // (모두 노출 1~2회라 근거가 약하다 — 표기 매칭만. 근거와 관찰 칸은 docs/gsc-sniping-log.md 의 RL-03 절)
  // GC녹십자 — GC 브랜드 이전부터 쓰던 회사명·통칭
  "gc-greencross": ["녹십자"],
  // HD현대오일뱅크 — 2023년 HD 사명 변경 전 이름
  "hd-hyundai-oilbank": ["현대오일뱅크"],
  // 한국전자기술연구원 — 영문 약칭(영문명 Korea Electronics Technology Institute)
  "keti": ["KETI"],
  // 롯데칠성음료 — 통칭(줄임 이름)
  "lotte-chilsung": ["롯데칠성"],

  // ── N2-data-08 2단계 (2026-11-18 준비, 운영자 승인 C-3): 회사명 정정 묶음의 검색 전용 통칭 ──
  // 롯데글로벌로지스의 택배 서비스 브랜드(바이라인네트워크 2024-12-09 '롯데택배 약속배송' 등 보도). 회사명은 정정 커밋이 따로 바꾼다.
  "lotte-global-logistics": ["롯데택배"],

  // ── 2026-12-25 (COMPANY-26): 사이트 회사명은 그대로 두고 새 사명·실제 사명으로도 찾게 한다 ──
  // DGB금융지주 → 2025-03-26 정기 주주총회에서 iM금융지주로 변경 (https://mobile.newsis.com/view/NISX20250326_0003114445)
  "dgb-financial": ["iM금융지주", "아이엠금융지주"],
  // HD현대인프라코어 → 2026-01-01 HD현대건설기계와 합쳐 HD건설기계 (https://biz.sbs.co.kr/amp/article/20000282241)
  "hd-hyundai-infracore": ["HD건설기계"],
  // 상장사 정식 이름은 HD현대에너지솔루션
  "hyundai-lifeway": ["HD현대에너지솔루션"],
};
