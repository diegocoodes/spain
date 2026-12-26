# ¡Hola, Fernanda! — orientações do projeto

## Contexto

Aplicação criada a partir do anexo do usuário em 26/12/2026. O diretório inicial tinha apenas o PDF; não havia código ou instruções locais. O anexo especifica 24 planos e aulas 01–03 completas na primeira entrega.

## Antes de editar

Leia COURSE_GUIDE.md, CONTENT_GUIDE.md e TASKS.md. Consulte `references/Espanhol-PROLINFO.pdf` como referência, sem copiar páginas, diálogos ou atividades. Não incorpore canções/partituras do material.

## Preservação de dados

- IDs `lesson-01` até `lesson-24` e IDs de exercícios publicados são contratos persistentes.
- Nunca apague ou recrie IndexedDB para atualizar conteúdo. Migrações aditivas usam nova versão Dexie.
- Não altere notas, progresso, datas individuais, sessões, tentativas, preferências ou vocabulário ao liberar uma aula.
- Resultados iniciais e revisados ficam separados por histórico imutável de tentativas.
- O nome interno `hola-diego` do IndexedDB e os UIDs antigos de calendário permanecem estáveis após a troca de marca. `src/lib/brand.ts` aplica o novo nome padrão somente na leitura; registros históricos não são reescritos.

## Implementação

- Next.js App Router, React, TypeScript estrito. Componentes interativos são fronteiras de cliente.
- Conteúdo em `src/content`, contratos em `src/schemas`, regras em `src/lib`, interface em `src/components`.
- Sem estatísticas fictícias, botões simulados, chaves no cliente ou conteúdo provisório apresentado como aula pronta.
- Espanhol latino-americano, comparações em português brasileiro e respeito às variantes regionais.
- Preserve paleta creme/pastel e tipografia Fredoka/Nunito/Caveat.
- Atualize TASKS.md durante a execução e documente limitações reais.

## Verificação

Execute `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`. Teste persistência e backup, IDs, gabaritos, distribuição de exercícios e ausência de overflow em 320–1920px. Revise capturas desktop e celular. Não declare testes externos ou de voz realizados sem evidência.
