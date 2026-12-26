export const ROUND_SIZE = 5;
export const COMPLETION_XP = 20;
export function levelFromXP(xp: number) {
  const safe = Math.max(0, Math.floor(xp));
  const level = Math.floor(safe / 100) + 1;
  return { level, current: safe % 100, required: 100, total: safe, nextAt: level * 100 };
}
