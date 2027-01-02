// 정지 그림의 주소 — 서버에서 그리는 부품만 읽는다. 눌러서 바뀌는 부품(use client)은 이 표를 통째로 방문자에게 보내게 되므로,
// 서버가 만든 <Art /> 나 주소 몇 개(artUrls)를 넘겨받는다(src/lib/__tests__/siteArt.test.ts 가 지킨다).
// 큰 그림 240px(머리 부분), 작은 그림 128px(목록). 둘은 같은 자리에 같은 크기로 놓이게 잘랐다.
// ?art 를 떼지 않는다: Next 는 서버 부품이 가져온 그림 파일(이름이 .avif·.webp 로 끝나는 것)을 모두 방문자 스크립트에도 싣는다.
//   444개의 미리보기까지 320KB 가 쪽마다 실렸다(2027-01-02 실측). 물음표가 붙으면 그 대상이 아니고, 파일 주소는 그대로 해시 이름이다.
// node scripts/brand/gen-site-art.mjs 가 쓴다 — 손으로 고치지 않는다
import type { ArtName } from "./names";
import armyhelmetBigAvif from "@/assets/art/armyhelmet-big.avif?art";
import armyhelmetBig from "@/assets/art/armyhelmet.webp?art";
import armyhelmetSmallAvif from "@/assets/art/armyhelmet-s.avif?art";
import armyhelmetSmall from "@/assets/art/armyhelmet-s.webp?art";
import atomBigAvif from "@/assets/art/atom-big.avif?art";
import atomBig from "@/assets/art/atom.webp?art";
import atomSmallAvif from "@/assets/art/atom-s.avif?art";
import atomSmall from "@/assets/art/atom-s.webp?art";
import bagBigAvif from "@/assets/art/bag-big.avif?art";
import bagBig from "@/assets/art/bag.webp?art";
import bagSmallAvif from "@/assets/art/bag-s.avif?art";
import bagSmall from "@/assets/art/bag-s.webp?art";
import bankBigAvif from "@/assets/art/bank-big.avif?art";
import bankBig from "@/assets/art/bank.webp?art";
import bankSmallAvif from "@/assets/art/bank-s.avif?art";
import bankSmall from "@/assets/art/bank-s.webp?art";
import barrelBigAvif from "@/assets/art/barrel-big.avif?art";
import barrelBig from "@/assets/art/barrel.webp?art";
import barrelSmallAvif from "@/assets/art/barrel-s.avif?art";
import barrelSmall from "@/assets/art/barrel-s.webp?art";
import batteryBigAvif from "@/assets/art/battery-big.avif?art";
import batteryBig from "@/assets/art/battery.webp?art";
import batterySmallAvif from "@/assets/art/battery-s.avif?art";
import batterySmall from "@/assets/art/battery-s.webp?art";
import bellBigAvif from "@/assets/art/bell-big.avif?art";
import bellBig from "@/assets/art/bell.webp?art";
import bellSmallAvif from "@/assets/art/bell-s.avif?art";
import bellSmall from "@/assets/art/bell-s.webp?art";
import blackboardBigAvif from "@/assets/art/blackboard-big.avif?art";
import blackboardBig from "@/assets/art/blackboard.webp?art";
import blackboardSmallAvif from "@/assets/art/blackboard-s.avif?art";
import blackboardSmall from "@/assets/art/blackboard-s.webp?art";
import blocksBigAvif from "@/assets/art/blocks-big.avif?art";
import blocksBig from "@/assets/art/blocks.webp?art";
import blocksSmallAvif from "@/assets/art/blocks-s.avif?art";
import blocksSmall from "@/assets/art/blocks-s.webp?art";
import boatBigAvif from "@/assets/art/boat-big.avif?art";
import boatBig from "@/assets/art/boat.webp?art";
import boatSmallAvif from "@/assets/art/boat-s.avif?art";
import boatSmall from "@/assets/art/boat-s.webp?art";
import breadBigAvif from "@/assets/art/bread-big.avif?art";
import breadBig from "@/assets/art/bread.webp?art";
import breadSmallAvif from "@/assets/art/bread-s.avif?art";
import breadSmall from "@/assets/art/bread-s.webp?art";
import briefcaseBigAvif from "@/assets/art/briefcase-big.avif?art";
import briefcaseBig from "@/assets/art/briefcase.webp?art";
import briefcaseSmallAvif from "@/assets/art/briefcase-s.avif?art";
import briefcaseSmall from "@/assets/art/briefcase-s.webp?art";
import broomBigAvif from "@/assets/art/broom-big.avif?art";
import broomBig from "@/assets/art/broom.webp?art";
import broomSmallAvif from "@/assets/art/broom-s.avif?art";
import broomSmall from "@/assets/art/broom-s.webp?art";
import burnerBigAvif from "@/assets/art/burner-big.avif?art";
import burnerBig from "@/assets/art/burner.webp?art";
import burnerSmallAvif from "@/assets/art/burner-s.avif?art";
import burnerSmall from "@/assets/art/burner-s.webp?art";
import cableBigAvif from "@/assets/art/cable-big.avif?art";
import cableBig from "@/assets/art/cable.webp?art";
import cableSmallAvif from "@/assets/art/cable-s.avif?art";
import cableSmall from "@/assets/art/cable-s.webp?art";
import calculatorBigAvif from "@/assets/art/calculator-big.avif?art";
import calculatorBig from "@/assets/art/calculator.webp?art";
import calculatorSmallAvif from "@/assets/art/calculator-s.avif?art";
import calculatorSmall from "@/assets/art/calculator-s.webp?art";
import calendarBigAvif from "@/assets/art/calendar-big.avif?art";
import calendarBig from "@/assets/art/calendar.webp?art";
import calendarSmallAvif from "@/assets/art/calendar-s.avif?art";
import calendarSmall from "@/assets/art/calendar-s.webp?art";
import cameraBigAvif from "@/assets/art/camera-big.avif?art";
import cameraBig from "@/assets/art/camera.webp?art";
import cameraSmallAvif from "@/assets/art/camera-s.avif?art";
import cameraSmall from "@/assets/art/camera-s.webp?art";
import capsuleBigAvif from "@/assets/art/capsule-big.avif?art";
import capsuleBig from "@/assets/art/capsule.webp?art";
import capsuleSmallAvif from "@/assets/art/capsule-s.avif?art";
import capsuleSmall from "@/assets/art/capsule-s.webp?art";
import carBigAvif from "@/assets/art/car-big.avif?art";
import carBig from "@/assets/art/car.webp?art";
import carSmallAvif from "@/assets/art/car-s.avif?art";
import carSmall from "@/assets/art/car-s.webp?art";
import cardsBigAvif from "@/assets/art/cards-big.avif?art";
import cardsBig from "@/assets/art/cards.webp?art";
import cardsSmallAvif from "@/assets/art/cards-s.avif?art";
import cardsSmall from "@/assets/art/cards-s.webp?art";
import cartBigAvif from "@/assets/art/cart-big.avif?art";
import cartBig from "@/assets/art/cart.webp?art";
import cartSmallAvif from "@/assets/art/cart-s.avif?art";
import cartSmall from "@/assets/art/cart-s.webp?art";
import chartBigAvif from "@/assets/art/chart-big.avif?art";
import chartBig from "@/assets/art/chart.webp?art";
import chartSmallAvif from "@/assets/art/chart-s.avif?art";
import chartSmall from "@/assets/art/chart-s.webp?art";
import chatBigAvif from "@/assets/art/chat-big.avif?art";
import chatBig from "@/assets/art/chat.webp?art";
import chatSmallAvif from "@/assets/art/chat-s.avif?art";
import chatSmall from "@/assets/art/chat-s.webp?art";
import chefBigAvif from "@/assets/art/chef-big.avif?art";
import chefBig from "@/assets/art/chef.webp?art";
import chefSmallAvif from "@/assets/art/chef-s.avif?art";
import chefSmall from "@/assets/art/chef-s.webp?art";
import chipBigAvif from "@/assets/art/chip-big.avif?art";
import chipBig from "@/assets/art/chip.webp?art";
import chipSmallAvif from "@/assets/art/chip-s.avif?art";
import chipSmall from "@/assets/art/chip-s.webp?art";
import chipcoinBigAvif from "@/assets/art/chipcoin-big.avif?art";
import chipcoinBig from "@/assets/art/chipcoin.webp?art";
import chipcoinSmallAvif from "@/assets/art/chipcoin-s.avif?art";
import chipcoinSmall from "@/assets/art/chipcoin-s.webp?art";
import clapperBigAvif from "@/assets/art/clapper-big.avif?art";
import clapperBig from "@/assets/art/clapper.webp?art";
import clapperSmallAvif from "@/assets/art/clapper-s.avif?art";
import clapperSmall from "@/assets/art/clapper-s.webp?art";
import clipboardBigAvif from "@/assets/art/clipboard-big.avif?art";
import clipboardBig from "@/assets/art/clipboard.webp?art";
import clipboardSmallAvif from "@/assets/art/clipboard-s.avif?art";
import clipboardSmall from "@/assets/art/clipboard-s.webp?art";
import cloudBigAvif from "@/assets/art/cloud-big.avif?art";
import cloudBig from "@/assets/art/cloud.webp?art";
import cloudSmallAvif from "@/assets/art/cloud-s.avif?art";
import cloudSmall from "@/assets/art/cloud-s.webp?art";
import companyBigAvif from "@/assets/art/company-big.avif?art";
import companyBig from "@/assets/art/company.webp?art";
import companySmallAvif from "@/assets/art/company-s.avif?art";
import companySmall from "@/assets/art/company-s.webp?art";
import cookieBigAvif from "@/assets/art/cookie-big.avif?art";
import cookieBig from "@/assets/art/cookie.webp?art";
import cookieSmallAvif from "@/assets/art/cookie-s.avif?art";
import cookieSmall from "@/assets/art/cookie-s.webp?art";
import cosmeticsBigAvif from "@/assets/art/cosmetics-big.avif?art";
import cosmeticsBig from "@/assets/art/cosmetics.webp?art";
import cosmeticsSmallAvif from "@/assets/art/cosmetics-s.avif?art";
import cosmeticsSmall from "@/assets/art/cosmetics-s.webp?art";
import craneBigAvif from "@/assets/art/crane-big.avif?art";
import craneBig from "@/assets/art/crane.webp?art";
import craneSmallAvif from "@/assets/art/crane-s.avif?art";
import craneSmall from "@/assets/art/crane-s.webp?art";
import cupBigAvif from "@/assets/art/cup-big.avif?art";
import cupBig from "@/assets/art/cup.webp?art";
import cupSmallAvif from "@/assets/art/cup-s.avif?art";
import cupSmall from "@/assets/art/cup-s.webp?art";
import displayBigAvif from "@/assets/art/display-big.avif?art";
import displayBig from "@/assets/art/display.webp?art";
import displaySmallAvif from "@/assets/art/display-s.avif?art";
import displaySmall from "@/assets/art/display-s.webp?art";
import dnaBigAvif from "@/assets/art/dna-big.avif?art";
import dnaBig from "@/assets/art/dna.webp?art";
import dnaSmallAvif from "@/assets/art/dna-s.avif?art";
import dnaSmall from "@/assets/art/dna-s.webp?art";
import dogBigAvif from "@/assets/art/dog-big.avif?art";
import dogBig from "@/assets/art/dog.webp?art";
import dogSmallAvif from "@/assets/art/dog-s.avif?art";
import dogSmall from "@/assets/art/dog-s.webp?art";
import drumBigAvif from "@/assets/art/drum-big.avif?art";
import drumBig from "@/assets/art/drum.webp?art";
import drumSmallAvif from "@/assets/art/drum-s.avif?art";
import drumSmall from "@/assets/art/drum-s.webp?art";
import envelopeBigAvif from "@/assets/art/envelope-big.avif?art";
import envelopeBig from "@/assets/art/envelope.webp?art";
import envelopeSmallAvif from "@/assets/art/envelope-s.avif?art";
import envelopeSmall from "@/assets/art/envelope-s.webp?art";
import excavatorBigAvif from "@/assets/art/excavator-big.avif?art";
import excavatorBig from "@/assets/art/excavator.webp?art";
import excavatorSmallAvif from "@/assets/art/excavator-s.avif?art";
import excavatorSmall from "@/assets/art/excavator-s.webp?art";
import factoryBigAvif from "@/assets/art/factory-big.avif?art";
import factoryBig from "@/assets/art/factory.webp?art";
import factorySmallAvif from "@/assets/art/factory-s.avif?art";
import factorySmall from "@/assets/art/factory-s.webp?art";
import firehelmetBigAvif from "@/assets/art/firehelmet-big.avif?art";
import firehelmetBig from "@/assets/art/firehelmet.webp?art";
import firehelmetSmallAvif from "@/assets/art/firehelmet-s.avif?art";
import firehelmetSmall from "@/assets/art/firehelmet-s.webp?art";
import flaskBigAvif from "@/assets/art/flask-big.avif?art";
import flaskBig from "@/assets/art/flask.webp?art";
import flaskSmallAvif from "@/assets/art/flask-s.avif?art";
import flaskSmall from "@/assets/art/flask-s.webp?art";
import gamepadBigAvif from "@/assets/art/gamepad-big.avif?art";
import gamepadBig from "@/assets/art/gamepad.webp?art";
import gamepadSmallAvif from "@/assets/art/gamepad-s.avif?art";
import gamepadSmall from "@/assets/art/gamepad-s.webp?art";
import gavelBigAvif from "@/assets/art/gavel-big.avif?art";
import gavelBig from "@/assets/art/gavel.webp?art";
import gavelSmallAvif from "@/assets/art/gavel-s.avif?art";
import gavelSmall from "@/assets/art/gavel-s.webp?art";
import gearBigAvif from "@/assets/art/gear-big.avif?art";
import gearBig from "@/assets/art/gear.webp?art";
import gearSmallAvif from "@/assets/art/gear-s.avif?art";
import gearSmall from "@/assets/art/gear-s.webp?art";
import giftBigAvif from "@/assets/art/gift-big.avif?art";
import giftBig from "@/assets/art/gift.webp?art";
import giftSmallAvif from "@/assets/art/gift-s.avif?art";
import giftSmall from "@/assets/art/gift-s.webp?art";
import globeBigAvif from "@/assets/art/globe-big.avif?art";
import globeBig from "@/assets/art/globe.webp?art";
import globeSmallAvif from "@/assets/art/globe-s.avif?art";
import globeSmall from "@/assets/art/globe-s.webp?art";
import govBigAvif from "@/assets/art/gov-big.avif?art";
import govBig from "@/assets/art/gov.webp?art";
import govSmallAvif from "@/assets/art/gov-s.avif?art";
import govSmall from "@/assets/art/gov-s.webp?art";
import gradcapBigAvif from "@/assets/art/gradcap-big.avif?art";
import gradcapBig from "@/assets/art/gradcap.webp?art";
import gradcapSmallAvif from "@/assets/art/gradcap-s.avif?art";
import gradcapSmall from "@/assets/art/gradcap-s.webp?art";
import hardhatBigAvif from "@/assets/art/hardhat-big.avif?art";
import hardhatBig from "@/assets/art/hardhat.webp?art";
import hardhatSmallAvif from "@/assets/art/hardhat-s.avif?art";
import hardhatSmall from "@/assets/art/hardhat-s.webp?art";
import hbmBigAvif from "@/assets/art/hbm-big.avif?art";
import hbmBig from "@/assets/art/hbm.webp?art";
import hbmSmallAvif from "@/assets/art/hbm-s.avif?art";
import hbmSmall from "@/assets/art/hbm-s.webp?art";
import heartBigAvif from "@/assets/art/heart-big.avif?art";
import heartBig from "@/assets/art/heart.webp?art";
import heartSmallAvif from "@/assets/art/heart-s.avif?art";
import heartSmall from "@/assets/art/heart-s.webp?art";
import houseBigAvif from "@/assets/art/house-big.avif?art";
import houseBig from "@/assets/art/house.webp?art";
import houseSmallAvif from "@/assets/art/house-s.avif?art";
import houseSmall from "@/assets/art/house-s.webp?art";
import keyBigAvif from "@/assets/art/key-big.avif?art";
import keyBig from "@/assets/art/key.webp?art";
import keySmallAvif from "@/assets/art/key-s.avif?art";
import keySmall from "@/assets/art/key-s.webp?art";
import laptopBigAvif from "@/assets/art/laptop-big.avif?art";
import laptopBig from "@/assets/art/laptop.webp?art";
import laptopSmallAvif from "@/assets/art/laptop-s.avif?art";
import laptopSmall from "@/assets/art/laptop-s.webp?art";
import magnifierBigAvif from "@/assets/art/magnifier-big.avif?art";
import magnifierBig from "@/assets/art/magnifier.webp?art";
import magnifierSmallAvif from "@/assets/art/magnifier-s.avif?art";
import magnifierSmall from "@/assets/art/magnifier-s.webp?art";
import mapBigAvif from "@/assets/art/map-big.avif?art";
import mapBig from "@/assets/art/map.webp?art";
import mapSmallAvif from "@/assets/art/map-s.avif?art";
import mapSmall from "@/assets/art/map-s.webp?art";
import medalBigAvif from "@/assets/art/medal-big.avif?art";
import medalBig from "@/assets/art/medal.webp?art";
import medalSmallAvif from "@/assets/art/medal-s.avif?art";
import medalSmall from "@/assets/art/medal-s.webp?art";
import megaphoneBigAvif from "@/assets/art/megaphone-big.avif?art";
import megaphoneBig from "@/assets/art/megaphone.webp?art";
import megaphoneSmallAvif from "@/assets/art/megaphone-s.avif?art";
import megaphoneSmall from "@/assets/art/megaphone-s.webp?art";
import memcoinBigAvif from "@/assets/art/memcoin-big.avif?art";
import memcoinBig from "@/assets/art/memcoin.webp?art";
import memcoinSmallAvif from "@/assets/art/memcoin-s.avif?art";
import memcoinSmall from "@/assets/art/memcoin-s.webp?art";
import micBigAvif from "@/assets/art/mic-big.avif?art";
import micBig from "@/assets/art/mic.webp?art";
import micSmallAvif from "@/assets/art/mic-s.avif?art";
import micSmall from "@/assets/art/mic-s.webp?art";
import microscopeBigAvif from "@/assets/art/microscope-big.avif?art";
import microscopeBig from "@/assets/art/microscope.webp?art";
import microscopeSmallAvif from "@/assets/art/microscope-s.avif?art";
import microscopeSmall from "@/assets/art/microscope-s.webp?art";
import milkBigAvif from "@/assets/art/milk-big.avif?art";
import milkBig from "@/assets/art/milk.webp?art";
import milkSmallAvif from "@/assets/art/milk-s.avif?art";
import milkSmall from "@/assets/art/milk-s.webp?art";
import newspaperBigAvif from "@/assets/art/newspaper-big.avif?art";
import newspaperBig from "@/assets/art/newspaper.webp?art";
import newspaperSmallAvif from "@/assets/art/newspaper-s.avif?art";
import newspaperSmall from "@/assets/art/newspaper-s.webp?art";
import noodlesBigAvif from "@/assets/art/noodles-big.avif?art";
import noodlesBig from "@/assets/art/noodles.webp?art";
import noodlesSmallAvif from "@/assets/art/noodles-s.avif?art";
import noodlesSmall from "@/assets/art/noodles-s.webp?art";
import paletteBigAvif from "@/assets/art/palette-big.avif?art";
import paletteBig from "@/assets/art/palette.webp?art";
import paletteSmallAvif from "@/assets/art/palette-s.avif?art";
import paletteSmall from "@/assets/art/palette-s.webp?art";
import parcelBigAvif from "@/assets/art/parcel-big.avif?art";
import parcelBig from "@/assets/art/parcel.webp?art";
import parcelSmallAvif from "@/assets/art/parcel-s.avif?art";
import parcelSmall from "@/assets/art/parcel-s.webp?art";
import phoneBigAvif from "@/assets/art/phone-big.avif?art";
import phoneBig from "@/assets/art/phone.webp?art";
import phoneSmallAvif from "@/assets/art/phone-s.avif?art";
import phoneSmall from "@/assets/art/phone-s.webp?art";
import piggyBigAvif from "@/assets/art/piggy-big.avif?art";
import piggyBig from "@/assets/art/piggy.webp?art";
import piggySmallAvif from "@/assets/art/piggy-s.avif?art";
import piggySmall from "@/assets/art/piggy-s.webp?art";
import planeBigAvif from "@/assets/art/plane-big.avif?art";
import planeBig from "@/assets/art/plane.webp?art";
import planeSmallAvif from "@/assets/art/plane-s.avif?art";
import planeSmall from "@/assets/art/plane-s.webp?art";
import plantBigAvif from "@/assets/art/plant-big.avif?art";
import plantBig from "@/assets/art/plant.webp?art";
import plantSmallAvif from "@/assets/art/plant-s.avif?art";
import plantSmall from "@/assets/art/plant-s.webp?art";
import plugBigAvif from "@/assets/art/plug-big.avif?art";
import plugBig from "@/assets/art/plug.webp?art";
import plugSmallAvif from "@/assets/art/plug-s.avif?art";
import plugSmall from "@/assets/art/plug-s.webp?art";
import podiumBigAvif from "@/assets/art/podium-big.avif?art";
import podiumBig from "@/assets/art/podium.webp?art";
import podiumSmallAvif from "@/assets/art/podium-s.avif?art";
import podiumSmall from "@/assets/art/podium-s.webp?art";
import policecapBigAvif from "@/assets/art/policecap-big.avif?art";
import policecapBig from "@/assets/art/policecap.webp?art";
import policecapSmallAvif from "@/assets/art/policecap-s.avif?art";
import policecapSmall from "@/assets/art/policecap-s.webp?art";
import pouchBigAvif from "@/assets/art/pouch-big.avif?art";
import pouchBig from "@/assets/art/pouch.webp?art";
import pouchSmallAvif from "@/assets/art/pouch-s.avif?art";
import pouchSmall from "@/assets/art/pouch-s.webp?art";
import pylonBigAvif from "@/assets/art/pylon-big.avif?art";
import pylonBig from "@/assets/art/pylon.webp?art";
import pylonSmallAvif from "@/assets/art/pylon-s.avif?art";
import pylonSmall from "@/assets/art/pylon-s.webp?art";
import receiptBigAvif from "@/assets/art/receipt-big.avif?art";
import receiptBig from "@/assets/art/receipt.webp?art";
import receiptSmallAvif from "@/assets/art/receipt-s.avif?art";
import receiptSmall from "@/assets/art/receipt-s.webp?art";
import ribbonBigAvif from "@/assets/art/ribbon-big.avif?art";
import ribbonBig from "@/assets/art/ribbon.webp?art";
import ribbonSmallAvif from "@/assets/art/ribbon-s.avif?art";
import ribbonSmall from "@/assets/art/ribbon-s.webp?art";
import robotBigAvif from "@/assets/art/robot-big.avif?art";
import robotBig from "@/assets/art/robot.webp?art";
import robotSmallAvif from "@/assets/art/robot-s.avif?art";
import robotSmall from "@/assets/art/robot-s.webp?art";
import robotarmBigAvif from "@/assets/art/robotarm-big.avif?art";
import robotarmBig from "@/assets/art/robotarm.webp?art";
import robotarmSmallAvif from "@/assets/art/robotarm-s.avif?art";
import robotarmSmall from "@/assets/art/robotarm-s.webp?art";
import rocketBigAvif from "@/assets/art/rocket-big.avif?art";
import rocketBig from "@/assets/art/rocket.webp?art";
import rocketSmallAvif from "@/assets/art/rocket-s.avif?art";
import rocketSmall from "@/assets/art/rocket-s.webp?art";
import rulerBigAvif from "@/assets/art/ruler-big.avif?art";
import rulerBig from "@/assets/art/ruler.webp?art";
import rulerSmallAvif from "@/assets/art/ruler-s.avif?art";
import rulerSmall from "@/assets/art/ruler-s.webp?art";
import safeBigAvif from "@/assets/art/safe-big.avif?art";
import safeBig from "@/assets/art/safe.webp?art";
import safeSmallAvif from "@/assets/art/safe-s.avif?art";
import safeSmall from "@/assets/art/safe-s.webp?art";
import satelliteBigAvif from "@/assets/art/satellite-big.avif?art";
import satelliteBig from "@/assets/art/satellite.webp?art";
import satelliteSmallAvif from "@/assets/art/satellite-s.avif?art";
import satelliteSmall from "@/assets/art/satellite-s.webp?art";
import scalesBigAvif from "@/assets/art/scales-big.avif?art";
import scalesBig from "@/assets/art/scales.webp?art";
import scalesSmallAvif from "@/assets/art/scales-s.avif?art";
import scalesSmall from "@/assets/art/scales-s.webp?art";
import scissorsBigAvif from "@/assets/art/scissors-big.avif?art";
import scissorsBig from "@/assets/art/scissors.webp?art";
import scissorsSmallAvif from "@/assets/art/scissors-s.avif?art";
import scissorsSmall from "@/assets/art/scissors-s.webp?art";
import scooterBigAvif from "@/assets/art/scooter-big.avif?art";
import scooterBig from "@/assets/art/scooter.webp?art";
import scooterSmallAvif from "@/assets/art/scooter-s.avif?art";
import scooterSmall from "@/assets/art/scooter-s.webp?art";
import serverBigAvif from "@/assets/art/server-big.avif?art";
import serverBig from "@/assets/art/server.webp?art";
import serverSmallAvif from "@/assets/art/server-s.avif?art";
import serverSmall from "@/assets/art/server-s.webp?art";
import shieldBigAvif from "@/assets/art/shield-big.avif?art";
import shieldBig from "@/assets/art/shield.webp?art";
import shieldSmallAvif from "@/assets/art/shield-s.avif?art";
import shieldSmall from "@/assets/art/shield-s.webp?art";
import shipBigAvif from "@/assets/art/ship-big.avif?art";
import shipBig from "@/assets/art/ship.webp?art";
import shipSmallAvif from "@/assets/art/ship-s.avif?art";
import shipSmall from "@/assets/art/ship-s.webp?art";
import shopBigAvif from "@/assets/art/shop-big.avif?art";
import shopBig from "@/assets/art/shop.webp?art";
import shopSmallAvif from "@/assets/art/shop-s.avif?art";
import shopSmall from "@/assets/art/shop-s.webp?art";
import sofaBigAvif from "@/assets/art/sofa-big.avif?art";
import sofaBig from "@/assets/art/sofa.webp?art";
import sofaSmallAvif from "@/assets/art/sofa-s.avif?art";
import sofaSmall from "@/assets/art/sofa-s.webp?art";
import solarBigAvif from "@/assets/art/solar-big.avif?art";
import solarBig from "@/assets/art/solar.webp?art";
import solarSmallAvif from "@/assets/art/solar-s.avif?art";
import solarSmall from "@/assets/art/solar-s.webp?art";
import stampBigAvif from "@/assets/art/stamp-big.avif?art";
import stampBig from "@/assets/art/stamp.webp?art";
import stampSmallAvif from "@/assets/art/stamp-s.avif?art";
import stampSmall from "@/assets/art/stamp-s.webp?art";
import steelBigAvif from "@/assets/art/steel-big.avif?art";
import steelBig from "@/assets/art/steel.webp?art";
import steelSmallAvif from "@/assets/art/steel-s.avif?art";
import steelSmall from "@/assets/art/steel-s.webp?art";
import stethoscopeBigAvif from "@/assets/art/stethoscope-big.avif?art";
import stethoscopeBig from "@/assets/art/stethoscope.webp?art";
import stethoscopeSmallAvif from "@/assets/art/stethoscope-s.avif?art";
import stethoscopeSmall from "@/assets/art/stethoscope-s.webp?art";
import stopwatchBigAvif from "@/assets/art/stopwatch-big.avif?art";
import stopwatchBig from "@/assets/art/stopwatch.webp?art";
import stopwatchSmallAvif from "@/assets/art/stopwatch-s.avif?art";
import stopwatchSmall from "@/assets/art/stopwatch-s.webp?art";
import suitcaseBigAvif from "@/assets/art/suitcase-big.avif?art";
import suitcaseBig from "@/assets/art/suitcase.webp?art";
import suitcaseSmallAvif from "@/assets/art/suitcase-s.avif?art";
import suitcaseSmall from "@/assets/art/suitcase-s.webp?art";
import tapBigAvif from "@/assets/art/tap-big.avif?art";
import tapBig from "@/assets/art/tap.webp?art";
import tapSmallAvif from "@/assets/art/tap-s.avif?art";
import tapSmall from "@/assets/art/tap-s.webp?art";
import tireBigAvif from "@/assets/art/tire-big.avif?art";
import tireBig from "@/assets/art/tire.webp?art";
import tireSmallAvif from "@/assets/art/tire-s.avif?art";
import tireSmall from "@/assets/art/tire-s.webp?art";
import toolsBigAvif from "@/assets/art/tools-big.avif?art";
import toolsBig from "@/assets/art/tools.webp?art";
import toolsSmallAvif from "@/assets/art/tools-s.avif?art";
import toolsSmall from "@/assets/art/tools-s.webp?art";
import toothBigAvif from "@/assets/art/tooth-big.avif?art";
import toothBig from "@/assets/art/tooth.webp?art";
import toothSmallAvif from "@/assets/art/tooth-s.avif?art";
import toothSmall from "@/assets/art/tooth-s.webp?art";
import tractorBigAvif from "@/assets/art/tractor-big.avif?art";
import tractorBig from "@/assets/art/tractor.webp?art";
import tractorSmallAvif from "@/assets/art/tractor-s.avif?art";
import tractorSmall from "@/assets/art/tractor-s.webp?art";
import trainBigAvif from "@/assets/art/train-big.avif?art";
import trainBig from "@/assets/art/train.webp?art";
import trainSmallAvif from "@/assets/art/train-s.avif?art";
import trainSmall from "@/assets/art/train-s.webp?art";
import truckBigAvif from "@/assets/art/truck-big.avif?art";
import truckBig from "@/assets/art/truck.webp?art";
import truckSmallAvif from "@/assets/art/truck-s.avif?art";
import truckSmall from "@/assets/art/truck-s.webp?art";
import tshirtBigAvif from "@/assets/art/tshirt-big.avif?art";
import tshirtBig from "@/assets/art/tshirt.webp?art";
import tshirtSmallAvif from "@/assets/art/tshirt-s.avif?art";
import tshirtSmall from "@/assets/art/tshirt-s.webp?art";
import umbrellaBigAvif from "@/assets/art/umbrella-big.avif?art";
import umbrellaBig from "@/assets/art/umbrella.webp?art";
import umbrellaSmallAvif from "@/assets/art/umbrella-s.avif?art";
import umbrellaSmall from "@/assets/art/umbrella-s.webp?art";
import waferBigAvif from "@/assets/art/wafer-big.avif?art";
import waferBig from "@/assets/art/wafer.webp?art";
import waferSmallAvif from "@/assets/art/wafer-s.avif?art";
import waferSmall from "@/assets/art/wafer-s.webp?art";
import washerBigAvif from "@/assets/art/washer-big.avif?art";
import washerBig from "@/assets/art/washer.webp?art";
import washerSmallAvif from "@/assets/art/washer-s.avif?art";
import washerSmall from "@/assets/art/washer-s.webp?art";

