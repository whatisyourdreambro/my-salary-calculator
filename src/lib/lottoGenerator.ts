// src/lib/lottoGenerator.ts

export type GenerationStrategy =
 | "random"
 | "balancedOddEven"
 | "balancedHighLow";

/**
 * 주어진 조건에 맞는 로또 번호 한 세트를 생성합니다.
 * @param includeNumbers 반드시 포함할 숫자 배열
 * @param excludeNumbers 반드시 제외할 숫자 배열
 * @param strategy 생성 전략
 * @returns 6개의 숫자로 이루어진 배열
 */
const generateSingleSet = (
 includeNumbers: number[],
 excludeNumbers: number[],
 strategy: GenerationStrategy
): number[] => {
 const MAX_RETRY = 100; // 무한 루프 방지를 위한 재시도 횟수 제한
 let attempts = 0;

 // 실현 가능성 선검사 — 제외가 너무 많으면 6개를 만들 수 없다.
 // (호출부가 사용자 입력을 그대로 넘기므로 여기서 막아야 한다)
 const preExclude = new Set(excludeNumbers);
 const preInclude = new Set(includeNumbers.filter((n) => !preExclude.has(n)));
 if (45 - preExclude.size < 6) {
 throw new Error(
 `제외할 숫자가 너무 많아 6개를 만들 수 없습니다 (최대 ${45 - 6}개까지 제외 가능).`
 );
 }
 if (preInclude.size > 6) {
 throw new Error("반드시 포함할 숫자는 6개까지만 지정할 수 있습니다.");
 }

 // 균형 조건은 두 전략에만 건다. 화면이 다른 값(예: 꿈 해몽 "dream"·띠별 운세 "zodiac")을 넘기면 무작위로 뽑는다.
 const balance = strategy === "balancedOddEven" ? "홀짝" : strategy === "balancedHighLow" ? "고저" : null;
 const inGroup = (n: number) => (strategy === "balancedOddEven" ? n % 2 !== 0 : n > 22);
 const included = Array.from(preInclude);
 const available = Array.from({ length: 45 }, (_, i) => i + 1).filter(
 (n) => !preExclude.has(n) && !preInclude.has(n)
 );

 // 포함·제외 번호 때문에 균형(한쪽 2~4개)이 아예 불가능하면 알려 준다.
 // 종전에는 100번 헛돈 뒤 무작위 조합을 '균형' 결과인 것처럼 돌려줬다.
 if (balance) {
 const mostOf = (side: boolean) =>
 Math.min(
 6 - included.filter((n) => inGroup(n) !== side).length,
 [...included, ...available].filter((n) => inGroup(n) === side).length
 );
 if (mostOf(true) < 2 || mostOf(false) < 2) {
 throw new Error(
 `지금 포함·제외한 숫자로는 ${balance} 균형을 맞출 수 없습니다. 숫자를 바꾸거나 무작위로 만들어 주세요.`
 );
 }
 }

 while (attempts < MAX_RETRY) {
 const includeSet = new Set(includeNumbers);
 const excludeSet = new Set(excludeNumbers);
 const numbers = new Set<number>(includeSet);

 // 사용 가능한 전체 숫자 풀
 const availableNumbers = Array.from({ length: 45 }, (_, i) => i + 1).filter(
 (n) => !excludeSet.has(n) && !includeSet.has(n)
 );

 while (numbers.size < 6) {
 if (availableNumbers.length === 0) break;
 const randomIndex = Math.floor(Math.random() * availableNumbers.length);
 const randomNum = availableNumbers.splice(randomIndex, 1)[0];
 numbers.add(randomNum);
 }

 const finalSet = Array.from(numbers).sort((a, b) => a - b);

 if (finalSet.length !== 6) {
 attempts++;
 continue;
 }

 if (!balance) {
 return finalSet;
 }

 if (strategy === "balancedOddEven") {
 const oddCount = finalSet.filter((n) => n % 2 !== 0).length;
 // 홀수가 2~4개인 경우만 유효한 조합으로 인정
 if (oddCount >= 2 && oddCount <= 4) {
 return finalSet;
 }
 }

 if (strategy === "balancedHighLow") {
 const highCount = finalSet.filter((n) => n > 22).length;
 // 고수가 2~4개인 경우만 유효한 조합으로 인정
 if (highCount >= 2 && highCount <= 4) {
 return finalSet;
 }
 }

 attempts++;
 }

 // 균형이 되는 조합이 드물어(예: 홀수 4개 포함 + 짝수 2개만 남김) 재시도로 못 찾은 경우:
 // 양쪽을 2개씩 먼저 채우고 나머지를 무작위로 채운다. 한쪽이 2개 이상이면 다른 쪽은 4개 이하다.
 // 불가능한 입력은 위 선검사에서 이미 걸러졌다.
 const picked = [...included];
 const drawFrom = (pool: number[]) => {
 const n = pool[Math.floor(Math.random() * pool.length)];
 available.splice(available.indexOf(n), 1);
 picked.push(n);
 };
 for (const side of [true, false]) {
 while (picked.filter((n) => inGroup(n) === side).length < 2) {
 drawFrom(available.filter((n) => inGroup(n) === side));
 }
 }
 while (picked.length < 6) drawFrom(available);
 return picked.sort((a, b) => a - b);
};

/**
 * 로또 번호 세트를 생성합니다.
 * @param count 생성할 세트의 개수
 * @param includeNumbers 반드시 포함할 숫자 배열
 * @param excludeNumbers 반드시 제외할 숫자 배열
 * @param strategy 생성 전략
 * @returns 2차원 배열 형태의 로또 번호 세트
 */
export function generateLottoSets(
 count: number,
 includeNumbers: number[],
 excludeNumbers: number[],
 strategy: GenerationStrategy
): number[][] {
 if (count <= 0) return [];

 const includeSet = new Set(includeNumbers);
 const excludeSet = new Set(excludeNumbers);

 // 포함/제외 숫자가 서로 겹치는지 확인
 for (const num of includeSet) {
 if (excludeSet.has(num)) {
 throw new Error("포함할 숫자와 제외할 숫자는 서로 겹칠 수 없습니다.");
 }
 }

 if (includeSet.size > 5) {
 throw new Error("포함할 숫자는 5개를 초과할 수 없습니다.");
 }

 const finalSets: number[][] = [];
 for (let i = 0; i < count; i++) {
 finalSets.push(generateSingleSet(includeNumbers, excludeNumbers, strategy));
 }

 return finalSets;
}
