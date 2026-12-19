export const BUFFER_OPTIONS = [0, 15, 30, 45, 60];

const DAY_MS = 24 * 60 * 60 * 1000;

type SlotTime = { startTime: Date; endTime: Date; bufferMinutes: number };

const until = (s: SlotTime) => s.endTime.getTime() + s.bufferMinutes * 60 * 1000;

// 2つの枠が、それぞれの終了後の休憩時間まで含めて重なるか
export const overlapsWithBuffer = (a: SlotTime, b: SlotTime) =>
  a.startTime.getTime() < until(b) && b.startTime.getTime() < until(a);

// 予約済みの枠のうち、この範囲の枠とぶつかる可能性があるものを探す条件
export const bookedNear = (from: Date, to: Date) => ({
  status: 'FULL',
  startTime: { lt: new Date(to.getTime() + DAY_MS) },
  endTime: { gt: new Date(from.getTime() - DAY_MS) },
});
