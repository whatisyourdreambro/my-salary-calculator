// 사이트 그림(입체 장난감 모양)의 이름. 그림은 src/assets/art 에 있다 — Higgsfield 로 만든 우리 그림이다(2027-01-01, 목록과 만든 방법은 docs/site-art.md).
// node scripts/brand/gen-site-art.mjs 가 쓴다 — 손으로 고치지 않는다
export const ART_NAMES = [
  "armyhelmet", "atom", "bag", "bank", "barrel", "battery", "bell", "blackboard", "blocks", "boat", "bread", "briefcase", "broom",
  "burner", "cable", "calculator", "calendar", "camera", "capsule", "car", "cards", "cart", "chart", "chat", "chef", "chip", "chipcoin",
  "clapper", "clipboard", "cloud", "company", "cookie", "cosmetics", "crane", "cup", "display", "dna", "dog", "drum", "envelope",
  "excavator", "factory", "firehelmet", "flask", "gamepad", "gavel", "gear", "gift", "globe", "gov", "gradcap", "hardhat", "hbm",
  "heart", "house", "key", "laptop", "magnifier", "map", "medal", "megaphone", "memcoin", "mic", "microscope", "milk", "newspaper",
  "noodles", "palette", "parcel", "phone", "piggy", "plane", "plant", "plug", "podium", "policecap", "pouch", "pylon", "receipt",
  "ribbon", "robot", "robotarm", "rocket", "ruler", "safe", "satellite", "scales", "scissors", "scooter", "server", "shield",
  "ship", "shop", "sofa", "solar", "stamp", "steel", "stethoscope", "stopwatch", "suitcase", "tap", "tire", "tools", "tooth",
  "tractor", "train", "truck", "tshirt", "umbrella", "wafer", "washer",
] as const;

export type ArtName = (typeof ART_NAMES)[number];
