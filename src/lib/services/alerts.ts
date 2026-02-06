import { addDays, toUtcDate } from '@/lib/utils/date';
import { prisma } from '@/lib/db/prisma';
import { createEmailSender } from '@/lib/email/sender';

export async function sendUpcomingDividendAlerts() {
  const sender = createEmailSender();
  const now = toUtcDate(new Date());
  const end = addDays(now, 7);
  const email = process.env.MOCK_ALERT_EMAIL ?? 'investor@example.com';

  const holdings = await prisma.userHolding.findMany({ include: { security: { include: { dividendEvents: true } } } });
  const upcoming = holdings.flatMap((holding) => holding.security.dividendEvents
    .filter((event) => {
      if (!event.exDate && !event.payDate) return false;
      const dates = [event.exDate, event.payDate].filter(Boolean) as Date[];
      return dates.some((d) => toUtcDate(d) >= now && toUtcDate(d) <= end);
    })
    .map((event) => ({ ticker: holding.ticker, exDate: event.exDate, payDate: event.payDate })));

  if (upcoming.length === 0) return;

  await sender.send({
    to: email,
    subject: 'Dividend alerts (next 7 days)',
    html: `<ul>${upcoming.map((u) => `<li>${u.ticker}: ex ${u.exDate?.toISOString().slice(0, 10) ?? '-'}, pay ${u.payDate?.toISOString().slice(0, 10) ?? '-'}</li>`).join('')}</ul>`
  });
}
