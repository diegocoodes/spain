import { lessonSchema, type LessonContent } from '@/schemas/content';
import { exercises01, exercises02, exercises03 } from './exercises';
type V = [string, string, string];
function vocab(rows: V[], category: string) {
  return rows.map(([es, pt, example]) => ({ es, pt, example, category }));
}
function dialogue(id: string, title: string, rows: [string, string, string][]) {
  return { id, title, lines: rows.map(([speaker, es, pt]) => ({ speaker, es, pt })) };
}
const one: LessonContent = lessonSchema.parse({
  id: 'lesson-01',
  summary:
    'Seu primeiro encontro com o espanhol: escute, experimente e apresente-se. Você não precisa falar perfeitamente para começar uma conversa.',
  warmup:
    'Imagine que você encontra uma colega mexicana em um café de Recife. Como a cumprimentaria? Diga o que já conhece; ao final, compare com sua primeira tentativa.',
  blocks: [
    {
      title: 'Um olá para cada momento',
      body: 'Hola funciona ao longo do dia. Buenos días é usado pela manhã; buenas tardes, à tarde; buenas noches, à noite, tanto ao chegar quanto ao despedir-se. Os limites variam conforme os hábitos locais. O h de hola é mudo. Em perguntas e exclamações, marque também o início: ¿ e ¡.',
      examples: ['¡Hola! Buenos días.', 'Buenas tardes. ¿Qué tal?', 'Buenas noches. Hasta mañana.'],
    },
    {
      title: 'Seu nome, sua origem, sua cidade',
      body: 'Para informar o nome, use me llamo ou soy. Não diga yo llamo Fernanda: llamarse precisa do pronome me neste uso. Soy de informa origem; vivo en informa residência. Não é necessário repetir yo: a forma verbal já ajuda a identificar a pessoa.',
      examples: [
        'Me llamo Fernanda. Soy de Brasil.',
        'Soy Fernanda y vivo en Recife.',
        '¿Cómo te llamas? Mucho gusto.',
      ],
    },
    {
      title: 'Como você está?',
      body: '¿Cómo estás? é informal, com tú. ¿Cómo está usted? é um tratamento formal ou respeitoso, com a forma está. O uso de tú, usted e vos varia entre regiões e relações sociais; não existe uma única regra cultural para todos os países. Responda e devolva a pergunta.',
      examples: [
        'Muy bien, gracias. ¿Y tú?',
        'Más o menos. ¿Y usted?',
        'Soy brasileño. Hoy estoy bien.',
      ],
    },
    {
      title: 'Cortesia e despedidas',
      body: 'Gracias agradece; de nada responde. Por favor acompanha pedidos. Perdón pede desculpas; disculpa é uma forma informal para chamar atenção ou desculpar-se, e disculpe é formal. Encantado/encantada pode concordar com quem fala. Até amanhã se diz hasta mañana; nos vemos é uma despedida cotidiana.',
      examples: [
        'Por favor. Gracias. De nada.',
        'Perdón. Disculpa, ¿cómo te llamas?',
        'Encantado. Hasta luego. Nos vemos. ¡Adiós!',
      ],
    },
  ],
  comparison:
    'Em português dizemos “me chamo”; em espanhol, me llamo. Para “sou de” e “moro em”, use soy de e vivo en. Tú é sujeito e leva acento; tu, sem acento, indica posse. Comece distinguindo identidade (soy Fernanda) de estado (estoy bien), sem reduzir ser/estar a permanente/temporário: essa regra tem exceções.',
  traps: [
    'Não pronuncie o h de hola.',
    'Buenas noches pode ser saudação e despedida.',
    'Usted usa está, e tú usa estás.',
    'Um aperto de mão ou cumprimento verbal é suficiente; gestos e proximidade dependem do contexto.',
  ],
  falseFriends: [
    { es: 'apellido', pt: 'sobrenome', note: 'Falso amigo de apelido; apelido é apodo.' },
    {
      es: 'embarazada',
      pt: 'grávida',
      note: 'Falso amigo de embaraçada; para envergonhado, use avergonzado.',
    },
    { es: 'exquisito', pt: 'delicioso ou refinado', note: 'Não equivale normalmente a esquisito.' },
  ],
  vocabulary: vocab(
    [
      ['Hola', 'Olá', '¡Hola, Fernanda!'],
      ['Buenos días', 'Bom dia', 'Buenos días, profesora.'],
      ['Buenas tardes', 'Boa tarde', 'Buenas tardes, Lucía.'],
      ['Buenas noches', 'Boa noite', 'Buenas noches, hasta mañana.'],
      ['¿Qué tal?', 'Como vai?', 'Hola, ¿qué tal?'],
      ['¿Cómo estás?', 'Como você está?', 'Fernanda, ¿cómo estás?'],
      ['¿Cómo está usted?', 'Como o senhor/a senhora está?', 'Buenos días, ¿cómo está usted?'],
      ['Muy bien, gracias', 'Muito bem, obrigado', 'Estoy muy bien, gracias.'],
      ['Más o menos', 'Mais ou menos', 'Hoy estoy más o menos.'],
      ['¿Y tú?', 'E você? (informal)', 'Estoy bien. ¿Y tú?'],
      ['¿Y usted?', 'E o senhor/a senhora?', 'Muy bien. ¿Y usted?'],
      ['Me llamo Fernanda', 'Me chamo Fernanda', 'Hola, me llamo Fernanda.'],
      ['Soy Fernanda', 'Sou Fernanda', 'Soy Fernanda, mucho gusto.'],
      ['¿Cómo te llamas?', 'Como você se chama?', 'Hola, ¿cómo te llamas?'],
      ['Mucho gusto', 'Prazer', 'Mucho gusto, Ana.'],
      ['Encantado', 'Encantado/prazer', 'Encantado de conocerte.'],
      ['Soy de Brasil', 'Sou do Brasil', 'Soy de Brasil y vivo en Recife.'],
      ['Vivo en Recife', 'Moro em Recife', 'Ahora vivo en Recife.'],
      ['Hasta luego', 'Até logo', 'Gracias y hasta luego.'],
      ['Hasta mañana', 'Até amanhã', 'Hasta mañana, profesora.'],
      ['Nos vemos', 'Até mais', 'Nos vemos el martes.'],
      ['Adiós', 'Adeus/tchau', 'Adiós, que tengas un buen día.'],
      ['Por favor', 'Por favor', 'Un café, por favor.'],
      ['Gracias', 'Obrigado', 'Muchas gracias.'],
      ['De nada', 'De nada', 'De nada, Fernanda.'],
      ['Perdón', 'Desculpe', 'Perdón, no entiendo.'],
      ['Disculpa', 'Desculpa (informal)', 'Disculpa, ¿eres Ana?'],
      ['apodo', 'apelido', 'Mi apodo es Didi.'],
      ['avergonzado', 'envergonhado', 'Estoy avergonzado.'],
    ],
    'apresentações',
  ),
  dialogues: [
    dialogue('lesson-01-d1', 'Um encontro no café', [
      ['Lucía', '¡Hola! ¿Está libre esta silla?', 'Olá! Esta cadeira está livre?'],
      ['Fernanda', 'Sí, claro. Soy Fernanda.', 'Sim, claro. Sou Fernanda.'],
      ['Lucía', 'Me llamo Lucía. Mucho gusto.', 'Me chamo Lucía. Prazer.'],
      ['Fernanda', 'Encantada. ¿Cómo estás?', 'Prazer. Como você está?'],
      ['Lucía', 'Muy bien, gracias. ¿Y tú?', 'Muito bem, obrigada. E você?'],
      ['Fernanda', 'Bien. Soy de Brasil y vivo en Recife.', 'Bem. Sou do Brasil e moro em Recife.'],
    ]),
    dialogue('lesson-01-d2', 'Primeiro dia de aula', [
      ['Sofía', 'Buenos días. ¿Cómo te llamas?', 'Bom dia. Como você se chama?'],
      ['Fernanda', 'Me llamo Fernanda. ¿Y usted?', 'Me chamo Fernanda. E a senhora?'],
      ['Sofía', 'Soy Sofía, tu profesora.', 'Sou Sofía, sua professora.'],
      ['Fernanda', 'Mucho gusto, profesora.', 'Prazer, professora.'],
      ['Sofía', 'Bienvenido. ¿Cómo estás hoy?', 'Bem-vindo. Como está hoje?'],
      ['Fernanda', 'Muy bien, gracias.', 'Muito bem, obrigada.'],
    ]),
    dialogue('lesson-01-d3', 'Apresentação para uma cliente', [
      ['Elena', 'Buenas tardes. Soy Elena.', 'Boa tarde. Sou Elena.'],
      ['Fernanda', 'Mucho gusto. Soy Fernanda.', 'Prazer. Sou Fernanda.'],
      ['Elena', '¿Cómo está usted?', 'Como o senhor está?'],
      ['Fernanda', 'Muy bien, gracias. ¿Y usted?', 'Muito bem, obrigada. E a senhora?'],
      ['Elena', 'Bien, gracias. Hasta mañana.', 'Bem, obrigada. Até amanhã.'],
      ['Fernanda', 'Hasta mañana, Elena.', 'Até amanhã, Elena.'],
    ]),
  ],
  exercises: exercises01,
  conversation: ['¿Cómo te llamas?', '¿De dónde eres?', '¿Cómo estás hoy?'],
  recap: [
    'Me llamo informa nome; soy de, origem; vivo en, residência.',
    'Tú combina com estás; usted, com está.',
    'Use um cumprimento e uma despedida adequados ao contexto.',
  ],
  selfAssessment: [
    'Consigo dizer meu nome sem ler.',
    'Consigo perguntar como uma pessoa está.',
    'Consigo escolher entre tú e usted.',
  ],
  homework:
    'Escreva cinco frases para se apresentar: cumprimento, nome, origem, cidade e despedida. Leia em voz alta e revise dez expressões amanhã.',
  finalTask:
    'Apresente-se a uma nova colega de curso em cinco frases. Inclua uma pergunta para manter a conversa.',
});

