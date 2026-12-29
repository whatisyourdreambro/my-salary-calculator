import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

// Execute the actual route's private calculation. No Next page export is added,
// and no alternate implementation is maintained by this regression test.
const source = readFileSync(new URL('../app/fire-calculator/Client.tsx', import.meta.url), 'utf8');
const ast = ts.createSourceFile('page.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const required = new Set(['parseNumber', 'strategyReturns', 'calculateFireDate']);
const statements = ast.statements.filter((statement) => ts.isVariableStatement(statement) &&
  statement.declarationList.declarations.some((declaration) =>
    ts.isIdentifier(declaration.name) && required.has(declaration.name.text)));
if (statements.length !== required.size) throw new Error('Actual FIRE calculation declarations changed');
const code = ts.transpileModule(statements.map((statement) => statement.getText(ast)).join('\n'), {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.None },
}).outputText;
type Event = { year: number; type: 'oneTimeExpense' | 'oneTimeIncome'; amount: string; description: string };
const calculate = new Function(code + '\nreturn calculateFireDate;')() as
  (inputs: Record<string, string>, events: Event[]) => Record<string, number>;
const inputs = {
  currentAge: '30', currentSavings: '100,000,000', monthlySavings: '0', salaryGrowthRate: '0',
  investmentStrategy: 'conservative', customReturn: '', monthlySpending: '1,000,000',
  retirementIncome: '0', withdrawalRate: '4',
};
const event = (type: Event['type'], amount: number): Event => ({ year: 1, type, amount: String(amount), description: 'test' });

describe('FIRE same-year life events from the actual route calculation', () => {
  it('includes every same-year expense in the projected assets', () => {
    const combined = calculate(inputs, [event('oneTimeExpense', 10_000_000), event('oneTimeExpense', 20_000_000)]);
    expect(combined).toEqual(calculate(inputs, [event('oneTimeExpense', 30_000_000)]));
    expect(combined.yearsToFire).toBeGreaterThan(calculate(inputs, [event('oneTimeExpense', 10_000_000)]).yearsToFire);
  });

  it('includes every same-year income and contributed amount', () => {
    const combined = calculate(inputs, [event('oneTimeIncome', 10_000_000), event('oneTimeIncome', 20_000_000)]);
    expect(combined).toEqual(calculate(inputs, [event('oneTimeIncome', 30_000_000)]));
    expect(combined.totalContributions).toBe(130_000_000);
    expect(combined.yearsToFire).toBeLessThan(calculate(inputs, [event('oneTimeIncome', 10_000_000)]).yearsToFire);
  });

  it('applies mixed income and expense to assets while keeping gross income as contributions', () => {
    const combined = calculate(inputs, [event('oneTimeExpense', 10_000_000), event('oneTimeIncome', 20_000_000)]);
    const netIncome = calculate(inputs, [event('oneTimeIncome', 10_000_000)]);
    expect(combined.yearsToFire).toBe(netIncome.yearsToFire);
    expect(combined.finalTargetAmount).toBe(netIncome.finalTargetAmount);
    expect(combined.totalContributions).toBe(120_000_000);
    expect(combined).toEqual(calculate(inputs, [event('oneTimeIncome', 20_000_000), event('oneTimeExpense', 10_000_000)]));
  });

  // Expected values come from a separate year-by-year ledger, not from the page code: assets x 1.04, then that year's
  // event, while the 300m target (12 x 1m / 4%) grows 2% a year. No event: ln 3 / ln(1.04 / 1.02) = 56.58, so 57 years.
  it.each([
    ['no event', [], { yearsToFire: 57, finalAge: 87, finalTargetAmount: 927_536_578, totalContributions: 100_000_000, totalReturns: 835_191_046 }],
    ['a 10m expense in year 1', [event('oneTimeExpense', 10_000_000)],
      { yearsToFire: 62, finalAge: 92, finalTargetAmount: 1_024_075_330, totalContributions: 100_000_000, totalReturns: 938_398_775 }],
    ['a 20m income in year 1', [event('oneTimeIncome', 20_000_000)],
      { yearsToFire: 48, finalAge: 78, finalTargetAmount: 776_121_116, totalContributions: 120_000_000, totalReturns: 663_409_137 }],
    ['the same 10m expense in year 3, which costs less growth', [{ ...event('oneTimeExpense', 10_000_000), year: 3 }],
      { yearsToFire: 62, finalAge: 92, finalTargetAmount: 1_024_075_330, totalContributions: 100_000_000, totalReturns: 946_652_637 }],
  ] as [string, Event[], Record<string, number>][])('applies %s in its own year', (_name, events, expected) => {
    // Coast target: 300m x (1.02 / 1.04)^35. Barista target: half of the spending, 6m / 4%.
    expect(calculate(inputs, events)).toMatchObject({ ...expected, coastFireTarget: 152_040_886, baristaTargetAmount: 150_000_000 });
  });
});
