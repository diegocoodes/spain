# ¡Hola, Fernanda! — execução

## Preparação para GitHub e Vercel

- [x] Conferir o repositório de destino `diegocoodes/spain`: vazio, branch padrão `main`, acesso de escrita disponível.
- [x] Enviar o commit inicial e confirmar a branch remota `main` em https://github.com/diegocoodes/spain (commit inicial `ae73931`).

- [x] Trocar a identidade visível para Fernanda, incluindo títulos, PWA, perfil, iniciais e exemplos.
- [x] Manter banco local e IDs, preservar histórico e compatibilidade de backups.
- [x] Atualizar as falas gravadas afetadas pela mudança de nome, sem alterar o texto associado a áudios antigos (duas novas gravações, 100 segundos; catálogo total de 25 arquivos e 287 entradas).
- [x] Configurar Node.js, Vercel, Git, exclusões de arquivos locais e fluxo de validação no GitHub.
- [x] Documentar publicação e transferência do progresso entre localhost e o domínio da Vercel.
- [x] Executar lint, tipos, testes, build e conferir desktop/celular (32 Vitest + 17 Playwright aprovados; oito larguras entre 320–1920px).

Entrega Fernanda: Node.js 24.x, `vercel.json`, exclusões de credenciais/PDF/áudio bruto, workflow GitHub e repositório local `main`. `DEPLOY.md` descreve envio, importação na Vercel e backup por origem. O formulário de perfil agora aguarda os dados locais antes de habilitar edição. Resultados em `docs/VALIDATION.md`; nenhuma tabela foi apagada ou renomeada.

## Correção — reprodução sem voz espanhola instalada

- [x] Identificar que palavras avulsas, exemplos, frase do dia e teste de voz ainda acionavam síntese do navegador sem gravação correspondente.
- [x] Ampliar gravações com a Sofía já autorizada: oito arquivos adicionais, total de 23 gravações e 266 textos mapeados. A geração parou após bloqueio do Sound no lote suplementar 07, sem repetição ou contorno; cobertura de todos os números/trechos não foi obtida.
- [x] Priorizar gravações e combinar somente trechos completos já existentes, sem trocar palavras.
- [x] Remover controles de áudio indisponível e a exigência de instalar voz/configurar servidor para usar gravações.
- [x] Validar com lista de vozes vazia, cancelamento de reprodução e áudio offline: 31 testes unitários + 16 cenários Playwright aprovados; build, lint e TypeScript aprovados.

Também foi protegida a edição de notas até a hidratação e leitura dos dados locais terminarem. O teste de recarregamento aguarda o indicador real de salvamento antes de atualizar a página.

## Atualização — prática por perguntas, XP e áudio gravado

- [x] Ler instruções e avaliar arquitetura sem recriar o aplicativo.
- [x] Gerar três efeitos originais (acerto, erro gentil e conclusão).
- [x] Criar narração espanhola e integrar arquivos locais aos textos (15 gravações, 491,5 segundos, 132 textos/frases mapeados).
- [x] Substituir lista de exercícios por rodadas de cinco perguntas, uma por vez.
- [x] Oferecer alternativas textuais aos ditados, sem exigir áudio (IDs próprios; histórico auditivo preservado).
- [x] Persistir rodada, feedback e XP sem duplicidade; manter histórico anterior.
- [x] Mostrar resultado final, evolução de nível e controle de sons.
- [x] Migrar banco de forma aditiva e aceitar backups anteriores (Dexie v2; JSON v1/v2).
- [x] Atualizar documentação, testar migração, rodadas, sons, offline e responsividade (26 testes Vitest + 13 Playwright aprovados; build, lint e TypeScript aprovados).

Narração e efeitos produzidos com Sound, usando a skill `audiogen:generate-audio`. Conteúdo original, sem sons ou identidade de outra marca. Os arquivos de reprodução somam aproximadamente 5,4 MB; a voz salva é privada no workspace. Revisão técnica de níveis, duração e decodificação concluída; revisão auditiva humana de pronúncia/recortes recomendada, pois o ambiente não oferece escuta direta ao assistente. Detalhes em `artifacts/VALIDATION.md`.

O ambiente inicial continha somente o PDF. Não havia aplicação, AGENTS.md ou guias anteriores. O anexo de 26/12/2026 define esta criação. Escopo: 24 planos, aulas 01–03 completas; aulas 04–24 em preparação.

- [x] Inspecionar ambiente e ler o pedido anexado.
- [x] Analisar PDF e documentar referência pedagógica (98 páginas; sequência e revisões no COURSE_GUIDE).
- [x] Configurar Next.js 16.5.3, TypeScript estrito e ferramentas.
- [x] Criar identidade de caderno, navegação e Luma em SVG original.
- [x] Modelar conteúdo com Zod e persistência Dexie, versão inicial 1.
- [x] Planejar 24 aulas e calendário editável, incluindo pausas e férias.
- [x] Implementar motor de aulas e exercícios com teclado, clique, toque e arraste.
- [x] Produzir aulas 01, 02, 03, 60 exercícios e nove diálogos.
- [x] Implementar áudio, teclado, caderno, vocabulário e revisão espaçada.
- [x] Implementar Sofía guiada e API opcional com validação, tamanho/contexto limitado e fallback explícito.
- [x] Implementar estatísticas, backup validado/transacional, manifest, ícones e cache PWA.
- [x] Executar testes unitários, integração e navegador (17 Vitest + 10 Playwright aprovados).
- [x] Validar visualmente desktop/mobile e corrigir problemas (capturas inspecionadas e oito larguras sem overflow).
- [x] Executar build de produção (37 páginas geradas; aprovado).
- [x] Finalizar README, COURSE_GUIDE e CONTENT_GUIDE com limites reais.
- [x] Executar ESLint sem erros/avisos e verificação TypeScript estrita.

## Validação concluída

- 17 testes Vitest aprovados: datas, pausas/férias, preservação de concluídas, ICS, contratos de conteúdo, correção, acentos, tradução alternativa, repetição espaçada, XP sem duplicidade, modo guiado, notas e backup.
- Primeira rodada Playwright: 6/9 aprovados. Corrigidos overflow da importação de backup em 320px, ordenação cronológica de tentativas, seletores dos testes e aguardas antes de recarregar.
- Capturas desktop/mobile inspecionadas. Ajustados posição da anotação da mascote no celular, contraste durante entrada do hero e acesso ao cronômetro mobile.
- Rodada final: 10/10 cenários Playwright aprovados. Restauração de backup, correção offline e navegação offline da aula para o caderno confirmadas.
- Build final aprovado. ESLint e TypeScript aprovados. Relatório e limitações em `artifacts/VALIDATION.md`.

## Configuração externa e limites

- IA real e TTS externo dependem de credenciais/endpoint e não foram acionados com serviços pagos.
- Microfone/vozes e instalação física em iOS/Android dependem de hardware, permissões e HTTPS.
- Lembretes em segundo plano são fornecidos pela agenda ao importar o ICS; não há push próprio.
- Aulas 04–24 permanecem planejadas, conforme a primeira entrega do anexo atual.
