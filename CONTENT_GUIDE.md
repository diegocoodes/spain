# Guia de criação de aulas

## Atualização: prática curta e gravações

A interface principal agora usa `src/components/practice.tsx` e `/pratica/[id]`, com rodadas de cinco itens e uma pergunta por tela. `ExerciseCard` continua sendo o renderizador dos tipos de pergunta. Não crie uma nova interface por aula. O banco Dexie v2 adiciona somente `practice` e `rewards`, mantendo as tabelas antigas e a compatibilidade com backups JSON v1.

Para funcionar sem áudio, atividades auditivas devem receber variantes textuais em `src/content/text-practice.ts`, com IDs distintos e habilidade escrita. Nunca atribua nota de audição a uma pergunta respondida pela leitura. Os IDs publicados e seus registros antigos ficam intactos.

`src/content/narration.json` mapeia o texto exato para MP3 local e intervalo de reprodução. `artifacts/narration-plan.json` contém os roteiros e tempos. Os arquivos finais estão em `public/narration`; `public/narration/manifest.json` alimenta o cache offline. Texto sem gravação usa apenas o fallback de voz disponível, explicitamente indicado pelo player. Gere gravações novas somente para conteúdo original/autorizado e atualize o manifesto/cache. Fontes de continuação ficam fora do pacote público e do Git.

A resolução atual também combina trechos completos já gravados em `recordedSequence`. Não estime fonemas, não use palavras parecidas e não atribua gravação a texto diferente. Palavras ou frases sem uma sequência exata não recebem botão de ouvir quando o navegador não possui voz espanhola. Componentes que chamam `speak` diretamente devem verificar a disponibilidade antes de habilitar controles; o sorteio de números só usa itens gravados. A prévia das configurações usa a gravação da Sofía e não depende de API TTS.

O plano suplementar está em `artifacts/narration-supplement-plan.json`. Foram concluídos os lotes 01–06, 08 e 09. Sound bloqueou o lote 07; a geração foi interrompida, sem contornar o bloqueio. Lotes 10–16 não foram renderizados. O script de preparação incorpora somente arquivos já existentes e não gera áudios automaticamente.

Pontos: 10 XP por primeiro acerto em um ID e bônus de 20 XP por primeira conclusão de uma rodada numerada. Recompensas têm chave única por aula/rodada. Revisão não cria bônus repetível. A cada 100 XP há um novo nível de prática, sem equivalência de proficiência. Adicionar perguntas exige manter a estabilidade das rodadas já publicadas para não reassociar bônus antigos a conjuntos diferentes.

## Organização

A marca atual é ¡Hola, Fernanda!. As duas gravações `fernanda-01` e `fernanda-02` atualizam o nome e a soletração. As gravações antigas mantêm seus textos verdadeiros para compatibilidade do histórico; diálogos atuais combinam somente falas completas disponíveis em `recordedSequence`. Não renomeie chaves de transcrição sem gerar o áudio correspondente.

- `src/content/course.ts`: 24 planos e quatro módulos.
- `src/content/lessons.ts`: aulas completas e registro `lessons`.
- `src/content/exercises.ts`: exercícios originais, com fábrica que fixa IDs e metadados.
- `src/schemas/content.ts`: contratos Zod e tipos inferidos, incluindo união discriminada de exercícios.
- `src/components/lesson.tsx`: renderização das oito etapas; não codifique uma interface nova para cada aula.
- `src/components/exercises.tsx`: interações, correção, tentativas e revisão de erros.
- `src/components/practice-tools.tsx`: alfabeto, números, relógio e simulações específicas.

Para maior volume, extraia cada objeto para `src/content/lessons/lesson-04.ts` etc., mantendo importações no registro. Isso não deve alterar IDs já publicados.

## Checklist de uma aula completa

Crie um objeto validado por `lessonSchema.parse`. Inclua resumo, aquecimento, ao menos três blocos explicativos com exemplos, comparação com português, pegadinhas, falsos amigos contextualizados, ao menos dez itens de vocabulário com frase, três diálogos originais de ao menos seis falas, 20 exercícios, perguntas de conversa, resumo final, três autoavaliações, tarefa e produção final.

