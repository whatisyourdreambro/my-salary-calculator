import type { CalcAfterAdsFacts } from "../LinksView";

// RL-30 CS-27 ② — 질병관리청 6단계(계산기 판정 batch2.ts bmi-quick 과 같은 경계)
export const facts: CalcAfterAdsFacts = {
  title: "성인 비만 판정 기준표(체질량지수)",
  columns: ["분류", "BMI(kg/m²)"],
  rows: [
    ["저체중", "18.5 미만"],
    ["정상", "18.5~22.9"],
    ["비만 전단계(과체중)", "23.0~24.9"],
    ["1단계 비만", "25.0~29.9"],
    ["2단계 비만", "30.0~34.9"],
    ["3단계 비만(고도 비만)", "35.0 이상"],
  ],
  note: "체질량지수는 체중(kg)을 키(m)의 제곱으로 나눈 값이며, 근육량이 많거나 고령이면 실제 체지방과 차이가 날 수 있습니다.",
  source: {
    label: "질병관리청 국가건강정보포털 — 비만(2026년 7월 29일 업데이트)",
    url: "https://health.kdca.go.kr/healthinfo/biz/health/gnrlzHealthInfo/gnrlzHealthInfo/gnrlzHealthInfoView.do?cntnts_sn=6694",
  },
};
