import type { Exercise } from '@/schemas/content';
const prompts: Record<string, [string, string, string]> = {
  'lesson-01-ex-09': [
    'Ao sair do café, escreva em espanhol: “Até logo.”',
    'Uma despedida para reencontrar alguém mais tarde.',
    'Hasta luego é uma despedida cotidiana sem indicar um dia específico.',
  ],
  'lesson-01-ex-10': [
    'Apresente-se em espanhol: “Me chamo Fernanda.”',
    'Use o verbo llamarse com me.',
    'Para informar o nome, dizemos me llamo Fernanda.',
  ],
  'lesson-01-ex-11': [
    'Você chega à aula às 15h. Escreva em espanhol: “Boa tarde.”',
    'Tardes é feminino plural.',
    'Buenas tardes é o cumprimento usado à tarde.',
  ],
  'lesson-02-ex-09': [
    'Traduza para espanhol, com o acento correto: “jardim”.',
    'A sílaba final é a mais forte.',
    'Jardín leva acento por ser oxítona terminada em n.',
  ],
  'lesson-02-ex-10': [
    'Escreva a palavra espanhola para “cachorro”.',
    'Entre vogais, use rr para o som forte.',
    'Perro é cachorro; pero, com um r, significa mas.',
  ],
  'lesson-02-ex-11': [
    'Escreva a palavra espanhola para “filho”.',
    'A palavra começa com h mudo.',
    'Hijo significa filho; o h não é pronunciado.',
  ],
  'lesson-03-ex-09': [
    'Diga em espanhol: “Tenho vinte e dois anos.”',
    'Idade usa tener; vinte e dois leva acento.',
    'Tengo veintidós años expressa a idade com tener.',
  ],
  'lesson-03-ex-10': [
    'Escreva 8h45 por extenso em espanhol usando “menos cuarto”.',
    'É um quarto de hora antes das nove.',
    'Son las nueve menos cuarto equivale a 8h45.',
  ],
  'lesson-03-ex-11': [
    'Escreva em espanhol: “Hoje é quinta-feira.”',
    'Hoje é hoy; quinta-feira é jueves.',
    'Hoy es jueves informa o dia atual.',
  ],
};
// Preserve every published auditory ID and attempt. Written variants have independent IDs and skills.
export function textPractice(exercise: Exercise): Exercise {
  if (exercise.type !== 'dictation') return exercise;
  const [prompt, hint, explanation] = prompts[exercise.id];
  return {
    ...exercise,
    id: `${exercise.id}-text`,
    type: 'translation',
    skill: 'escrita',
    prompt,
    hint,
    explanation,
  };
}
