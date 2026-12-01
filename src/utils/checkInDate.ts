const DHAKA_TIME_ZONE = 'Asia/Dhaka';

export function getDhakaCheckInDate(date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: DHAKA_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  const dhakaDate = `${values.year}-${values.month}-${values.day}`;

  if (Number(values.hour) >= 10) return dhakaDate;

  const previousDate = new Date(`${dhakaDate}T00:00:00.000Z`);
  previousDate.setUTCDate(previousDate.getUTCDate() - 1);
  return previousDate.toISOString().slice(0, 10);
}
