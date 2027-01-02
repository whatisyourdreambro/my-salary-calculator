// 어느 쪽에 어느 그림을 쓸지 — 회사는 하는 일(사업)로, 직업은 도구나 일터로 고른다. 회사 상표나 제품은 그리지 않는다(2027-01-01).
// 여기에는 이름만 있다. 그림 주소는 stills.ts(서버)와 moves.ts(나중에 받는 조각)가 안다.
import type { ArtName } from "./names";
import { ART_NAMES } from "./names";
import { normalizeIndustry } from "@/lib/salary-data/industryTaxonomy";

/** 표준 업종(industryTaxonomy) → 그림 */
const INDUSTRY: Record<string, ArtName> = {
  "it-software": "laptop", game: "gamepad", bank: "bank", securities: "chart", insurance: "umbrella", "card-finance": "cards", finance: "safe",
  fintech: "phone", semiconductor: "chip", electronics: "washer", automotive: "car", battery: "battery", "pharma-bio": "capsule",
  healthcare: "stethoscope", construction: "crane", "heavy-industry": "ship", chemical: "flask", steel: "steel", energy: "plug",
  "retail-commerce": "bag", "food-beverage": "noodles", logistics: "truck", telecom: "satellite", "media-entertainment": "clapper",
  consulting: "briefcase", legal: "scales", education: "gradcap", "fashion-beauty": "tshirt", "consumer-goods": "parcel", mobility: "car",
  "travel-leisure": "suitcase", "defense-aerospace": "shield", manufacturing: "gear", public: "gov", etc: "company",
};

/** 회사 자료의 업종 원문이 더 자세할 때 */
const DETAIL: Record<string, ArtName> = {
  "Auto Parts": "gear", "Auto Parts / Machine Tools": "gear", "Auto Parts / Transmission": "gear", "Mobility / Platform": "map",
  Display: "display", "Display Equipment": "display", "Semiconductor Equipment": "wafer", "Semiconductor Materials": "wafer", "Semiconductor / AI": "chip",
  "Cable / Wire": "cable", "Electronic Components": "chip", "R&D / Electronics": "microscope", "Consumer Electronics": "phone",
  "Battery Materials": "battery", "EV Battery": "battery", "Chemical / Solar": "solar",
  Biotech: "dna", Bio: "dna", "Bio / Pharma": "dna", "Bio/Pharma": "dna", "Diagnostics / Biotech": "microscope", "Biotech / Medical Aesthetics": "cosmetics",
  "Medical Device": "stethoscope", "Medical Device / Dental": "tooth", "Heavy Equipment": "excavator",
  "Construction / Trade": "crane", "Real Estate / Housing": "house", "Construction Materials / Chemical": "blocks",
  "Energy / Nuclear": "atom", "R&D / Nuclear": "atom", "Utilities / Water": "tap", "Solar Energy": "solar", "Solar / EV Charging": "solar",
  "Energy / Public": "pylon", "Energy/Gas": "burner", "Energy/Refinery": "barrel", "Oil & Refining": "barrel", "Energy / Chemical": "barrel", "Energy / Hydrogen": "battery", Environment: "plant",
  "E-commerce": "parcel", "E-commerce / Cloud": "parcel", Commerce: "tshirt", "Convenience / Retail": "shop", "Retail / Convenience": "shop",
  "Home Shopping": "parcel", "Home Shopping / Commerce": "parcel", Trading: "globe", "Trading/Services": "globe", Beverage: "cup", "Food & Beverage": "cup",
  "Food Distribution": "truck", "Food Service": "chef", Airline: "plane", "Postal / Logistics": "parcel", "Transportation / Infrastructure": "car",
  "AI / Telecom Research": "robot", "Advertising / Marketing": "megaphone", Entertainment: "mic", "Entertainment / K-pop": "mic",
  "Broadcasting / Media": "clapper", "News Broadcasting": "newspaper", "Satellite Broadcasting": "satellite", "Media/Cable": "display",
  Cloud: "cloud", "Cloud / AI": "cloud", "Cloud MSP": "cloud", "IT / Cloud": "server", "IT Services": "server", "IT/DX": "server", "IT Consulting": "briefcase", "AI Research / LLM": "robot",
  "AI / Robotics / AR": "robot", "AI Research / Consumer Electronics": "robot", AdTech: "megaphone", PropTech: "house", "Social Media / VR": "chat",
  Cosmetics: "cosmetics", "Cosmetics ODM": "cosmetics", "Cosmetics ODM / Pharmaceutical": "cosmetics", "Health / Beauty Retail": "cosmetics",
  "Home Furnishing": "sofa", Hospitality: "bell", Aerospace: "plane", "R&D / Aerospace": "rocket", "Defense / IT": "satellite", "Agricultural Machinery": "tractor",
  "Automation / Equipment": "robotarm", "R&D": "microscope", "Research / Public": "microscope", "Public Health / Insurance": "heart", "Agriculture / Public": "tractor",
  "Development Aid": "globe", "Trade / Investment": "globe", "Labor / Public": "hardhat", "Life Insurance": "umbrella", "Investment Holding": "chart", Holding: "company",
  "Credit Rating / Financial Data": "magnifier", "Data / Finance": "magnifier", "Internet Banking": "phone", "Management Consulting": "briefcase",
};

