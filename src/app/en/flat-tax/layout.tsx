import JsonLd from "@/components/JsonLd";
import { softwareApplicationLd } from "@/lib/structuredData";
import { buildEnglishMetadata } from "@/lib/englishSeo";

export const metadata = buildEnglishMetadata({ title: "Korea Flat Tax 19% (21% from 2027) Calculator", description: "Compare Korea’s foreign-employee flat tax, 19% on 2026 pay and 21% from 2027 plus local tax, with progressive income tax. Eligibility checks and official sources.", path: "/en/flat-tax" });
export default function FlatTaxLayout({ children }: { children: React.ReactNode }) {
  return <><JsonLd data={softwareApplicationLd({ name: "Korea flat tax vs progressive tax", description: "A limited resident-employee income-tax comparison with national and local tax, explicit omissions and separate eligibility checks.", url: "/en/flat-tax", inLanguage: "en" })} />{children}</>;
}
