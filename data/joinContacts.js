// Three systems, one answer: who spoke last, and how did the last call end?
//
// Calls, SMS and emails arrive in different shapes. This step runs before the
// card, so a rep never sees raw logs, and leaves out what is not a real contact:
// newsletters, automatic SMS, missed calls and records that arrived twice.

const fromCall = (c) => ({
  id: `call-${c.callId}`, channel: 'Call', at: c.startedAt, fromCustomer: c.direction === 'in',
  text: c.result ?? '', minutes: Math.round(c.seconds / 60), real: c.seconds >= 60,
});
const fromSms = (m) => ({
  id: `sms-${m.sid}`, channel: 'SMS', at: m.sent, fromCustomer: m.from === 'customer',
  text: m.body, real: !m.campaign,
});
const fromEmail = (e) => ({
  id: `email-${e.messageId}`, channel: 'Email', at: e.date, fromCustomer: e.incoming,
  text: e.subject, real: !e.bulk,
});

export const joinContacts = ({ calls = [], sms = [], emails = [] }) => {
  const all = [...calls.map(fromCall), ...sms.map(fromSms), ...emails.map(fromEmail)];
  const unique = [...new Map(all.map((c) => [c.id, c])).values()];
  const real = unique.filter((c) => c.real).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  const call = real.find((c) => c.channel === 'Call');
  const last = real[0];
  return {
    lastContact: last ? { channel: last.channel, at: last.at, text: last.text, fromCustomer: last.fromCustomer } : null,
    lastCall: call ? { minutes: call.minutes, result: call.text } : null,
    leftOut: all.length - real.length,
  };
};