/** 업종 이름만으로는 다른 것이 떠오르는 회사 */
const COMPANY: Record<string, ArtName> = {
  "samsung-electronics": "chip", "sk-hynix": "hbm", lgelectronics: "washer", "sk-siltron": "wafer", "hankook-tire": "tire", skc: "battery",
  "hyundai-rotem": "train", "hanwha-aerospace": "rocket", "lig-nex1": "satellite", "snt-motiv": "gear", korail: "train", "korean-air": "plane", hmm: "ship", "incheon-airport": "plane", "korea-airports": "plane",
  kepco: "pylon", kogas: "burner", "s-oil": "barrel", "gs-caltex": "barrel", "doosan-enerbility": "atom", "ls-electric": "plug", "doosan-bobcat": "excavator", kdhc: "burner",
  "hd-hyundai-electric": "pylon", "hyosung-heavy": "pylon", "hd-hyundai": "ship", kakao: "chat", "line-plus": "chat", sendbird: "chat", hyperconnect: "chat",
  woowabros: "scooter", yanolja: "suitcase", yeogi: "suitcase", socar: "car", ohou: "sofa", kurly: "parcel", daangn: "bag", "naver-webtoon": "palette", ridi: "gradcap", afreecatv: "camera",
  ahnlab: "shield", "hyundai-autoever": "car", emart: "cart", "lotte-mart": "cart", "ssg-dot-com": "cart", coway: "tap", "lg-hnh": "cosmetics", "lock-lock": "cup", ktg: "plant",
  orion: "cookie", "lotte-wellfood": "cookie", "haitai-confectionery": "cookie", binggrae: "milk", "maeil-dairy": "milk", "namyang-dairy": "milk", "spc-samlip": "bread",
  hitejinro: "cup", "dongsuh-foods": "cup", "kolmar-bnh": "capsule", "samsung-fire": "umbrella", "mirae-asset": "chart", "hyundai-capital": "cards", "shinhan-card": "cards",
  "kb-financial": "bank", "shinhan-financial": "bank", "woori-financial": "bank", "hana-financial": "bank", kdb: "bank", "exim-bank": "bank", kic: "chart", "housing-finance": "house", khug: "house",
  dunamu: "chart", bithumb: "chart", kakaobank: "phone", kbank: "phone", hira: "clipboard", nhis: "heart", nps: "piggy", komsco: "stamp", koroad: "car", kspo: "medal", kitech: "gear",
  "korea-racing-authority": "podium", "cj-enm": "clapper", hybe: "mic", "korea-zinc": "steel", "hanwha-solutions": "solar", oci: "solar",
};

type CompanyLike = { id?: string; industry?: string; industryId?: string };

export function companyArt({ id, industry, industryId }: CompanyLike): ArtName {
  // 추천 목록(allCompanies)의 회사에는 표준 업종 id 가 없다 — 업종 원문에서 찾는다
  return (id && COMPANY[id]) || (industry && DETAIL[industry]) || INDUSTRY[industryId || normalizeIndustry(industry || "")] || "company";
}

export const industryArt = (industryId: string | undefined): ArtName => (industryId && INDUSTRY[industryId]) || "company";

/** 업종 허브(/industry, industriesData 의 id) */
const INDUSTRY_HUB: Record<string, ArtName> = {
  "it-software": "laptop", semiconductor: "chip", "finance-banking": "bank", "pharmaceutical-biotech": "capsule", automotive: "car", construction: "crane", game: "gamepad",
  "media-entertainment": "clapper", telecom: "satellite", "public-enterprise": "gov", education: "gradcap", "ecommerce-retail": "cart", "consulting-accounting": "briefcase", healthcare: "stethoscope",
  "steel-heavy-industry": "steel", manufacturing: "gear", "chemical-energy": "flask", insurance: "umbrella", "food-beverage": "noodles", logistics: "truck", "fashion-beauty": "tshirt",
  "defense-aerospace": "shield", "travel-leisure": "suitcase", "foreign-company": "globe", "unicorn-startup": "rocket", startup: "plant", "large-conglomerate": "company",
};

