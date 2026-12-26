# Guia do curso

## Perfil e proposta

Fernanda começa no nível A0, com explicações em português brasileiro e exemplos do cotidiano. As 24 aulas oferecem prática de competências A1 e A2 do cotidiano. Concluir o curso não garante automaticamente nível A2 e não concede certificação oficial.

O catálogo integral, com objetivos, gramática, vocabulário, falsos amigos, habilidades e critérios, está em `src/content/course.ts` e na rota `/curso`. São quatro módulos de seis encontros de 90 minutos. As aulas 01–03 estão liberadas; 04–24 mostram explicitamente seu planejamento em preparação.

## Referência pedagógica consultada

`references/Espanhol-PROLINFO.pdf`, Español para Extranjeros I, UPE/EDUPE, edição de rosto 2017, 98 páginas no arquivo. A ficha catalográfica menciona 2005. O sumário está na página 8 do PDF. A extração local pode ser refeita com `node scripts/analyze-pdf.mjs`.

Sequência identificada: cumprimentos e apresentação (pp. 9–15), alfabeto e sons (pp. 16–19), numerais e preços (pp. 19–22), horas (pp. 23–25), primeiro dia e objetos de classe, ortografia, semana e artigos (pp. 26–39), família/possessivos/corpo (pp. 40–51), casa/moradia (pp. 52–59), vestuário/clima/cores e presente regular (pp. 60–71), trabalho/profissões e gramática (a partir da p. 72).

O livro parte de diálogos, solicita compreensão e prática oral, sistematiza a gramática e retorna a atividades de produção. O aplicativo mantém esse movimento e acrescenta recuperação ativa, dicas individuais, repetição espaçada e autoavaliação. Explicações, diálogos e exercícios do aplicativo são originais. O PDF não é servido publicamente.

Revisões editoriais: não generalizar tratamento familiar por continente; não afirmar que o Chile simplesmente substitui ustedes por vosotros; explicar seseo, yeísmo e voseo como variações; evitar regras absolutas sobre z antes de e/i; usar demonstrativos sem acento nos exemplos comuns atuais. CH/LL/RR são dígrafos; o alfabeto tem 27 letras. Ser/estar não é reduzido à oposição permanente/temporário.

## Encontro de 90 minutos

1. Aquecimento: 5 min.
2. Explicações e comparação com português: 15 min.
3. Vocabulário e pronúncia: 10 min.
4. Diálogos: 10 min.
5. Exercícios: 25 min.
6. Conversação: 15 min.
7. Revisão e autoavaliação: 5 min.
8. Caderno e tarefa: 5 min.

O aluno pode navegar livremente e retomar a última etapa salva. O cronômetro registra apenas intervalos visíveis com interação nos últimos 90 segundos; grava em lotes de até 10 segundos. Essa estimativa não mede atenção cognitiva e pode perder um lote se o processo for encerrado abruptamente.

## Avaliações futuras

As aulas 06, 12, 18 e 24 devem integrar leitura, escuta, gramática, vocabulário, escrita e situação de conversa. 80% é uma meta interna recomendada; não bloquear avanço nem atribuir certificação. Conversação e produção livre precisam de rubrica explícita: não transformar correspondência automática de texto em avaliação de fluência.

## Calendário

Preparação em 28/12/2026, terças e quintas às 19h, duração padrão de 90 min, America/Recife. Primeira aula em 29/12/2026 e última em 18/03/2027. Datas são strings locais `AAAA-MM-DD`; o gerador usa meio local em vez de conversões UTC. A duração é configurável no calendário, mas o desenho pedagógico continua sendo de 90 minutos.

Em `/calendario`, editar dias altera a frequência e reorganiza as aulas sem data individual. Pausas e férias removem dias elegíveis. Datas individuais prevalecem; aulas concluídas conservam a data do cronograma em que foram concluídas. Atrasos nunca são reagendados por rotina automática. Exportar `.ics` permite lembretes pela agenda do dispositivo. Não há push em segundo plano implementado.

## Dados reais

### Atualização: rodadas e níveis de prática

O acesso principal de prática é `/pratica/lesson-01` (e 02/03). Cada aula tem quatro rodadas de cinco perguntas, uma por vez. As explicações e o caderno continuam em `/aula/[id]`. As nove atividades de ditado têm variantes escritas independentes com sufixo `-text`: nenhuma pergunta exige escutar ou falar. Os ditados originais e suas tentativas anteriores são preservados.

Cada acerto inédito continua valendo 10 XP. A primeira conclusão de cada rodada numerada concede 20 XP, uma vez. A revisão dos erros não recebe bônus de conclusão. Erros não retiram pontos. O feedback e a posição da rodada são salvos juntos com a tentativa; recarregar a página permite retomar. Repetir uma mesma resposta ou uma rodada já premiada não duplica pontos.

Níveis de prática: nível 1 começa em 0 XP; a cada 100 XP, aumenta um nível. A tela final mostra XP realmente obtido, acertos da rodada e progresso até o próximo nível. O XP anterior é mantido. Esses níveis são uma medida de atividade, não os níveis A1/A2 de proficiência.

Narração opcional da Sofía: 15 gravações originais em espanhol, incluindo vocabulário, perguntas e nove diálogos, total de 491,5 segundos. Os botões dos textos mapeados usam MP3 local; outros textos dinâmicos continuam com a voz do dispositivo, quando disponível. Efeitos originais de acerto, erro gentil e conclusão são curtos e podem ser silenciados na própria rodada ou nas configurações. Não há música ou sons de outra marca.

Após a correção de disponibilidade, foram acrescentadas oito gravações: total de 23 arquivos, 991 segundos e 266 entradas mapeadas. Áudio por palavra e frase só é oferecido quando pode ser reproduzido. As partes ainda sem gravação continuam como texto; a instalação de voz espanhola é opcional. Nem todos os números e combinações dinâmicas têm áudio. O ditado opcional utiliza apenas números gravados.

XP: 10 por exercício respondido corretamente pelo menos uma vez, 100 por aula atualmente concluída. Duplicatas não geram pontos extras. Conquistas são derivadas de dados, não eventos que se acumulam ao repetir cliques. A primeira e a última tentativa são calculadas separadamente. Habilidades sem exercício avaliado mostram “Ainda não avaliada”. O tempo começa em zero e requer uso do cronômetro.

Revisão: cada palavra tem nível 0–5. Errei retorna ao nível 0 e a amanhã; Difícil recua um nível; Bom avança um; Fácil, dois. Intervalos por nível: 1, 3, 7, 14, 30, 60 dias. Bom/Fácil marca a palavra aprendida; errar ou marcar difícil retira esse status. Não é uma comprovação definitiva de retenção.
