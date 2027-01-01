// 어느 쪽에 어느 그림을 쓸지 — 회사는 하는 일(사업)로, 직업은 도구나 일터로 고른다. 회사 상표나 제품은 그리지 않는다(2027-01-01).
// 여기에는 이름만 있다. 그림 주소는 stills.ts(서버)와 moves.ts(나중에 받는 조각)가 안다.
import type { ArtName } from "./names";
import { ART_NAMES } from "./names";

/** 표준 업종(industryTaxonomy) → 그림 */
const INDUSTRY: Record<string, ArtName> = {
  "it-software": "laptop", game: "gamepad", bank: "bank", securities: "chart", insurance: "umbrella", "card-finance": "cards", finance: "safe",
  fintech: "phone", semiconductor: "chip", electronics: "washer", automotive: "car", battery: "battery", "pharma-bio": "capsule",
  healthcare: "stethoscope", construction: "crane", "heavy-industry": "ship", chemical: "flask", steel: "steel", energy: "plug",
  "retail-commerce": "bag", "food-beverage": "noodles", logistics: "truck", telecom: "satellite", "media-entertainment": "clapper",
  consulting: "briefcase", legal: "gavel", education: "gradcap", "fashion-beauty": "tshirt", "consumer-goods": "parcel", mobility: "car",
  "travel-leisure": "suitcase", "defense-aerospace": "rocket", manufacturing: "gear", public: "gov", etc: "company",
};

/** 회사 자료의 업종 원문이 더 자세할 때 */
const DETAIL: Record<string, ArtName> = {
  "Auto Parts": "gear", "Auto Parts / Machine Tools": "gear", "Auto Parts / Transmission": "gear", "Mobility / Platform": "map",
  Display: "display", "Display Equipment": "display", "Semiconductor Equipment": "wafer", "Semiconductor Materials": "wafer", "Semiconductor / AI": "chip",
  "Cable / Wire": "cable", "Electronic Components": "chip", "R&D / Electronics": "microscope", "Consumer Electronics": "phone",
  "Battery Materials": "flask", "EV Battery": "battery", "Chemical / Solar": "solar",
  Biotech: "dna", Bio: "dna", "Bio / Pharma": "dna", "Bio/Pharma": "dna", "Diagnostics / Biotech": "microscope", "Biotech / Medical Aesthetics": "cosmetics",
  "Medical Device": "stethoscope", "Medical Device / Dental": "tooth", "Heavy Equipment": "excavator",
  "Construction / Trade": "crane", "Real Estate / Housing": "house", "Construction Materials / Chemical": "blocks",
  "Energy / Nuclear": "atom", "R&D / Nuclear": "atom", "Utilities / Water": "tap", "Solar Energy": "solar", "Solar / EV Charging": "solar",
  "Energy / Public": "pylon", "Energy/Gas": "burner", "Energy/Refinery": "barrel", "Oil & Refining": "barrel", "Energy / Chemical": "barrel", Environment: "plant",
  "E-commerce": "parcel", "E-commerce / Cloud": "parcel", Commerce: "tshirt", "Convenience / Retail": "shop", "Retail / Convenience": "shop",
  "Home Shopping": "display", "Home Shopping / Commerce": "display", Trading: "ship", "Trading/Services": "globe", Beverage: "cup", "Food & Beverage": "cup",
  "Food Distribution": "truck", "Food Service": "noodles", Airline: "plane", "Postal / Logistics": "parcel", "Transportation / Infrastructure": "car",
  "AI / Telecom Research": "robot", "Advertising / Marketing": "megaphone", Entertainment: "mic", "Entertainment / K-pop": "mic",
  "Broadcasting / Media": "mic", "News Broadcasting": "newspaper", "Satellite Broadcasting": "satellite", "Media/Cable": "satellite",
  Cloud: "cloud", "Cloud / AI": "cloud", "Cloud MSP": "cloud", "IT / Cloud": "server", "IT Services": "server", "IT/DX": "server", "AI Research / LLM": "robot",
  "AI / Robotics / AR": "robot", "AI Research / Consumer Electronics": "robot", AdTech: "megaphone", PropTech: "house", "Social Media / VR": "chat",
  Cosmetics: "cosmetics", "Cosmetics ODM": "cosmetics", "Cosmetics ODM / Pharmaceutical": "cosmetics", "Health / Beauty Retail": "cosmetics",
  "Home Furnishing": "sofa", Hospitality: "bell", Aerospace: "plane", "R&D / Aerospace": "rocket", "Agricultural Machinery": "tractor",
  "Automation / Equipment": "robotarm", "R&D": "microscope", "Research / Public": "microscope", "Public Health / Insurance": "heart", "Agriculture / Public": "plant",
  "Development Aid": "globe", "Labor / Public": "hardhat", "Life Insurance": "umbrella", "Public Finance": "safe", "Management Consulting": "briefcase",
};