const two: LessonContent = lessonSchema.parse({
  id: 'lesson-02',
  summary:
    'O espanhol possui 27 letras. Vamos explorar sons, soletrar seu nome e confirmar dados sem depender da pronúncia do português.',
  warmup:
    'Diga seu nome e sobrenome. Depois, tente soletrar Fernanda em espanhol. Quais nomes de letras são diferentes dos que você conhece?',
  blocks: [
    {
      title: '27 letras; mais combinações de sons',
      body: 'Ñ é uma letra independente. Ch, ll e rr são dígrafos, isto é, combinações de duas letras, e não letras independentes. Os nomes recomendados incluem be, uve, ye e eñe; nomes tradicionais como i griega também são usados. Para soletrar, diga os nomes das letras, não seus sons nas palavras.',
      examples: [
        'Fernanda: efe, e, erre, ene, a, ene, de, a.',
        'Peña: pe, e, eñe, a.',
        'Correo: ce, o, erre, erre, e, o.',
      ],
    },
    {
      title: 'Vogais claras, h mudo, b e v',
      body: 'As cinco vogais mantêm timbres relativamente estáveis. Evite transformar o e final em i ou o o final em u, e não acrescente a nasalização típica do português. H é mudo em hola e hijo. B e v representam, em geral, o mesmo fonema; não tente distingui-las como b e v do português. Em queso, o u de que é mudo; em güe/güi, a diérese indica o u pronunciado.',
      examples: ['Casa. Hijo. Hola.', 'Boca. Vaso. Queso.', 'Vergüenza. Pingüino.'],
    },
    {
      title: 'Sons que merecem treino',
      body: 'Ñ se aproxima de nh: niño, mañana. O r simples entre vogais é breve; rr é vibrante múltipla: pero/perro e caro/carro mudam de significado. O r inicial também é forte. J e g antes de e/i têm uma fricção diferente do j português, com intensidade regional variável; em ga/go/gu, g tem som de gato. Ch representa um som semelhante ao tch. Q aparece normalmente em que/qui; x costuma representar ks, mas nomes como México têm pronúncia própria.',
      examples: ['Pero / perro. Caro / carro.', 'Gente. Jardín. Trabajo.', 'Chico. Queso. México.'],
    },
    {
      title: 'Variação regional e sílaba tônica',
      body: 'Na maior parte da América Latina, c antes de e/i e z soam como s: seseo. No yeísmo, ll e y compartilham som, que varia conforme a região; no Rio da Prata podem soar próximo de ch/j português. Não são erros. Na leitura básica, palavras terminadas em vogal, n ou s costumam ser tônicas na penúltima sílaba; as outras, na última. O acento marca desvios: jardín, teléfono. Existem regras adicionais para hiatos e acentos diacríticos.',
      examples: [
        'Zapato. Calle. Lluvia. Yo.',
        'Casa: CA-sa. Jardín: jar-DÍN.',
        'Teléfono: te-LÉ-fo-no.',
      ],
    },
  ],
  comparison:
    'O português tem nh; o espanhol escreve ñ. Não leia todas as letras com nomes portugueses: h é hache, j é jota, v é uve, y é ye. Na soletração de e-mail, @ é arroba e . é punto. RR não deve ser substituído pelo r gutural do português como objetivo de pronúncia, mas a prática é gradual.',
  traps: [
    'CH, LL e RR não aumentam a contagem das 27 letras.',
    'H é mudo, mas ch tem som próprio.',
    'Caro significa caro; carro pode significar carro em muitos países.',
    'A transcrição do microfone não é uma avaliação confiável de pronúncia.',
  ],
  falseFriends: [
    {
      es: 'rato',
      pt: 'período de tempo',
      note: 'Un rato não é o animal; rato como animal é ratón.',
    },
    { es: 'vaso', pt: 'copo', note: 'Para xícara use taza; vasos de plantas podem ser macetas.' },
    { es: 'oficina', pt: 'escritório', note: 'Uma oficina de reparos é normalmente taller.' },
  ],
  vocabulary: vocab(
    [
      ['casa', 'casa', 'Mi casa está aquí.'],
      ['calle', 'rua', 'Vivo en esta calle.'],
      ['gente', 'gente/pessoas', 'Hay mucha gente.'],
      ['jardín', 'jardim', 'El jardín es pequeño.'],
      ['hola', 'olá', 'Hola, Ana.'],
      ['hijo', 'filho', 'Mi hijo se llama Leo.'],
      ['niño', 'menino/criança', 'El niño lee.'],
      ['mañana', 'amanhã/manhã', 'Hasta mañana.'],
      ['trabajo', 'trabalho', 'Tengo trabajo hoy.'],
      ['zapato', 'sapato', 'El zapato es azul.'],
      ['queso', 'queijo', 'Quiero queso.'],
      ['perro', 'cachorro', 'El perro es grande.'],
      ['pero', 'mas', 'Soy de Brasil, pero vivo aquí.'],
      ['carro', 'carro em muitas regiões', 'El carro es nuevo.'],
      ['caro', 'caro', 'El café es caro.'],
      ['lluvia', 'chuva', 'Hoy hay lluvia.'],
      ['yo', 'eu', 'Yo soy Fernanda.'],
      ['taza', 'xícara', 'Una taza de café.'],
      ['taller', 'oficina de reparos', 'El carro está en el taller.'],
      ['ratón', 'rato/mouse', 'Uso un ratón para trabajar.'],
      ['correo', 'e-mail/correio', 'Mi correo es fernanda@ejemplo.com.'],
    ],
    'sons',
  ),
  dialogues: [
    dialogue('lesson-02-d1', 'Soletrando na recepção', [
      ['Ana', 'Buenos días. ¿Tu nombre?', 'Bom dia. Seu nome?'],
      ['Fernanda', 'Me llamo Fernanda.', 'Me chamo Fernanda.'],
      ['Ana', '¿Puedes deletrearlo?', 'Pode soletrá-lo?'],
      ['Fernanda', 'Efe, e, erre, ene, a, ene, de, a.', 'F, e, r, n, a, n, d, a.'],
      ['Ana', 'Gracias. ¿Y tu apellido?', 'Obrigado. E seu sobrenome?'],
      ['Fernanda', 'Silva: ese, i, ele, uve, a.', 'Silva: s, i, l, v, a.'],
    ]),
    dialogue('lesson-02-d2', 'Informando um e-mail', [
      ['Luis', '¿Cuál es tu correo?', 'Qual é seu e-mail?'],
      [
        'Fernanda',
        'Fernanda punto dev arroba ejemplo punto com.',
        'Fernanda ponto dev arroba ejemplo ponto com.',
      ],
      ['Luis', '¿Dev con be o con uve?', 'Dev com b ou com v?'],
      ['Fernanda', 'Con uve: de, e, uve.', 'Com v: d, e, v.'],
      ['Luis', 'Perfecto. ¿Ejemplo con jota?', 'Perfeito. Ejemplo com j?'],
      ['Fernanda', 'Sí, con jota. Gracias.', 'Sim, com j. Obrigado.'],
    ]),
    dialogue('lesson-02-d3', 'Confirmando dados', [
      ['Sara', '¿Su apellido es Pena?', 'Seu sobrenome é Pena?'],
      ['Fernanda', 'No, es Peña.', 'Não, é Peña.'],
      ['Sara', '¿Con eñe?', 'Com ñ?'],
      ['Fernanda', 'Sí: pe, e, eñe, a.', 'Sim: p, e, ñ, a.'],
      ['Sara', 'Peña. ¿Es correcto?', 'Peña. Está correto?'],
      ['Fernanda', 'Sí, muchas gracias.', 'Sim, muito obrigada.'],
    ]),
  ],
  exercises: exercises02,
  conversation: [
    '¿Cómo se escribe tu nombre?',
    '¿Puedes deletrear tu apellido?',
    '¿Cuál es tu correo?',
  ],
  recap: [
    'Ñ é letra; ch, ll e rr são dígrafos.',
    'H é mudo; b e v normalmente não contrastam.',
    'Pratique pero/perro sem desvalorizar variantes regionais válidas.',
  ],
  selfAssessment: [
    'Consigo soletrar Fernanda usando os nomes espanhóis.',
    'Consigo identificar ñ e h.',
    'Reconheço a diferença entre pero e perro.',
  ],
  homework:
    'Soletre nome e sobrenome, pratique dez palavras e faça uma gravação opcional no seu dispositivo. Compare sua leitura com o áudio disponível, sem tratar reconhecimento automático como nota fonética.',
  finalTask:
    'Simule uma recepção: informe seu nome, soletre o sobrenome e confirme um e-mail fictício.',
});

