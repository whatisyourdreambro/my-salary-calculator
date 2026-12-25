// 직업별 급여 안내 — /job/[slug] 의 마지막 광고 아래에만 그린다(src/components/JobPayGuide.tsx).
// 규칙: 공식 자료를 직접 열어 확인한 것만 적는다. 추정·블로그·채용 사이트 후기는 쓰지 않는다.
//       다른 직업에도 그대로 쓸 수 있는 문장은 쓰지 않는다(시험이 직업끼리 같은 문장을 막는다).
//       새해 앞뒤 모두 맞게 '올해·내년' 대신 연도를 쓴다.

export interface JobPayBlock {
  /** 소제목 — 물음이나 짧은 이름 */
  title: string;
  text?: string[];
  /** [항목, 금액이나 설명] 두 칸 표 */
  rows?: [string, string][];
}

export interface JobPayGuide {
  /** 자료를 마지막으로 연 날 YYYY-MM-DD */
  checkedOn: string;
  /** 두세 문장. 이 직업의 급여가 무엇으로 정해지는지 숫자와 함께 바로 답한다 */
  lead: string;
  blocks: JobPayBlock[];
  /** 세전 연봉 → 세후 월급 예시. 세후 금액은 사이트 계산식이 채운다 */
  netExamples?: { label: string; annualManwon: number }[];
  /**
   * 국민연금 대신 공무원연금·군인연금을 내는 직업이면 적는다 — 세후 월급을 그 기여금으로 계산하고 고용보험료를 빼지 않는다.
   * mealIncluded: netExamples 금액에 정액급식비(월 16만원, 비과세)가 들어 있는지
   */
  publicPension?: { fund: "civil" | "military"; mealIncluded: boolean };
  /** 사이트 안에서 이어 볼 곳 */
  links: { href: string; label: string }[];
  /** 직접 연 공식 자료 두 곳 이상 */
  sources: { label: string; url: string }[];
}

export type JobPayPart = Readonly<Record<string, JobPayGuide>>;
