import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get('q')?.toUpperCase() ?? '';
  const rows = await prisma.security.findMany({ where: { ticker: { contains: query } }, take: 20 });
  return NextResponse.json(rows);
}
