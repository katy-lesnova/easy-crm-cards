// Everything the card needs, already in plain words. The raw CRM fields are
// read in one place, so a renamed field is a one-line change.
export interface Customer {
  budgetConfirmed: boolean;
  startsWithinMonth: boolean;
  siteVisitDone: boolean;
  askedAboutPrice: boolean;
  paymentOption: 'monthly' | 'full' | null;
  offerShown: 'monthly' | 'full' | null;
  lastContact: { channel: string; at: Date; text: string; fromCustomer: boolean } | null;
  lastCall: { minutes: number; result: string } | null;
  timeZone: string | null;
}

export const CRM_FIELDS = [
  'demo_budget_confirmed', 'demo_start_period', 'demo_site_visit', 'demo_price_question',
  'demo_payment_option', 'demo_offer_shown', 'demo_contact_summary', 'demo_time_zone',
];

const option = (value: string | null | undefined) =>
  value === 'monthly' || value === 'full' ? value : null;

export const readCustomer = (crm: Record<string, string | null>): Customer => {
  // Written by data/joinContacts.js
  const summary = crm.demo_contact_summary ? JSON.parse(crm.demo_contact_summary) : {};
  return {
    budgetConfirmed: crm.demo_budget_confirmed === 'true',
    startsWithinMonth: crm.demo_start_period === 'month',
    siteVisitDone: crm.demo_site_visit === 'done',
    askedAboutPrice: crm.demo_price_question === 'true',
    paymentOption: option(crm.demo_payment_option),
    offerShown: option(crm.demo_offer_shown),
    lastContact: summary.lastContact
      ? { ...summary.lastContact, at: new Date(summary.lastContact.at) }
      : null,
    lastCall: summary.lastCall ?? null,
    timeZone: crm.demo_time_zone || null,
  };
};
