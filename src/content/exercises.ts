import { exerciseSchema, type Exercise } from '@/schemas/content';
type Item = [string, string, string, string, string?];
// Each authored item supplies its own answer, hint and rationale; IDs remain stable.
function create(
  lesson: number,
  choices: Item[],
  gaps: Item[],
  dictations: Item[],
  matches: [string, [string, string][], string, string][],
  orders: Item[],
  translations: Item[],
  interpretation: [string, string, string, string[], string, string],
): Exercise[] {
  const prefix = `lesson-${String(lesson).padStart(2, '0')}`;
  const items: Record<string, unknown>[] = [];
  const add = (
    type: string,
    prompt: string,
    answer: string,
    hint: string,
    explanation: string,
    extra = {},
  ) => items.push({ type, prompt, answers: answer.split('|'), hint, explanation, ...extra });
  choices.forEach(([p, a, h, e, o]) =>
    add('choice', p, a, h, e, { options: [a, ...(o || '').split('|')] }),
  );
  gaps.forEach(([p, a, h, e]) => add('gap', p, a, h, e));
  dictations.forEach(([p, a, h, e]) => add('dictation', p, a, h, e, { audio: a }));
  matches.forEach(([p, pairs, h, e]) =>
    add('match', p, pairs.map((x) => x.join(' → ')).join('; '), h, e, { pairs }),
  );
  orders.forEach(([p, a, h, e]) => add('order', p, a, h, e, { words: a.split(' ') }));
  translations.forEach(([p, a, h, e]) => add('translation', p, a, h, e));
  const [p, passage, a, options, h, e] = interpretation;
  add('interpretation', p, a, h, e, { passage, options });
  return items.map((x, i) =>
    exerciseSchema.parse({
      ...x,
      answers: [
        ...(x.answers as string[]),
        ...(x.answers as string[])
          .filter((answer) => answer.includes('Fernanda'))
          .map((answer) => answer.replaceAll('Fernanda', 'Diego')),
      ],
      id: `${prefix}-ex-${String(i + 1).padStart(2, '0')}`,
      reference: prefix,
      difficulty: i < 8 ? 'inicial' : i < 17 ? 'prática' : 'desafio',
      skill:
        x.type === 'dictation'
          ? 'audição'
          : x.type === 'translation' || x.type === 'order'
            ? 'escrita'
            : x.type === 'interpretation'
              ? 'leitura'
              : x.type === 'match'
                ? 'vocabulário'
                : 'gramática',
      strictAccent: lesson === 2 || i === 1,
    }),
  );
}
export const exercises01 = create(
  1,
  [
    [
      'São 9h e você chega à aula. Qual cumprimento é adequado?',
      'Buenos días.',
      'Pense no período da manhã.',
      'Buenos días é o cumprimento habitual pela manhã.',
      'Buenas noches.|Hasta mañana.',
    ],
    [
      'Complete a pergunta dirigida a um colega: ¿Y ___?',
      'tú',
      'O pronome sujeito recebe acento.',
      'Tú significa você; tu sem acento é possessivo.',
      'tu|usted es',
    ],
    [
      'Como perguntar o nome de maneira informal?',
      '¿Cómo te llamas?',
      'Use llamarse com te.',
      'Te acompanha a forma llamas na pergunta informal.',
      '¿Cómo me llamo?|¿Cómo estás?',
    ],
    [
      'Ao conhecer uma cliente em contexto formal, você diz:',
      'Mucho gusto. ¿Cómo está usted?',
      'Observe o tratamento respeitoso.',
      'Usted combina com está, sem o s final de estás.',
      '¿Qué tal, tú estás usted?|Nos vemos ayer.',
    ],
  ],
  [
    [
      'Complete: Me ___ Fernanda.',
      'llamo',
      'A expressão começa com me.',
      'Me llamo é a forma de informar seu nome.',
    ],
    [
      'Complete a origem: Soy ___ Brasil.',
      'de',
      'A origem vem após uma preposição.',
      'Ser de informa origem: soy de Brasil.',
    ],
    [
      'Complete: Muy bien, ___.',
      'gracias',
      'Você está agradecendo.',
      'Gracias expressa agradecimento; a resposta pode ser de nada.',
    ],
    [
      'Complete a localização da moradia: Vivo ___ Recife.',
      'en',
      'Em espanhol, morar em é vivir en.',
      'A cidade de residência vem com en, sem traduzir por em.',
    ],
  ],
  [
    [
      'Ouça a despedida e escreva o que ouviu.',
      'Hasta luego.',
      'São duas palavras.',
      'Hasta luego é uma despedida sem compromisso de dia específico.',
    ],
    [
      'Ouça a apresentação e transcreva.',
      'Me llamo Fernanda.',
      'Lembre a expressão do nome.',
      'Llamarse usa o pronome me para falar de si.',
    ],
    [
      'Ouça o cumprimento e transcreva.',
      'Buenas tardes.',
      'É um cumprimento após o meio-dia.',
      'Tardes é feminino plural, por isso usamos buenas.',
    ],
  ],
  [
    [
      'Associe as expressões de cortesia.',
      [
        ['Gracias', 'Obrigado'],
        ['De nada', 'De nada'],
        ['Por favor', 'Por favor'],
      ],
      'Comece pelo agradecimento.',
      'Gracias agradece; de nada responde ao agradecimento; por favor acompanha pedidos.',
    ],
    [
      'Associe perguntas e intenções.',
      [
        ['¿Cómo te llamas?', 'Perguntar o nome'],
        ['¿Cómo estás?', 'Perguntar o estado'],
        ['¿De dónde eres?', 'Perguntar a origem'],
      ],
      'Observe llamas, estás e dónde.',
      'Cada pergunta solicita um dado diferente: nome, estado e origem.',
    ],
    [
      'Associe o vocabulário sem cair na semelhança com português.',
      [
        ['Apellido', 'Sobrenome'],
        ['Apodo', 'Apelido'],
        ['Embarazada', 'Grávida'],
      ],
      'Apellido não significa apelido.',
      'Apellido e embarazada são falsos amigos; apodo é a palavra para apelido.',
    ],
  ],
  [
    [
      'Monte uma apresentação pelo nome.',
      'Me llamo Fernanda.',
      'Comece com Me.',
      'Me vem antes de llamo, seguido pelo nome.',
    ],
    [
      'Monte uma frase sobre origem.',
      'Soy de Brasil.',
      'Origem usa ser de.',
      'Soy de Brasil informa de onde a pessoa é.',
    ],
    [
      'Organize a resposta e o agradecimento.',
      'Muy bien, gracias.',
      'O agradecimento fica no final.',
      'Muy modifica bien; gracias completa a resposta com cortesia.',
    ],
  ],
  [
    [
      'No café, diga: “Olá, sou Fernanda.”',
      'Hola, soy Fernanda.|Hola, me llamo Fernanda.',
      'Você pode usar soy ou me llamo.',
      'As duas apresentações são naturais para informar o nome.',
    ],
    [
      'Ao sair da aula, diga: “Até amanhã.”',
      'Hasta mañana.|Nos vemos mañana.',
      'A despedida deve mencionar o dia seguinte.',
      'Hasta mañana e nos vemos mañana indicam reencontro no dia seguinte.',
    ],
  ],
  [
    'Leia o diálogo. Onde Fernanda mora?',
    'Lucía: ¡Hola! ¿Cómo te llamas?\nFernanda: Me llamo Fernanda. Soy de Brasil y vivo en Recife.\nLucía: Mucho gusto.',
    'En Recife.',
    ['En Recife.', 'En Lima.', 'En Bogotá.'],
    'Procure a informação depois de vivo.',
    'Soy de indica origem; vivo en indica residência. A resposta é Recife.',
  ],
);

