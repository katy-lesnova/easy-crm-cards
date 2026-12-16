// Example customers. "Now" is fixed, so the page always looks the same.
export const NOW = new Date('2026-03-12T18:15:00Z');

export const customers = [
  {
    name: 'Elena Moss, home solar',
    crm: {
      demo_budget_confirmed: 'true', demo_start_period: 'month', demo_site_visit: 'none', demo_price_question: 'true',
      demo_payment_option: 'monthly', demo_offer_shown: 'full', demo_time_zone: 'America/New_York',
    },
    logs: {
      calls: [{ callId: 1, startedAt: '2026-03-10T15:00:00Z', seconds: 372, direction: 'out', result: 'Asked for a callback' },
        { callId: 2, startedAt: '2026-03-11T15:00:00Z', seconds: 9, direction: 'out' }],
      sms: [{ sid: 'a', sent: '2026-03-12T14:42:00Z', from: 'customer', body: '“Can I pay monthly?”' },
        { sid: 'b', sent: '2026-03-12T17:00:00Z', from: 'us', body: 'Spring offer', campaign: true }],
      emails: [{ messageId: 'x', date: '2026-03-12T08:00:00Z', incoming: false, subject: 'Newsletter', bulk: true }],
    },
  },
  {
    name: 'Omar Field, heat pump',
    crm: {
      demo_budget_confirmed: 'true', demo_start_period: 'later', demo_site_visit: 'none', demo_price_question: 'true',
      demo_payment_option: 'full', demo_offer_shown: 'full', demo_time_zone: 'America/Los_Angeles',
    },
    logs: {
      calls: [{ callId: 3, startedAt: '2026-03-09T19:00:00Z', seconds: 540, direction: 'in', result: 'Wants to compare two models' }],
    },
  },
  {
    name: 'Ruth Lane, home battery',
    crm: { demo_site_visit: 'none', demo_start_period: 'later', demo_time_zone: 'Europe/London' },
    logs: { emails: [{ messageId: 'y', date: '2026-03-02T09:30:00Z', incoming: false, subject: 'Your battery guide' }] },
  },
];
