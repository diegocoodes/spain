import Dexie, { type Table } from 'dexie';
import { z } from 'zod';
import { defaultSettings, type Settings, localDate, nextReview } from './study';
import { LEGACY_DATABASE_NAME, learnerName } from './brand';
export type Attempt = {
  id: string;
  exerciseId: string;
  lessonId: string;
  answer: string;
  correct: boolean;
  accent: boolean;
  createdAt: string;
};
export type Progress = {
  id: string;
  section: number;
  completed: boolean;
  completedDate?: string;
  scheduledDate?: string;
  selfAssessment?: Record<string, boolean>;
};
export type Note = {
  id: string;
  lessonId: string;
  tab: string;
  text: string;
  color: string;
  updatedAt: string;
};
export type Word = {
  id: string;
  es: string;
  pt: string;
  example: string;
  category: string;
  lessonId: string;
  favorite: boolean;
  level: number;
  due: string;
  learned: boolean;
};
export type Session = { id: string; lessonId: string; seconds: number; date: string };
export type Message = {
  id: string;
  conversation: string;
  role: 'user' | 'assistant';
  text: string;
  translation?: string;
  createdAt: string;
};
export type SettingRow = { id: 'preferences'; value: Settings };
export type PracticeAnswer = {
  exerciseId: string;
  answer: string;
  correct: boolean;
  accent: boolean;
  xp: number;
};
export type PracticeRun = {
  id: string;
  lessonId: string;
  round: number;
  exerciseIds: string[];
  answers: PracticeAnswer[];
  cursor: number;
  startedAt: string;
  completedAt?: string;
  bonus: number;
  xpBefore: number;
};
export type Reward = { id: string; lessonId: string; xp: number; createdAt: string };
export class StudyDatabase extends Dexie {
  progress!: Table<Progress, string>;
  attempts!: Table<Attempt, string>;
  notes!: Table<Note, string>;
  words!: Table<Word, string>;
  sessions!: Table<Session, string>;
  messages!: Table<Message, string>;
  settings!: Table<SettingRow, string>;
  dates!: Table<{ id: string; date: string }, string>;
  practice!: Table<PracticeRun, string>;
  rewards!: Table<Reward, string>;
  constructor(name = LEGACY_DATABASE_NAME) {
    super(name);
    this.version(1).stores({
      progress: 'id',
      attempts: 'id, exerciseId, lessonId, createdAt',
      notes: 'id, lessonId, tab',
      words: 'id,lessonId,due,category',
      sessions: 'id,date,lessonId',
      messages: 'id,conversation,createdAt',
      settings: 'id',
      dates: 'id',
    });
    this.version(2).stores({
      practice: 'id, lessonId, startedAt, completedAt',
      rewards: 'id, lessonId',
    });
  }
}
export const db = new StudyDatabase();
export const repository = {
  async preferences() {
    const settings = { ...defaultSettings, ...(await db.settings.get('preferences'))?.value };
    return { ...settings, name: learnerName(settings.name) };
  },
  async savePreferences(value: Settings) {
    await db.settings.put({ id: 'preferences', value });
  },
  async saveNote(lessonId: string, tab: string, text: string, color = 'yellow') {
    await db.notes.put({
      id: `${lessonId}:${tab}`,
      lessonId,
      tab,
      text,
      color,
      updatedAt: new Date().toISOString(),
    });
  },
  async section(id: string, section: number) {
    const previous = await db.progress.get(id);
    await db.progress.put({ ...previous, id, section, completed: previous?.completed ?? false });
  },
  async complete(id: string, date: string) {
    const old = await db.progress.get(id);
    await db.progress.put({
      ...old,
      id,
      section: old?.section ?? 0,
      completed: !old?.completed,
      completedDate: !old?.completed ? localDate() : undefined,
      scheduledDate: !old?.completed ? date : old?.scheduledDate,
    });
  },
  async review(id: string, rating: number) {
    const w = await db.words.get(id);
    if (w) await db.words.update(id, { ...nextReview(w.level, rating), learned: rating >= 2 });
  },
  async backup() {
    const entries = await Promise.all(db.tables.map(async (t) => [t.name, await t.toArray()]));
    return { version: 2, exportedAt: new Date().toISOString(), data: Object.fromEntries(entries) };
  },
  async restore(input: unknown) {
    const backup = backupSchema.parse(input);
    await db.transaction('rw', db.tables, async () => {
      for (const table of db.tables) {
        await table.clear();
        await table.bulkPut(backup.data[table.name as keyof typeof backup.data]);
      }
    });
  },
};
const s = z.string();
const date = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((x) => {
    const d = new Date(`${x}T12:00:00`);
    return !Number.isNaN(d.getTime()) && localDate(d) === x;
  });
