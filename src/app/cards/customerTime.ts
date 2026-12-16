export const CALL_FROM = 9;
export const CALL_UNTIL = 18;

// What the clock on the customer's wall shows, and whether it is a polite hour
export const customerTime = (timeZone: string | null, now: Date) => {
  if (!timeZone) return null;
  try {
    const text = now.toLocaleTimeString('en-US', { timeZone, timeStyle: 'short' });
    const hour = Number(now.toLocaleString('en-GB', { timeZone, hour: '2-digit' }));
    return {
      text: text.replace(/\s/g, ' '),
      canCall: hour >= CALL_FROM && hour < CALL_UNTIL,
      tooEarly: hour < CALL_FROM,
    };
  } catch {
    return null; // not a real time zone name, so better to show nothing
  }
};
