// 정지 그림의 주소 — 서버에서 그리는 부품만 읽는다. 눌러서 바뀌는 부품(use client)은 이 표를 통째로 방문자에게 보내게 되므로,
// 서버가 만든 <Art /> 나 주소 한 줄을 넘겨받는다(src/lib/__tests__/siteArt.test.ts 가 지킨다).
// 큰 그림 240px(머리 부분), 작은 그림 128px(목록). 둘은 같은 자리에 같은 크기로 놓이게 잘랐다.
import type { ArtName } from "./names";
import armyhelmetBig from "@/assets/art/armyhelmet.webp";
import armyhelmetSmall from "@/assets/art/armyhelmet-s.webp";
import atomBig from "@/assets/art/atom.webp";
import atomSmall from "@/assets/art/atom-s.webp";
import bagBig from "@/assets/art/bag.webp";
import bagSmall from "@/assets/art/bag-s.webp";
import bankBig from "@/assets/art/bank.webp";
import bankSmall from "@/assets/art/bank-s.webp";
import barrelBig from "@/assets/art/barrel.webp";
import barrelSmall from "@/assets/art/barrel-s.webp";
import batteryBig from "@/assets/art/battery.webp";
import batterySmall from "@/assets/art/battery-s.webp";
import bellBig from "@/assets/art/bell.webp";
import bellSmall from "@/assets/art/bell-s.webp";
import blackboardBig from "@/assets/art/blackboard.webp";
import blackboardSmall from "@/assets/art/blackboard-s.webp";
import blocksBig from "@/assets/art/blocks.webp";
import blocksSmall from "@/assets/art/blocks-s.webp";
import breadBig from "@/assets/art/bread.webp";
import breadSmall from "@/assets/art/bread-s.webp";
import briefcaseBig from "@/assets/art/briefcase.webp";
import briefcaseSmall from "@/assets/art/briefcase-s.webp";
import burnerBig from "@/assets/art/burner.webp";
import burnerSmall from "@/assets/art/burner-s.webp";
import cableBig from "@/assets/art/cable.webp";
import cableSmall from "@/assets/art/cable-s.webp";
import calculatorBig from "@/assets/art/calculator.webp";
import calculatorSmall from "@/assets/art/calculator-s.webp";
import calendarBig from "@/assets/art/calendar.webp";
import calendarSmall from "@/assets/art/calendar-s.webp";
import capsuleBig from "@/assets/art/capsule.webp";
import capsuleSmall from "@/assets/art/capsule-s.webp";
import carBig from "@/assets/art/car.webp";
import carSmall from "@/assets/art/car-s.webp";
import cardsBig from "@/assets/art/cards.webp";
import cardsSmall from "@/assets/art/cards-s.webp";
import cartBig from "@/assets/art/cart.webp";
import cartSmall from "@/assets/art/cart-s.webp";
import chartBig from "@/assets/art/chart.webp";
import chartSmall from "@/assets/art/chart-s.webp";
import chatBig from "@/assets/art/chat.webp";
import chatSmall from "@/assets/art/chat-s.webp";
import chipBig from "@/assets/art/chip.webp";
import chipSmall from "@/assets/art/chip-s.webp";
import clapperBig from "@/assets/art/clapper.webp";
import clapperSmall from "@/assets/art/clapper-s.webp";
import clipboardBig from "@/assets/art/clipboard.webp";
import clipboardSmall from "@/assets/art/clipboard-s.webp";
import cloudBig from "@/assets/art/cloud.webp";
import cloudSmall from "@/assets/art/cloud-s.webp";
import companyBig from "@/assets/art/company.webp";
import companySmall from "@/assets/art/company-s.webp";
import cookieBig from "@/assets/art/cookie.webp";
import cookieSmall from "@/assets/art/cookie-s.webp";
import cosmeticsBig from "@/assets/art/cosmetics.webp";
import cosmeticsSmall from "@/assets/art/cosmetics-s.webp";
import craneBig from "@/assets/art/crane.webp";
import craneSmall from "@/assets/art/crane-s.webp";
import cupBig from "@/assets/art/cup.webp";
import cupSmall from "@/assets/art/cup-s.webp";
import displayBig from "@/assets/art/display.webp";
import displaySmall from "@/assets/art/display-s.webp";
import dnaBig from "@/assets/art/dna.webp";
import dnaSmall from "@/assets/art/dna-s.webp";
import dogBig from "@/assets/art/dog.webp";
import dogSmall from "@/assets/art/dog-s.webp";
import envelopeBig from "@/assets/art/envelope.webp";
import envelopeSmall from "@/assets/art/envelope-s.webp";
import excavatorBig from "@/assets/art/excavator.webp";
import excavatorSmall from "@/assets/art/excavator-s.webp";
import factoryBig from "@/assets/art/factory.webp";
import factorySmall from "@/assets/art/factory-s.webp";
import firehelmetBig from "@/assets/art/firehelmet.webp";
import firehelmetSmall from "@/assets/art/firehelmet-s.webp";
import flaskBig from "@/assets/art/flask.webp";
import flaskSmall from "@/assets/art/flask-s.webp";
import gamepadBig from "@/assets/art/gamepad.webp";
import gamepadSmall from "@/assets/art/gamepad-s.webp";
import gavelBig from "@/assets/art/gavel.webp";
import gavelSmall from "@/assets/art/gavel-s.webp";
import gearBig from "@/assets/art/gear.webp";
import gearSmall from "@/assets/art/gear-s.webp";
import giftBig from "@/assets/art/gift.webp";
import giftSmall from "@/assets/art/gift-s.webp";
import globeBig from "@/assets/art/globe.webp";
import globeSmall from "@/assets/art/globe-s.webp";
import govBig from "@/assets/art/gov.webp";
import govSmall from "@/assets/art/gov-s.webp";
import gradcapBig from "@/assets/art/gradcap.webp";
import gradcapSmall from "@/assets/art/gradcap-s.webp";
import hardhatBig from "@/assets/art/hardhat.webp";
import hardhatSmall from "@/assets/art/hardhat-s.webp";
import hbmBig from "@/assets/art/hbm.webp";
import hbmSmall from "@/assets/art/hbm-s.webp";
import heartBig from "@/assets/art/heart.webp";
import heartSmall from "@/assets/art/heart-s.webp";
import houseBig from "@/assets/art/house.webp";
import houseSmall from "@/assets/art/house-s.webp";
import imageBig from "@/assets/art/image.webp";
import imageSmall from "@/assets/art/image-s.webp";
import laptopBig from "@/assets/art/laptop.webp";
import laptopSmall from "@/assets/art/laptop-s.webp";
import magnifierBig from "@/assets/art/magnifier.webp";
import magnifierSmall from "@/assets/art/magnifier-s.webp";
import mapBig from "@/assets/art/map.webp";
import mapSmall from "@/assets/art/map-s.webp";
import megaphoneBig from "@/assets/art/megaphone.webp";
import megaphoneSmall from "@/assets/art/megaphone-s.webp";
import micBig from "@/assets/art/mic.webp";
import micSmall from "@/assets/art/mic-s.webp";
import microscopeBig from "@/assets/art/microscope.webp";
import microscopeSmall from "@/assets/art/microscope-s.webp";
import milkBig from "@/assets/art/milk.webp";
import milkSmall from "@/assets/art/milk-s.webp";
import newspaperBig from "@/assets/art/newspaper.webp";
import newspaperSmall from "@/assets/art/newspaper-s.webp";
import noodlesBig from "@/assets/art/noodles.webp";
import noodlesSmall from "@/assets/art/noodles-s.webp";
import officeBig from "@/assets/art/office.webp";
import officeSmall from "@/assets/art/office-s.webp";
import parcelBig from "@/assets/art/parcel.webp";
import parcelSmall from "@/assets/art/parcel-s.webp";
import phoneBig from "@/assets/art/phone.webp";
import phoneSmall from "@/assets/art/phone-s.webp";
import piggyBig from "@/assets/art/piggy.webp";
import piggySmall from "@/assets/art/piggy-s.webp";
import planeBig from "@/assets/art/plane.webp";
import planeSmall from "@/assets/art/plane-s.webp";
import plantBig from "@/assets/art/plant.webp";
import plantSmall from "@/assets/art/plant-s.webp";
import plugBig from "@/assets/art/plug.webp";
import plugSmall from "@/assets/art/plug-s.webp";
import podiumBig from "@/assets/art/podium.webp";
import podiumSmall from "@/assets/art/podium-s.webp";
import policecapBig from "@/assets/art/policecap.webp";
import policecapSmall from "@/assets/art/policecap-s.webp";
import pouchBig from "@/assets/art/pouch.webp";
import pouchSmall from "@/assets/art/pouch-s.webp";
import pylonBig from "@/assets/art/pylon.webp";
import pylonSmall from "@/assets/art/pylon-s.webp";
import receiptBig from "@/assets/art/receipt.webp";
import receiptSmall from "@/assets/art/receipt-s.webp";
import robotBig from "@/assets/art/robot.webp";
import robotSmall from "@/assets/art/robot-s.webp";
import robotarmBig from "@/assets/art/robotarm.webp";
import robotarmSmall from "@/assets/art/robotarm-s.webp";
import rocketBig from "@/assets/art/rocket.webp";
import rocketSmall from "@/assets/art/rocket-s.webp";
import rulerBig from "@/assets/art/ruler.webp";
import rulerSmall from "@/assets/art/ruler-s.webp";
import safeBig from "@/assets/art/safe.webp";
import safeSmall from "@/assets/art/safe-s.webp";
import satelliteBig from "@/assets/art/satellite.webp";
import satelliteSmall from "@/assets/art/satellite-s.webp";
import scalesBig from "@/assets/art/scales.webp";
import scalesSmall from "@/assets/art/scales-s.webp";
import scooterBig from "@/assets/art/scooter.webp";
import scooterSmall from "@/assets/art/scooter-s.webp";
import serverBig from "@/assets/art/server.webp";
import serverSmall from "@/assets/art/server-s.webp";
import shieldBig from "@/assets/art/shield.webp";
import shieldSmall from "@/assets/art/shield-s.webp";
import shipBig from "@/assets/art/ship.webp";
import shipSmall from "@/assets/art/ship-s.webp";
import shopBig from "@/assets/art/shop.webp";
import shopSmall from "@/assets/art/shop-s.webp";
import sofaBig from "@/assets/art/sofa.webp";
import sofaSmall from "@/assets/art/sofa-s.webp";
import solarBig from "@/assets/art/solar.webp";
import solarSmall from "@/assets/art/solar-s.webp";
import stampBig from "@/assets/art/stamp.webp";
import stampSmall from "@/assets/art/stamp-s.webp";
import steelBig from "@/assets/art/steel.webp";
import steelSmall from "@/assets/art/steel-s.webp";
import stethoscopeBig from "@/assets/art/stethoscope.webp";
import stethoscopeSmall from "@/assets/art/stethoscope-s.webp";
import stopwatchBig from "@/assets/art/stopwatch.webp";
import stopwatchSmall from "@/assets/art/stopwatch-s.webp";
import suitcaseBig from "@/assets/art/suitcase.webp";
import suitcaseSmall from "@/assets/art/suitcase-s.webp";
import tapBig from "@/assets/art/tap.webp";
import tapSmall from "@/assets/art/tap-s.webp";
import tireBig from "@/assets/art/tire.webp";
import tireSmall from "@/assets/art/tire-s.webp";
import toolsBig from "@/assets/art/tools.webp";
import toolsSmall from "@/assets/art/tools-s.webp";
import toothBig from "@/assets/art/tooth.webp";
import toothSmall from "@/assets/art/tooth-s.webp";
import tractorBig from "@/assets/art/tractor.webp";
import tractorSmall from "@/assets/art/tractor-s.webp";
import trainBig from "@/assets/art/train.webp";
import trainSmall from "@/assets/art/train-s.webp";
import truckBig from "@/assets/art/truck.webp";
import truckSmall from "@/assets/art/truck-s.webp";
import tshirtBig from "@/assets/art/tshirt.webp";
import tshirtSmall from "@/assets/art/tshirt-s.webp";
import umbrellaBig from "@/assets/art/umbrella.webp";
import umbrellaSmall from "@/assets/art/umbrella-s.webp";
import waferBig from "@/assets/art/wafer.webp";
import waferSmall from "@/assets/art/wafer-s.webp";
import washerBig from "@/assets/art/washer.webp";
import washerSmall from "@/assets/art/washer-s.webp";

