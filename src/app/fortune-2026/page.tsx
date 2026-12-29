"use client";

import { useState, type CSSProperties } from "react";
import Link from "@/components/AppLink";
import { Star, RefreshCw, ScrollText } from "lucide-react";
import Cheer from "@/components/play/Cheer";
import styles from "@/components/play/play.module.css";
import PageFooterAds from "@/components/PageFooterAds";
import ToolExplainerSection from "@/components/ToolExplainerSection";
import { GuideMidAd } from "@/components/AdPlacement";
const FORTUNES = {
 "재물운": [
 "재미로 보는 키워드는 신중함입니다. 실제 투자 시기와 자산 비중은 운세 결과로 정하지 말고, 자신의 목표와 감당할 수 있는 위험을 함께 살펴보세요.",
 "뜻밖의 수입이 3분기에 들어올 가능성이 높습니다. 단, 한 번에 몰아치는 투자보다 적립식이 긍정적인 결과를 가져옵니다.",
 "재물이 모이는 해입니다. 이미 보유한 자산을 다각화하고, 새로운 파생 수입원을 만드는 것이 중요합니다.",
 ],
 "커리어운": [
 "직장에서의 승진 또는 이직 기회가 찾아오는 시기입니다. 준비된 자에게 기회가 오듯, 포트폴리오 정비와 네트워킹이 핵심입니다.",
 "현재의 자리를 지키면서 조용히 역량을 쌓는 것이 좋은 시기입니다. 급격한 도전보다는 내실 다지기가 큰 도약으로 이어집니다.",
 "새로운 사람과의 만남이 커리어에 큰 전환점을 만들어 줍니다. 업계 모임이나 세미나 참여를 적극 고려해 보세요.",
 ],
 "연봉운": [
 "연봉 협상은 6월 이전에 적극적으로 나서는 것이 길하다 봅니다. 시장 시세 데이터를 충분히 준비하고 협상 자리에 임하세요.",
 "성과 기반의 보상 구조를 요구하는 것이 유리합니다. 기본급 인상보다 성과급, 주식보상 등의 협상이 더 큰 실익을 가져올 수 있습니다.",
 "이직을 통한 연봉 인상이 재직 인상보다 큰 결과를 만들어 내는 해입니다. 최소 2군데 이상 복수 지원하여 레버리지를 활용하세요.",
 ],
};

const ZODIAC_NAMES = ["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"];
const ELEMENTS = ["목(木)", "화(火)", "토(土)", "금(金)", "수(水)"];

// 1월생은 입춘(2월 4일 무렵) 전이라 앞 해의 띠·오행으로 본다. 2월생은 날짜를 받지 않아 그해 띠로 둔다.
const zodiacOf = (birthYear: number, birthMonth: number) => {
 const index = (birthMonth === 1 ? birthYear - 1 : birthYear) - 4;
 return { zodiac: ZODIAC_NAMES[index % 12], element: ELEMENTS[Math.floor((index % 10) / 2)] };
};

const MIN_BIRTH_YEAR = 1900;
const MAX_BIRTH_YEAR = 2026;

interface FortuneResult {
 birthYear: number;
 zodiac: string;
 element: string;
 moneyFortune: string;
 careerFortune: string;
 salaryFortune: string;
 score: number;
}

