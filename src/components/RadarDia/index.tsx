import React, {useMemo, useState, type ReactNode} from 'react';
import styles from './styles.module.css';

/**
 * RadarDia — lista filtrável de um dia do Radar.
 *
 * Contrato de dados (quem gera a página do dia monta estes objetos):
 * - cor: 'vermelho' | 'amarelo' | 'verde' | 'sem-cor'
 * - url: link da fonte, ou null quando não há fonte linkável
 * - temas: lista livre (ex.: ['agentes', 'seguranca'])
 * - tipo: texto livre (ex.: 'release', 'artigo', 'video', 'paper')
 *
 * Renderiza todo o texto no HTML inicial (estado padrão = sem filtro),
 * então a busca local indexa título/resumo/temas. Filtro é só
 * client-side, sobre o que já está na página.
 */

export type RadarCor = 'vermelho' | 'amarelo' | 'verde' | 'sem-cor';

export type RadarItem = {
  /** chave estável; se ausente, usa url+titulo */
  id?: string;
  /** AAAA-MM-DD */
  data: string;
  titulo: string;
  url: string | null;
  resumo: string;
  cor: RadarCor;
  temas: string[];
  tipo: string;
};

export type RadarVideo = {
  id?: string;
  titulo: string;
  url: string;
  canal?: string;
  resumo?: string;
  /** AAAA-MM-DD (seleção) */
  data?: string;
  /** thumbnail pronta; se ausente e a url for YouTube, deriva do id */
  thumbnail?: string;
};

export type RadarDiaProps = {
  itens: RadarItem[];
  videos?: RadarVideo[];
  /** AAAA-MM-DD do dia; usado no cabeçalho interno, se informado */
  data?: string;
  locale?: 'pt-BR' | 'en';
};

const COR_ORDER: RadarCor[] = ['vermelho', 'amarelo', 'verde', 'sem-cor'];

const COR_LABEL: Record<RadarCor, {pt: string; en: string; classe: string}> = {
  vermelho: {pt: 'Prioridade alta', en: 'High priority', classe: 'alta'},
  amarelo: {pt: 'Prioridade média', en: 'Medium priority', classe: 'media'},
  verde: {pt: 'Registro', en: 'For the record', classe: 'baixa'},
  'sem-cor': {pt: 'Sem classificação', en: 'Unclassified', classe: 'nenhuma'},
};

const COR_NOME: Record<RadarCor, {pt: string; en: string}> = {
  vermelho: {pt: 'vermelho', en: 'red'},
  amarelo: {pt: 'amarelo', en: 'yellow'},
  verde: {pt: 'verde', en: 'green'},
  'sem-cor': {pt: 'sem cor', en: 'no color'},
};

function formatData(iso: string, en: boolean): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? '');
  if (!m) return iso ?? '';
  return new Intl.DateTimeFormat(en ? 'en-US' : 'pt-BR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))));
}

