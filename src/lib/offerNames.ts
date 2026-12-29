// 회사 고르는 쪽(/company/compare)에서 이직 오퍼 비교로 갈 때 두 회사의 이름만 넘긴다 — 이 탭의 sessionStorage 에서 한 번 쓰고 지운다 (2026-12-28).
// 금액은 넘기지 않는다: 회사 쪽의 금액은 추정이고, 오퍼 비교에는 받은 금액을 넣는다.
export const OFFER_NAMES_KEY = "moneysalary:offer-names";

export function takeOfferNames(storage: Pick<Storage, "getItem" | "removeItem">): [string, string] | null {
  try {
    const names: unknown = JSON.parse(storage.getItem(OFFER_NAMES_KEY) ?? "null");
    storage.removeItem(OFFER_NAMES_KEY);
    return Array.isArray(names) && names.length === 2 && names.every((name) => typeof name === "string" && name.length > 0 && name.length <= 60) ? (names as [string, string]) : null;
  } catch {
    return null;
  }
}
