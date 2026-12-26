# ¡Hola, Fernanda!

Caderno interativo de espanhol para brasileiros, com perguntas em rodadas, feedback imediato, XP, níveis, narração gravada e sons de acerto, erro e conclusão.

## Executar

Use Node.js **24.x** (também definido em `.nvmrc` e `package.json`).

```sh
npm ci
npm run dev
```

Abra http://127.0.0.1:3000. Para produção local:

```sh
npm run build
npm run start
```

## GitHub e Vercel

A configuração de publicação está pronta em `vercel.json`. Importe o repositório na Vercel como **Next.js**, raiz **./**, Node.js **24.x**, instalação **npm ci** e build **npm run build**. Mantenha a saída padrão do Next.js. Nenhuma variável de ambiente é obrigatória.

Veja o passo a passo em [DEPLOY.md](DEPLOY.md), incluindo envio ao GitHub e transferência do progresso. O workflow `.github/workflows/ci.yml` executa lint, tipos, testes, build e Playwright a cada push e pull request.

## Dados e backup

**Não precisa de banco de dados remoto.** O aplicativo usa IndexedDB no navegador para progresso, anotações, calendário, configurações, vocabulário e histórico. Não há login ou sincronização entre dispositivos.

Antes de mudar de endereço, abra **Configurações → Exportar backup completo**. No site publicado, use **Importar backup**. Localhost, previews da Vercel e domínio de produção têm armazenamentos separados. Limpar os dados do navegador também remove esse armazenamento; mantenha seu backup.

O banco interno continua chamado `hola-diego`, preservando os dados de instalações existentes. A interface usa Fernanda, inclusive ao ler o antigo nome padrão. Nomes personalizados e registros históricos permanecem intactos; IDs de aulas, exercícios e recompensas continuam estáveis. Backups v1 e v2 são aceitos.

## Conteúdo e funcionalidades

- Planejamento de 24 aulas em quatro módulos; aulas 01–03 completas, 60 exercícios e nove diálogos. Aulas 04–24 mostram seus planos em preparação.
- Prática de uma pergunta por vez, quatro rodadas de cinco itens por aula. Primeiro acerto: 10 XP; primeira conclusão de rodada: 20 XP; novo nível a cada 100 XP. Repetições não duplicam recompensas.
- Perguntas funcionam sem áudio ou microfone. Narração espanhola local, controle de velocidade e três efeitos silenciáveis. Textos sem gravação só oferecem reprodução quando há voz espanhola no dispositivo.
- Caderno por aula, vocabulário com revisão espaçada, calendário editável e exportação ICS, estatísticas reais e Sofía em modo guiado local.
- PWA com cache das páginas acessadas e gravações para uso offline. Instalação e microfone dependem do navegador e de HTTPS. A atualização do service worker aguarda o fechamento das abas antigas.

Os MP3 de narração e WAV de recompensas já estão prontos em `public`. FFmpeg e o serviço de geração de voz não são necessários para publicar ou usar o aplicativo. WAV originais de narração, fontes privadas, PDF e artefatos locais ficam fora do Git e da publicação. A cobertura de gravações é parcial; não há síntese em português como substituição.

## Integrações opcionais

O modo guiado e as gravações funcionam com as variáveis vazias. Para desenvolvimento, copie `.env.example` para `.env.local`. Na Vercel, configure variáveis somente no painel do projeto:

| Variável | Uso |
| --- | --- |
| `OPENAI_API_KEY` | Ativa a professora com IA pela rota de servidor `/api/tutor`. |
| `OPENAI_MODEL` | Modelo opcional; padrão definido no servidor. |
| `TTS_ENDPOINT` | Serviço próprio opcional que recebe POST `{text, language:'es-MX'}` e devolve `audio/*`. |

Chaves ficam no servidor. Ao selecionar IA, mensagens recentes e contexto da aula são enviados ao serviço. O limitador da API é por processo; antes de habilitar a integração paga em uma publicação aberta com múltiplas instâncias, adote controle compartilhado de uso. O modo guiado local reconhece padrões previstos e não depende dessa integração.

## Verificação e manutenção

```sh
npx playwright install chromium
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Playwright inicia o servidor de produção em um perfil isolado. Não usa o perfil pessoal do navegador. Capturas e relatórios locais ficam fora do Git. Consulte [docs/VALIDATION.md](docs/VALIDATION.md) para os resultados registrados.

Leia [AGENTS.md](AGENTS.md), [COURSE_GUIDE.md](COURSE_GUIDE.md), [CONTENT_GUIDE.md](CONTENT_GUIDE.md) e [TASKS.md](TASKS.md) antes de alterar conteúdo. A referência pedagógica PROLINFO é consultada localmente em `references`; o livro não integra o repositório público. Explicações, diálogos, exercícios e identidade visual do aplicativo são originais.

Stack: Next.js App Router, React, TypeScript estrito, Tailwind, Dexie, Zod, React Hook Form, Zustand, Motion, Lucide, Vitest e Playwright. Versões exatas em `package-lock.json`.