export default function FinancialFortunePage() {
 const [birthYear, setBirthYear] = useState(1990);
 const [birthMonth, setBirthMonth] = useState(1);
 const [result, setResult] = useState<FortuneResult | null>(null);

 const validYear = Number.isInteger(birthYear) && birthYear >= MIN_BIRTH_YEAR && birthYear <= MAX_BIRTH_YEAR;

 const calculate = () => {
 if (!validYear) return;
 const { zodiac, element } = zodiacOf(birthYear, birthMonth);

 const moneyFortune = FORTUNES["재물운"][(birthYear * 3 + birthMonth) % 3];
 const careerFortune = FORTUNES["커리어운"][(birthYear + birthMonth * 7) % 3];
 const salaryFortune = FORTUNES["연봉운"][(birthYear * 5 + birthMonth * 3) % 3];
 const score = 65 + ((birthYear + birthMonth * 17) % 31);
 
 setResult({ birthYear, zodiac, element, moneyFortune, careerFortune, salaryFortune, score });
 };

 return (
 <main className="w-full min-h-screen bg-white px-4 pt-28 pb-20 font-sans">
 <div className="max-w-2xl mx-auto">
 {/* Hero */}
 <div className="text-center mb-12 pb-10 border-b border-canvas">
 <Star className="w-12 h-12 text-primary mx-auto mb-4" />
 <h1 className="text-3xl font-black text-navy mb-3">2027 직장인 재물운·연봉운 사주</h1>
 <p className="text-faint-blue font-medium">태어난 연도와 월을 입력하면 2027년 재물운과 커리어운을 풀어드립니다.</p>
 </div>

 {/* Input */}
 <div className="bg-white border border-canvas rounded-2xl p-8 my-8 shadow-sm">
 <div className="grid grid-cols-2 gap-4 mb-6">
 <div>
 <label htmlFor="ms-fortune-2026-field-0" className="mb-2 block text-sm font-bold leading-4 text-muted-blue">출생 연도</label>
 <input data-number-format="calendar" id="ms-fortune-2026-field-0"
 type="number"
 min={MIN_BIRTH_YEAR}
 max={MAX_BIRTH_YEAR}
 value={birthYear || ""}
 onChange={e => setBirthYear(Number(e.target.value))}
 className="w-full border border-canvas rounded-xl px-4 py-3 text-navy font-bold text-xl text-center focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
 />
 </div>
 <div>
 <label htmlFor="ms-fortune-2026-field-1" className="mb-2 block text-sm font-bold leading-4 text-muted-blue">출생 월</label>
 <select id="ms-fortune-2026-field-1"
 value={birthMonth}
 onChange={e => setBirthMonth(Number(e.target.value))}
 className="w-full border border-canvas rounded-xl px-4 py-3 text-navy font-bold text-xl text-center focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
 >
 {Array.from({ length: 12 }, (_, i) => (
 <option key={i + 1} value={i + 1}>{i + 1}월</option>
 ))}
 </select>
 </div>
 </div>
 <button
 onClick={calculate}
 disabled={!validYear}
 className="w-full py-4 bg-primary hover:bg-primary/90 disabled:opacity-50 text-white font-black rounded-xl transition-colors shadow-md flex items-center justify-center gap-2"
 >
 <Star size={18} /> 2027년 운세 보기
 </button>
 </div>

 {result && (
 <div key={`${result.birthYear}-${result.score}-${result.moneyFortune.length}`} className="space-y-4">
 {/* 기본 정보 */}
 <div className={`flex items-center gap-5 rounded-2xl bg-primary p-5 text-white ${styles.reveal}`}>
 <p className="min-w-0 flex-1">
 <span className="block text-sm font-bold text-white/80">{result.birthYear}년생 · {result.element}</span>
 <span className="block text-4xl font-black leading-tight">{result.zodiac}띠</span>
 <span className="mt-1 block text-sm font-bold">2027 재물 지수 {result.score}점</span>
 </p>
 <div className="relative h-28 w-28 shrink-0">
 <svg aria-hidden="true" viewBox="0 0 100 100" className={styles.ring} style={{ "--v": result.score / 100, "--border": "0 0% 100% / 0.25", "--link": "0 0% 100%" } as CSSProperties}><circle cx="50" cy="50" r="44" pathLength="100" /><circle cx="50" cy="50" r="44" pathLength="100" /></svg>
 <b aria-hidden="true" className={`absolute inset-0 grid place-items-center text-3xl font-black ${styles.face}`}>{result.score}</b>
 <Cheer after={1100} reach={64} />
 </div>
 </div>

 {/* 운세 카드들 — 하나씩 뒤집힌다 */}
 {[
 { label: "💰 재물운", content: result.moneyFortune },
 { label: "📈 커리어운", content: result.careerFortune },
 { label: "💼 연봉운", content: result.salaryFortune },
 ].map((item, i) => (
 <div key={i} className={`rounded-2xl border border-canvas p-5 ${styles.tile}`} style={{ "--i": i * 1.6 } as CSSProperties}>
 <p className="mb-2 font-black text-navy">{item.label}</p>
 <p className="break-keep text-sm leading-6 text-muted-blue">{item.content}</p>
 </div>
 ))}

 <button
 onClick={() => setResult(null)}
 className="min-h-12 w-full border border-canvas rounded-xl text-muted-blue font-bold hover:bg-canvas transition-colors flex items-center justify-center gap-2"
 >
 <RefreshCw size={16} /> 다시 보기
 </button>
 </div>
 )}

 {/* 본문 중간 광고 — 운세 결과 영역과 자매 콘텐츠 링크 사이,
 하단 PageFooterAds 와는 링크·안내문 섹션으로 간격 확보 */}
 <GuideMidAd />

 <div className="mt-10">
 </div>

 {/* 자매 콘텐츠 상호 링크 */}
 <Link
 href="/fun/fortune"
 className="mt-2 w-full py-4 border border-canvas rounded-xl text-electric font-bold hover:bg-canvas transition-colors flex items-center justify-center gap-2"
 >
 <ScrollText aria-hidden className="shrink-0" size={18} /> <span className="break-keep">생년월일시로 보는 2027 신년운세 전체보기</span>
 </Link>

 {/* Disclaimer */}
 <p className="text-center text-xs text-faint-blue mt-8 leading-relaxed">
 출생 연도와 월로 미리 정한 문구를 고르는 재미용 콘텐츠입니다. 전통 사주 명식이나 실제 재물운을 산출하지 않으며, 투자·금융 결정에 활용하지 마세요.
 </p>
 </div>
 <PageFooterAds maxWidth="3xl" />
 {/* lens-meta-F10 (2026-11-13): 설명 글은 마지막 광고(PageFooterAds) 아래 */}
 <ToolExplainerSection path="/fortune-2026" />
 <p className="mx-auto -mt-6 mb-10 max-w-3xl px-4 text-sm leading-7 text-muted-foreground sm:px-6">
 이 화면은 입춘(2월 4일 무렵)을 띠가 바뀌는 날로 봅니다. 그래서 1월에 태어난 분은 앞 해의 띠로 보여 드립니다(예: 1990년 1월생은 뱀띠). 음력 설을 기준으로 하면 1월 말이나 2월에 태어난 분은 띠가 다를 수 있습니다.
 </p>
 </main>
 );
}