function youtubeThumb(url: string): string | null {
  const m =
    /(?:youtube\.com\/(?:watch\?[^#]*v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/.exec(
      url ?? '',
    );
  return m ? `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` : null;
}

export default function RadarDia({
  itens,
  videos = [],
  data,
  locale = 'pt-BR',
}: RadarDiaProps): ReactNode {
  const en = locale === 'en';
  const [cor, setCor] = useState<RadarCor | 'todas'>('todas');
  const [tema, setTema] = useState<string>('todos');

  const coresPresentes = useMemo(
    () =>
      COR_ORDER.map((c) => ({
        cor: c,
        total: itens.filter((i) => i.cor === c).length,
      })).filter((x) => x.total > 0),
    [itens],
  );

  const temasPresentes = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of itens) {
      for (const t of item.temas ?? []) {
        counts.set(t, (counts.get(t) ?? 0) + 1);
      }
    }
    return [...counts.entries()]
      .map(([nome, total]) => ({nome, total}))
      .sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome, 'pt-BR'));
  }, [itens]);

  const visiveis = useMemo(
    () =>
      itens.filter(
        (i) =>
          (cor === 'todas' || i.cor === cor) &&
          (tema === 'todos' || (i.temas ?? []).includes(tema)),
      ),
    [itens, cor, tema],
  );

  const filtrando = cor !== 'todas' || tema !== 'todos';
  const limpar = () => {
    setCor('todas');
    setTema('todos');
  };

  return (
    <section className={styles.radar} aria-label={en ? 'Radar items' : 'Itens do Radar'}>
      <div className={styles.filtros}>
        <div
          className={styles.grupo}
          role="group"
          aria-label={en ? 'Filter by priority' : 'Filtrar por prioridade'}>
          <span className={styles.grupoTitulo} aria-hidden="true">
            {en ? 'Priority' : 'Prioridade'}
          </span>
          <button
            type="button"
            className={styles.chip}
            aria-pressed={cor === 'todas'}
            onClick={() => setCor('todas')}>
            {en ? 'All' : 'Todas'} <span className={styles.contagem}>{itens.length}</span>
          </button>
          {coresPresentes.map(({cor: c, total}) => (
            <button
              key={c}
              type="button"
              className={`${styles.chip} ${styles[`chip_${COR_LABEL[c].classe}`]}`}
              aria-pressed={cor === c}
              onClick={() => setCor(cor === c ? 'todas' : c)}>
              <span className={styles.ponto} aria-hidden="true" />
              {en ? COR_LABEL[c].en : COR_LABEL[c].pt} ({en ? COR_NOME[c].en : COR_NOME[c].pt}){' '}
              <span className={styles.contagem}>{total}</span>
            </button>
          ))}
        </div>

        {temasPresentes.length > 0 ? (
          <div
            className={styles.grupo}
            role="group"
            aria-label={en ? 'Filter by theme' : 'Filtrar por tema'}>
            <span className={styles.grupoTitulo} aria-hidden="true">
              {en ? 'Theme' : 'Tema'}
            </span>
            <button
              type="button"
              className={styles.chip}
              aria-pressed={tema === 'todos'}
              onClick={() => setTema('todos')}>
              {en ? 'All' : 'Todos'}
            </button>
            {temasPresentes.map(({nome, total}) => (
              <button
                key={nome}
                type="button"
                className={styles.chip}
                aria-pressed={tema === nome}
                onClick={() => setTema(tema === nome ? 'todos' : nome)}>
                {nome} <span className={styles.contagem}>{total}</span>
              </button>
            ))}
          </div>
        ) : null}

        <p className={styles.resultado} role="status" aria-live="polite">
          {filtrando
            ? en
              ? `${visiveis.length} of ${itens.length} items`
              : `${visiveis.length} de ${itens.length} itens`
            : en
              ? `${itens.length} items${data ? ` on ${formatData(data, en)}` : ''}`
              : `${itens.length} itens${data ? ` em ${formatData(data, en)}` : ''}`}
          {filtrando ? (
            <>
              {' · '}
              <button type="button" className={styles.limpar} onClick={limpar}>
                {en ? 'Clear filters' : 'Limpar filtros'}
              </button>
            </>
          ) : null}
        </p>
      </div>

      {itens.length === 0 ? (
        <p className={styles.vazio}>
          {en
            ? 'No items recorded for this day.'
            : 'Nenhum item registrado neste dia.'}
        </p>
      ) : visiveis.length === 0 ? (
        <div className={styles.vazio}>
          <p>
            {en
              ? 'No items match this filter combination.'
              : 'Nenhum item corresponde a esta combinação de filtros.'}
          </p>
          <button type="button" className={styles.chip} onClick={limpar}>
            {en ? 'Clear filters' : 'Limpar filtros'}
          </button>
        </div>
      ) : (
        <ol className={styles.lista}>
          {visiveis.map((item) => {
            const rotulo = COR_LABEL[item.cor] ?? COR_LABEL['sem-cor'];
            return (
              <li
                key={item.id ?? `${item.url ?? ''}-${item.titulo}`}
                className={`${styles.card} ${styles[`card_${rotulo.classe}`]}`}>
                <article>
                  <div className={styles.meta}>
                    <span className={`${styles.badge} ${styles[`badge_${rotulo.classe}`]}`}>
                      <span className={styles.ponto} aria-hidden="true" />
                      {en ? rotulo.en : rotulo.pt} ·{' '}
                      {en ? COR_NOME[item.cor].en : COR_NOME[item.cor].pt}
                    </span>
                    {item.tipo ? <span>{item.tipo}</span> : null}
                    {item.data ? (
                      <time dateTime={item.data}>{formatData(item.data, en)}</time>
                    ) : null}
                  </div>
                  <h3 className={styles.titulo}>
                    {item.url ? (
                      <a href={item.url} target="_blank" rel="noopener noreferrer">
                        {item.titulo}
                        <span aria-hidden="true"> ↗</span>
                        <span className={styles.srOnly}>
                          {en ? ' (opens in a new tab)' : ' (abre em nova aba)'}
                        </span>
                      </a>
                    ) : (
                      item.titulo
                    )}
                  </h3>
                  {item.resumo ? <p className={styles.resumo}>{item.resumo}</p> : null}
                  <div className={styles.rodape}>
                    {(item.temas ?? []).length > 0 ? (
                      <ul
                        className={styles.temas}
                        aria-label={en ? 'Themes' : 'Temas'}>
                        {item.temas.map((t) => (
                          <li key={t}>
                            <button
                              type="button"
                              className={styles.tema}
                              aria-pressed={tema === t}
                              onClick={() => setTema(tema === t ? 'todos' : t)}>
                              {t}
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {!item.url ? (
                      <span className={styles.semFonte}>
                        {en ? 'No source link' : 'Sem link de fonte'}
                      </span>
                    ) : null}
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      )}

      {videos.length > 0 ? (
        <section
          className={styles.videos}
          aria-labelledby="radar-dia-videos">
          <h3 id="radar-dia-videos">
            {en ? 'Videos selected this day' : 'Vídeos selecionados neste dia'}
          </h3>
          <ul className={styles.videoLista}>
            {videos.map((video) => {
              const thumb = video.thumbnail ?? youtubeThumb(video.url);
              return (
                <li key={video.id ?? video.url} className={styles.videoCard}>
                  {thumb ? (
                    <a
                      className={styles.thumbLink}
                      href={video.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${en ? 'Watch' : 'Assistir'}: ${video.titulo}${
                        en ? ' (opens in a new tab)' : ' (abre em nova aba)'
                      }`}>
                      <img src={thumb} alt="" width={320} height={180} loading="lazy" />
                      <span className={styles.play} aria-hidden="true">
                        ▶
                      </span>
                    </a>
                  ) : null}
                  <div>
                    <h4 className={styles.videoTitulo}>
                      <a href={video.url} target="_blank" rel="noopener noreferrer">
                        {video.titulo}
                        <span aria-hidden="true"> ↗</span>
                        <span className={styles.srOnly}>
                          {en ? ' (opens in a new tab)' : ' (abre em nova aba)'}
                        </span>
                      </a>
                    </h4>
                    {video.canal || video.data ? (
                      <p className={styles.meta}>
                        {video.canal ? <span>{video.canal}</span> : null}
                        {video.data ? (
                          <time dateTime={video.data}>{formatData(video.data, en)}</time>
                        ) : null}
                      </p>
                    ) : null}
                    {video.resumo ? <p className={styles.resumo}>{video.resumo}</p> : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </section>
  );
}
