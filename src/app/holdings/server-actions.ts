'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/db/prisma';

const MOCK_USER_ID = 'demo-user';

export async function upsertHoldingAction(formData: FormData) {
  const ticker = String(formData.get('ticker') ?? '').toUpperCase();
  const quantity = Number(formData.get('quantity') ?? 0);
  const avgCost = Number(formData.get('avgCost') ?? 0);

  await prisma.userHolding.upsert({
    where: { userId_ticker: { userId: MOCK_USER_ID, ticker } },
    create: { userId: MOCK_USER_ID, ticker, quantity, avgCost },
    update: { quantity, avgCost }
  });
  revalidatePath('/holdings');
}

export async function deleteHoldingAction(formData: FormData) {
  const id = String(formData.get('id') ?? '');
  if (id) {
    await prisma.userHolding.delete({ where: { id } });
    revalidatePath('/holdings');
  }
}