export const exercises02 = create(
  2,
  [
    [
      'Qual é o nome da letra H em espanhol?',
      'hache',
      'A letra não tem som em hola.',
      'Hache é o nome da letra; o h é mudo na maioria das palavras.',
      'agá|jota',
    ],
    [
      'Qual palavra tem o dígrafo que diferencia “mas” de “cachorro”?',
      'perro',
      'A vibração é mais forte.',
      'Perro tem rr; pero, com um r intervocálico, significa mas.',
      'pero|caro',
    ],
    [
      'Quantas letras há no alfabeto espanhol atual?',
      '27',
      'Ñ é uma letra; ch e ll são dígrafos.',
      'O alfabeto tem 27 letras. Ch e ll deixaram de ser letras independentes.',
      '26|29',
    ],
    [
      'No seseo latino-americano, o z de zapato se aproxima de:',
      's',
      'Compare zapato e sopa.',
      'No seseo, z e c antes de e/i têm som de s. É uma pronúncia válida.',
      'z sonoro do português|j',
    ],
  ],
  [
    [
      'Complete com a letra: ni_o (criança).',
      'ñ',
      'Pense na letra eñe.',
      'Niño usa ñ, com som semelhante ao nh do português.',
    ],
    [
      'Complete o nome da letra J: ___.',
      'jota',
      'É diferente do nome português jota na pronúncia.',
      'Jota é o nome da letra J em espanhol.',
    ],
    [
      'Complete com a palavra “rua”: Vivo en esta ___.',
      'calle',
      'A palavra tem ll.',
      'Calle significa rua; ll é um dígrafo com variações regionais de som.',
    ],
    [
      'Escreva a palavra espanhola para “amanhã”.',
      'mañana',
      'Use ñ duas vezes? Observe: só uma vez.',
      'Mañana contém uma ñ. A vogal a não deve receber a nasalização típica do português.',
    ],
  ],
  [
    [
      'Ouça e escreva a palavra, mantendo o acento.',
      'jardín',
      'O acento marca a sílaba final.',
      'Jardín é oxítona terminada em n, por isso recebe acento gráfico.',
    ],
    [
      'Ouça e distinga a palavra com r forte.',
      'perro',
      'Compare com pero.',
      'Perro é cachorro; rr entre vogais representa a vibrante múltipla.',
    ],
    [
      'Ouça e escreva a palavra com h mudo.',
      'hijo',
      'A primeira letra não soa.',
      'Hijo significa filho; o h é mudo e o j tem som diferente do português.',
    ],
  ],
  [
    [
      'Associe letras e nomes.',
      [
        ['H', 'hache'],
        ['Ñ', 'eñe'],
        ['Y', 'ye'],
      ],
      'Ñ tem um nome próprio.',
      'Hache, eñe e ye são nomes de letras. I griega também é um nome tradicional de Y.',
    ],
    [
      'Associe os falsos amigos.',
      [
        ['Vaso', 'Copo'],
        ['Oficina', 'Escritório'],
        ['Rato', 'Um período de tempo'],
      ],
      'Pense em un rato.',
      'Vaso é copo; oficina geralmente é escritório; un rato é um período de tempo.',
    ],
    [
      'Associe palavras e traduções.',
      [
        ['Queso', 'Queijo'],
        ['Lluvia', 'Chuva'],
        ['Ratón', 'Mouse ou rato'],
      ],
      'Ratón aparece também na informática.',
      'Em queso, o u de que é mudo. Lluvia tem ll e ratón é mouse ou o animal.',
    ],
  ],
  [
    [
      'Monte o pedido para soletrar.',
      '¿Puedes deletrear tu apellido?',
      'Comece pela pergunta com puedes.',
      'Deletrear significa soletrar; tu sem acento é possessivo antes de apellido.',
    ],
    [
      'Monte a frase sobre o nome.',
      'Mi nombre es Fernanda.',
      'O possessivo vem antes de nombre.',
      'Mi nombre es é outra apresentação possível, além de me llamo.',
    ],
    [
      'Monte o pedido de repetição.',
      'Más despacio, por favor.',
      'Peça uma velocidade menor.',
      'Más despacio pede que a pessoa fale mais devagar.',
    ],
  ],
  [
    [
      'Na recepção, diga: “Meu sobrenome é Silva.”',
      'Mi apellido es Silva.',
      'Sobrenome se diz apellido.',
      'Mi apellido es Silva informa sobrenome; apodo seria apelido.',
    ],
    [
      'Peça: “Pode repetir, por favor?”',
      '¿Puedes repetir, por favor?|¿Puede repetir, por favor?',
      'Puedes é informal; puede é formal.',
      'As duas formas são válidas, conforme o tratamento escolhido.',
    ],
  ],
  [
    'Leia a confirmação. Qual sobrenome foi registrado?',
    'Recepcionista: ¿Tu apellido es Pena?\nFernanda: No, es Peña: pe, e, eñe, a.\nRecepcionista: Gracias, Peña.',
    'Peña',
    ['Pena', 'Peña', 'Penaña'],
    'Observe a letra eñe na soletração.',
    'A ñ distingue Peña de Pena; é uma letra própria do espanhol.',
  ],
);

