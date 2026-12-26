// 급여와 '상위 몇 %' 사이를 오가는 계산 — 순수 함수만(자료 없음). 화면(src/data/officialWageStats.ts)과
// 자료 생성기(scripts/gen-wage-stats.ts)가 같은 함수를 쓴다.

/** [급여, 그보다 많이 받는 사람의 비율 %] — 급여가 큰 점부터 */
export type WageCurve = readonly (readonly [pay: number, topPercent: number])[];

/**
 * 이 비율까지는 급여와 비율의 로그를 곧은 선으로 잇는다 — 윗쪽 급여는 몇 배씩 벌어져 곧은 선으로 이으면 비율이 부풀려진다.
 * 그 아래는 점이 1% 마다 있어 곧은 선으로 충분하다.
 */
const LOG_UP_TO_PERCENT = 10;
const onLogScale = (lowerTop: number, lowerPay: number) => lowerTop <= LOG_UP_TO_PERCENT && lowerPay > 0;

/** 이 급여보다 많이 받는 사람의 비율(%). 맨 위 점보다 크면 그 점의 비율, 맨 아래 점보다 작으면 0원에서 100% 로 잇는다 */
export function topPercentAt(curve: WageCurve, pay: number): number {
  if (!(pay > 0)) return 100;
  if (pay >= curve[0][0]) return curve[0][1];
  for (let i = 1; i < curve.length; i++) {
    const [lowerPay, lowerTop] = curve[i];
    if (pay < lowerPay) continue;
    const [upperPay, upperTop] = curve[i - 1];
    if (upperPay === lowerPay) return lowerTop;
    if (onLogScale(lowerTop, lowerPay)) {
      const t = Math.log(upperPay / pay) / Math.log(upperPay / lowerPay);
      return upperTop * (lowerTop / upperTop) ** t;
    }
    return upperTop + ((upperPay - pay) / (upperPay - lowerPay)) * (lowerTop - upperTop);
  }
  const [lastPay, lastTop] = curve[curve.length - 1];
  return lastTop + (100 - lastTop) * (1 - pay / lastPay);
}

/** 상위 몇 % 에 들려면 얼마를 받아야 하나 — topPercentAt 의 거꾸로 */
export function payAtTopPercent(curve: WageCurve, topPercent: number): number {
  if (topPercent <= curve[0][1]) return curve[0][0];
  for (let i = 1; i < curve.length; i++) {
    const [lowerPay, lowerTop] = curve[i];
    if (topPercent > lowerTop) continue;
    const [upperPay, upperTop] = curve[i - 1];
    if (upperTop === lowerTop) return lowerPay;
    if (onLogScale(lowerTop, lowerPay)) {
      const t = Math.log(topPercent / upperTop) / Math.log(lowerTop / upperTop);
      return upperPay * (lowerPay / upperPay) ** t;
    }
    return upperPay - ((topPercent - upperTop) / (lowerTop - upperTop)) * (upperPay - lowerPay);
  }
  const [lastPay, lastTop] = curve[curve.length - 1];
  return Math.max(0, lastPay * (1 - (topPercent - lastTop) / (100 - lastTop)));
}

/** 국가데이터처가 월 보수를 나눈 구간의 경계(만원). 마지막 구간은 1,000만원 이상 */
export const MONTHLY_PAY_EDGES = [85, 150, 250, 350, 450, 550, 650, 800, 1000] as const;

/** 단조 3차 곡선(Fritsch–Carlson, 가중 조화평균 기울기) — 점을 모두 지나고 점 사이에서 되돌아가지 않는다 */
function monotoneCubic(xs: readonly number[], ys: readonly number[], x: number): number {
  const h = xs.slice(1).map((next, i) => next - xs[i]);
  const d = h.map((step, i) => (ys[i + 1] - ys[i]) / step);
  const slope = (i: number) => {
    if (i === 0) return d[0];
    if (i === d.length) return d[d.length - 1];
    if (d[i - 1] * d[i] <= 0) return 0;
    const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1];
    return (a + b) / (a / d[i - 1] + b / d[i]);
  };
  let i = 0;
  while (i < h.length - 1 && x > xs[i + 1]) i++;
  const t = (x - xs[i]) / h[i];
  return ys[i] * (1 + 2 * t) * (1 - t) ** 2 + h[i] * slope(i) * t * (1 - t) ** 2
    + ys[i + 1] * t * t * (3 - 2 * t) + h[i] * slope(i + 1) * t * t * (t - 1);
}

/**
 * 한 달 보수가 이보다 많은 비율(%) — 구간별 비중(열 칸, 85만원 미만부터)을 아래에서부터 더해 매끄럽게 이은 값.
 * 1,000만원부터는 구간이 하나라 맨 위 칸의 비중만 돌려준다(그 안의 위치는 자료에 없다).
 */
export function topPercentInBrackets(shares: readonly number[], monthlyPay: number): number {
  if (!(monthlyPay > 0)) return 100;
  const total = shares.reduce((sum, share) => sum + share, 0); // 반올림 때문에 99.9~100.1
  const top = (shares[shares.length - 1] / total) * 100;
  if (monthlyPay >= MONTHLY_PAY_EDGES[MONTHLY_PAY_EDGES.length - 1]) return top;
  let below = 0;
  const cumulative = [0, ...MONTHLY_PAY_EDGES.map((_, i) => ((below += shares[i]) / total) * 100)];
  return 100 - monotoneCubic([0, ...MONTHLY_PAY_EDGES], cumulative, monthlyPay);
}

/** 그 나이대에서 상위 몇 % 에 드는 한 달 보수. 맨 위 구간 안이면 null */
export function monthlyPayAtTop(shares: readonly number[], topPercent: number): number | null {
  if (topPercent <= topPercentInBrackets(shares, Infinity)) return null;
  let low = 0, high: number = MONTHLY_PAY_EDGES[MONTHLY_PAY_EDGES.length - 1];
  for (let i = 0; i < 40; i++) {
    const middle = (low + high) / 2;
    if (topPercentInBrackets(shares, middle) > topPercent) low = middle; else high = middle;
  }
  return (low + high) / 2;
}
