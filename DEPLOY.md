# Publicar ¡Hola, Fernanda!

## 1. Guardar o progresso atual

No endereço em que você já estuda, abra **Configurações → Exportar backup completo**. Guarde o JSON fora da pasta do projeto. O progresso pertence ao navegador e ao endereço do site; publicar o código não envia seus dados pessoais.

## 2. Enviar ao GitHub

Repositório de destino: [diegocoodes/spain](https://github.com/diegocoodes/spain). Para preparar uma cópia local ainda sem remoto:

```sh
git init -b main
git status
git add .
git diff --cached --stat
git commit -m "Prepara Hola Fernanda para publicacao"
git remote add origin https://github.com/diegocoodes/spain.git
git push -u origin main
```

A pasta de trabalho usa a branch `main`. Se o remoto `origin` já estiver configurado, não repita `git remote add`; confira com `git remote -v`. Nas próximas atualizações, use `git add .`, `git commit` e `git push`. Se o Git solicitar identidade, configure seu nome e e-mail da conta antes do commit.

O `.gitignore` exclui `.env.local`, `.vercel`, dependências, build, relatórios, artefatos privados, referências/PDF e WAV originais da narração. Os MP3 e sons de recompensa entram no envio. Não adicione backups pessoais ao repositório.

## 3. Importar na Vercel

Na Vercel, escolha **Add New → Project**, conecte o GitHub e importe `diegocoodes/spain`.

| Campo | Valor |
| --- | --- |
| Framework Preset | Next.js |
| Root Directory | `./` |
| Node.js Version | `24.x` |
| Install Command | `npm ci` |
| Build Command | `npm run build` |
| Output Directory | Padrão do Next.js, sem substituição |
| Environment Variables | Nenhuma obrigatória |

O `vercel.json` já define framework, instalação, build e revalidação do service worker. Não use exportação estática: as rotas opcionais `/api/tutor` e `/api/tts` precisam do servidor Next.js. O `.vercelignore` reduz o pacote enviado em publicações pela CLI.

Clique **Deploy**. Pushes seguintes na branch de produção atualizam o site; outras branches podem gerar previews. As verificações do GitHub Actions são independentes do deploy; o workflow não contém credenciais da Vercel.

## 4. Restaurar e conferir

Abra o endereço de produção HTTPS, vá a **Configurações → Importar backup**, selecione o JSON e revise a confirmação antes de restaurar. A importação substitui os dados locais daquele endereço numa transação validada.

Confira nome Fernanda, anotações, calendário, vocabulário, histórico e XP. Faça uma rodada de prática e teste o botão de voz da Sofía e os sons. No celular, use o endereço HTTPS. Para conferir offline, visite antes as páginas desejadas, aguarde o cache e depois desligue a conexão. Atualizações aguardam o fechamento das abas antigas.

Use sempre o mesmo domínio de produção para manter o acesso ao progresso. Preview, localhost e domínio personalizado têm bancos separados; exporte/importe novamente se trocar de domínio ou dispositivo. O código preserva o nome interno `hola-diego` e os IDs dos registros para atualizações no mesmo endereço.

## Preciso contratar banco de dados?

Não para o funcionamento atual. IndexedDB guarda tudo no dispositivo. Um banco remoto só seria necessário para adicionar login, recuperação em nuvem ou sincronização automática entre aparelhos. Não há assinatura de banco exigida para este deploy.

## Documentação oficial

- [Next.js na Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs)
- [Versões de Node.js](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)
- [Configuração de build](https://vercel.com/docs/builds/configure-a-build)
- [Configuração vercel.json](https://vercel.com/docs/project-configuration/vercel-json)
