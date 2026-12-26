'use client';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, statistics } from '@/lib/database';
import { defaultSettings, schedule } from '@/lib/study';
import { learnerName } from '@/lib/brand';
export function useStudy() {
  const value = useLiveQuery(async () => {
    const [
      progress,
      attempts,
      notes,
      words,
      sessions,
      settings,
      dates,
      messages,
      practice,
      rewards,
    ] = await Promise.all([
      db.progress.toArray(),
      db.attempts.orderBy('createdAt').toArray(),
      db.notes.toArray(),
      db.words.toArray(),
      db.sessions.orderBy('date').toArray(),
      db.settings.get('preferences'),
      db.dates.toArray(),
      db.messages.toArray(),
      db.practice.orderBy('startedAt').toArray(),
      db.rewards.toArray(),
    ]);
    return {
      progress,
      attempts,
      notes,
      words,
      sessions,
      settings: { ...defaultSettings, ...settings?.value, name: learnerName(settings?.value.name) },
      dates,
      messages,
      practice,
      rewards,
    };
  }, []);
  const data = value ?? {
    progress: [],
    attempts: [],
    notes: [],
    words: [],
    sessions: [],
    settings: defaultSettings,
    dates: [],
    messages: [],
    practice: [],
    rewards: [],
  };
  const overrides = Object.fromEntries(data.dates.map((x) => [x.id, x.date]));
  const completed = Object.fromEntries(
    data.progress
      .filter((p) => p.completed && p.scheduledDate)
      .map((p) => [p.id, p.scheduledDate!]),
  );
  return {
    ...data,
    ready: !!value,
    schedule: schedule(data.settings, overrides, completed),
    stats: statistics(data.attempts, data.progress, data.sessions, data.rewards),
  };
}
