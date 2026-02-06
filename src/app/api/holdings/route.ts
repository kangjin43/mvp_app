import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';

const MOCK_USER_ID = 'demo-user';

export async function GET() {
  const holdings = await prisma.userHolding.findMany({ where: { userId: MOCK_USER_ID } });
  return NextResponse.json(holdings);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const created = await prisma.userHolding.upsert({
    where: { userId_ticker: { userId: MOCK_USER_ID, ticker: String(body.ticker).toUpperCase() } },
    create: { userId: MOCK_USER_ID, ticker: String(body.ticker).toUpperCase(), quantity: Number(body.quantity), avgCost: Number(body.avgCost) },
    update: { quantity: Number(body.quantity), avgCost: Number(body.avgCost) }
  });
  return NextResponse.json(created);
}
