// src/data/comparePairSlugs.ts
//
// 회사 비교 쪽(/salary-db/compare/[slug]) 주소 목록 — 고정본(2026-12-25, 413개).
//
// 종전에는 신입 연봉 순서로 그때그때 짝을 만들어, 연봉 숫자 하나만 고쳐도 공개된 주소가 A-vs-B 에서 B-vs-A 로 바뀌거나 사라졌다.
// 이제 주소는 이 목록이 정하고, 어느 쪽이 높은지는 화면이 숫자를 견주어 말한다.
// 처음 만든 규칙: 같은 업종의 상위 3개사끼리와 신입 연봉이 이웃한 회사끼리. 새 비교를 열 때는 여기에 직접 넣는다(이미 있는 주소는 지우지 않는다).
const INDUSTRY_PAIR_SLUGS: readonly string[] = `
nvidia-vs-samsung-display nvidia-vs-sk-hynix samsung-display-vs-sk-hynix sk-hynix-vs-semes semes-vs-lx-semicon
lx-semicon-vs-wonik-ips wonik-ips-vs-korea-sfa korea-sfa-vs-sk-siltron sk-siltron-vs-lg-display lg-display-vs-jusung-engineering
jusung-engineering-vs-samsung-electronics samsung-electronics-vs-db-hitek db-hitek-vs-hanmi-semiconductor
hanmi-semiconductor-vs-soulbrain soulbrain-vs-eo-technics eo-technics-vs-tckorea tckorea-vs-leeno-industrial
leeno-industrial-vs-dongjin-semichem dongjin-semichem-vs-wonik-qnc wonik-qnc-vs-nepes nepes-vs-hana-micron meta-vs-google
meta-vs-microsoft google-vs-microsoft microsoft-vs-naver-labs naver-labs-vs-kakao-brain kakao-brain-vs-samsung-research
samsung-research-vs-moloco moloco-vs-naver-cloud naver-cloud-vs-kakao-enterprise kakao-enterprise-vs-kt-cloud
kt-cloud-vs-accenture-korea accenture-korea-vs-posco-dx posco-dx-vs-sk-cc sk-cc-vs-sendbird sendbird-vs-megazone-cloud
megazone-cloud-vs-hyperconnect hyperconnect-vs-naver naver-vs-kakao kakao-vs-samsung-sds samsung-sds-vs-line-plus
line-plus-vs-zigbang zigbang-vs-lg-cns lg-cns-vs-naver-webtoon naver-webtoon-vs-lotte-data-comm lotte-data-comm-vs-woowabros
woowabros-vs-daangn daangn-vs-yeogi yeogi-vs-bespin-global bespin-global-vs-cj-olive-networks
cj-olive-networks-vs-hyundai-autoever amazon-vs-sk-planet amazon-vs-posco-international sk-planet-vs-posco-international
posco-international-vs-sk-networks sk-networks-vs-coupang coupang-vs-gs-shop gs-shop-vs-shinsegae shinsegae-vs-hyundai-dept
hyundai-dept-vs-coway coway-vs-hyundai-homeshopping hyundai-homeshopping-vs-11st 11st-vs-musinsa musinsa-vs-shinsegae-intl
shinsegae-intl-vs-ssg-dot-com ssg-dot-com-vs-lotte-shopping lotte-shopping-vs-emart emart-vs-hanwha-galleria
hanwha-galleria-vs-gs-retail gs-retail-vs-lotte-mart lotte-mart-vs-bgf-retail toss-vs-coupang-pay toss-vs-naver-financial
coupang-pay-vs-naver-financial naver-financial-vs-dunamu dunamu-vs-kakaobank kakaobank-vs-bithumb bithumb-vs-shinhan-card
shinhan-card-vs-kakaopay tesla-vs-kia tesla-vs-hyundai kia-vs-hyundai hyundai-vs-hyundai-mobis hyundai-mobis-vs-hyundai-transys
hyundai-transys-vs-hyundai-wia hyundai-wia-vs-hl-mando hl-mando-vs-hanon-system hanon-system-vs-gm-korea posco-future-m-vs-sk-on
posco-future-m-vs-samsung-sdi sk-on-vs-samsung-sdi samsung-sdi-vs-lgensol lgensol-vs-skiet skiet-vs-ecopro-bm ecopro-bm-vs-lnf
lnf-vs-ecopro ecopro-vs-solus-advanced solus-advanced-vs-nano-materials nano-materials-vs-cosmo-am-t cosmo-am-t-vs-sungeel-hitech
samsung-bioepis-vs-sk-bioscience samsung-bioepis-vs-samsung-medison sk-bioscience-vs-samsung-medison
samsung-medison-vs-samsung-biologics samsung-biologics-vs-sk-biopharm sk-biopharm-vs-yuhan yuhan-vs-dentium
dentium-vs-gc-greencross gc-greencross-vs-celltrion celltrion-vs-daewoong daewoong-vs-osstem-implant osstem-implant-vs-dong-a-st
dong-a-st-vs-hanmi hanmi-vs-chong-kun-dang chong-kun-dang-vs-hugel hugel-vs-hkinon hkinon-vs-seegene seegene-vs-medytox
medytox-vs-donga-pharmaceutical donga-pharmaceutical-vs-boryung boryung-vs-jwpharm jwpharm-vs-il-dong-pharma
il-dong-pharma-vs-boryung-pharmaceutical boryung-pharmaceutical-vs-alteogen alteogen-vs-ligachem-bio ligachem-bio-vs-abl-bio
abl-bio-vs-classys classys-vs-pharmaresearch pharmaresearch-vs-st-pharm st-pharm-vs-korea-pharma samsung-fire-vs-kic
samsung-fire-vs-kb-financial kic-vs-kb-financial kb-financial-vs-sk-square sk-square-vs-shinhan-financial
shinhan-financial-vs-hd-hyundai hd-hyundai-vs-hana-financial hana-financial-vs-kdb kdb-vs-hyundai-capital
hyundai-capital-vs-woori-financial woori-financial-vs-mirae-asset mirae-asset-vs-exim-bank exim-bank-vs-housing-finance
housing-finance-vs-depic depic-vs-nice-holdings nice-holdings-vs-nice-credit nice-credit-vs-credit-guarantee
credit-guarantee-vs-hyosung-tns hyosung-tns-vs-kibo kibo-vs-nps nps-vs-kamco kamco-vs-khug nexon-vs-krafton nexon-vs-smilegate
krafton-vs-smilegate smilegate-vs-pearlabyss pearlabyss-vs-ncsoft ncsoft-vs-netmarble netmarble-vs-shift-up
shift-up-vs-kakao-games kakao-games-vs-wemade wemade-vs-com2us com2us-vs-neowiz neowiz-vs-nexon-games nexon-games-vs-devsisters
devsisters-vs-doubleu-games doubleu-games-vs-webzen webzen-vs-gravity gravity-vs-joycity skt-vs-kt-research skt-vs-lg-uplus
kt-research-vs-lg-uplus lg-uplus-vs-kt kt-vs-sk-broadband apple-vs-samsung-electro-mechanics apple-vs-lg-innotek
samsung-electro-mechanics-vs-lg-innotek lg-innotek-vs-lgelectronics lgelectronics-vs-ls-cable ls-cable-vs-keti keti-vs-cuckoo
posco-vs-korea-zinc posco-vs-hyundai-steel korea-zinc-vs-hyundai-steel hyundai-steel-vs-seah-steel seah-steel-vs-dongkuk-steel
cjcheiljedang-vs-lotte-chilsung cjcheiljedang-vs-orion lotte-chilsung-vs-orion orion-vs-hitejinro hitejinro-vs-binggrae
binggrae-vs-lotte-wellfood lotte-wellfood-vs-nongshim nongshim-vs-kolmar-bnh kolmar-bnh-vs-ottogi ottogi-vs-cj-fresway
cj-fresway-vs-pulmuone pulmuone-vs-maeil-dairy maeil-dairy-vs-samyang-foods samyang-foods-vs-dongsuh-foods
dongsuh-foods-vs-hyundai-greenfood hyundai-greenfood-vs-daesang daesang-vs-dongwon-fnb dongwon-fnb-vs-starbucks-korea
starbucks-korea-vs-spc-samlip spc-samlip-vs-haitai-confectionery haitai-confectionery-vs-namyang-dairy kakao-style-vs-29cm
kakao-style-vs-amorepacific 29cm-vs-amorepacific amorepacific-vs-cosmax cosmax-vs-kolmar kolmar-vs-cj-oliveyoung
cj-oliveyoung-vs-kolon-industry kolon-industry-vs-lf s-oil-vs-sk-innovation s-oil-vs-gs-caltex sk-innovation-vs-gs-caltex
gs-caltex-vs-hd-hyundai-oilbank hd-hyundai-oilbank-vs-sk-gas sk-gas-vs-sk-energy sk-energy-vs-khnp khnp-vs-doosan-enerbility
doosan-enerbility-vs-doosan-fuel-cell doosan-fuel-cell-vs-hanwha-qcells hanwha-qcells-vs-ls-electric ls-electric-vs-k-water
k-water-vs-kaeri kaeri-vs-hyundai-lifeway hyundai-lifeway-vs-kogas kogas-vs-korea-env-corp korea-env-corp-vs-kepco kepco-vs-kdhc
kdhc-vs-kepco-engineering kepco-engineering-vs-korea-east-west-power korea-east-west-power-vs-korea-south-east-power
korea-south-east-power-vs-korea-southern-power korea-southern-power-vs-korea-western-power
korea-western-power-vs-korea-midland-power korea-midland-power-vs-kepco-kps kepco-kps-vs-kepco-kdn samsung-cnt-vs-sk-ecoplant
samsung-cnt-vs-samsung-engineering sk-ecoplant-vs-samsung-engineering samsung-engineering-vs-hyundai-engineering
hyundai-engineering-vs-hyundai-enc hyundai-enc-vs-posco-enc posco-enc-vs-dl-enc dl-enc-vs-gs-enc gs-enc-vs-hdc-hyundai
hdc-hyundai-vs-daewoo-enc daewoo-enc-vs-lh lh-vs-lotte-construction hd-ksoe-vs-hd-hyundai-electric hd-ksoe-vs-hd-hyundai-mipo
hd-hyundai-electric-vs-hd-hyundai-mipo hd-hyundai-mipo-vs-hd-hyundai-infracore hd-hyundai-infracore-vs-samsung-heavy
samsung-heavy-vs-doosan-bobcat doosan-bobcat-vs-hyosung-heavy hyosung-heavy-vs-hd-hyundai-heavy hd-hyundai-heavy-vs-hanwha-ocean
netflix-vs-cheil-worldwide netflix-vs-mbc cheil-worldwide-vs-mbc mbc-vs-innocean innocean-vs-sbs sbs-vs-cj-enm
cj-enm-vs-sm-entertainment sm-entertainment-vs-kakao-ent kakao-ent-vs-kt-skylife kt-skylife-vs-jyp-entertainment
jyp-entertainment-vs-ytn ytn-vs-yg-entertainment yg-entertainment-vs-hybe hybe-vs-jtbc jtbc-vs-studio-dragon
studio-dragon-vs-lg-hellovision lg-hellovision-vs-kbs kbs-vs-thepinkfong-company thepinkfong-company-vs-jyp jyp-vs-sm-ent
incheon-airport-vs-hmm incheon-airport-vs-hyundai-glovis hmm-vs-hyundai-glovis hyundai-glovis-vs-korean-air
korean-air-vs-korea-airports korea-airports-vs-korea-highway korea-highway-vs-cj-logistics cj-logistics-vs-korail korail-vs-hanjin
hanjin-vs-korea-post korea-post-vs-asiana asiana-vs-lotte-global-logistics lotte-global-logistics-vs-jeju-air
lg-chem-vs-kumho-petro lg-chem-vs-lotte-chemical kumho-petro-vs-lotte-chemical lotte-chemical-vs-hanwha-solutions
hanwha-solutions-vs-oci oci-vs-kcc kcc-vs-hyosung-tnc hanwha-systems-vs-hanwha-aerospace hanwha-systems-vs-lig-nex1
hanwha-aerospace-vs-lig-nex1 lig-nex1-vs-hyundai-rotem hyundai-rotem-vs-kai kai-vs-snt-motiv snt-motiv-vs-kaia-space
hana-bank-vs-nh-bank hana-bank-vs-kb-bank nh-bank-vs-kb-bank kb-bank-vs-shinhan-bank shinhan-bank-vs-toss-bank toss-bank-vs-ibk
ibk-vs-woori-bank woori-bank-vs-kbank kbank-vs-bnk-financial bnk-financial-vs-dgb-financial dgb-financial-vs-jb-financial
jb-financial-vs-sbi-savings-bank samsung-asset-vs-korea-investment samsung-asset-vs-meritz-securities
korea-investment-vs-meritz-securities meritz-securities-vs-samsung-securities samsung-securities-vs-kiwoom kiwoom-vs-nh-securities
nh-securities-vs-kb-securities kb-securities-vs-shinhan-securities shinhan-securities-vs-daishin-securities
daishin-securities-vs-toss-securities toss-securities-vs-sk-securities sk-securities-vs-hana-securities
hana-securities-vs-im-securities im-securities-vs-hyundai-motor-securities hyundai-motor-securities-vs-kotra
kotra-vs-eugene-investment eugene-investment-vs-hanwha-securities meritz-fire-vs-samsung-life meritz-fire-vs-db-insurance
samsung-life-vs-db-insurance db-insurance-vs-hyundai-marine hyundai-marine-vs-hanwha-general-ins hanwha-general-ins-vs-hanwha-life
hanwha-life-vs-kyobo-life kyobo-life-vs-fnh fnh-vs-lotte-insurance lotte-insurance-vs-kb-insurance kb-insurance-vs-shinhan-life
shinhan-life-vs-mirae-asset-life mirae-asset-life-vs-nh-life hyundai-card-vs-samsung-card hyundai-card-vs-lotte-card
samsung-card-vs-lotte-card lotte-card-vs-kb-kookmin-card kb-kookmin-card-vs-hana-card hana-card-vs-woori-card
woori-card-vs-bc-card skc-vs-hankook-tire skc-vs-hanwha-momentum hankook-tire-vs-hanwha-momentum hanwha-momentum-vs-ls-i-s
ls-i-s-vs-ls-mtron ls-mtron-vs-kist kist-vs-doosan-robotics doosan-robotics-vs-kitech nhis-vs-koica nhis-vs-etri koica-vs-etri
etri-vs-komsco komsco-vs-kspo kspo-vs-krc krc-vs-koroad koroad-vs-kcomwel myrealtrip-vs-knto myrealtrip-vs-kangwon-land
knto-vs-kangwon-land kangwon-land-vs-lotte-hotel lotte-hotel-vs-korea-racing-authority korea-racing-authority-vs-hotel-shilla
kakao-mobility-vs-sk-rent kakao-mobility-vs-lotte-rental sk-rent-vs-lotte-rental lg-hnh-vs-ktg lg-hnh-vs-hanssem ktg-vs-hanssem
hanssem-vs-lock-lock riiid-vs-class101 riiid-vs-fastcampus class101-vs-fastcampus fastcampus-vs-megastudy
megastudy-vs-visang-education visang-education-vs-etoos etoos-vs-ebs-korea samsung-seoul-hospital-vs-asan-medical-center
samsung-seoul-hospital-vs-severance-hospital asan-medical-center-vs-severance-hospital
severance-hospital-vs-seoul-national-university-hospital seoul-national-university-hospital-vs-catholic-medical-center
catholic-medical-center-vs-goryeo-university-hospital goryeo-university-hospital-vs-hanyang-university-hospital
hanyang-university-hospital-vs-hira mckinsey-korea-vs-bcg-korea mckinsey-korea-vs-bain-korea bcg-korea-vs-bain-korea
bain-korea-vs-pwc-korea pwc-korea-vs-kpmg-korea kpmg-korea-vs-deloitte-anjin deloitte-anjin-vs-ey-hanyoung
bae-kim-lee-vs-lee-international bae-kim-lee-vs-shin-kim lee-international-vs-shin-kim shin-kim-vs-yulchon
`.trim().split(/\s+/);