type Picture = { src: string } | string;
/** 빌드에서는 { src }, 시험에서는 주소 글자로 들어온다 */
const url = (picture: Picture) => (typeof picture === "string" ? picture : picture.src);
const pair = (avif: Picture, webp: Picture) => ({ avif: url(avif), webp: url(webp) });

export type ArtStill = { avif: string; webp: string };
export const ART_STILLS: Record<ArtName, { big: ArtStill; small: ArtStill }> = {
  armyhelmet: { big: pair(armyhelmetBigAvif, armyhelmetBig), small: pair(armyhelmetSmallAvif, armyhelmetSmall) },
  atom: { big: pair(atomBigAvif, atomBig), small: pair(atomSmallAvif, atomSmall) },
  bag: { big: pair(bagBigAvif, bagBig), small: pair(bagSmallAvif, bagSmall) },
  bank: { big: pair(bankBigAvif, bankBig), small: pair(bankSmallAvif, bankSmall) },
  barrel: { big: pair(barrelBigAvif, barrelBig), small: pair(barrelSmallAvif, barrelSmall) },
  battery: { big: pair(batteryBigAvif, batteryBig), small: pair(batterySmallAvif, batterySmall) },
  bell: { big: pair(bellBigAvif, bellBig), small: pair(bellSmallAvif, bellSmall) },
  blackboard: { big: pair(blackboardBigAvif, blackboardBig), small: pair(blackboardSmallAvif, blackboardSmall) },
  blocks: { big: pair(blocksBigAvif, blocksBig), small: pair(blocksSmallAvif, blocksSmall) },
  boat: { big: pair(boatBigAvif, boatBig), small: pair(boatSmallAvif, boatSmall) },
  bread: { big: pair(breadBigAvif, breadBig), small: pair(breadSmallAvif, breadSmall) },
  briefcase: { big: pair(briefcaseBigAvif, briefcaseBig), small: pair(briefcaseSmallAvif, briefcaseSmall) },
  broom: { big: pair(broomBigAvif, broomBig), small: pair(broomSmallAvif, broomSmall) },
  burner: { big: pair(burnerBigAvif, burnerBig), small: pair(burnerSmallAvif, burnerSmall) },
  cable: { big: pair(cableBigAvif, cableBig), small: pair(cableSmallAvif, cableSmall) },
  calculator: { big: pair(calculatorBigAvif, calculatorBig), small: pair(calculatorSmallAvif, calculatorSmall) },
  calendar: { big: pair(calendarBigAvif, calendarBig), small: pair(calendarSmallAvif, calendarSmall) },
  camera: { big: pair(cameraBigAvif, cameraBig), small: pair(cameraSmallAvif, cameraSmall) },
  capsule: { big: pair(capsuleBigAvif, capsuleBig), small: pair(capsuleSmallAvif, capsuleSmall) },
  car: { big: pair(carBigAvif, carBig), small: pair(carSmallAvif, carSmall) },
  cards: { big: pair(cardsBigAvif, cardsBig), small: pair(cardsSmallAvif, cardsSmall) },
  cart: { big: pair(cartBigAvif, cartBig), small: pair(cartSmallAvif, cartSmall) },
  chart: { big: pair(chartBigAvif, chartBig), small: pair(chartSmallAvif, chartSmall) },
  chat: { big: pair(chatBigAvif, chatBig), small: pair(chatSmallAvif, chatSmall) },
  chef: { big: pair(chefBigAvif, chefBig), small: pair(chefSmallAvif, chefSmall) },
  chip: { big: pair(chipBigAvif, chipBig), small: pair(chipSmallAvif, chipSmall) },
  chipcoin: { big: pair(chipcoinBigAvif, chipcoinBig), small: pair(chipcoinSmallAvif, chipcoinSmall) },
  clapper: { big: pair(clapperBigAvif, clapperBig), small: pair(clapperSmallAvif, clapperSmall) },
  clipboard: { big: pair(clipboardBigAvif, clipboardBig), small: pair(clipboardSmallAvif, clipboardSmall) },
  cloud: { big: pair(cloudBigAvif, cloudBig), small: pair(cloudSmallAvif, cloudSmall) },
  company: { big: pair(companyBigAvif, companyBig), small: pair(companySmallAvif, companySmall) },
  cookie: { big: pair(cookieBigAvif, cookieBig), small: pair(cookieSmallAvif, cookieSmall) },
  cosmetics: { big: pair(cosmeticsBigAvif, cosmeticsBig), small: pair(cosmeticsSmallAvif, cosmeticsSmall) },
  crane: { big: pair(craneBigAvif, craneBig), small: pair(craneSmallAvif, craneSmall) },
  cup: { big: pair(cupBigAvif, cupBig), small: pair(cupSmallAvif, cupSmall) },
  display: { big: pair(displayBigAvif, displayBig), small: pair(displaySmallAvif, displaySmall) },
  dna: { big: pair(dnaBigAvif, dnaBig), small: pair(dnaSmallAvif, dnaSmall) },
  dog: { big: pair(dogBigAvif, dogBig), small: pair(dogSmallAvif, dogSmall) },
  drum: { big: pair(drumBigAvif, drumBig), small: pair(drumSmallAvif, drumSmall) },
  envelope: { big: pair(envelopeBigAvif, envelopeBig), small: pair(envelopeSmallAvif, envelopeSmall) },
  excavator: { big: pair(excavatorBigAvif, excavatorBig), small: pair(excavatorSmallAvif, excavatorSmall) },
  factory: { big: pair(factoryBigAvif, factoryBig), small: pair(factorySmallAvif, factorySmall) },
  firehelmet: { big: pair(firehelmetBigAvif, firehelmetBig), small: pair(firehelmetSmallAvif, firehelmetSmall) },
  flask: { big: pair(flaskBigAvif, flaskBig), small: pair(flaskSmallAvif, flaskSmall) },
  gamepad: { big: pair(gamepadBigAvif, gamepadBig), small: pair(gamepadSmallAvif, gamepadSmall) },
  gavel: { big: pair(gavelBigAvif, gavelBig), small: pair(gavelSmallAvif, gavelSmall) },
  gear: { big: pair(gearBigAvif, gearBig), small: pair(gearSmallAvif, gearSmall) },
  gift: { big: pair(giftBigAvif, giftBig), small: pair(giftSmallAvif, giftSmall) },
  globe: { big: pair(globeBigAvif, globeBig), small: pair(globeSmallAvif, globeSmall) },
  gov: { big: pair(govBigAvif, govBig), small: pair(govSmallAvif, govSmall) },
  gradcap: { big: pair(gradcapBigAvif, gradcapBig), small: pair(gradcapSmallAvif, gradcapSmall) },
  hardhat: { big: pair(hardhatBigAvif, hardhatBig), small: pair(hardhatSmallAvif, hardhatSmall) },
  hbm: { big: pair(hbmBigAvif, hbmBig), small: pair(hbmSmallAvif, hbmSmall) },
  heart: { big: pair(heartBigAvif, heartBig), small: pair(heartSmallAvif, heartSmall) },
  house: { big: pair(houseBigAvif, houseBig), small: pair(houseSmallAvif, houseSmall) },
  key: { big: pair(keyBigAvif, keyBig), small: pair(keySmallAvif, keySmall) },
  laptop: { big: pair(laptopBigAvif, laptopBig), small: pair(laptopSmallAvif, laptopSmall) },
  magnifier: { big: pair(magnifierBigAvif, magnifierBig), small: pair(magnifierSmallAvif, magnifierSmall) },
  map: { big: pair(mapBigAvif, mapBig), small: pair(mapSmallAvif, mapSmall) },
  medal: { big: pair(medalBigAvif, medalBig), small: pair(medalSmallAvif, medalSmall) },
  megaphone: { big: pair(megaphoneBigAvif, megaphoneBig), small: pair(megaphoneSmallAvif, megaphoneSmall) },
  memcoin: { big: pair(memcoinBigAvif, memcoinBig), small: pair(memcoinSmallAvif, memcoinSmall) },
  mic: { big: pair(micBigAvif, micBig), small: pair(micSmallAvif, micSmall) },
  microscope: { big: pair(microscopeBigAvif, microscopeBig), small: pair(microscopeSmallAvif, microscopeSmall) },
  milk: { big: pair(milkBigAvif, milkBig), small: pair(milkSmallAvif, milkSmall) },
  newspaper: { big: pair(newspaperBigAvif, newspaperBig), small: pair(newspaperSmallAvif, newspaperSmall) },
  noodles: { big: pair(noodlesBigAvif, noodlesBig), small: pair(noodlesSmallAvif, noodlesSmall) },
  palette: { big: pair(paletteBigAvif, paletteBig), small: pair(paletteSmallAvif, paletteSmall) },
  parcel: { big: pair(parcelBigAvif, parcelBig), small: pair(parcelSmallAvif, parcelSmall) },
  phone: { big: pair(phoneBigAvif, phoneBig), small: pair(phoneSmallAvif, phoneSmall) },
  piggy: { big: pair(piggyBigAvif, piggyBig), small: pair(piggySmallAvif, piggySmall) },
  plane: { big: pair(planeBigAvif, planeBig), small: pair(planeSmallAvif, planeSmall) },
  plant: { big: pair(plantBigAvif, plantBig), small: pair(plantSmallAvif, plantSmall) },
  plug: { big: pair(plugBigAvif, plugBig), small: pair(plugSmallAvif, plugSmall) },
  podium: { big: pair(podiumBigAvif, podiumBig), small: pair(podiumSmallAvif, podiumSmall) },
  policecap: { big: pair(policecapBigAvif, policecapBig), small: pair(policecapSmallAvif, policecapSmall) },
  pouch: { big: pair(pouchBigAvif, pouchBig), small: pair(pouchSmallAvif, pouchSmall) },
  pylon: { big: pair(pylonBigAvif, pylonBig), small: pair(pylonSmallAvif, pylonSmall) },
  receipt: { big: pair(receiptBigAvif, receiptBig), small: pair(receiptSmallAvif, receiptSmall) },
  ribbon: { big: pair(ribbonBigAvif, ribbonBig), small: pair(ribbonSmallAvif, ribbonSmall) },
  robot: { big: pair(robotBigAvif, robotBig), small: pair(robotSmallAvif, robotSmall) },
  robotarm: { big: pair(robotarmBigAvif, robotarmBig), small: pair(robotarmSmallAvif, robotarmSmall) },
  rocket: { big: pair(rocketBigAvif, rocketBig), small: pair(rocketSmallAvif, rocketSmall) },
  ruler: { big: pair(rulerBigAvif, rulerBig), small: pair(rulerSmallAvif, rulerSmall) },
  safe: { big: pair(safeBigAvif, safeBig), small: pair(safeSmallAvif, safeSmall) },
  satellite: { big: pair(satelliteBigAvif, satelliteBig), small: pair(satelliteSmallAvif, satelliteSmall) },
  scales: { big: pair(scalesBigAvif, scalesBig), small: pair(scalesSmallAvif, scalesSmall) },
  scissors: { big: pair(scissorsBigAvif, scissorsBig), small: pair(scissorsSmallAvif, scissorsSmall) },
  scooter: { big: pair(scooterBigAvif, scooterBig), small: pair(scooterSmallAvif, scooterSmall) },
  server: { big: pair(serverBigAvif, serverBig), small: pair(serverSmallAvif, serverSmall) },
  shield: { big: pair(shieldBigAvif, shieldBig), small: pair(shieldSmallAvif, shieldSmall) },
  ship: { big: pair(shipBigAvif, shipBig), small: pair(shipSmallAvif, shipSmall) },
  shop: { big: pair(shopBigAvif, shopBig), small: pair(shopSmallAvif, shopSmall) },
  sofa: { big: pair(sofaBigAvif, sofaBig), small: pair(sofaSmallAvif, sofaSmall) },
  solar: { big: pair(solarBigAvif, solarBig), small: pair(solarSmallAvif, solarSmall) },
  stamp: { big: pair(stampBigAvif, stampBig), small: pair(stampSmallAvif, stampSmall) },
  steel: { big: pair(steelBigAvif, steelBig), small: pair(steelSmallAvif, steelSmall) },
  stethoscope: { big: pair(stethoscopeBigAvif, stethoscopeBig), small: pair(stethoscopeSmallAvif, stethoscopeSmall) },
  stopwatch: { big: pair(stopwatchBigAvif, stopwatchBig), small: pair(stopwatchSmallAvif, stopwatchSmall) },
  suitcase: { big: pair(suitcaseBigAvif, suitcaseBig), small: pair(suitcaseSmallAvif, suitcaseSmall) },
  tap: { big: pair(tapBigAvif, tapBig), small: pair(tapSmallAvif, tapSmall) },
  tire: { big: pair(tireBigAvif, tireBig), small: pair(tireSmallAvif, tireSmall) },
  tools: { big: pair(toolsBigAvif, toolsBig), small: pair(toolsSmallAvif, toolsSmall) },
  tooth: { big: pair(toothBigAvif, toothBig), small: pair(toothSmallAvif, toothSmall) },
  tractor: { big: pair(tractorBigAvif, tractorBig), small: pair(tractorSmallAvif, tractorSmall) },
  train: { big: pair(trainBigAvif, trainBig), small: pair(trainSmallAvif, trainSmall) },
  truck: { big: pair(truckBigAvif, truckBig), small: pair(truckSmallAvif, truckSmall) },
  tshirt: { big: pair(tshirtBigAvif, tshirtBig), small: pair(tshirtSmallAvif, tshirtSmall) },
  umbrella: { big: pair(umbrellaBigAvif, umbrellaBig), small: pair(umbrellaSmallAvif, umbrellaSmall) },
  wafer: { big: pair(waferBigAvif, waferBig), small: pair(waferSmallAvif, waferSmall) },
  washer: { big: pair(washerBigAvif, washerBig), small: pair(washerSmallAvif, washerSmall) },
};
