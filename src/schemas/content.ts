import { z } from 'zod';
const text = z.string().min(1);
const base = {
  id: text,
  prompt: text,
  hint: text,
  explanation: text,
  difficulty: z.enum(['inicial', 'prática', 'desafio']),
  skill: z.enum(['leitura', 'escrita', 'audição', 'vocabulário', 'gramática']),
  reference: text,
  answers: z.array(text).min(1),
  strictAccent: z.boolean().default(false),
};
export const exerciseSchema = z.discriminatedUnion('type', [
  z.object({ ...base, type: z.literal('choice'), options: z.array(text).min(2) }),
  z.object({ ...base, type: z.literal('gap') }),
  z.object({ ...base, type: z.literal('dictation'), audio: text }),
  z.object({ ...base, type: z.literal('match'), pairs: z.array(z.tuple([text, text])).min(2) }),
  z.object({ ...base, type: z.literal('order'), words: z.array(text).min(2) }),
  z.object({ ...base, type: z.literal('translation') }),
  z.object({
    ...base,
    type: z.literal('interpretation'),
    passage: text,
    options: z.array(text).min(2),
  }),
]);
export type Exercise = z.infer<typeof exerciseSchema>;
export const planSchema = z.object({
  id: text,
  number: z.number().int().min(1).max(24),
  module: z.number().int().min(1).max(4),
  title: text,
  translation: text,
  description: text,
  objectives: z.array(text).min(2),
  grammar: z.array(text).min(1),
  vocabulary: z.array(text).min(3),
  falseFriends: z.array(text).min(1),
  skills: z.array(text).min(2),
  criteria: z.array(text).min(2),
  duration: z.literal(90),
});
export type LessonPlan = z.infer<typeof planSchema>;
export const lessonSchema = z.object({
  id: text,
  summary: text,
  warmup: text,
  blocks: z.array(z.object({ title: text, body: text, examples: z.array(text).min(1) })).min(3),
  comparison: text,
  traps: z.array(text),
  falseFriends: z.array(z.object({ es: text, pt: text, note: text })),
  vocabulary: z.array(z.object({ es: text, pt: text, example: text, category: text })).min(10),
  dialogues: z
    .array(
      z.object({
        id: text,
        title: text,
        lines: z.array(z.object({ speaker: text, es: text, pt: text })).min(6),
      }),
    )
    .min(3),
  exercises: z.array(exerciseSchema).length(20),
  conversation: z.array(text).min(3),
  recap: z.array(text).min(3),
  selfAssessment: z.array(text).min(3),
  homework: text,
  finalTask: text,
});
export type LessonContent = z.infer<typeof lessonSchema>;