/**
 * 사람들이 실제로 견주는 짝 (2026-12-26) — 구글 검색 제안에 'A vs B'로 나오는 짝 가운데 직장으로 견줄 만한 곳만 골랐다.
 * 스포츠 구단, 카드·증권 앱, 주식 종목을 견주는 말은 뺐다. 업종이 다른 짝도 있다(삼성전자와 현대자동차 등).
 * 회사 쪽의 비교 링크는 이 짝을 먼저 보인다.
 */
export const COMPARE_DEMAND_SLUGS: readonly string[] = `
samsung-electronics-vs-sk-hynix samsung-electronics-vs-lgelectronics samsung-electronics-vs-hyundai
samsung-electronics-vs-samsung-electro-mechanics samsung-display-vs-samsung-electronics
samsung-cnt-vs-samsung-electronics sk-hynix-vs-hyundai samsung-sdi-vs-samsung-electronics
samsung-sds-vs-samsung-electronics samsung-biologics-vs-samsung-electronics hyundai-mobis-vs-samsung-electronics
hanwha-aerospace-vs-samsung-electronics
hana-bank-vs-woori-bank hana-bank-vs-shinhan-bank hana-bank-vs-ibk shinhan-bank-vs-ibk shinhan-bank-vs-woori-bank
woori-bank-vs-kb-bank credit-guarantee-vs-ibk credit-guarantee-vs-kibo toss-bank-vs-kb-bank
samsung-electro-mechanics-vs-lgelectronics lgelectronics-vs-lgensol lgelectronics-vs-hyundai-autoever
lg-cns-vs-lgelectronics hyundai-mobis-vs-lgelectronics lg-cns-vs-lg-uplus kt-vs-lg-cns sk-cc-vs-lg-cns
lg-cns-vs-hyundai-autoever samsung-sds-vs-lg-cns hyundai-autoever-vs-samsung-sds hanwha-systems-vs-hyundai-autoever
samsung-sds-vs-naver
hyundai-vs-hyundai-autoever hyundai-mobis-vs-kia hyundai-mobis-vs-hyundai-autoever hyundai-mobis-vs-hyundai-glovis
hyundai-wia-vs-hyundai posco-vs-hyundai hanwha-aerospace-vs-hyundai hanwha-aerospace-vs-hyundai-mobis
hl-mando-vs-hyundai-mobis hyundai-wia-vs-hyundai-mobis
samsung-electro-mechanics-vs-sk-hynix samsung-electro-mechanics-vs-samsung-display
samsung-electro-mechanics-vs-samsung-sdi samsung-sdi-vs-samsung-display lg-display-vs-samsung-display
wonik-ips-vs-jusung-engineering sk-hynix-vs-sk-square skt-vs-sk-hynix sk-on-vs-lgensol ecopro-vs-ecopro-bm
nps-vs-nhis kogas-vs-kepco kepco-kps-vs-kepco kepco-vs-kepco-engineering kepco-kdn-vs-kepco
hyundai-enc-vs-samsung-cnt hyundai-enc-vs-gs-enc hyundai-enc-vs-daewoo-enc daewoo-enc-vs-gs-enc
samsung-fire-vs-hyundai-marine samsung-fire-vs-samsung-life hyundai-marine-vs-kb-insurance samsung-life-vs-hanwha-life
samsung-fire-vs-kb-insurance meritz-fire-vs-samsung-fire db-insurance-vs-samsung-fire kb-insurance-vs-db-insurance
samsung-life-vs-samsung-securities samsung-asset-vs-samsung-securities
nh-securities-vs-samsung-securities korea-investment-vs-nh-securities korea-investment-vs-samsung-securities
mirae-asset-vs-samsung-securities samsung-securities-vs-kb-securities mirae-asset-vs-korea-investment
shinhan-securities-vs-samsung-securities mirae-asset-vs-kb-securities
hd-hyundai-heavy-vs-hd-ksoe samsung-heavy-vs-hd-hyundai-heavy hanwha-ocean-vs-samsung-heavy
hd-hyundai-vs-hd-hyundai-heavy hyosung-heavy-vs-hd-hyundai-electric hyosung-heavy-vs-ls-electric
hd-hyundai-electric-vs-ls-electric hanwha-aerospace-vs-kai doosan-enerbility-vs-hanwha-aerospace
hanwha-ocean-vs-hanwha-systems hanwha-ocean-vs-hanwha-aerospace hanwha-aerospace-vs-hyundai-rotem
posco-vs-posco-future-m
emart-vs-lotte-mart bgf-retail-vs-gs-retail emart-vs-coupang shinsegae-vs-emart musinsa-vs-cj-oliveyoung
musinsa-vs-coupang musinsa-vs-29cm coupang-vs-kurly cj-logistics-vs-coupang coupang-vs-woowabros ohou-vs-coupang
naver-vs-coupang amazon-vs-coupang
naver-vs-naver-cloud naver-vs-toss samsung-research-vs-naver nexon-vs-naver naver-vs-google kakao-vs-toss
kakaopay-vs-toss toss-bank-vs-toss toss-bank-vs-toss-securities toss-vs-kakaobank kakaobank-vs-toss-bank
kbank-vs-toss-bank kakaobank-vs-kbank toss-vs-dunamu bespin-global-vs-megazone-cloud
nexon-vs-ncsoft nexon-vs-netmarble
amorepacific-vs-lg-hnh sk-biopharm-vs-sk-bioscience samsung-bioepis-vs-samsung-biologics samsung-biologics-vs-celltrion
celltrion-vs-celltrion-pharm
samyang-foods-vs-nongshim nongshim-vs-ottogi maeil-dairy-vs-namyang-dairy
jeju-air-vs-korean-air korean-air-vs-asiana jtbc-vs-kbs mbc-vs-kbs sbs-vs-kbs jtbc-vs-mbc innocean-vs-cheil-worldwide
asan-medical-center-vs-seoul-national-university-hospital apple-vs-microsoft google-vs-apple nvidia-vs-tesla
yeogi-vs-yanolja
`.trim().split(/\s+/);

export const COMPARE_PAIR_SLUGS: readonly string[] = [...INDUSTRY_PAIR_SLUGS, ...COMPARE_DEMAND_SLUGS];
