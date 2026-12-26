# Validação de publicação — 26/12/2026

Ambiente local: Windows, Node.js 24.15.0 e Chromium automatizado. Marca atual: ¡Hola, Fernanda!.

## Verificações

- `npm ci --dry-run --ignore-scripts`: lockfile consistente, sem alterações de dependências.
- `npm run lint`: aprovado, sem erros ou avisos.
- `npm run typecheck`: aprovado. O comando gera os tipos do Next.js antes de executar TypeScript, inclusive em checkout sem `.next`.
- `npm test`: 32 testes aprovados (quatro arquivos).
- `npm run build`: aprovado; 40 páginas geradas, com APIs opcionais de servidor preservadas.
- `npm run test:e2e`: 17 cenários aprovados em 37,4 segundos na rodada final, incluindo perfil antigo sem reescrita, backup, navegação, prática, áudio e offline.

Os testes verificam contratos dos 24 planos e das três aulas completas, 60 exercícios, correção, datas, XP sem duplicidade, persistência, backup v1/v2 e migração aditiva. A troca de nome mantém `hola-diego` como banco interno; um teste compara todas as tabelas antes/depois da leitura do perfil antigo e confirma que nomes personalizados permanecem intactos.

O formulário de perfil fica desabilitado até a leitura local terminar, evitando a substituição de uma edição rápida durante a hidratação. Registros históricos e respostas antigas não são reescritos.

## Interface e áudio

Capturas de desktop e celular inspecionadas: início em 1440 e 390px e pergunta em 390px. A automação confere ausência de overflow em oito larguras entre 320 e 1920px, incluindo curso, aulas, perguntas, resultados e páginas auxiliares.

Duas novas gravações com a voz da Sofía já autorizada atualizam Fernanda e a soletração do nome. Catálogo: 25 MP3, 287 entradas mapeadas e 1091 segundos. As novas gravações totalizam 100 segundos, com duração e níveis numéricos validados e sem clipping. O navegador testa reprodução local sem vozes instaladas, interrupção, cache offline e respostas Range de áudio. Textos antigos continuam associados aos áudios verdadeiros; diálogos novos podem combinar falas completas gravadas.

Não houve escuta direta pelo assistente; a qualidade de pronúncia e os recortes ainda podem receber revisão auditiva humana. A cobertura de gravações permanece parcial. Um lote suplementar anterior foi bloqueado pelo Sound e não foi repetido ou contornado; esta entrega só acrescenta as falas da troca de nome.

## Pacote e limites

Node.js 24.x, configuração Vercel, branch local `main`, regras Git e workflow de validação preparados. Os arquivos candidatos ao envio foram conferidos: MP3 e efeitos incluídos; credenciais, backups pessoais, PDF, WAV originais e fontes privadas excluídos. Nenhum arquivo público se aproxima do limite de 100 MiB do GitHub.

Não foram executados deploy remoto, GitHub Actions remoto, chamadas pagas de IA/TTS, instalação física de PWA ou testes em Safari/iOS. O funcionamento atual não exige banco remoto ou variáveis de ambiente. Transferir de localhost para Vercel exige exportar/importar o backup, pois cada origem possui armazenamento separado.
