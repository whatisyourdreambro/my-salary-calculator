// 계산기 마지막 광고 아래의 글 한 묶음 — 찾는 사람이 가장 많은 세 쪽 (2026-12-27). 이 쪽들에서만 받는다.
// 한 쪽에 한 파일로 나누지 않는 까닭: 늦게 받는 파일 하나마다 사이트 모든 쪽의 첫 스크립트에 14바이트씩 붙는다(26개면 0.4KB).
import * as samsungBonus from "../data/samsung-bonus";
import * as skHynixBonus from "../data/sk-hynix-bonus";
import * as bonusCalculators from "../data/bonus-calculators";
import type { AfterTexts } from "../texts";

const texts: Readonly<Record<string, AfterTexts>> = {
  "samsung-bonus": samsungBonus,
  "sk-hynix-bonus": skHynixBonus,
  "bonus-calculators": bonusCalculators,
};

export default texts;
