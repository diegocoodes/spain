import { z } from 'zod';
export const tutorReplySchema = z.object({
  message: z.string(),
  translation: z.string(),
  correction: z.string().nullable(),
  explanation: z.string(),
  nextQuestion: z.string(),
  suggestions: z.array(z.string()).max(4),
});
export type TutorReply = z.infer<typeof tutorReplySchema>;
const questions = [
  ['¿Cómo te llamas?', 'Como você se chama?', 'Me llamo Fernanda.'],
  ['¿De dónde eres?', 'De onde você é?', 'Soy de Brasil.'],
  ['¿Cómo estás hoy?', 'Como você está hoje?', 'Estoy bien, gracias.'],
];
const spelling = [
  ['¿Cómo se escribe tu nombre?', 'Como se escreve seu nome?', 'Efe, e, erre, ene, a, ene, de, a.'],
  ['¿Puedes deletrear tu apellido?', 'Pode soletrar seu sobrenome?', 'Ese, i, ele, uve, a.'],
  ['¿Cuál es tu correo?', 'Qual é seu e-mail?', 'fernanda@ejemplo.com'],
];
const numbers = [
  ['¿Cuántos años tienes?', 'Quantos anos você tem?', 'Tengo treinta años.'],
  ['¿Qué hora es?', 'Que horas são?', 'Son las dos.'],
  [
    '¿A qué hora empieza tu clase?',
    'A que horas começa sua aula?',
    'Mi clase empieza a las siete.',
  ],
];
export const guidedQuestions = (lesson: string) =>
  lesson === 'lesson-02' ? spelling : lesson === 'lesson-03' ? numbers : questions;
export function guidedReply(
  text: string,
  step: number,
  lesson: string,
): TutorReply & { advance: boolean } {
  const qs = guidedQuestions(lesson),
    index = step % qs.length,
    entry = qs[index],
    next = qs[(index + 1) % qs.length];
  const t = text.trim().toLowerCase();
  let valid = false,
    correction: string | null = null,
    explanation = '';
  if (lesson === 'lesson-02') {
    valid =
      index === 0
        ? /\befe\b.*\be\b.*\berre\b.*\bene\b.*\ba\b.*\bene\b.*\bde\b.*\ba\b/i.test(t) ||
          /\bde\b.*\bi\b.*\be\b.*\bge\b.*\bo\b/i.test(t)
        : index === 1
          ? t.split(/[,\s]+/).filter(Boolean).length >= 3 &&
            /ese|ele|eñe|uve|pe|eme|ene|a|e/i.test(t)
          : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t);
    explanation =
      'Este modo guiado reconhece apenas os padrões apresentados. Uma resposta diferente pode ser válida.';
  } else if (lesson === 'lesson-03') {
    valid =
      index === 0
        ? /^(yo )?tengo .+ años[.!]?$/.test(t)
        : index === 1
          ? /^(es la una|son las .+)/.test(t)
          : /a la(s)? .+/.test(t);
    explanation = 'Use tener para idade, es la/son las para a hora e a la/a las para compromissos.';
  } else {
    valid =
      index === 0
        ? /^(me llamo|soy|mi nombre es)\s+\S+/.test(t)
        : index === 1
          ? /^(yo )?soy de\s+\S+/.test(t)
          : /^(yo )?estoy (muy )?(bien|mal|cansad[oa]|feliz|más o menos)|^(muy )?bien|^más o menos/.test(
              t,
            );
    if (index === 0 && /^yo llamo/.test(t)) {
      correction = text.replace(/^yo llamo/i, 'Me llamo');
      explanation = 'Para informar o nome, usamos llamarse com me: me llamo.';
    } else
      explanation =
        'O modo guiado aceita padrões previstos; outras respostas corretas podem não ser reconhecidas.';
  }
  const help = /ajuda|ayuda|corrigir|no entiendo|devagar/.test(t);
  return {
    advance: valid,
    message: valid
      ? `¡Gracias! ${next[0]}`
      : help
        ? `Puedes responder: «${entry[2]}». ${entry[0]}`
        : correction
          ? `Una pequeña corrección: ${correction} ${entry[0]}`
          : `Vamos a practicar este modelo: «${entry[2]}». ${entry[0]}`,
    translation: valid ? `Obrigado! ${next[1]}` : entry[1],
    correction,
    explanation,
    nextQuestion: valid ? next[0] : entry[0],
    suggestions: [valid ? next[2] : entry[2], 'Necesito ayuda.'],
  };
}
