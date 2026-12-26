'use client';
import { useEffect, useState } from 'react';
import { Download, Upload, Smartphone } from 'lucide-react';
import { useStudy } from '@/hooks/use-study';
import { db, repository, settingsSchema, backupSchema } from '@/lib/database';
import { download } from '@/lib/study';
import { Button } from './ui/button';
import { VoiceSettings } from './audio';
type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};
export function Settings() {
  const s = useStudy(),
    [notice, setNotice] = useState(''),
    [backup, setBackup] = useState<unknown>(null),
    [install, setInstall] = useState<InstallEvent | null>(null);
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstall(e as InstallEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);
  return (
    <>
      <div className="page-title">
        <div className="eyebrow">DO SEU JEITINHO</div>
        <h1>Configurações</h1>
        <p>
          Seu progresso fica neste navegador. Para transferir entre celular e computador, exporte e
          importe um backup. Não há sincronização automática.
        </p>
      </div>
      <section className="panel">
        <h2>Meu perfil e preferências</h2>
        <form
          key={String(s.ready)}
          onSubmit={async (e) => {
            e.preventDefault();
            if (!s.ready) return;
            const data = new FormData(e.currentTarget);
            const result = settingsSchema.safeParse({
              ...s.settings,
              name: data.get('name'),
              fontSize: Number(data.get('fontSize')),
              weeklyGoal: Number(data.get('goal')),
            });
            if (!result.success) {
              setNotice(result.error.issues.map((i) => i.message).join(' '));
              return;
            }
            await repository.savePreferences(result.data);
            setNotice('Preferências salvas.');
          }}
        >
          <div className="form-grid">
            <label>
              Seu nome
              <input
                name="name"
                defaultValue={s.settings.name}
                maxLength={80}
                required
                disabled={!s.ready}
              />
            </label>
            <label>
              Tamanho do texto
              <select name="fontSize" defaultValue={s.settings.fontSize} disabled={!s.ready}>
                {[14, 16, 18, 20, 22, 24].map((n) => (
                  <option key={n} value={n}>
                    {n}px
                  </option>
                ))}
              </select>
            </label>
            <label>
              Meta semanal (minutos)
              <input
                name="goal"
                type="number"
                min="10"
                max="2000"
                defaultValue={s.settings.weeklyGoal}
                disabled={!s.ready}
              />
            </label>
          </div>
          <Button style={{ marginTop: 20 }} type="submit" disabled={!s.ready}>
            Salvar preferências
          </Button>
        </form>
      </section>
      <section className="panel">
        <h2>Sons de recompensa</h2>
        <p>
          Efeitos curtos de acerto, incentivo após erro e conclusão. As perguntas funcionam
          completamente sem som.
        </p>
        <label className="check-label">
          <input
            type="checkbox"
            checked={s.settings.rewardSounds}
            onChange={(e) =>
              void repository.savePreferences({ ...s.settings, rewardSounds: e.target.checked })
            }
          />
          Ativar sons de recompensa
        </label>
      </section>
      <section className="panel">
        <h2>Áudios da Sofía</h2>
        <VoiceSettings />
        <p className="muted" style={{ fontSize: '.8rem', marginTop: 15 }}>
          As gravações em espanhol já estão incluídas no aplicativo. Não é preciso instalar uma voz
          nem configurar um serviço para ouvi-las. A voz adicional do dispositivo é opcional e serve
          apenas para textos novos, como mensagens livres. A velocidade também se aplica às
          gravações.
        </p>
      </section>
      <section className="panel">
        <h2>Cuidar do meu caderno</h2>
        <p>
          O backup inclui progresso, tentativas, notas, calendário, vocabulário, configurações,
          sessões e conversas. Guarde o arquivo em um lugar seguro.
        </p>
        <div className="row">
          <Button
            variant="secondary"
            onClick={async () => {
              download(
                'hola-fernanda-backup.json',
                JSON.stringify(await repository.backup(), null, 2),
                'application/json',
              );
              setNotice('Backup exportado.');
            }}
          >
            <Download size={16} />
            Exportar backup completo
          </Button>
          <label
            className="button button-secondary"
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              justifyContent: 'flex-start',
              cursor: 'pointer',
              maxWidth: '100%',
            }}
          >
            <Upload size={16} />
            Selecionar backup
            <input
              type="file"
              aria-label="Arquivo de backup"
              accept="application/json,.json"
              style={{ maxWidth: 220 }}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                if (file.size > 10_000_000) {
                  setNotice('Arquivo excede o limite de 10 MB.');
                  return;
                }
                try {
                  const value: unknown = JSON.parse(await file.text());
                  const parsed = backupSchema.parse(value);
                  setBackup(parsed);
                  setNotice(
                    `Backup válido: ${parsed.data.notes.length} notas e ${parsed.data.attempts.length} tentativas. Confirme para substituir os dados deste navegador.`,
                  );
                } catch {
                  setNotice('Backup inválido ou versão não suportada. Nenhum dado foi alterado.');
                  setBackup(null);
                }
              }}
            />
          </label>
        </div>
        {backup !== null && (
          <div className="notice">
            <p>Importar substituirá os dados locais. Exporte uma cópia antes de continuar.</p>
            <div className="row">
              <Button
                onClick={async () => {
                  await repository.restore(backup);
                  setBackup(null);
                  setNotice('Backup restaurado com sucesso.');
                }}
              >
                Confirmar restauração
              </Button>
              <Button variant="ghost" onClick={() => setBackup(null)}>
                Cancelar
              </Button>
            </div>
          </div>
        )}
      </section>
      <section className="panel">
        <h2>Levar no bolso</h2>
        <p>
          Instale o aplicativo para acessar seu caderno com facilidade. Aulas visitadas e recursos
          locais ficam disponíveis offline após o carregamento. A IA depende de conexão; áudio
          depende das vozes do dispositivo.
        </p>
        <Button
          variant="secondary"
          onClick={async () => {
            if (install) {
              await install.prompt();
              const choice = await install.userChoice;
              setNotice(
                choice.outcome === 'accepted'
                  ? 'Instalação solicitada.'
                  : 'Você pode instalar quando quiser.',
              );
              setInstall(null);
            } else
              setNotice(
                'No Chrome/Edge, abra o menu e escolha “Instalar aplicativo”. No Safari do iPhone, Compartilhar → Adicionar à Tela de Início. É necessário HTTPS ou localhost.',
              );
          }}
        >
          <Smartphone size={16} />
          Instalar no celular
        </Button>
      </section>
      <section className="panel">
        <h2>Recomeçar</h2>
        <p>Apagar dados é permanente neste navegador. Faça um backup antes.</p>
        <Button
          variant="secondary"
          onClick={async () => {
            if (
              window.confirm(
                'Apagar TODO o progresso, notas, calendário, configurações e conversas deste navegador?',
              )
            ) {
              await db.transaction('rw', db.tables, async () => {
                for (const table of db.tables) await table.clear();
              });
              setNotice('Dados locais apagados. Seu curso começa do zero.');
            }
          }}
        >
          Apagar dados e reiniciar
        </Button>
      </section>
      {notice && (
        <div className="notice" role="status">
          {notice}
        </div>
      )}
    </>
  );
}