type Picture = { src: string } | string;
/** 빌드에서는 { src }, 시험에서는 주소 글자로 들어온다 */
const url = (picture: Picture) => (typeof picture === "string" ? picture : picture.src);

export const ART_STILLS: Record<ArtName, { big: string; small: string }> = {
  armyhelmet: { big: url(armyhelmetBig), small: url(armyhelmetSmall) },
  atom: { big: url(atomBig), small: url(atomSmall) },
  bag: { big: url(bagBig), small: url(bagSmall) },
  bank: { big: url(bankBig), small: url(bankSmall) },
  barrel: { big: url(barrelBig), small: url(barrelSmall) },
  battery: { big: url(batteryBig), small: url(batterySmall) },
  bell: { big: url(bellBig), small: url(bellSmall) },
  blackboard: { big: url(blackboardBig), small: url(blackboardSmall) },
  blocks: { big: url(blocksBig), small: url(blocksSmall) },
  bread: { big: url(breadBig), small: url(breadSmall) },
  briefcase: { big: url(briefcaseBig), small: url(briefcaseSmall) },
  burner: { big: url(burnerBig), small: url(burnerSmall) },
  cable: { big: url(cableBig), small: url(cableSmall) },
  calculator: { big: url(calculatorBig), small: url(calculatorSmall) },
  calendar: { big: url(calendarBig), small: url(calendarSmall) },
  capsule: { big: url(capsuleBig), small: url(capsuleSmall) },
  car: { big: url(carBig), small: url(carSmall) },
  cards: { big: url(cardsBig), small: url(cardsSmall) },
  cart: { big: url(cartBig), small: url(cartSmall) },
  chart: { big: url(chartBig), small: url(chartSmall) },
  chat: { big: url(chatBig), small: url(chatSmall) },
  chip: { big: url(chipBig), small: url(chipSmall) },
  clapper: { big: url(clapperBig), small: url(clapperSmall) },
  clipboard: { big: url(clipboardBig), small: url(clipboardSmall) },
  cloud: { big: url(cloudBig), small: url(cloudSmall) },
  company: { big: url(companyBig), small: url(companySmall) },
  cookie: { big: url(cookieBig), small: url(cookieSmall) },
  cosmetics: { big: url(cosmeticsBig), small: url(cosmeticsSmall) },
  crane: { big: url(craneBig), small: url(craneSmall) },
  cup: { big: url(cupBig), small: url(cupSmall) },
  display: { big: url(displayBig), small: url(displaySmall) },
  dna: { big: url(dnaBig), small: url(dnaSmall) },
  dog: { big: url(dogBig), small: url(dogSmall) },
  envelope: { big: url(envelopeBig), small: url(envelopeSmall) },
  excavator: { big: url(excavatorBig), small: url(excavatorSmall) },
  factory: { big: url(factoryBig), small: url(factorySmall) },
  firehelmet: { big: url(firehelmetBig), small: url(firehelmetSmall) },
  flask: { big: url(flaskBig), small: url(flaskSmall) },
  gamepad: { big: url(gamepadBig), small: url(gamepadSmall) },
  gavel: { big: url(gavelBig), small: url(gavelSmall) },
  gear: { big: url(gearBig), small: url(gearSmall) },
  gift: { big: url(giftBig), small: url(giftSmall) },
  globe: { big: url(globeBig), small: url(globeSmall) },
  gov: { big: url(govBig), small: url(govSmall) },
  gradcap: { big: url(gradcapBig), small: url(gradcapSmall) },
  hardhat: { big: url(hardhatBig), small: url(hardhatSmall) },
  hbm: { big: url(hbmBig), small: url(hbmSmall) },
  heart: { big: url(heartBig), small: url(heartSmall) },
  house: { big: url(houseBig), small: url(houseSmall) },
  image: { big: url(imageBig), small: url(imageSmall) },
  laptop: { big: url(laptopBig), small: url(laptopSmall) },
  magnifier: { big: url(magnifierBig), small: url(magnifierSmall) },
  map: { big: url(mapBig), small: url(mapSmall) },
  megaphone: { big: url(megaphoneBig), small: url(megaphoneSmall) },
  mic: { big: url(micBig), small: url(micSmall) },
  microscope: { big: url(microscopeBig), small: url(microscopeSmall) },
  milk: { big: url(milkBig), small: url(milkSmall) },
  newspaper: { big: url(newspaperBig), small: url(newspaperSmall) },
  noodles: { big: url(noodlesBig), small: url(noodlesSmall) },
  office: { big: url(officeBig), small: url(officeSmall) },
  parcel: { big: url(parcelBig), small: url(parcelSmall) },
  phone: { big: url(phoneBig), small: url(phoneSmall) },
  piggy: { big: url(piggyBig), small: url(piggySmall) },
  plane: { big: url(planeBig), small: url(planeSmall) },
  plant: { big: url(plantBig), small: url(plantSmall) },
  plug: { big: url(plugBig), small: url(plugSmall) },
  podium: { big: url(podiumBig), small: url(podiumSmall) },
  policecap: { big: url(policecapBig), small: url(policecapSmall) },
  pouch: { big: url(pouchBig), small: url(pouchSmall) },
  pylon: { big: url(pylonBig), small: url(pylonSmall) },
  receipt: { big: url(receiptBig), small: url(receiptSmall) },
  robot: { big: url(robotBig), small: url(robotSmall) },
  robotarm: { big: url(robotarmBig), small: url(robotarmSmall) },
  rocket: { big: url(rocketBig), small: url(rocketSmall) },
  ruler: { big: url(rulerBig), small: url(rulerSmall) },
  safe: { big: url(safeBig), small: url(safeSmall) },
  satellite: { big: url(satelliteBig), small: url(satelliteSmall) },
  scales: { big: url(scalesBig), small: url(scalesSmall) },
  scooter: { big: url(scooterBig), small: url(scooterSmall) },
  server: { big: url(serverBig), small: url(serverSmall) },
  shield: { big: url(shieldBig), small: url(shieldSmall) },
  ship: { big: url(shipBig), small: url(shipSmall) },
  shop: { big: url(shopBig), small: url(shopSmall) },
  sofa: { big: url(sofaBig), small: url(sofaSmall) },
  solar: { big: url(solarBig), small: url(solarSmall) },
  stamp: { big: url(stampBig), small: url(stampSmall) },
  steel: { big: url(steelBig), small: url(steelSmall) },
  stethoscope: { big: url(stethoscopeBig), small: url(stethoscopeSmall) },
  stopwatch: { big: url(stopwatchBig), small: url(stopwatchSmall) },
  suitcase: { big: url(suitcaseBig), small: url(suitcaseSmall) },
  tap: { big: url(tapBig), small: url(tapSmall) },
  tire: { big: url(tireBig), small: url(tireSmall) },
  tools: { big: url(toolsBig), small: url(toolsSmall) },
  tooth: { big: url(toothBig), small: url(toothSmall) },
  tractor: { big: url(tractorBig), small: url(tractorSmall) },
  train: { big: url(trainBig), small: url(trainSmall) },
  truck: { big: url(truckBig), small: url(truckSmall) },
  tshirt: { big: url(tshirtBig), small: url(tshirtSmall) },
  umbrella: { big: url(umbrellaBig), small: url(umbrellaSmall) },
  wafer: { big: url(waferBig), small: url(waferSmall) },
  washer: { big: url(washerBig), small: url(washerSmall) },
};
