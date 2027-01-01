// 정지 그림의 주소 — 서버에서 그리는 부품만 읽는다. 눌러서 바뀌는 부품(use client)은 이 표를 통째로 방문자에게 보내게 되므로,
// 서버가 만든 <Art /> 나 주소 몇 개(artUrl)를 넘겨받는다(src/lib/__tests__/siteArt.test.ts 가 지킨다).
// 큰 그림 240px(머리 부분), 작은 그림 128px(목록). 둘은 같은 자리에 같은 크기로 놓이게 잘랐다.
// node scripts/brand/gen-site-art.mjs 가 쓴다 — 손으로 고치지 않는다
import type { ArtName } from "./names";
import armyhelmetBigAvif from "@/assets/art/armyhelmet-big.avif";
import armyhelmetBig from "@/assets/art/armyhelmet.webp";
import armyhelmetSmallAvif from "@/assets/art/armyhelmet-s.avif";
import armyhelmetSmall from "@/assets/art/armyhelmet-s.webp";
import atomBigAvif from "@/assets/art/atom-big.avif";
import atomBig from "@/assets/art/atom.webp";
import atomSmallAvif from "@/assets/art/atom-s.avif";
import atomSmall from "@/assets/art/atom-s.webp";
import bagBigAvif from "@/assets/art/bag-big.avif";
import bagBig from "@/assets/art/bag.webp";
import bagSmallAvif from "@/assets/art/bag-s.avif";
import bagSmall from "@/assets/art/bag-s.webp";
import bankBigAvif from "@/assets/art/bank-big.avif";
import bankBig from "@/assets/art/bank.webp";
import bankSmallAvif from "@/assets/art/bank-s.avif";
import bankSmall from "@/assets/art/bank-s.webp";
import barrelBigAvif from "@/assets/art/barrel-big.avif";
import barrelBig from "@/assets/art/barrel.webp";
import barrelSmallAvif from "@/assets/art/barrel-s.avif";
import barrelSmall from "@/assets/art/barrel-s.webp";
import batteryBigAvif from "@/assets/art/battery-big.avif";
import batteryBig from "@/assets/art/battery.webp";
import batterySmallAvif from "@/assets/art/battery-s.avif";
import batterySmall from "@/assets/art/battery-s.webp";
import bellBigAvif from "@/assets/art/bell-big.avif";
import bellBig from "@/assets/art/bell.webp";
import bellSmallAvif from "@/assets/art/bell-s.avif";
import bellSmall from "@/assets/art/bell-s.webp";
import blackboardBigAvif from "@/assets/art/blackboard-big.avif";
import blackboardBig from "@/assets/art/blackboard.webp";
import blackboardSmallAvif from "@/assets/art/blackboard-s.avif";
import blackboardSmall from "@/assets/art/blackboard-s.webp";
import blocksBigAvif from "@/assets/art/blocks-big.avif";
import blocksBig from "@/assets/art/blocks.webp";
import blocksSmallAvif from "@/assets/art/blocks-s.avif";
import blocksSmall from "@/assets/art/blocks-s.webp";
import boatBigAvif from "@/assets/art/boat-big.avif";
import boatBig from "@/assets/art/boat.webp";
import boatSmallAvif from "@/assets/art/boat-s.avif";
import boatSmall from "@/assets/art/boat-s.webp";
import breadBigAvif from "@/assets/art/bread-big.avif";
import breadBig from "@/assets/art/bread.webp";
import breadSmallAvif from "@/assets/art/bread-s.avif";
import breadSmall from "@/assets/art/bread-s.webp";
import briefcaseBigAvif from "@/assets/art/briefcase-big.avif";
import briefcaseBig from "@/assets/art/briefcase.webp";
import briefcaseSmallAvif from "@/assets/art/briefcase-s.avif";
import briefcaseSmall from "@/assets/art/briefcase-s.webp";
import broomBigAvif from "@/assets/art/broom-big.avif";
import broomBig from "@/assets/art/broom.webp";
import broomSmallAvif from "@/assets/art/broom-s.avif";
import broomSmall from "@/assets/art/broom-s.webp";
import burnerBigAvif from "@/assets/art/burner-big.avif";
import burnerBig from "@/assets/art/burner.webp";
import burnerSmallAvif from "@/assets/art/burner-s.avif";
import burnerSmall from "@/assets/art/burner-s.webp";
import cableBigAvif from "@/assets/art/cable-big.avif";
import cableBig from "@/assets/art/cable.webp";
import cableSmallAvif from "@/assets/art/cable-s.avif";
import cableSmall from "@/assets/art/cable-s.webp";
import calculatorBigAvif from "@/assets/art/calculator-big.avif";
import calculatorBig from "@/assets/art/calculator.webp";
import calculatorSmallAvif from "@/assets/art/calculator-s.avif";
import calculatorSmall from "@/assets/art/calculator-s.webp";
import calendarBigAvif from "@/assets/art/calendar-big.avif";
import calendarBig from "@/assets/art/calendar.webp";
import calendarSmallAvif from "@/assets/art/calendar-s.avif";
import calendarSmall from "@/assets/art/calendar-s.webp";
import cameraBigAvif from "@/assets/art/camera-big.avif";
import cameraBig from "@/assets/art/camera.webp";
import cameraSmallAvif from "@/assets/art/camera-s.avif";
import cameraSmall from "@/assets/art/camera-s.webp";
import capsuleBigAvif from "@/assets/art/capsule-big.avif";
import capsuleBig from "@/assets/art/capsule.webp";
import capsuleSmallAvif from "@/assets/art/capsule-s.avif";
import capsuleSmall from "@/assets/art/capsule-s.webp";
import carBigAvif from "@/assets/art/car-big.avif";
import carBig from "@/assets/art/car.webp";
import carSmallAvif from "@/assets/art/car-s.avif";
import carSmall from "@/assets/art/car-s.webp";
import cardsBigAvif from "@/assets/art/cards-big.avif";
import cardsBig from "@/assets/art/cards.webp";
import cardsSmallAvif from "@/assets/art/cards-s.avif";
import cardsSmall from "@/assets/art/cards-s.webp";
import cartBigAvif from "@/assets/art/cart-big.avif";
import cartBig from "@/assets/art/cart.webp";
import cartSmallAvif from "@/assets/art/cart-s.avif";
import cartSmall from "@/assets/art/cart-s.webp";
import chartBigAvif from "@/assets/art/chart-big.avif";
import chartBig from "@/assets/art/chart.webp";
import chartSmallAvif from "@/assets/art/chart-s.avif";
import chartSmall from "@/assets/art/chart-s.webp";
import chatBigAvif from "@/assets/art/chat-big.avif";
import chatBig from "@/assets/art/chat.webp";
import chatSmallAvif from "@/assets/art/chat-s.avif";
import chatSmall from "@/assets/art/chat-s.webp";
import chefBigAvif from "@/assets/art/chef-big.avif";
import chefBig from "@/assets/art/chef.webp";
import chefSmallAvif from "@/assets/art/chef-s.avif";
import chefSmall from "@/assets/art/chef-s.webp";
import chipBigAvif from "@/assets/art/chip-big.avif";
import chipBig from "@/assets/art/chip.webp";
import chipSmallAvif from "@/assets/art/chip-s.avif";
import chipSmall from "@/assets/art/chip-s.webp";
import chipcoinBigAvif from "@/assets/art/chipcoin-big.avif";
import chipcoinBig from "@/assets/art/chipcoin.webp";
import chipcoinSmallAvif from "@/assets/art/chipcoin-s.avif";
import chipcoinSmall from "@/assets/art/chipcoin-s.webp";
import clapperBigAvif from "@/assets/art/clapper-big.avif";
import clapperBig from "@/assets/art/clapper.webp";
import clapperSmallAvif from "@/assets/art/clapper-s.avif";
import clapperSmall from "@/assets/art/clapper-s.webp";
import clipboardBigAvif from "@/assets/art/clipboard-big.avif";
import clipboardBig from "@/assets/art/clipboard.webp";
import clipboardSmallAvif from "@/assets/art/clipboard-s.avif";
import clipboardSmall from "@/assets/art/clipboard-s.webp";
import cloudBigAvif from "@/assets/art/cloud-big.avif";
import cloudBig from "@/assets/art/cloud.webp";
import cloudSmallAvif from "@/assets/art/cloud-s.avif";
import cloudSmall from "@/assets/art/cloud-s.webp";
import companyBigAvif from "@/assets/art/company-big.avif";
import companyBig from "@/assets/art/company.webp";
import companySmallAvif from "@/assets/art/company-s.avif";
import companySmall from "@/assets/art/company-s.webp";
import cookieBigAvif from "@/assets/art/cookie-big.avif";
import cookieBig from "@/assets/art/cookie.webp";
import cookieSmallAvif from "@/assets/art/cookie-s.avif";
import cookieSmall from "@/assets/art/cookie-s.webp";
import cosmeticsBigAvif from "@/assets/art/cosmetics-big.avif";
import cosmeticsBig from "@/assets/art/cosmetics.webp";
import cosmeticsSmallAvif from "@/assets/art/cosmetics-s.avif";
import cosmeticsSmall from "@/assets/art/cosmetics-s.webp";
import craneBigAvif from "@/assets/art/crane-big.avif";
import craneBig from "@/assets/art/crane.webp";
import craneSmallAvif from "@/assets/art/crane-s.avif";
import craneSmall from "@/assets/art/crane-s.webp";
import cupBigAvif from "@/assets/art/cup-big.avif";
import cupBig from "@/assets/art/cup.webp";
import cupSmallAvif from "@/assets/art/cup-s.avif";
import cupSmall from "@/assets/art/cup-s.webp";
import displayBigAvif from "@/assets/art/display-big.avif";
import displayBig from "@/assets/art/display.webp";
import displaySmallAvif from "@/assets/art/display-s.avif";
import displaySmall from "@/assets/art/display-s.webp";
import dnaBigAvif from "@/assets/art/dna-big.avif";
import dnaBig from "@/assets/art/dna.webp";
import dnaSmallAvif from "@/assets/art/dna-s.avif";
import dnaSmall from "@/assets/art/dna-s.webp";
import dogBigAvif from "@/assets/art/dog-big.avif";
import dogBig from "@/assets/art/dog.webp";
import dogSmallAvif from "@/assets/art/dog-s.avif";
import dogSmall from "@/assets/art/dog-s.webp";
import drumBigAvif from "@/assets/art/drum-big.avif";
import drumBig from "@/assets/art/drum.webp";
import drumSmallAvif from "@/assets/art/drum-s.avif";
import drumSmall from "@/assets/art/drum-s.webp";
import envelopeBigAvif from "@/assets/art/envelope-big.avif";
import envelopeBig from "@/assets/art/envelope.webp";
import envelopeSmallAvif from "@/assets/art/envelope-s.avif";
import envelopeSmall from "@/assets/art/envelope-s.webp";
import excavatorBigAvif from "@/assets/art/excavator-big.avif";
import excavatorBig from "@/assets/art/excavator.webp";
import excavatorSmallAvif from "@/assets/art/excavator-s.avif";
import excavatorSmall from "@/assets/art/excavator-s.webp";
import factoryBigAvif from "@/assets/art/factory-big.avif";
import factoryBig from "@/assets/art/factory.webp";
import factorySmallAvif from "@/assets/art/factory-s.avif";
import factorySmall from "@/assets/art/factory-s.webp";
import firehelmetBigAvif from "@/assets/art/firehelmet-big.avif";
import firehelmetBig from "@/assets/art/firehelmet.webp";
import firehelmetSmallAvif from "@/assets/art/firehelmet-s.avif";
import firehelmetSmall from "@/assets/art/firehelmet-s.webp";
import flaskBigAvif from "@/assets/art/flask-big.avif";
import flaskBig from "@/assets/art/flask.webp";
import flaskSmallAvif from "@/assets/art/flask-s.avif";
import flaskSmall from "@/assets/art/flask-s.webp";
import gamepadBigAvif from "@/assets/art/gamepad-big.avif";
import gamepadBig from "@/assets/art/gamepad.webp";
import gamepadSmallAvif from "@/assets/art/gamepad-s.avif";
import gamepadSmall from "@/assets/art/gamepad-s.webp";
import gavelBigAvif from "@/assets/art/gavel-big.avif";
import gavelBig from "@/assets/art/gavel.webp";
import gavelSmallAvif from "@/assets/art/gavel-s.avif";
import gavelSmall from "@/assets/art/gavel-s.webp";
import gearBigAvif from "@/assets/art/gear-big.avif";
import gearBig from "@/assets/art/gear.webp";
import gearSmallAvif from "@/assets/art/gear-s.avif";
import gearSmall from "@/assets/art/gear-s.webp";
import giftBigAvif from "@/assets/art/gift-big.avif";
import giftBig from "@/assets/art/gift.webp";
import giftSmallAvif from "@/assets/art/gift-s.avif";
import giftSmall from "@/assets/art/gift-s.webp";
import globeBigAvif from "@/assets/art/globe-big.avif";
import globeBig from "@/assets/art/globe.webp";
import globeSmallAvif from "@/assets/art/globe-s.avif";
import globeSmall from "@/assets/art/globe-s.webp";
import govBigAvif from "@/assets/art/gov-big.avif";
import govBig from "@/assets/art/gov.webp";
import govSmallAvif from "@/assets/art/gov-s.avif";
import govSmall from "@/assets/art/gov-s.webp";
import gradcapBigAvif from "@/assets/art/gradcap-big.avif";
import gradcapBig from "@/assets/art/gradcap.webp";
import gradcapSmallAvif from "@/assets/art/gradcap-s.avif";
import gradcapSmall from "@/assets/art/gradcap-s.webp";
import hardhatBigAvif from "@/assets/art/hardhat-big.avif";
import hardhatBig from "@/assets/art/hardhat.webp";
import hardhatSmallAvif from "@/assets/art/hardhat-s.avif";
import hardhatSmall from "@/assets/art/hardhat-s.webp";
import hbmBigAvif from "@/assets/art/hbm-big.avif";
import hbmBig from "@/assets/art/hbm.webp";
import hbmSmallAvif from "@/assets/art/hbm-s.avif";
import hbmSmall from "@/assets/art/hbm-s.webp";
import heartBigAvif from "@/assets/art/heart-big.avif";
import heartBig from "@/assets/art/heart.webp";
import heartSmallAvif from "@/assets/art/heart-s.avif";
import heartSmall from "@/assets/art/heart-s.webp";
import houseBigAvif from "@/assets/art/house-big.avif";
import houseBig from "@/assets/art/house.webp";
import houseSmallAvif from "@/assets/art/house-s.avif";
import houseSmall from "@/assets/art/house-s.webp";
import keyBigAvif from "@/assets/art/key-big.avif";
import keyBig from "@/assets/art/key.webp";
import keySmallAvif from "@/assets/art/key-s.avif";
import keySmall from "@/assets/art/key-s.webp";
import laptopBigAvif from "@/assets/art/laptop-big.avif";
import laptopBig from "@/assets/art/laptop.webp";
import laptopSmallAvif from "@/assets/art/laptop-s.avif";
import laptopSmall from "@/assets/art/laptop-s.webp";
import magnifierBigAvif from "@/assets/art/magnifier-big.avif";
import magnifierBig from "@/assets/art/magnifier.webp";
import magnifierSmallAvif from "@/assets/art/magnifier-s.avif";
import magnifierSmall from "@/assets/art/magnifier-s.webp";
import mapBigAvif from "@/assets/art/map-big.avif";
import mapBig from "@/assets/art/map.webp";
import mapSmallAvif from "@/assets/art/map-s.avif";
import mapSmall from "@/assets/art/map-s.webp";
import medalBigAvif from "@/assets/art/medal-big.avif";
import medalBig from "@/assets/art/medal.webp";
import medalSmallAvif from "@/assets/art/medal-s.avif";
import medalSmall from "@/assets/art/medal-s.webp";
import megaphoneBigAvif from "@/assets/art/megaphone-big.avif";
import megaphoneBig from "@/assets/art/megaphone.webp";
import megaphoneSmallAvif from "@/assets/art/megaphone-s.avif";
import megaphoneSmall from "@/assets/art/megaphone-s.webp";
import memcoinBigAvif from "@/assets/art/memcoin-big.avif";
import memcoinBig from "@/assets/art/memcoin.webp";
import memcoinSmallAvif from "@/assets/art/memcoin-s.avif";
import memcoinSmall from "@/assets/art/memcoin-s.webp";
import micBigAvif from "@/assets/art/mic-big.avif";
import micBig from "@/assets/art/mic.webp";
import micSmallAvif from "@/assets/art/mic-s.avif";
import micSmall from "@/assets/art/mic-s.webp";
import microscopeBigAvif from "@/assets/art/microscope-big.avif";
import microscopeBig from "@/assets/art/microscope.webp";
import microscopeSmallAvif from "@/assets/art/microscope-s.avif";
import microscopeSmall from "@/assets/art/microscope-s.webp";
import milkBigAvif from "@/assets/art/milk-big.avif";
import milkBig from "@/assets/art/milk.webp";
import milkSmallAvif from "@/assets/art/milk-s.avif";
import milkSmall from "@/assets/art/milk-s.webp";
import newspaperBigAvif from "@/assets/art/newspaper-big.avif";
import newspaperBig from "@/assets/art/newspaper.webp";
import newspaperSmallAvif from "@/assets/art/newspaper-s.avif";
import newspaperSmall from "@/assets/art/newspaper-s.webp";
import noodlesBigAvif from "@/assets/art/noodles-big.avif";
import noodlesBig from "@/assets/art/noodles.webp";
import noodlesSmallAvif from "@/assets/art/noodles-s.avif";
import noodlesSmall from "@/assets/art/noodles-s.webp";
import paletteBigAvif from "@/assets/art/palette-big.avif";
import paletteBig from "@/assets/art/palette.webp";
import paletteSmallAvif from "@/assets/art/palette-s.avif";
import paletteSmall from "@/assets/art/palette-s.webp";
import parcelBigAvif from "@/assets/art/parcel-big.avif";
import parcelBig from "@/assets/art/parcel.webp";
import parcelSmallAvif from "@/assets/art/parcel-s.avif";
import parcelSmall from "@/assets/art/parcel-s.webp";
import phoneBigAvif from "@/assets/art/phone-big.avif";
import phoneBig from "@/assets/art/phone.webp";
import phoneSmallAvif from "@/assets/art/phone-s.avif";
import phoneSmall from "@/assets/art/phone-s.webp";
import piggyBigAvif from "@/assets/art/piggy-big.avif";
import piggyBig from "@/assets/art/piggy.webp";
import piggySmallAvif from "@/assets/art/piggy-s.avif";
import piggySmall from "@/assets/art/piggy-s.webp";
import planeBigAvif from "@/assets/art/plane-big.avif";
import planeBig from "@/assets/art/plane.webp";
import planeSmallAvif from "@/assets/art/plane-s.avif";
import planeSmall from "@/assets/art/plane-s.webp";
import plantBigAvif from "@/assets/art/plant-big.avif";
import plantBig from "@/assets/art/plant.webp";
import plantSmallAvif from "@/assets/art/plant-s.avif";
import plantSmall from "@/assets/art/plant-s.webp";
import plugBigAvif from "@/assets/art/plug-big.avif";
import plugBig from "@/assets/art/plug.webp";
import plugSmallAvif from "@/assets/art/plug-s.avif";
import plugSmall from "@/assets/art/plug-s.webp";
import podiumBigAvif from "@/assets/art/podium-big.avif";
import podiumBig from "@/assets/art/podium.webp";
import podiumSmallAvif from "@/assets/art/podium-s.avif";
import podiumSmall from "@/assets/art/podium-s.webp";
import policecapBigAvif from "@/assets/art/policecap-big.avif";
import policecapBig from "@/assets/art/policecap.webp";
import policecapSmallAvif from "@/assets/art/policecap-s.avif";
import policecapSmall from "@/assets/art/policecap-s.webp";
import pouchBigAvif from "@/assets/art/pouch-big.avif";
import pouchBig from "@/assets/art/pouch.webp";
import pouchSmallAvif from "@/assets/art/pouch-s.avif";
import pouchSmall from "@/assets/art/pouch-s.webp";
import pylonBigAvif from "@/assets/art/pylon-big.avif";
import pylonBig from "@/assets/art/pylon.webp";
import pylonSmallAvif from "@/assets/art/pylon-s.avif";
import pylonSmall from "@/assets/art/pylon-s.webp";
import receiptBigAvif from "@/assets/art/receipt-big.avif";
import receiptBig from "@/assets/art/receipt.webp";
import receiptSmallAvif from "@/assets/art/receipt-s.avif";
import receiptSmall from "@/assets/art/receipt-s.webp";
import ribbonBigAvif from "@/assets/art/ribbon-big.avif";
import ribbonBig from "@/assets/art/ribbon.webp";
import ribbonSmallAvif from "@/assets/art/ribbon-s.avif";
import ribbonSmall from "@/assets/art/ribbon-s.webp";
import robotBigAvif from "@/assets/art/robot-big.avif";
import robotBig from "@/assets/art/robot.webp";
import robotSmallAvif from "@/assets/art/robot-s.avif";
import robotSmall from "@/assets/art/robot-s.webp";
import robotarmBigAvif from "@/assets/art/robotarm-big.avif";
import robotarmBig from "@/assets/art/robotarm.webp";
import robotarmSmallAvif from "@/assets/art/robotarm-s.avif";
import robotarmSmall from "@/assets/art/robotarm-s.webp";
import rocketBigAvif from "@/assets/art/rocket-big.avif";
import rocketBig from "@/assets/art/rocket.webp";
import rocketSmallAvif from "@/assets/art/rocket-s.avif";
import rocketSmall from "@/assets/art/rocket-s.webp";
import rulerBigAvif from "@/assets/art/ruler-big.avif";
import rulerBig from "@/assets/art/ruler.webp";
import rulerSmallAvif from "@/assets/art/ruler-s.avif";
import rulerSmall from "@/assets/art/ruler-s.webp";
import safeBigAvif from "@/assets/art/safe-big.avif";
import safeBig from "@/assets/art/safe.webp";
import safeSmallAvif from "@/assets/art/safe-s.avif";
import safeSmall from "@/assets/art/safe-s.webp";
import satelliteBigAvif from "@/assets/art/satellite-big.avif";
import satelliteBig from "@/assets/art/satellite.webp";
import satelliteSmallAvif from "@/assets/art/satellite-s.avif";
import satelliteSmall from "@/assets/art/satellite-s.webp";
import scalesBigAvif from "@/assets/art/scales-big.avif";
import scalesBig from "@/assets/art/scales.webp";
import scalesSmallAvif from "@/assets/art/scales-s.avif";
import scalesSmall from "@/assets/art/scales-s.webp";
import scissorsBigAvif from "@/assets/art/scissors-big.avif";
import scissorsBig from "@/assets/art/scissors.webp";
import scissorsSmallAvif from "@/assets/art/scissors-s.avif";
import scissorsSmall from "@/assets/art/scissors-s.webp";
import scooterBigAvif from "@/assets/art/scooter-big.avif";
import scooterBig from "@/assets/art/scooter.webp";
import scooterSmallAvif from "@/assets/art/scooter-s.avif";
import scooterSmall from "@/assets/art/scooter-s.webp";
import serverBigAvif from "@/assets/art/server-big.avif";
import serverBig from "@/assets/art/server.webp";
import serverSmallAvif from "@/assets/art/server-s.avif";
import serverSmall from "@/assets/art/server-s.webp";
import shieldBigAvif from "@/assets/art/shield-big.avif";
import shieldBig from "@/assets/art/shield.webp";
import shieldSmallAvif from "@/assets/art/shield-s.avif";
import shieldSmall from "@/assets/art/shield-s.webp";
import shipBigAvif from "@/assets/art/ship-big.avif";
import shipBig from "@/assets/art/ship.webp";
import shipSmallAvif from "@/assets/art/ship-s.avif";
import shipSmall from "@/assets/art/ship-s.webp";
import shopBigAvif from "@/assets/art/shop-big.avif";
import shopBig from "@/assets/art/shop.webp";
import shopSmallAvif from "@/assets/art/shop-s.avif";
import shopSmall from "@/assets/art/shop-s.webp";
import sofaBigAvif from "@/assets/art/sofa-big.avif";
import sofaBig from "@/assets/art/sofa.webp";
import sofaSmallAvif from "@/assets/art/sofa-s.avif";
import sofaSmall from "@/assets/art/sofa-s.webp";
import solarBigAvif from "@/assets/art/solar-big.avif";
import solarBig from "@/assets/art/solar.webp";
import solarSmallAvif from "@/assets/art/solar-s.avif";
import solarSmall from "@/assets/art/solar-s.webp";
import stampBigAvif from "@/assets/art/stamp-big.avif";
import stampBig from "@/assets/art/stamp.webp";
import stampSmallAvif from "@/assets/art/stamp-s.avif";
import stampSmall from "@/assets/art/stamp-s.webp";
import steelBigAvif from "@/assets/art/steel-big.avif";
import steelBig from "@/assets/art/steel.webp";
import steelSmallAvif from "@/assets/art/steel-s.avif";
import steelSmall from "@/assets/art/steel-s.webp";
import stethoscopeBigAvif from "@/assets/art/stethoscope-big.avif";
import stethoscopeBig from "@/assets/art/stethoscope.webp";
import stethoscopeSmallAvif from "@/assets/art/stethoscope-s.avif";
import stethoscopeSmall from "@/assets/art/stethoscope-s.webp";
import stopwatchBigAvif from "@/assets/art/stopwatch-big.avif";
import stopwatchBig from "@/assets/art/stopwatch.webp";
import stopwatchSmallAvif from "@/assets/art/stopwatch-s.avif";
import stopwatchSmall from "@/assets/art/stopwatch-s.webp";
import suitcaseBigAvif from "@/assets/art/suitcase-big.avif";
import suitcaseBig from "@/assets/art/suitcase.webp";
import suitcaseSmallAvif from "@/assets/art/suitcase-s.avif";
import suitcaseSmall from "@/assets/art/suitcase-s.webp";
import tapBigAvif from "@/assets/art/tap-big.avif";
import tapBig from "@/assets/art/tap.webp";
import tapSmallAvif from "@/assets/art/tap-s.avif";
import tapSmall from "@/assets/art/tap-s.webp";
import tireBigAvif from "@/assets/art/tire-big.avif";
import tireBig from "@/assets/art/tire.webp";
import tireSmallAvif from "@/assets/art/tire-s.avif";
import tireSmall from "@/assets/art/tire-s.webp";
import toolsBigAvif from "@/assets/art/tools-big.avif";
import toolsBig from "@/assets/art/tools.webp";
import toolsSmallAvif from "@/assets/art/tools-s.avif";
import toolsSmall from "@/assets/art/tools-s.webp";
import toothBigAvif from "@/assets/art/tooth-big.avif";
import toothBig from "@/assets/art/tooth.webp";
import toothSmallAvif from "@/assets/art/tooth-s.avif";
import toothSmall from "@/assets/art/tooth-s.webp";
import tractorBigAvif from "@/assets/art/tractor-big.avif";
import tractorBig from "@/assets/art/tractor.webp";
import tractorSmallAvif from "@/assets/art/tractor-s.avif";
import tractorSmall from "@/assets/art/tractor-s.webp";
import trainBigAvif from "@/assets/art/train-big.avif";
import trainBig from "@/assets/art/train.webp";
import trainSmallAvif from "@/assets/art/train-s.avif";
import trainSmall from "@/assets/art/train-s.webp";
import truckBigAvif from "@/assets/art/truck-big.avif";
import truckBig from "@/assets/art/truck.webp";
import truckSmallAvif from "@/assets/art/truck-s.avif";
import truckSmall from "@/assets/art/truck-s.webp";
import tshirtBigAvif from "@/assets/art/tshirt-big.avif";
import tshirtBig from "@/assets/art/tshirt.webp";
import tshirtSmallAvif from "@/assets/art/tshirt-s.avif";
import tshirtSmall from "@/assets/art/tshirt-s.webp";
import umbrellaBigAvif from "@/assets/art/umbrella-big.avif";
import umbrellaBig from "@/assets/art/umbrella.webp";
import umbrellaSmallAvif from "@/assets/art/umbrella-s.avif";
import umbrellaSmall from "@/assets/art/umbrella-s.webp";
import waferBigAvif from "@/assets/art/wafer-big.avif";
import waferBig from "@/assets/art/wafer.webp";
import waferSmallAvif from "@/assets/art/wafer-s.avif";
import waferSmall from "@/assets/art/wafer-s.webp";
import washerBigAvif from "@/assets/art/washer-big.avif";
import washerBig from "@/assets/art/washer.webp";
import washerSmallAvif from "@/assets/art/washer-s.avif";
import washerSmall from "@/assets/art/washer-s.webp";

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
