import type { CalcAfterAdsFacts, CalcAfterAdsLinkItem } from "./LinksView";
import type { CalcNewsNoteItem } from "./NewsView";

/** data/<계산기>.ts 한 파일이 내보내는 것 */
export interface AfterTexts {
  news?: CalcNewsNoteItem;
  links?: readonly CalcAfterAdsLinkItem[];
  facts?: CalcAfterAdsFacts;
}
