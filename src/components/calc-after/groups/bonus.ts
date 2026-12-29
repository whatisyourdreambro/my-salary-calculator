// 계산기 마지막 광고 아래의 글 한 묶음 — 그 밖의 회사별 성과급 계산기 (2026-12-27). 이 쪽들에서만 받는다.
// 한 쪽에 한 파일로 나누지 않는 까닭: 늦게 받는 파일 하나마다 사이트 모든 쪽의 첫 스크립트에 14바이트씩 붙는다(26개면 0.4KB).
import * as doosanEnerbilityBonus from "../data/doosan-enerbility-bonus";
import * as gsCaltexBonus from "../data/gs-caltex-bonus";
import * as hyundaiBonus from "../data/hyundai-bonus";
import * as hyundaiMobisBonus from "../data/hyundai-mobis-bonus";
import * as kiaBonus from "../data/kia-bonus";
import * as lgDisplayBonus from "../data/lg-display-bonus";
import * as lgEnergyBonus from "../data/lg-energy-bonus";
import * as poscoBonus from "../data/posco-bonus";
import * as sOilBonus from "../data/s-oil-bonus";
import * as samsungBiologicsBonus from "../data/samsung-biologics-bonus";
import * as samsungSdiBonus from "../data/samsung-sdi-bonus";
import * as skInnovationBonus from "../data/sk-innovation-bonus";
import type { AfterTexts } from "../texts";

const texts: Readonly<Record<string, AfterTexts>> = {
  "doosan-enerbility-bonus": doosanEnerbilityBonus,
  "gs-caltex-bonus": gsCaltexBonus,
  "hyundai-bonus": hyundaiBonus,
  "hyundai-mobis-bonus": hyundaiMobisBonus,
  "kia-bonus": kiaBonus,
  "lg-display-bonus": lgDisplayBonus,
  "lg-energy-bonus": lgEnergyBonus,
  "posco-bonus": poscoBonus,
  "s-oil-bonus": sOilBonus,
  "samsung-biologics-bonus": samsungBiologicsBonus,
  "samsung-sdi-bonus": samsungSdiBonus,
  "sk-innovation-bonus": skInnovationBonus,
};

export default texts;
