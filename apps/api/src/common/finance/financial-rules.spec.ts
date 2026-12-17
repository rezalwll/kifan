import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  allocateInstallments,
  classifyBudget,
  classifyDueDate,
  reserveMonths,
  roundToMinorUnit,
} from './financial-rules.js';

type Scenario =
  | { kind: 'rounding'; amount: number; minorUnit: number; expected: number }
  | {
      kind: 'installments';
      principal: number;
      count: number;
      expected: number[];
    }
  | {
      kind: 'budget';
      budget: number;
      spent: number;
      warningRatio?: number;
      expected: string;
    }
  | {
      kind: 'due-date';
      today: string;
      dueDate: string;
      warningDays?: number;
      expected: string;
    }
  | {
      kind: 'reserve';
      liquidBalance: number;
      monthlyOutflow: number;
      expected: number;
    };

const fixtureRoot = join(import.meta.dirname, 'fixtures');
const fixtures = readdirSync(fixtureRoot, { recursive: true })
  .filter(
    (path): path is string =>
      typeof path === 'string' && path.endsWith('.json'),
  )
  .map((path) => ({
    path,
    value: JSON.parse(
      readFileSync(join(fixtureRoot, path), 'utf8'),
    ) as Scenario,
  }));

describe('reviewed financial policy scenarios', () => {
  it.each(fixtures)('satisfies $path', ({ value }) => {
    switch (value.kind) {
      case 'rounding':
        expect(roundToMinorUnit(value.amount, value.minorUnit)).toBe(
          value.expected,
        );
        break;
      case 'installments':
        expect(allocateInstallments(value.principal, value.count)).toEqual(
          value.expected,
        );
        expect(
          allocateInstallments(value.principal, value.count).reduce(
            (sum, part) => sum + part,
            0,
          ),
        ).toBe(value.principal);
        break;
      case 'budget':
        expect(
          classifyBudget(value.budget, value.spent, value.warningRatio),
        ).toBe(value.expected);
        break;
      case 'due-date':
        expect(
          classifyDueDate(value.today, value.dueDate, value.warningDays),
        ).toBe(value.expected);
        break;
      case 'reserve':
        expect(reserveMonths(value.liquidBalance, value.monthlyOutflow)).toBe(
          value.expected,
        );
    }
  });
});

it('rejects invalid calendar dates and non-finite amounts', () => {
  expect(() => classifyDueDate('2026-02-28', '2026-02-29')).toThrow();
  expect(() => classifyBudget(100, NaN)).toThrow();
  expect(() => reserveMonths(Infinity, 100)).toThrow();
});