export const exercises03 = create(
  3,
  [
    [
      'Como dizer 22 por extenso?',
      'veintidós',
      'O número tem acento em ó.',
      'Veintidós é escrito em uma palavra e leva acento.',
      'veinte y dos|ventidós',
    ],
    [
      'Como dizer “É uma hora”?',
      'Es la una.',
      'Uma hora usa singular.',
      'Es la una usa singular; a partir de duas horas, son las.',
      'Son las una.|Es las uno.',
    ],
    [
      'Qual expressão informa idade corretamente?',
      'Tengo treinta años.',
      'Idade usa tener.',
      'Em espanhol, a idade é expressa com tener, como em português com ter.',
      'Soy treinta años.|Estoy treinta años.',
    ],
    [
      'A reunião começa às 8h15. Qual opção indica seu início?',
      'A las ocho y cuarto.',
      'Para marcar horário, use a las.',
      'Y cuarto corresponde a quinze minutos; a las marca a hora do compromisso.',
      'Son las ocho menos cuarto.|A la ocho y media.',
    ],
  ],
  [
    [
      'Complete: Hoy es martes. Mañana es ___.',
      'miércoles',
      'É o dia depois de martes.',
      'Miércoles é quarta-feira; os dias da semana são escritos com inicial minúscula.',
    ],
    [
      'Complete por extenso: 31 = treinta y ___.',
      'uno',
      'O numeral isolado termina com uno.',
      'Usa-se treinta y uno isoladamente; un precede substantivo masculino.',
    ],
    [
      'Complete: Son las tres y ___ (3h30).',
      'media',
      'É metade de uma hora.',
      'Y media indica trinta minutos depois da hora.',
    ],
    [
      'Complete: 1000 se escreve ___.',
      'mil',
      'Não se diz un mil para 1000.',
      'O numeral isolado é mil; 2000 é dos mil.',
    ],
  ],
  [
    [
      'Ouça e escreva a idade completa.',
      'Tengo veintidós años.',
      'São quatro palavras; atenção ao ó.',
      'Tengo expressa idade; veintidós leva acento e años usa ñ.',
    ],
    [
      'Ouça e transcreva o horário.',
      'Son las nueve menos cuarto.',
      'A expressão indica quinze minutos antes.',
      'Nueve menos cuarto equivale a 8h45.',
    ],
    [
      'Ouça e escreva o dia informado.',
      'Hoy es jueves.',
      'O dia vem depois de miércoles.',
      'Jueves é quinta-feira; hoy significa hoje.',
    ],
  ],
  [
    [
      'Associe números e grafias.',
      [
        ['16', 'dieciséis'],
        ['40', 'cuarenta'],
        ['100', 'cien'],
      ],
      'Dezesseis leva acento.',
      'Dieciséis é uma palavra; cuarenta escreve-se com cua; 100 isolado é cien.',
    ],
    [
      'Associe expressões temporais.',
      [
        ['Ayer', 'Ontem'],
        ['Hoy', 'Hoje'],
        ['Mañana', 'Amanhã'],
      ],
      'Procure o dia presente primeiro.',
      'Ayer é passado, hoy é o dia atual e mañana pode ser amanhã; la mañana é a manhã.',
    ],
    [
      'Associe horários.',
      [
        ['1h00', 'Es la una'],
        ['2h30', 'Son las dos y media'],
        ['8h15', 'Son las ocho y cuarto'],
      ],
      'Observe singular e plural.',
      'Uma hora pede es la; as demais pedem son las, com media e cuarto para minutos.',
    ],
  ],
  [
    [
      'Monte a pergunta sobre idade.',
      '¿Cuántos años tienes?',
      'Comece com o interrogativo.',
      'Cuántos concorda com años; tienes é a forma de tú.',
    ],
    [
      'Monte uma informação de agenda.',
      'La clase empieza a las siete.',
      'O horário vem após a las.',
      'Empieza indica início; a las siete informa quando começa.',
    ],
    [
      'Monte a pergunta de preço.',
      '¿Cuánto cuesta este café?',
      'Cuánto pergunta quantidade ou preço.',
      'Cuesta está no singular porque este café é singular.',
    ],
  ],
  [
    [
      'No trabalho, diga: “Tenho trinta anos.”',
      'Tengo treinta años.|Yo tengo treinta años.',
      'Não use ser para idade.',
      'O sujeito yo pode ser omitido porque tengo já identifica a pessoa.',
    ],
    [
      'Confirme: “A reunião é na terça-feira às duas.”',
      'La reunión es el martes a las dos.|La reunión es el martes a las dos de la tarde.',
      'Dia com el e hora com a las.',
      'El martes localiza o dia do encontro; a las dos indica seu horário.',
    ],
  ],
  [
    'Leia o diálogo. Em que horário será a chamada?',
    'Cliente: ¿Podemos hablar el jueves a las nueve?\nFernanda: A las nueve no puedo. ¿A las diez y media?\nCliente: Perfecto, el jueves a las diez y media.',
    'Jueves, 10h30.',
    ['Jueves, 9h00.', 'Jueves, 10h30.', 'Martes, 10h30.'],
    'Considere a última confirmação.',
    'A primeira sugestão foi recusada; o acordo final é quinta-feira às dez e meia.',
  ],
);
