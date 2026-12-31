import { Icon } from '../components/Icon';
import { useEffect, useState, type ChangeEvent } from 'react';
import type { Backup } from '../../application/backupFile';
import type { BackupFiles, BackupService } from '../../application/backupService';
import { ScreenHeader } from '../components/ScreenHeader';
import { download } from '../download';
import { ROUTES } from '../routes';

interface BackupScreenProps {
  backup: BackupService;
  /** Called after the stored data is replaced, so that nothing old stays in memory. */
  onRestored: () => void;
}

interface Message {
  text: string;
  isError?: boolean;
}

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

/** T09: export and import of all data (US-09). */
export function BackupScreen({ backup, onRestored }: BackupScreenProps) {
  const [files, setFiles] = useState<BackupFiles | null>(null);
  const [chosen, setChosen] = useState<Backup | null>(null);
  const [message, setMessage] = useState<Message | null>(null);
  // Changes after an import, so that the files to export are built again.
  const [dataRevision, setDataRevision] = useState(0);

  const fail = (text: string) => (reason: unknown) => {
    console.error(reason);
    setMessage({ text, isError: true });
  };

  // Built up front: browsers only allow sharing right after a tap.
  useEffect(() => {
    let isStale = false;
    backup
      .createFiles()
      .then((created) => !isStale && setFiles(created))
      .catch(fail('Não foi possível preparar o arquivo. Feche e abra o app.'));
    return () => {
      isStale = true;
    };
  }, [backup, dataRevision]);

  const save = (file: File) =>
    download(file)
      .then(async (isSaved) => {
        if (!isSaved) return;
        setMessage({ text: `${file.name} foi salvo. Guarde uma cópia fora do aparelho.` });
        await backup.markExported();
      })
      .catch(fail('Não foi possível salvar o arquivo. Tente de novo.'));

  const share = (file: File) =>
    backup
      .share(file)
      .then((wasShared) => wasShared && setMessage({ text: 'Cópia enviada.' }))
      .catch(fail('Não foi possível enviar. Salve no aparelho e envie o arquivo.'));

  const choose = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    setMessage(null);
    setChosen(null);
    try {
      const parsed = backup.parse(await file.text());
      if (parsed) setChosen(parsed);
      else setMessage({ text: 'Arquivo inválido. Os dados atuais foram mantidos.', isError: true });
    } catch (reason) {
      fail('Não foi possível ler o arquivo. Os dados atuais foram mantidos.')(reason);
    }
    // Lets the same file be chosen again.
    input.value = '';
  };

  const restore = (parsed: Backup) =>
    backup
      .restore(parsed)
      .then(() => {
        setChosen(null);
        setMessage({ text: 'Dados restaurados.' });
        setFiles(null);
        setDataRevision((current) => current + 1);
        onRestored();
      })
      .catch(fail('Não foi possível importar. Os dados atuais foram mantidos.'));

  const shareable = files?.shareable;

  return (
    <div className="screen">
      <ScreenHeader title="Cópia de segurança" backHref={ROUTES.home} />

      <main className="screen-content fields">
        {message && (
          <p className={message.isError ? 'form-error' : undefined} role={message.isError ? 'alert' : 'status'}>
            {message.text}
          </p>
        )}

        <section className="fields">
          <h2>Exportar</h2>
          <p>Cadastros, fichas e assinaturas vão em um único arquivo.</p>
          {shareable && (
            <button type="button" className="button-primary" onClick={() => share(shareable)}>
              <Icon name="share" />
              Enviar por WhatsApp ou Google Drive
            </button>
          )}
          {files && (
            <button type="button" className="button-secondary" onClick={() => save(files.file)}>
              <Icon name="download" />
              Salvar no aparelho
            </button>
          )}
          {files && !shareable && (
            <p>Este navegador não envia o arquivo. Salve no aparelho e envie dos downloads.</p>
          )}
        </section>

        <section className="fields">
          <h2>Importar</h2>
          <p>Restaura um arquivo de cópia de segurança.</p>
          <label className="button-secondary file-button">
            <Icon name="upload" />
            Escolher arquivo
            <input type="file" accept=".json,.txt,application/json,text/plain" onChange={choose} />
          </label>

          {chosen && (
            <div className="warning fields" role="alertdialog" aria-label="Confirmar importação">
              <p>
                Cópia de {chosen.exportedAt.toLocaleDateString('pt-BR')} com{' '}
                {plural(chosen.data.records.length, 'ficha', 'fichas')} e{' '}
                {plural(chosen.data.catalogItems.length, 'cadastro', 'cadastros')}.
              </p>
              <p>Importar apaga todos os dados deste aparelho e coloca os do arquivo.</p>
              <button type="button" className="button-danger" onClick={() => restore(chosen)}>
                <Icon name="upload" />
                Substituir dados
              </button>
              <button type="button" className="button-secondary" onClick={() => setChosen(null)}>
                <Icon name="close" />
                Cancelar
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