/** 주요 직업(jobsData) */
const JOB: Record<string, ArtName> = {
  nurse: "stethoscope", doctor: "stethoscope", dentist: "tooth", pharmacist: "capsule", "oriental-medicine-doctor": "plant", "physical-therapist": "heart",
  radiographer: "microscope", veterinarian: "dog", "care-worker": "heart", "civil-servant-9": "gov", "civil-servant-7": "gov", "civil-servant-5": "gov",
  firefighter: "firehelmet", "police-officer": "policecap", soldier: "armyhelmet", "military-civilian": "armyhelmet", prosecutor: "scales", judge: "gavel",
  "elementary-teacher": "blackboard", "secondary-teacher": "blackboard", "kindergarten-teacher": "blocks", "childcare-teacher": "blocks", professor: "gradcap",
  "software-engineer": "laptop", "frontend-developer": "laptop", "backend-developer": "server", "data-scientist": "chart", "ai-engineer": "robot",
  "devops-engineer": "cloud", "ux-ui-designer": "palette", "game-developer": "gamepad", "investment-banker": "bank", "fund-manager": "chart", cpa: "calculator",
  "tax-accountant": "receipt", banker: "bank", actuary: "umbrella", lawyer: "scales", "patent-attorney": "stamp", "real-estate-agent": "house",
  "semiconductor-engineer": "chip", "mechanical-engineer": "gear", "electrical-engineer": "plug", "civil-engineer": "crane", "chemical-engineer": "flask",
  "automotive-engineer": "car", architect: "ruler", "safety-engineer": "hardhat", marketer: "megaphone", "management-consultant": "briefcase",
  "flight-attendant": "suitcase", pilot: "plane", "hr-specialist": "clipboard", journalist: "newspaper", "producer-director": "clapper", "game-designer": "gamepad",
  "biotech-researcher": "dna", "clinical-researcher": "microscope", "nutritionist-dietitian": "chef", "social-worker": "heart", counselor: "chat", "logistics-manager": "truck",
};

/** 정부 조사로 만든 직업 쪽(src/data/occupations) */
const OCCUPATION: Record<string, ArtName> = {
  "corporate-executive": "briefcase", "school-principal": "blackboard", "kindergarten-director": "blocks", "hotel-manager": "bell", "plant-manager": "factory", "administrative-attorney": "stamp",
  "labor-attorney": "hardhat", "customs-broker": "ship", appraiser: "magnifier", "tax-officer": "receipt", "sales-support": "chart", "general-affairs-clerk": "clipboard", bookkeeper: "calculator",
  "quality-control": "magnifier", "medical-coordinator": "calendar", stenographer: "laptop", secretary: "calendar", "claims-adjuster": "umbrella", "insurance-planner": "umbrella",
  "app-developer": "phone", "game-programmer": "gamepad", "network-engineer": "server", "data-analyst": "chart", "data-engineer": "server", "system-engineer": "server",
  "electrical-safety-manager": "plug", "pharmaceutical-researcher": "capsule", "safety-manager": "hardhat",
  "part-time-lecturer": "gradcap", "special-education-teacher": "blocks", "academy-instructor": "blackboard", "teaching-assistant": "blackboard", "judicial-scrivener": "stamp", "legal-clerk": "gavel",
  "job-counselor": "chat", "coast-guard": "boat", "correctional-officer": "key", "army-officer": "armyhelmet", "non-commissioned-officer": "armyhelmet",
  "oriental-pharmacist": "plant", "dental-hygienist": "tooth", "speech-therapist": "chat", "occupational-therapist": "blocks", "medical-laboratory-technologist": "microscope", "dental-technician": "tooth",
  paramedic: "heart", optician: "magnifier", "nursing-assistant": "stethoscope",
  translator: "globe", screenwriter: "clapper", interpreter: "chat", novelist: "ruler", curator: "palette", librarian: "gradcap", photographer: "camera", singer: "mic", musician: "drum", dancer: "podium",
  composer: "drum", "graphic-designer": "palette", "fashion-designer": "tshirt", "web-designer": "laptop", "interior-designer": "sofa", actor: "clapper", "musical-actor": "mic", model: "tshirt", youtuber: "camera",
  "video-editor": "clapper", comedian: "mic", announcer: "mic", "voice-actor": "mic", "entertainer-manager": "phone", "fitness-trainer": "medal", "pro-gamer": "gamepad",
  "skin-care-specialist": "cosmetics", "makeup-artist": "cosmetics", hairdresser: "scissors", "funeral-director": "heart", "wedding-planner": "ribbon", hotelier: "bell", barista: "cup", bartender: "cup", chef: "chef",
  "security-guard": "key", "security-police": "policecap", bodyguard: "shield", "street-cleaner": "broom", housekeeper: "broom",
  "technical-sales": "gear", auctioneer: "gavel", "overseas-sales": "globe", "sales-representative": "briefcase", "train-driver": "train", "ship-officer": "ship", "truck-driver": "truck", "taxi-driver": "car",
  "bus-driver": "car", deckhand: "boat", carpenter: "tools", tiler: "blocks", "wallpaper-installer": "house", plumber: "tap", miner: "excavator",
  "hvac-technician": "tools", "aircraft-mechanic": "plane", "auto-mechanic": "tools", "auto-assembler": "car", welder: "burner", "semiconductor-operator": "wafer", baker: "bread", farmer: "tractor", fisher: "boat",
};

