import assert from 'node:assert/strict';
import { test } from 'node:test';
import { joinContacts } from '../data/joinContacts.js';
import { customers, NOW } from '../demo/customers.js';
import { readCustomer } from '../src/app/cards/customer.ts';
import { customerTime } from '../src/app/cards/customerTime.ts';
import { nextStep } from '../src/app/cards/hint.ts';
import { scoreCustomer } from '../src/app/cards/score.ts';

const open = ({ crm, logs }, extra = {}) =>
  readCustomer({ ...crm, demo_contact_summary: JSON.stringify(joinContacts(logs)), ...extra });

test('automatic messages, short dials and repeats are not contacts', () => {
  const sms = { sid: 'a', sent: '2026-03-01T10:00:00Z', from: 'customer', body: 'Hi' };
  const joined = joinContacts({
    calls: [{ callId: 1, startedAt: '2026-03-03T10:00:00Z', seconds: 8, direction: 'out' }],
    sms: [sms, sms, { sid: 'b', sent: '2026-03-02T10:00:00Z', from: 'us', body: 'Sale', campaign: true }],
  });
  assert.equal(joined.lastContact.text, 'Hi');
  assert.equal(joined.lastCall, null);
  assert.equal(joined.leftOut, 3);
});

test('the score explains itself', () => {
  const score = scoreCustomer(open(customers[0]), NOW);
  assert.equal(score.value, 82);
  assert.deepEqual(score.reasons.filter((r) => !r.good).map((r) => r.text), ['No site visit yet']);
});

test('an empty deal scores zero and does not break the card', () => {
  const empty = readCustomer({});
  const score = scoreCustomer(empty, NOW);
  assert.equal(score.value, 0);
  assert.equal(nextStep(empty, score, NOW).task, '');
});

test('the hint respects the clock on the customer’s side', () => {
  const title = (now) => {
    const c = open(customers[0]);
    return nextStep(c, scoreCustomer(c, now), now).title;
  };
  assert.equal(title(new Date('2026-03-12T18:15:00Z')), 'Call before 6 PM their time');
  assert.match(title(new Date('2026-03-12T10:00:00Z')), /^Wait/);
  assert.match(title(new Date('2026-03-12T23:30:00Z')), /^Too late/);
});

test('midnight and unknown zones', () => {
  assert.equal(customerTime('Europe/London', new Date('2026-01-10T00:30:00Z')).tooEarly, true);
  assert.equal(customerTime('Not/AZone', NOW), null);
  assert.equal(customerTime(null, NOW), null);
});
