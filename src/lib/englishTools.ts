export const ENGLISH_TOOLS = [
  { slug: 'loan', title: 'Loan Payment Calculator', description: 'Estimate fixed monthly payments and total interest using your own loan amount, rate and term.' },
  { slug: 'compound-interest', title: 'Compound Interest Calculator', description: 'Explore an initial investment and monthly contributions under a constant return assumption.' },
  { slug: 'savings-goal', title: 'Savings Goal Calculator', description: 'Find the monthly contribution needed to reach a target by a chosen date.' },
  { slug: 'hourly-to-salary', title: 'Hourly to Annual Salary Calculator', description: 'Convert an hourly rate and your paid work schedule into weekly, monthly and annual gross pay.' },
  { slug: 'salary-raise', title: 'Salary Raise Calculator', description: 'Compare current and proposed gross pay, including an optional inflation assumption.' },
  { slug: 'bonus', title: 'Gross Bonus Calculator', description: 'Add a percentage of annual base salary and a fixed bonus without assuming a country’s tax rules.' },
  { slug: 'offer-compare', title: 'Gross Job Offer Comparison', description: 'Compare two offers by annual cash compensation and pay per scheduled work hour.' },
  { slug: 'work-time-cost', title: 'Work Time Cost Calculator', description: 'Translate a purchase price into work hours using the spendable hourly pay you enter.' },
  { slug: 'split-bill', title: 'Split Bill Calculator', description: 'Divide a bill, optional tip and added charge while reconciling currency rounding.' },
  { slug: 'fire', title: 'Financial Independence Target Calculator', description: 'Explore a spending-based investment target and an annual savings scenario with explicit assumptions.' },
] as const satisfies ReadonlyArray<{ slug: string; title: string; description: string }>;

export type EnglishToolSlug = typeof ENGLISH_TOOLS[number]['slug'];
export function getEnglishTool(slug: string) { return ENGLISH_TOOLS.find(tool => tool.slug === slug); }

export const ENGLISH_CURRENCIES = ['USD', 'EUR', 'GBP', 'KRW', 'JPY'] as const;
export type EnglishCurrency = typeof ENGLISH_CURRENCIES[number];
export function isEnglishCurrency(value: unknown): value is EnglishCurrency {
  return typeof value === 'string' && (ENGLISH_CURRENCIES as readonly string[]).includes(value);
}
export function englishCurrencyDigits(currency: EnglishCurrency) { return currency === 'KRW' || currency === 'JPY' ? 0 : 2; }
export function formatEnglishMoney(value: number, currency: EnglishCurrency) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, currencyDisplay: 'code', minimumFractionDigits: englishCurrencyDigits(currency), maximumFractionDigits: englishCurrencyDigits(currency) }).format(value);
}
