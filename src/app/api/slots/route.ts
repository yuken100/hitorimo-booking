import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { LEAD_MS } from '@/lib/config';
import { bookedNear, overlapsWithBuffer } from '@/lib/slots';

export const dynamic = 'force-dynamic';

const WINDOW_DAYS = 60;

// 予約ページに出す枠：開始24時間後以降〜60日先までの空き枠（予約済みの枠の休憩時間とぶつかる枠は除く）
export async function GET() {
  try {
    const now = Date.now();
    const from = new Date(now + LEAD_MS);
    const to = new Date(now + WINDOW_DAYS * 24 * 60 * 60 * 1000);
    const [open, booked] = await Promise.all([
      prisma.slot.findMany({
        where: { status: 'OPEN', startTime: { gte: from, lte: to } },
        select: { id: true, startTime: true, endTime: true, status: true, bufferMinutes: true },
        orderBy: { startTime: 'asc' },
      }),
      prisma.slot.findMany({
        where: bookedNear(from, to),
        select: { startTime: true, endTime: true, bufferMinutes: true },
      }),
    ]);
    const available = open
      .filter((s) => !booked.some((b) => overlapsWithBuffer(s, b)))
      .map(({ bufferMinutes: _buffer, ...s }) => s);
    return NextResponse.json(available);
  } catch (error) {
    console.error('Error fetching slots:', error);
    return NextResponse.json({ error: 'Failed to fetch slots' }, { status: 500 });
  }
}