const three: LessonContent = lessonSchema.parse({
  id: 'lesson-03',
  summary:
    'Organize um encontro em espanhol: informe sua idade, anote um telefone, pergunte um preço e combine dia e horário.',
  warmup:
    'Diga três números que fazem parte da sua vida: idade, número da camisa ou um horário habitual. Não use dados pessoais reais para praticar telefones.',
  blocks: [
    {
      title: 'Dos números pequenos aos milhares',
      body: 'De 0 a 15, memorize as formas frequentes. De 16 a 19 e de 21 a 29, escreve-se uma palavra: dieciséis, veintidós. A partir de 31, separe com y entre dezena e unidade: treinta y uno. Cem isolado é cien; antes de outros números, ciento: ciento uno. Centenas concordam com o substantivo quando pertinente. Mil não exige un: mil, dos mil.',
      examples: [
        'Cero, uno, dos, tres, cuatro, cinco.',
        'Dieciséis, veintidós, treinta y uno.',
        'Cien, ciento uno, doscientos, quinientos, mil.',
      ],
    },
    {
      title: 'Idade, telefone e preços',
      body: 'A idade usa tener: tengo veintidós años; pergunte ¿Cuántos años tienes? Para telefone, pode-se dizer dígito a dígito. Pergunte preços com ¿Cuánto cuesta? Uno se reduz a un antes de substantivo masculino: un libro, veintiún años; use una no feminino: una mesa, veintiuna mesas. Em preços, a moeda e o contexto devem ficar claros.',
      examples: [
        'Tengo veintidós años.',
        '¿Cuál es tu número de teléfono?',
        '¿Cuánto cuesta? Cuesta diez reales.',
      ],
    },
    {
      title: 'Dias, meses e datas',
      body: 'Dias e meses são escritos com minúscula: lunes, martes, enero, febrero. Hoje é hoy, ontem é ayer e amanhã é mañana. La mañana significa o período da manhã; por la mañana é de manhã. Para datas, use el + dia + de + mês; o primeiro dia pode ser primero ou uno conforme a região. Fecha significa data.',
      examples: [
        'Hoy es martes. Mañana es miércoles.',
        'El veintinueve de diciembre de dos mil veintiséis.',
        'La reunión es el jueves por la mañana.',
      ],
    },
    {
      title: 'Que horas são? A que horas começa?',
      body: 'Para perguntar a hora atual, use ¿Qué hora es? Uma hora exige es la una; as outras, son las. Y cuarto indica 15 minutos; y media, 30; menos cuarto, 15 antes da hora seguinte. Para informar o horário de uma ação, use a la una ou a las dos. Acrescente de la mañana/tarde/noche quando necessário. Mediodía é meio-dia; medianoche é meia-noite.',
      examples: [
        'Es la una. Son las dos.',
        'Son las tres y media. Son las ocho y cuarto.',
        'Son las nueve menos cuarto.',
        'La clase empieza a las siete.',
      ],
    },
  ],
  comparison:
    '“Que horas são?” usa o singular em espanhol: ¿Qué hora es? Em “às sete”, use a las siete, sem crase. Horário pode ser horario, mas para marcar a hora de um evento diga ¿A qué hora…? Não confunda mañana (amanhã) com la mañana (manhã).',
  traps: [
    'Veintidós, veintitrés e veintiséis levam acento.',
    '31 isolado é treinta y uno; antes de años, treinta y un años.',
    '9 menos cuarto é 8h45.',
    'O formato de 24 horas também é usado em agendas e transportes.',
  ],
  falseFriends: [
    { es: 'fecha', pt: 'data', note: 'Diferença de vocabulário, não um falso cognato estrito.' },
    { es: 'largo', pt: 'comprido/longo', note: 'Para largo no sentido de largura, use ancho.' },
    {
      es: 'pronto',
      pt: 'em breve',
      note: 'Listo é pronto/preparado, e também pode significar esperto.',
    },
    { es: 'suceso', pt: 'acontecimento', note: 'Sucesso em português corresponde a éxito.' },
  ],
  vocabulary: vocab(
    [
      ['¿Cuántos años tienes?', 'Quantos anos você tem?', '¿Cuántos años tienes, Fernanda?'],
      ['Tengo veintidós años', 'Tenho vinte e dois anos', 'Tengo veintidós años.'],
      ['¿Qué hora es?', 'Que horas são?', 'Perdón, ¿qué hora es?'],
      ['Es la una', 'É uma hora', 'Es la una de la tarde.'],
      ['Son las dos', 'São duas horas', 'Son las dos de la tarde.'],
      ['Son las tres y media', 'São três e meia', 'Son las tres y media.'],
      ['Son las ocho y cuarto', 'São oito e quinze', 'Son las ocho y cuarto.'],
      ['Son las nueve menos cuarto', 'São oito e quarenta e cinco', 'Son las nueve menos cuarto.'],
      ['¿Cuánto cuesta?', 'Quanto custa?', '¿Cuánto cuesta este café?'],
      ['Hoy', 'Hoje', 'Hoy es martes.'],
      ['Ayer', 'Ontem', 'Ayer fue lunes.'],
      ['Mañana', 'Amanhã', 'Mañana es miércoles.'],
      ['mediodía', 'meio-dia', 'La cita es al mediodía.'],
      ['medianoche', 'meia-noite', 'Son las doce de la noche: medianoche.'],
      ['horario', 'horário/grade', 'Este es mi horario de clases.'],
      ['número de teléfono', 'número de telefone', '¿Cuál es tu número de teléfono?'],
    ],
    'tempo e números',
  ),
  dialogues: [
    dialogue('lesson-03-d1', 'Marcando uma reunião', [
      ['Cliente', '¿Podemos hablar el martes?', 'Podemos conversar na terça?'],
      ['Fernanda', 'Sí. ¿A qué hora?', 'Sim. A que horas?'],
      ['Cliente', 'A las tres y media.', 'Às três e meia.'],
      ['Fernanda', '¿De la tarde?', 'Da tarde?'],
      ['Cliente', 'Sí, a las quince treinta.', 'Sim, às quinze e trinta.'],
      ['Fernanda', 'Perfecto. El martes a las tres y media.', 'Perfeito. Terça às três e meia.'],
    ]),
    dialogue('lesson-03-d2', 'Um café antes da aula', [
      ['Fernanda', 'Buenos días. ¿Cuánto cuesta el café?', 'Bom dia. Quanto custa o café?'],
      ['Camarera', 'Cuesta ocho reales.', 'Custa oito reais.'],
      ['Fernanda', 'Un café, por favor. ¿Qué hora es?', 'Um café, por favor. Que horas são?'],
      ['Camarera', 'Son las ocho y cuarto.', 'São oito e quinze.'],
      [
        'Fernanda',
        'Gracias. Mi clase empieza a las nueve.',
        'Obrigada. Minha aula começa às nove.',
      ],
      ['Camarera', 'Aquí tiene. Que tenga un buen día.', 'Aqui está. Tenha um bom dia.'],
    ]),
    dialogue('lesson-03-d3', 'Confirmando uma inscrição', [
      ['Recepcionista', '¿Cuántos años tienes?', 'Quantos anos você tem?'],
      ['Fernanda', 'Tengo treinta años.', 'Tenho trinta anos.'],
      ['Recepcionista', '¿Cuál es tu teléfono?', 'Qual é seu telefone?'],
      ['Fernanda', 'Es un ejemplo: cero, uno, dos, tres.', 'É um exemplo: zero, um, dois, três.'],
      ['Recepcionista', '¿Tu clase es el jueves a las siete?', 'Sua aula é quinta às sete?'],
      ['Fernanda', 'Sí, el jueves a las siete de la noche.', 'Sim, quinta às sete da noite.'],
    ]),
  ],
  exercises: exercises03,
  conversation: ['¿Cuántos años tienes?', '¿Qué hora es?', '¿A qué hora empieza tu clase?'],
  recap: [
    'Idade com tener; preços com cuesta.',
    'Dias e meses têm inicial minúscula.',
    'Es la una / son las dos informam a hora; a la / a las marcam um compromisso.',
  ],
  selfAssessment: [
    'Consigo dizer minha idade.',
    'Consigo ler horários com cuarto e media.',
    'Consigo combinar um compromisso com dia e hora.',
  ],
  homework:
    'Escreva a rotina de um dia com pelo menos cinco horários. Leia os horários em voz alta e revise números de 0 a 100.',
  finalTask:
    'Convide um colega para uma chamada: combine dia, hora e confirme os dados. Registre o compromisso em uma frase completa.',
});
export const lessons: Record<string, LessonContent> = {
  'lesson-01': one,
  'lesson-02': two,
  'lesson-03': three,
};