/** 업종 이름만으로는 다른 것이 떠오르는 회사 */
const COMPANY: Record<string, ArtName> = {
  "samsung-electronics": "chip", "sk-hynix": "hbm", lgelectronics: "washer", "sk-siltron": "wafer", "hankook-tire": "tire", skc: "battery",
  "hyundai-rotem": "train", "hanwha-aerospace": "rocket", korail: "train", "korean-air": "plane", hmm: "ship", "incheon-airport": "plane", "korea-airports": "plane",
  kepco: "pylon", kogas: "burner", "s-oil": "barrel", "gs-caltex": "barrel", "doosan-enerbility": "atom", "ls-electric": "plug", "doosan-bobcat": "excavator",
  "hd-hyundai-electric": "pylon", "hyosung-heavy": "pylon", "hd-hyundai": "ship", kakao: "chat", "line-plus": "chat", "sendbird": "chat", "hyperconnect": "chat",
  woowabros: "scooter", yanolja: "suitcase", yeogi: "suitcase", socar: "car", ohou: "sofa", kurly: "parcel", daangn: "bag", "naver-webtoon": "image", ridi: "newspaper", afreecatv: "display",
  ahnlab: "shield", "hyundai-autoever": "car", emart: "cart", "lotte-mart": "cart", "ssg-dot-com": "cart", coway: "tap", "lg-hnh": "cosmetics", ktg: "parcel",
  orion: "cookie", "lotte-wellfood": "cookie", "haitai-confectionery": "cookie", binggrae: "milk", "maeil-dairy": "milk", "namyang-dairy": "milk", "spc-samlip": "bread",
  hitejinro: "cup", "dongsuh-foods": "cup", "kolmar-bnh": "capsule", "samsung-fire": "umbrella", "mirae-asset": "chart", "hyundai-capital": "cards", "shinhan-card": "cards",
  dunamu: "chart", bithumb: "chart", kakaobank: "phone", hira: "clipboard", nhis: "heart", nps: "piggy", komsco: "stamp", koroad: "car", kspo: "podium",
  "korea-racing-authority": "podium", "cj-enm": "clapper", hybe: "mic", "korea-zinc": "steel", "hanwha-solutions": "solar", oci: "solar", "asan-medical-center": "stethoscope",
};

type CompanyLike = { id?: string; industry?: string; industryId?: string };

export function companyArt({ id, industry, industryId }: CompanyLike): ArtName {
  return (id && COMPANY[id]) || (industry && DETAIL[industry]) || (industryId && INDUSTRY[industryId]) || "company";
}

export const industryArt = (industryId: string | undefined): ArtName => (industryId && INDUSTRY[industryId]) || "company";

/** 주요 직업 50개(jobsData) */
const JOB: Record<string, ArtName> = {
  nurse: "stethoscope", doctor: "stethoscope", dentist: "tooth", pharmacist: "capsule", "oriental-medicine-doctor": "plant", "physical-therapist": "heart",
  radiographer: "microscope", veterinarian: "dog", "care-worker": "heart", "civil-servant-9": "gov", "civil-servant-7": "gov", "civil-servant-5": "gov",
  firefighter: "firehelmet", "police-officer": "policecap", soldier: "armyhelmet", "military-civilian": "armyhelmet", prosecutor: "scales", judge: "gavel",
  "elementary-teacher": "blackboard", "secondary-teacher": "blackboard", "kindergarten-teacher": "blocks", "childcare-teacher": "blocks", professor: "gradcap",
  "software-engineer": "laptop", "frontend-developer": "laptop", "backend-developer": "server", "data-scientist": "chart", "ai-engineer": "robot",
  "devops-engineer": "cloud", "ux-ui-designer": "image", "game-developer": "gamepad", "investment-banker": "bank", "fund-manager": "chart", cpa: "calculator",
  "tax-accountant": "receipt", banker: "bank", actuary: "umbrella", lawyer: "scales", "patent-attorney": "stamp", "real-estate-agent": "house",
  "semiconductor-engineer": "chip", "mechanical-engineer": "gear", "electrical-engineer": "plug", "civil-engineer": "crane", "chemical-engineer": "flask",
  "automotive-engineer": "car", architect: "ruler", "safety-engineer": "hardhat", marketer: "megaphone", "management-consultant": "briefcase",
  "flight-attendant": "suitcase", pilot: "plane", "hr-specialist": "clipboard", journalist: "newspaper", "producer-director": "clapper", "game-designer": "gamepad",
  "biotech-researcher": "dna", "clinical-researcher": "microscope", "nutritionist-dietitian": "noodles", "social-worker": "heart", counselor: "chat", "logistics-manager": "truck",
};

/** 직업 묶음(분류 이름) → 그림. 주요 직업의 분류와 재직자 조사(워크피디아)의 분류를 함께 받는다 */
const JOB_GROUP: readonly (readonly [RegExp, ArtName])[] = [
  [/IT|개발|정보통신|컴퓨터/, "laptop"], [/의료|보건|간호/, "stethoscope"], [/공무원|공공/, "gov"], [/군인|소방|경찰|사회복지|교육|법률/, "gradcap"],
  [/금융|보험/, "bank"], [/바이오|연구/, "microscope"], [/공학|제조|기계|금속|재료/, "gear"], [/건설|채굴|건축/, "crane"], [/전기|전자/, "plug"],
  [/화학|환경/, "flask"], [/섬유|의복/, "tshirt"], [/식품/, "noodles"], [/인쇄|목재|공예/, "tools"], [/운전|운송/, "truck"], [/음식|요리/, "noodles"],
  [/미디어|예술|디자인|방송|창작/, "clapper"], [/영업|판매/, "shop"], [/미용|여행|숙박|스포츠/, "bell"], [/경비|청소/, "shield"], [/농림|어업|농업/, "tractor"],
  [/경영|사무|관리/, "briefcase"],
];

export function jobArt(slug: string, group?: string): ArtName {
  return JOB[slug] || (group && (JOB_GROUP.find(([words]) => words.test(group)) || [])[1]) || "briefcase";
}

/** 시험용 — 표에 적은 이름이 모두 있는 그림인지 */
export const ART_TABLES = { INDUSTRY, DETAIL, COMPANY, JOB, JOB_GROUP: Object.fromEntries(JOB_GROUP.map(([words, name]) => [words.source, name])) };
export const isArtName = (name: string): name is ArtName => (ART_NAMES as readonly string[]).includes(name);
