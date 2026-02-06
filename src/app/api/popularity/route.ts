import { NextResponse } from 'next/server';
import { getTopPopularSecurities } from '@/lib/services/popularity';

export async function GET() {
  return NextResponse.json(await getTopPopularSecurities(20));
}
