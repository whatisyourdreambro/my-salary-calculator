import type { ToolExplainer } from "@/lib/toolExplainers";

// src/components/calculators/MathCalculators.tsx(비율·비중·증감률 카드, 산식 src/lib/percentCalculator.ts)와
// life/LifeCalculators.tsx UnitConverter(cm → inch·feet, kg → lb).
const explainer: ToolExplainer = {
  heading: "퍼센트·단위 계산은 이렇게 합니다",
  paragraphs: [
    "비율 계산은 전체값에 비율을 곱해 100으로 나누고, 비중 계산은 일부값을 전체값으로 나눠 100을 곱합니다. 증감률은 바뀐 값에서 기존 값을 뺀 차이를 기존 값으로 나눠 구하므로, 작년 200만원에서 올해 230만원이 되면 15% 증가입니다. 할인가도 같은 방식이라 30,000원에서 20%인 6,000원을 빼면 24,000원입니다.",
    "할인이나 인상이 여러 번 겹치면 비율을 더하지 말고 차례로 곱해야 합니다. 10% 할인 뒤 다시 10% 할인은 20%가 아니라 19% 할인입니다. 연봉 인상률처럼 기준 시점이 다른 비율을 비교할 때는 같은 기준값으로 맞춘 뒤 계산하세요. 단위 변환기는 센티미터를 인치·피트로(1cm = 0.393701인치), 킬로그램을 파운드로(1kg = 2.20462파운드) 바꿔 소수 둘째 자리까지 보여 줍니다.",
  ],
};

export default explainer;