Explique a regra antes de cobrá-la. Diferencie falsos cognatos de diferenças lexicais: fecha/data é diferença de vocabulário; apellido/apelido é falso amigo. Adote espanhol latino-americano e explique variações sem tratá-las como erros. Inclua exemplos de Recife, tecnologia e cotidiano com naturalidade. Evite usar dados pessoais reais nos exercícios.

Distribuição obrigatória de 20 itens: 4 choice, 4 gap, 3 dictation, 3 match, 3 order, 2 translation, 1 interpretation. Cada um tem enunciado, respostas, dica e explicação próprias, dificuldade, habilidade e referência à aula. Valide alternativas, associações e palavras contra o gabarito. Traduções aceitam somente variantes previstas; não diga que o motor avalia semanticamente qualquer frase livre.

Exemplo de item:

```ts
const item = exerciseSchema.parse({
  id: 'lesson-04-ex-01',
  type: 'choice',
  prompt: 'Você informa sua profissão. Escolha a frase adequada.',
  options: ['Soy desarrollador.', 'Estoy desarrollador.'],
  answers: ['Soy desarrollador.'],
  hint: 'Profissão se apresenta com ser.',
  explanation: 'Soy desenvolve uma informação de identidade profissional.',
  difficulty: 'inicial',
  skill: 'gramática',
  reference: 'lesson-04',
  strictAccent: false,
});
```

A correção atual preserva acentos e ñ. Espaços, caixa e pontuação básica são normalizados. Diferenças só de acento recebem feedback específico, mas não contam como corretas, inclusive quando `strictAccent` é false. Não remova acentos globalmente: tú/tu podem mudar sentido. Nos ditados, o texto da resposta não pode aparecer no DOM nem em labels antes da correção; é passado somente ao sintetizador no clique. O pacote de conteúdo local contém os gabaritos e não é um ambiente de prova inviolável.

## Publicar aulas 04–24 no aplicativo

1. Consulte o plano e as páginas relevantes do PROLINFO descritas em COURSE_GUIDE.
2. Crie o conteúdo original completo, revise a língua e valide o objeto.
3. Adicione ao registro `lessons` usando o ID previsto; a disponibilidade será automática no curso.
4. Adicione perguntas, padrões e correções ao modo guiado em `src/lib/tutor.ts`. Atualmente os padrões guiados cobrem especificamente as três primeiras aulas.
5. Atualize a lista CORE do service worker e altere sua versão para armazenar novas aulas.
6. Atualize contagens dos testes e teste preservação de um backup anterior.
7. Rode lint, TypeScript, testes, build, Playwright e revise desktop/mobile. Atualize TASKS.md e documentação.

Para as avaliações 06/12/18/24, implemente rubricas para escrita e conversa, resultados por competência e recomendações de revisão abaixo de 80%, com avanço livre. Os testes devem verificar a cobertura das aulas anteriores e que itens livres não recebem notas inventadas.

## Preservar o aluno

Não renomeie o banco `hola-diego` ou IDs de aula/exercício. Não limpe tabelas ao registrar conteúdo novo. Notas e vocabulário são do aluno e não devem ser sobrescritos por dados de catálogo. A versão 1 Dexie foi a criação inicial; a versão 2 adicionou rodadas e recompensas. Modificações futuras exigem migração versionada, não deleção. O backup atual é versão 2, aceita arquivos anteriores versão 1 e é validado antes da restauração transacional.

## Identidade e acessibilidade

Use os componentes e tokens existentes: creme #FFF9ED, papel #FFFDF8, roxo #7252B5, quatro pastéis por módulo. Fredoka para títulos, Nunito para texto, Caveat para anotações pontuais. Luma é SVG original com estados. Estados de acerto/erro incluem texto, além de cor. Interações devem funcionar com clique, toque e teclado; mantenha foco visível, labels e marcação `lang="es"`. Respeite `prefers-reduced-motion` e teste 320, 375, 390, 430, 768, 1024, 1440 e 1920px.
