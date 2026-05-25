import { NextResponse } from 'next/server';
import { buildGraphData, computeDashboardStats } from '@/lib/data';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const type = url.searchParams.get('type') ?? 'graph';

  if (type === 'stats') {
    return NextResponse.json(computeDashboardStats());
  }

  return NextResponse.json(buildGraphData());
}