export const settingsSchema = z
  .object({
    name: s.trim().min(1).max(80),
    start: date,
    days: z.array(z.number().int().min(0).max(6)).min(1),
    time: s.regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    duration: z.number().int().min(10).max(240),
    pauses: z.array(date),
    vacationStart: z.union([date, z.literal('')]),
    vacationEnd: z.union([date, z.literal('')]),
    fontSize: z.number().min(14).max(24),
    voice: s,
    rate: z.number().min(0.65).max(1.2),
    weeklyGoal: z.number().min(10).max(2000),
    rewardSounds: z.boolean().default(true),
  })
  .refine((v) => !v.vacationStart || !v.vacationEnd || v.vacationStart <= v.vacationEnd, {
    message: 'Fim das férias deve ser posterior ao início.',
  });
const dataSchema = z.object({
  progress: z.array(
    z.object({
      id: s,
      section: z.number().int().min(0).max(7),
      completed: z.boolean(),
      completedDate: date.optional(),
      scheduledDate: date.optional(),
      selfAssessment: z.record(s, z.boolean()).optional(),
    }),
  ),
  attempts: z.array(
    z.object({
      id: s,
      exerciseId: s,
      lessonId: s,
      answer: s,
      correct: z.boolean(),
      accent: z.boolean(),
      createdAt: s,
    }),
  ),
  notes: z.array(z.object({ id: s, lessonId: s, tab: s, text: s, color: s, updatedAt: s })),
  words: z.array(
    z.object({
      id: s,
      es: s,
      pt: s,
      example: s,
      category: s,
      lessonId: s,
      favorite: z.boolean(),
      level: z.number().int().min(0).max(5),
      due: date,
      learned: z.boolean(),
    }),
  ),
  sessions: z.array(z.object({ id: s, lessonId: s, seconds: z.number().min(0), date })),
  messages: z.array(
    z.object({
      id: s,
      conversation: s,
      role: z.enum(['user', 'assistant']),
      text: s,
      translation: s.optional(),
      createdAt: s,
    }),
  ),
  settings: z.array(z.object({ id: z.literal('preferences'), value: settingsSchema })).max(1),
  dates: z.array(z.object({ id: s, date })),
  practice: z
    .array(
      z.object({
        id: s,
        lessonId: s,
        round: z.number().int().min(-1).max(3),
        exerciseIds: z.array(s).min(1).max(20),
        answers: z
          .array(
            z.object({
              exerciseId: s,
              answer: s,
              correct: z.boolean(),
              accent: z.boolean(),
              xp: z.number().int().min(0).max(10),
            }),
          )
          .max(20),
        cursor: z.number().int().min(0).max(20),
        startedAt: s,
        completedAt: s.optional(),
        bonus: z.number().int().min(0).max(20),
        xpBefore: z.number().int().min(0),
      }),
    )
    .default([]),
  rewards: z
    .array(z.object({ id: s, lessonId: s, xp: z.number().int().min(0).max(20), createdAt: s }))
    .default([]),
});
export const backupSchema = z
  .object({ version: z.union([z.literal(1), z.literal(2)]), exportedAt: s, data: dataSchema })
  .superRefine((backup, ctx) => {
    for (const [name, rows] of Object.entries(backup.data)) {
      const ids = rows.map((x) => x.id);
      if (new Set(ids).size !== ids.length)
        ctx.addIssue({ code: 'custom', message: `IDs repetidos em ${name}` });
    }
  });
export function statistics(
  attempts: Attempt[],
  progress: Progress[],
  sessions: Session[],
  rewards: Reward[] = [],
) {
  const first = new Map<string, Attempt>(),
    last = new Map<string, Attempt>();
  [...attempts]
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .forEach((a) => {
      if (!first.has(a.exerciseId)) first.set(a.exerciseId, a);
      last.set(a.exerciseId, a);
    });
  const accuracy = (m: Map<string, Attempt>) =>
    m.size ? Math.round(([...m.values()].filter((a) => a.correct).length / m.size) * 100) : null;
  const mastered = new Set(attempts.filter((a) => a.correct).map((a) => a.exerciseId));
  const completed = progress.filter((p) => p.completed).length;
  return {
    first: accuracy(first),
    latest: accuracy(last),
    exercises: first.size,
    completed,
    minutes: Math.floor(sessions.reduce((a, s) => a + s.seconds, 0) / 60),
    xp:
      mastered.size * 10 +
      completed * 100 +
      rewards.reduce((total, reward) => total + reward.xp, 0),
    errors: [...last.values()].filter((x) => !x.correct),
  };
}
