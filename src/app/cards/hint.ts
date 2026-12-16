import type { Customer } from './customer.ts';
import { customerTime } from './customerTime.ts';
import type { Score } from './score.ts';

export interface Hint {
  title: string;
  text: string;
  task: string; // the button creates a task with this name; empty = no button
}

// The texts are written together with the team lead. The first rule that fits
// wins, so a rep always sees one next step and not a list of advice.
const RULES: { when: (c: Customer, s: Score) => boolean; text: string; task: string }[] = [
  {
    when: (c) => c.paymentOption === 'monthly' && c.offerShown === 'full',
    text: 'Start with the monthly plan. The customer asked about it, and the last offer showed only the full price.',
    task: 'Call about the monthly plan',
  },
  {
    when: (c, s) => s.level !== 'low' && !c.siteVisitDone,
    text: 'Offer two dates for a site visit. Without it we cannot give a final price.',
    task: 'Call to book a site visit',
  },
  {
    when: (c) => c.lastContact !== null && c.lastContact.fromCustomer,
    text: 'The customer wrote last. Answer the question first, then ask about the start date.',
    task: 'Answer the customer',
  },
  {
    when: (_, s) => s.level !== 'low',
    text: 'Everything is ready. Walk through the offer and agree on a start date.',
    task: 'Call to agree on a start date',
  },
];

export const nextStep = (customer: Customer, score: Score, now: Date): Hint => {
  const rule = RULES.find((r) => r.when(customer, score));
  if (!rule) {
    return {
      title: 'No call needed now',
      text: 'It is too early. The monthly newsletter keeps the contact warm, and the score will change when the customer reacts.',
      task: '',
    };
  }
  const clock = customerTime(customer.timeZone, now);
  const title = !clock
    ? 'Check the time zone, then call'
    : clock.canCall
      ? 'Call before 6 PM their time'
      : clock.tooEarly
        ? 'Wait: call after 9 AM their time'
        : 'Too late today: call tomorrow after 9 AM their time';
  return { title, text: rule.text, task: rule.task };
};
