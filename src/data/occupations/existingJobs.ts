// 종전 직업 쪽(src/data/jobsData.ts 의 62개) ↔ 워크피디아 직업 코드.
// 순위표와 '비슷한 직업'에서 종전 쪽으로 가는 링크, 종전 쪽에서 가까운 새 쪽을 고르는 데 쓴다. 서버 전용.

/**
 * 하는 일이 같은 직업 — 순위표의 그 줄이 종전 쪽으로 이어진다. 첫 코드가 대표(비슷한 연봉을 고를 때 쓰는 중위)다.
 * 이름만 비슷하거나 다른 직업의 값을 빌려 쓰는 쪽은 넣지 않는다(투자은행원 ↔ 투자분석가, 보험계리사 ↔ 금융상품개발원 등은 아래 NEAR).
 */
export const EXISTING_JOB_CODES: Readonly<Record<string, readonly string[]>> = {
  nurse: ["K000007494"],
  doctor: ["K000001133", "K000007504"], // 전문의사 · 일반의사
  dentist: ["K000007472"],
  pharmacist: ["K000000993"],
  "oriental-medicine-doctor": ["K000007542"],
  "physical-therapist": ["K000007501"],
  radiographer: ["K000001017"],
  veterinarian: ["K000001011"],
  "care-worker": ["K000000850"],
  firefighter: ["K000007495"],
  "police-officer": ["K000007521"],
  prosecutor: ["K000007573"],
  judge: ["K000007527"],
  "elementary-teacher": ["K000007558"],
  "secondary-teacher": ["K000001065"],
  "kindergarten-teacher": ["K000007530"],
  "childcare-teacher": ["K000007502"],
  professor: ["K000000906"],
  "software-engineer": ["K000001176", "K000000853"], // 응용 · 시스템 소프트웨어 개발자
  "frontend-developer": ["K000001106"], // 웹개발자
  "ux-ui-designer": ["K000000890"],
  "fund-manager": ["K000000987"],
  cpa: ["K000007449"],
  "tax-accountant": ["K000007525"],
  banker: ["K000001136"],
  lawyer: ["K000007482"],
  "patent-attorney": ["K000007470"],
  "real-estate-agent": ["K000007536"],
  "semiconductor-engineer": ["K000001184"],
  "electrical-engineer": ["K000000826"],
  "civil-engineer": ["K000001073"],
  "chemical-engineer": ["K000000865"],
  "automotive-engineer": ["K000001185"],
  architect: ["K000001014"],
  marketer: ["K000001069"],
  "management-consultant": ["K000000944"],
  "flight-attendant": ["K000007506"],
  pilot: ["K000007552"],
  "hr-specialist": ["K000001196"],
  journalist: ["K000000937", "K000001222", "K000000966"], // 신문 · 방송 · 잡지 기자
  "producer-director": ["K000001138"],
  "biotech-researcher": ["K000001140"],
  "nutritionist-dietitian": ["K000001144"],
  "social-worker": ["K000000857"],
  counselor: ["K000001049"],
  "logistics-manager": ["K000000843"],
};

/** 순위표의 줄만 이어 주는 직업 — 그 쪽의 금액은 다른 사람들의 값이라 '중위 ○○만원' 을 달아 권하지 않는다(일반행정공무원 5,900만원은 9급만의 값이 아니다) */
export const EXISTING_JOB_ROW_LINKS: Readonly<Record<string, string>> = {
  K000000995: "civil-servant-9", // 일반행정공무원(조세, 관세, 병무 제외)
};

/**
 * 같은 물음에 더 정확히 답하는 쪽이 따로 있는 직업 — 쪽을 만들지 않고, 순위표의 줄은 그 쪽으로 잇는다 (2027-01-01).
 * 교장·교감은 봉급표와 수당규정으로 셈하는 /teacher-pay/principal 이 '교장 연봉'과 '교장 월급'을 함께 답한다(조사는 30명에게 물은 값이다).
 */
export const ANSWERED_ELSEWHERE: Readonly<Record<string, string>> = {
  K000000838: "/teacher-pay/principal", // 초·중·고등학교 교장 및 교감
};

/** 같은 이름의 직업이 조사에 없거나 새 쪽이 따로 있는 종전 쪽 — 가까운 새 쪽을 고를 때만 쓰는 이웃 직업 */
export const EXISTING_JOB_NEAR: Readonly<Record<string, string>> = {
  "civil-servant-9": "K000000995",
  "civil-servant-7": "K000000995",
  "civil-servant-5": "K000000995",
  soldier: "K000007508", // 부사관 — 새 쪽이 있다
  "military-civilian": "K000007508",
  "backend-developer": "K000001176",
  "data-scientist": "K000001080", // 데이터분석가 — 새 쪽이 있다
  "ai-engineer": "K000001176",
  "devops-engineer": "K000001132", // 정보 시스템 운영자 — 새 쪽이 있다
  "game-developer": "K000007580", // 게임프로그래머 — 새 쪽이 있다
  "game-designer": "K000007580",
  "investment-banker": "K000001179", // 투자분석가
  actuary: "K000001163", // 금융상품개발원
  "mechanical-engineer": "K000000870", // 플랜트기계공학기술자
  "safety-engineer": "K000000835", // 산업안전원 — 새 쪽이 있다
  "clinical-researcher": "K000000998", // 의약품공학기술자 및 연구원 — 새 쪽이 있다
};