/** 직업 묶음(분류 이름) → 그림. 주요 직업의 분류와 재직자 조사(워크피디아)의 분류를 함께 받는다 */
const JOB_GROUP: readonly (readonly [RegExp, ArtName])[] = [
  [/IT|개발|정보통신|컴퓨터/, "laptop"], [/의료|보건|간호/, "stethoscope"], [/공무원|공공/, "gov"], [/군인|소방|경찰|사회복지|교육/, "gradcap"], [/법률/, "scales"],
  [/금융|보험/, "bank"], [/바이오|연구/, "microscope"], [/공학|제조|기계|금속|재료/, "gear"], [/건설|채굴|건축/, "crane"], [/전기|전자/, "plug"],
  [/화학|환경/, "flask"], [/섬유|의복/, "tshirt"], [/식품/, "noodles"], [/인쇄|목재|공예|설치|정비|생산/, "tools"], [/운전|운송/, "truck"], [/음식|요리/, "chef"],
  [/미디어|예술|디자인|방송|창작/, "clapper"], [/영업|판매/, "shop"], [/미용|여행|숙박|스포츠/, "bell"], [/경비|청소/, "key"], [/농림|어업|농업/, "tractor"],
  [/경영|사무|관리/, "briefcase"],
];

export const jobGroupArt = (group: string): ArtName => (JOB_GROUP.find(([words]) => words.test(group)) || [, "briefcase" as const])[1];

export function jobArt(slug: string, group?: string): ArtName {
  return JOB[slug] || OCCUPATION[slug] || (group ? jobGroupArt(group) : "briefcase");
}

/** 지역(regionsData) → 그 지역을 떠올리게 하는 산업이나 풍경 */
const REGION: Record<string, ArtName> = {
  seoul: "company", gyeonggi: "house", incheon: "plane", busan: "ship", daegu: "crane", gwangju: "car", daejeon: "microscope", ulsan: "factory", sejong: "gov", gyeongnam: "gear",
  gyeongbuk: "steel", jeonnam: "tractor", jeonbuk: "plant", chungnam: "battery", chungbuk: "capsule", gangwon: "bell", jeju: "suitcase", pangyo: "laptop", yeouido: "chart",
};
export const regionArt = (id: string): ArtName => REGION[id] || "map";

/** 성과급 계산기(bonusCalcHub 의 slug) → 그림. 삼성전자와 SK하이닉스는 동전이 얹힌 반도체, 나머지는 그 회사의 사업 */
const BONUS: Record<string, ArtName> = {
  "samsung-bonus": "chipcoin", "sk-hynix-bonus": "memcoin", "samsung-display-bonus": "display", "lg-display-bonus": "display", "lg-energy-bonus": "battery", "samsung-sdi-bonus": "battery", "lg-chem-bonus": "flask",
  "sk-innovation-bonus": "barrel", "s-oil-bonus": "barrel", "gs-caltex-bonus": "barrel", "hyundai-bonus": "car", "kia-bonus": "car", "hyundai-mobis-bonus": "gear", "hyundai-rotem-bonus": "train",
  "hd-hyundai-bonus": "ship", "doosan-enerbility-bonus": "atom", "hanwha-aerospace-bonus": "rocket", "posco-bonus": "steel", "naver-bonus": "laptop", "kakao-bonus": "chat", "celltrion-bonus": "dna",
  "samsung-biologics-bonus": "dna", "kepco-bonus": "pylon",
};
export const bonusArt = (slug: string): ArtName => BONUS[slug] || "gift";

/** 시험용 — 표에 적은 이름이 모두 있는 그림인지 */
export const ART_TABLES = { INDUSTRY, DETAIL, COMPANY, INDUSTRY_HUB, JOB, OCCUPATION, REGION, BONUS, JOB_GROUP: Object.fromEntries(JOB_GROUP.map(([words, name]) => [words.source, name])) };
export const isArtName = (name: string): name is ArtName => (ART_NAMES as readonly string[]).includes(name);
export const industryHubArt = (id: string): ArtName => INDUSTRY_HUB[id] || "company";
