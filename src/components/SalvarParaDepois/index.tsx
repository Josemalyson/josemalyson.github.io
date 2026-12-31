import React, {useEffect, useRef, useState, type ReactNode} from 'react';
import {
  alternarSalvo,
  estaSalvo,
  lerSalvos,
  removerSalvo,
} from './logica.mjs';

type Salvo = {url: string; titulo: string};
import styles from './styles.module.css';

const CHAVE = 'radar-salvos-v1';

/**
 * "Salvar para ler depois" em TODAS as paginas (PT e EN), montado pelo
 * Root do tema. O visitante guarda a pagina atual e volta nela quando
 * quiser; a lista vive so no aparelho dele (localStorage), sem conta e
 * sem servidor. Botao fixo no canto inferior esquerdo (o voltar ao topo
 * fica no direito); painel com a lista, remover item a item, Esc fecha.
 */
export default function SalvarParaDepois(): ReactNode {
  const [salvos, setSalvos] = useState<Salvo[]>([]);
  const [aberto, setAberto] = useState(false);
  const [urlAtual, setUrlAtual] = useState('');
  const painelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      setSalvos(lerSalvos(window.localStorage.getItem(CHAVE)));
    } catch {
      setSalvos([]);
    }
    setUrlAtual(window.location.pathname);
    const aoMudar = () => setUrlAtual(window.location.pathname);
    window.addEventListener('popstate', aoMudar);
    return () => window.removeEventListener('popstate', aoMudar);
  }, []);

  useEffect(() => {
    if (!aberto) return undefined;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAberto(false);
    };
    document.addEventListener('keydown', aoTeclar);
    painelRef.current?.querySelector<HTMLElement>('button, a')?.focus();
    return () => document.removeEventListener('keydown', aoTeclar);
  }, [aberto]);

  const gravar = (lista: Salvo[]) => {
    setSalvos(lista);
    try {
      window.localStorage.setItem(CHAVE, JSON.stringify(lista));
    } catch {
      // Sem armazenamento disponivel: a lista vale so nesta visita.
    }
  };

  const en = urlAtual.startsWith('/en/');
  const jaSalvo = estaSalvo(salvos, urlAtual);
  const t = en
    ? {
        abrir: 'Saved for later',
        salvar: 'Save this page for later',
        salvo: 'Saved — tap to remove',
        titulo: 'Saved for later',
        vazio: 'Nothing saved yet. Save a page and it waits for you here.',
        remover: 'Remove',
        fechar: 'Close',
      }
    : {
        abrir: 'Salvos para ler depois',
        salvar: 'Salvar esta página para ler depois',
        salvo: 'Salva — toque para remover',
        titulo: 'Salvos para ler depois',
        vazio: 'Nada salvo ainda. Salve uma página e ela espera por você aqui.',
        remover: 'Remover',
        fechar: 'Fechar',
      };

  const alternarAtual = () => {
    const titulo =
      document.title.replace(/\s*[|·-]\s*Radar de IA.*$/i, '').trim() ||
      document.title;
    gravar(alternarSalvo(salvos, {url: urlAtual, titulo}));
  };

  return (
    <>
      <button
        type="button"
        className={styles.botao}
        aria-label={t.abrir}
        aria-expanded={aberto}
        onClick={() => setAberto((v) => !v)}>
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill={jaSalvo ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          aria-hidden="true">
          <path d="M6 3h12v18l-6-4.5L6 21z" />
        </svg>
        {salvos.length > 0 && (
          <span className={styles.contagem}>{salvos.length}</span>
        )}
      </button>
      {aberto && (
        <div
          ref={painelRef}
          className={styles.painel}
          role="dialog"
          aria-label={t.titulo}>
          <div className={styles.cabecalho}>
            <strong>{t.titulo}</strong>
            <button
              type="button"
              className={styles.fechar}
              aria-label={t.fechar}
              onClick={() => setAberto(false)}>
              ×
            </button>
          </div>
          <button
            type="button"
            className={styles.salvarAtual}
            aria-pressed={jaSalvo}
            onClick={alternarAtual}>
            {jaSalvo ? t.salvo : t.salvar}
          </button>
          {salvos.length === 0 ? (
            <p className={styles.vazio}>{t.vazio}</p>
          ) : (
            <ul className={styles.lista}>
              {salvos.map((s) => (
                <li key={s.url} className={styles.item}>
                  <a className={styles.link} href={s.url}>
                    {s.titulo}
                  </a>
                  <button
                    type="button"
                    className={styles.remover}
                    aria-label={`${t.remover}: ${s.titulo}`}
                    onClick={() => gravar(removerSalvo(salvos, s.url))}>
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </>
  );
}
