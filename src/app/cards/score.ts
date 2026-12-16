import type { Customer } from './customer.ts';

const DAY = 24 * 60 * 60 * 1000;

// The weights are agreed with the sales team and add up to 100. Each line has
// two texts, so the card can always explain the number next to it.
const SIGNALS: {
  points: number;
  yes: string;
  no: string;
  check: (c: Customer, now: Date) => boolean;
}[] = [
  { points: 30, yes: 'Budget confirmed', no: 'Budget unknown', check: (c) => c.budgetConfirmed },
  {
    points: 22,
    yes: 'Replied today',
    no: 'No reply today',
    check: (c, now) =>
      c.lastContact !== null &&
      c.lastContact.fromCustomer &&
      now.getTime() - c.lastContact.at.getTime() < DAY,
  },
  { points: 18, yes: 'Asked about price', no: 'No price question yet', check: (c) => c.askedAboutPrice },
  { points: 18, yes: 'Site visit done', no: 'No site visit yet', check: (c) => c.siteVisitDone },
  { points: 12, yes: 'Starts this month', no: 'Start date is open', check: (c) => c.startsWithinMonth },
];

export interface Score {
  value: number;
  level: 'high' | 'middle' | 'low';
  summary: string;
  advice: string;
  reasons: { good: boolean; text: string }[];
}

export const scoreCustomer = (customer: Customer, now: Date): Score => {
  const checked = SIGNALS.map((s) => ({ ...s, good: s.check(customer, now) }));
  const value = checked.reduce((sum, s) => sum + (s.good ? s.points : 0), 0);
  const level = value >= 70 ? 'high' : value >= 40 ? 'middle' : 'low';
  return {
    value,
    level,
    summary: { high: 'ready to buy', middle: 'interested', low: 'too early' }[level],
    advice: { high: 'Call today', middle: 'Call this week', low: 'Keep in touch' }[level],
    reasons: checked.map(({ good, yes, no }) => ({ good, text: good ? yes : no })),
  };
};
