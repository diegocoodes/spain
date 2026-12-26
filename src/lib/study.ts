import { addDays, format, parseISO } from 'date-fns';
import type { Exercise } from '@/schemas/content';
import { DEFAULT_LEARNER_NAME } from './brand';
export const defaultSettings = {
  name: DEFAULT_LEARNER_NAME,
  start: '2026-12-28',
  days: [2, 4],
  time: '19:00',
  duration: 90,
  pauses: [] as string[],
  vacationStart: '',
  vacationEnd: '',
  fontSize: 16,
  voice: '',
  rate: 0.8,
  weeklyGoal: 180,
  rewardSounds: true,
};
export type Settings = typeof defaultSettings;
export const localDate = (d = new Date()) => format(d, 'yyyy-MM-dd');
export function schedule(
  settings: Settings,
  overrides: Record<string, string> = {},
  completed: Record<string, string> = {},
) {
  if (!settings.days.length) throw new Error('Selecione pelo menos um dia.');
  const result: Record<string, string> = {};
  let cursor = parseISO(settings.start);
  let count = 0;
  while (count < 24) {
    const date = localDate(cursor);
    if (
      settings.days.includes(cursor.getDay()) &&
      !settings.pauses.includes(date) &&
      !(
        settings.vacationStart &&
        settings.vacationEnd &&
        date >= settings.vacationStart &&
        date <= settings.vacationEnd
      )
    ) {
      const id = `lesson-${String(++count).padStart(2, '0')}`;
      result[id] = completed[id] || overrides[id] || date;
    }
    cursor = addDays(cursor, 1);
    if (cursor.getFullYear() > 2099) throw new Error('Cronograma fora do intervalo suportado.');
  }
  return result;
}
export const displayDate = (s: string) => format(parseISO(s), 'dd/MM/yyyy');
export function calendarICS(
  dates: Record<string, string>,
  settings: Settings,
  titles: Record<string, string>,
) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15);
  const escape = (s: string) =>
    s
      .replaceAll('\\', '\\\\')
      .replaceAll('\n', '\\n')
      .replaceAll(',', '\\,')
      .replaceAll(';', '\\;');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Hola Fernanda//Curso//PT-BR',
    'CALSCALE:GREGORIAN',
    'BEGIN:VTIMEZONE',
    'TZID:America/Recife',
    'BEGIN:STANDARD',
    'DTSTART:19700101T000000',
    'TZOFFSETFROM:-0300',
    'TZOFFSETTO:-0300',
    'TZNAME:-03',
    'END:STANDARD',
    'END:VTIMEZONE',
    ...Object.entries(dates).flatMap(([id, date]) => [
      'BEGIN:VEVENT',
      `UID:${id}@hola-diego.local`,
      `DTSTAMP:${stamp}Z`,
      `DTSTART;TZID=America/Recife:${date.replaceAll('-', '')}T${settings.time.replace(':', '')}00`,
      `DURATION:PT${settings.duration}M`,
      `SUMMARY:${escape(titles[id])}`,
      'END:VEVENT',
    ]),
    'END:VCALENDAR',
  ].join('\r\n');
}
const normalized = (s: string) =>
  s
    .normalize('NFC')
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase('es')
    .replace(/[¿?¡!.,;:]/g, '');
const unaccent = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u0301]/g, '')
    .normalize('NFC');
export function correct(ex: Exercise, value: string): { correct: boolean; accent: boolean } {
  const answer = normalized(value);
  const exact = ex.answers.some((x) => normalized(x) === answer);
  const accent = !exact && ex.answers.some((x) => unaccent(normalized(x)) === unaccent(answer));
  // Accent-only differences still require correction; never collapse ñ into n.
  return { correct: exact, accent };
}
export const intervals = [1, 3, 7, 14, 30, 60];
export function nextReview(level: number, rating: number, today = localDate()) {
  const next =
    rating === 0
      ? 0
      : rating === 1
        ? Math.max(0, level - 1)
        : Math.min(5, level + (rating === 3 ? 2 : 1));
  return {
    level: next,
    due: localDate(addDays(parseISO(today), rating === 0 ? 1 : intervals[next])),
  };
}
export function download(name: string, content: string, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
