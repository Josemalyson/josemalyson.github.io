import React, {useMemo, useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Head from '@docusaurus/Head';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import ChamadaRadar from '@site/src/components/ChamadaRadar';
import AlvoPrompt from '@site/src/components/AlvoPrompt';
import {Icon, type IconName} from '@site/src/components/identidade/icons';
import styles from './styles.module.css';
import {itemCasaBusca} from './busca.mjs';

/**
 * RadarDia — edição de um dia do Radar.
 *
 * Cabeçalho com data por extenso e contagens, filtros por prioridade e
 * tema, e itens agrupados em seções por prioridade (aplicar agora /
 * estudar em seguida / contexto / sem classificação). Item com
 * `secao` (seção própria da edição, ex.: seção especial) sai das
 * seções por prioridade e renderiza na sua seção, na ordem recebida,
 * depois delas. Card limpo:
 * título linkado, resumo e chips discretos de fonte, tipo e tema —
 * sem repetir data nem badge em cada item.
 *
 * Contrato: cor 'vermelho'|'amarelo'|'verde'|'sem-cor'; url ou null;
 * temas lista livre; tipo texto livre. Todo o texto vai no HTML
 * inicial (sem filtro), então a busca local indexa título/resumo.
 */

export type RadarCor = 'vermelho' | 'amarelo' | 'verde' | 'sem-cor';

export type RadarItem = {
  id?: string;
  data: string;
  titulo: string;
  url: string | null;
  resumo: string;
  cor: RadarCor;
  temas: string[];
  tipo: string;
  secao?: string;
};

export type RadarVideo = {
  id?: string;
  titulo: string;
  url: string;
  canal?: string;
  resumo?: string;
  data?: string;
  thumbnail?: string;
};

export type RadarDiaProps = {
  itens: RadarItem[];
  videos?: RadarVideo[];
  data?: string;
  locale?: 'pt-BR' | 'en';
};

const COR_ORDER: RadarCor[] = ['vermelho', 'amarelo', 'verde', 'sem-cor'];

const SECAO: Record<RadarCor, {pt: string; en: string; icone: IconName; classe: string}> = {
  vermelho: {pt: 'Aplicar agora', en: 'Apply now', icone: 'alvo', classe: 'alta'},
  amarelo: {pt: 'Estudar em seguida', en: 'Study next', icone: 'reconhecimento', classe: 'media'},
  verde: {pt: 'Contexto', en: 'Context', icone: 'terreno', classe: 'baixa'},
  'sem-cor': {pt: 'Sem classificação', en: 'Unclassified', icone: 'sinal', classe: 'nenhuma'},
};

const MESES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];
const DIAS_SEMANA = [
  'domingo', 'segunda-feira', 'terça-feira', 'quarta-feira',
  'quinta-feira', 'sexta-feira', 'sábado',
];

function dataExtenso(iso: string, en: boolean): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? '');
  if (!m) return iso ?? '';
  const ano = Number(m[1]);
  const mes = Number(m[2]);
  const dia = Number(m[3]);
  if (en) {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(ano, mes - 1, dia)));
  }
  const semana = DIAS_SEMANA[new Date(Date.UTC(ano, mes - 1, dia)).getUTCDay()];
  return `${semana}, ${dia} de ${MESES[mes - 1]} de ${ano}`;
}

function dominio(url: string | null): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

function youtubeThumb(url: string): string | null {
  const m = /(?:youtube\.com\/(?:watch\?[^#]*v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/.exec(url ?? '');
  return m ? `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` : null;
}

export default function RadarDia({
  itens,
  videos = [],
  data,
  locale,
}: RadarDiaProps): ReactNode {
  const {i18n} = useDocusaurusContext();
  const en = (locale ?? i18n.currentLocale) === 'en';
  const [cor, setCor] = useState<RadarCor | 'todas'>('todas');
  const [tema, setTema] = useState<string>('todos');
  const [busca, setBusca] = useState('');
  const [compartilhado, setCompartilhado] = useState(false);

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
      for (const t of item.temas ?? []) counts.set(t, (counts.get(t) ?? 0) + 1);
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
          (tema === 'todos' || (i.temas ?? []).includes(tema)) &&
          itemCasaBusca(i, busca),
      ),
    [itens, cor, tema, busca],
  );

  const secoesProprias = useMemo(() => {
    const grupos = new Map<string, RadarItem[]>();
    for (const item of visiveis) {
      if (!item.secao) continue;
      const grupo = grupos.get(item.secao) ?? [];
      grupo.push(item);
      grupos.set(item.secao, grupo);
    }
    return [...grupos.entries()];
  }, [visiveis]);

  const minutosLeitura = Math.max(
    1,
    Math.round(
      itens.reduce(
        (n, i) => n + `${i.titulo} ${i.resumo ?? ''}`.split(/\s+/).filter(Boolean).length,
        0,
      ) / 200,
    ),
  );

  const filtrando = cor !== 'todas' || tema !== 'todos' || busca.trim() !== '';
  const limpar = () => {
    setCor('todas');
    setTema('todos');
    setBusca('');
  };

  const compartilhar = async () => {
    const url = window.location.href;
    const titulo = en ? 'AI Radar edition' : 'Edição do Radar de IA';
    try {
      if (navigator.share) {
        await navigator.share({title: titulo, url});
        return;
      }
      throw new Error('sem web share');
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return;
      try {
        await navigator.clipboard.writeText(url);
        setCompartilhado(true);
        window.setTimeout(() => setCompartilhado(false), 2500);
      } catch {
        window.prompt(en ? 'Copy this edition link:' : 'Copie o link desta edição:', url);
      }
    }
  };

  const renderCard = (item: RadarItem, classe: string): ReactNode => {
    const fonte = dominio(item.url);
    return (
      <li key={item.id ?? `${item.url ?? ''}-${item.titulo}`} className={`${styles.card} ${styles[`card_${classe}`]}`}>
        <article>
          <h3 className={styles.titulo}>
            {item.url ? (
              <a href={item.url} target="_blank" rel="noopener noreferrer" data-umami-event="fonte-externa" data-umami-event-dominio={fonte ?? undefined}>
                {item.titulo}
                <span aria-hidden="true"> ↗</span>
                <span className={styles.srOnly}>{en ? ' (opens in a new tab)' : ' (abre em nova aba)'}</span>
              </a>
            ) : (
              item.titulo
            )}
          </h3>
          {item.resumo ? <p className={styles.resumo}>{item.resumo}</p> : null}
          <div className={styles.rodape}>
            {fonte ? (
              <span className={styles.fonte}>{fonte}</span>
            ) : (
              <span className={styles.semFonte}>{en ? 'No source link' : 'Sem link de fonte'}</span>
            )}
            {item.tipo ? <span className={styles.tipo}>{item.tipo}</span> : null}
            {(item.temas ?? []).map((t) => (
              <button
                key={t}
                type="button"
                className={styles.tema}
                aria-pressed={tema === t}
                onClick={() => setTema(tema === t ? 'todos' : t)}>
                {t}
              </button>
            ))}
          </div>
          {item.url ? (
            <AlvoPrompt url={item.url} titulo={item.titulo} en={en} />
          ) : null}
        </article>
      </li>
    );
  };

  const jsonLd = data
    ? {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: en ? `AI Radar · ${data}` : `Radar de IA · ${dataExtenso(data, false)}`,
        datePublished: data,
        inLanguage: en ? 'en' : 'pt-BR',
        author: {'@type': 'Person', name: 'Josemalyson Oliveira', url: 'https://josemalyson.github.io/'},
        publisher: {'@type': 'Person', name: 'Josemalyson Oliveira'},
        mainEntityOfPage: `https://josemalyson.github.io${en ? '/en' : ''}/radar/${data}/`,
      }
    : null;

  return (
    <section className={styles.radar} aria-label={en ? 'Radar edition' : 'Edição do Radar'}>
      {jsonLd ? (
        <Head>
          <meta property="og:type" content="article" />
          <meta property="article:published_time" content={data} />
          <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
        </Head>
      ) : null}
      {en ? (
        <p lang="en" role="note">
          This edition is published in Portuguese (pt-BR): titles and summaries
          below are in Portuguese, interface labels are in English.{' '}
          <a href={data ? `/radar/${data}/` : '/radar/'}>Open the original pt-BR edition</a>.
        </p>
      ) : null}
      <header className={styles.cabecalho}>
        {data ? <p className={styles.dataExtenso}>{dataExtenso(data, en)}</p> : null}
        <p className={styles.resumoDia}>
          {coresPresentes.map(({cor: c, total}) => (
            <span key={c} className={styles.resumoItem}>
              <span className={`${styles.resumoIcone} ${styles[`resumoIcone_${SECAO[c].classe}`]}`} aria-hidden="true">
                <Icon name={SECAO[c].icone} size={16} />
              </span>
              {total} {en ? SECAO[c].en.toLowerCase() : SECAO[c].pt.toLowerCase()}
            </span>
          ))}
          {videos.length > 0 ? (
            <span className={styles.resumoItem}>
              <Icon name="videos" size={16} /> {videos.length} {en ? 'videos' : 'vídeos'}
            </span>
          ) : null}
          <span className={styles.resumoItem}>
            {itens.length} {en ? 'items' : 'itens'} · ~{minutosLeitura} min
          </span>
        </p>
        <p className={styles.voltar}>
          <Link to="/radar/">{en ? '← All editions' : '← Todas as edições'}</Link>
          <button type="button" className={styles.compartilhar} onClick={compartilhar}>
            {compartilhado
              ? en ? 'Link copied' : 'Link copiado'
              : en ? 'Share this edition' : 'Compartilhar edição'}
          </button>
        </p>
      </header>

      <div className={styles.filtros}>
        <div className={styles.busca}>
          <label className={styles.buscaRotulo} htmlFor="radar-busca-dia">
            {en ? 'Search this edition' : 'Buscar nesta edição'}
          </label>
          <input
            id="radar-busca-dia"
            className={styles.buscaInput}
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder={en ? 'Title, source, theme… e.g. langchain' : 'Título, fonte, tema… ex.: langchain'}
            autoComplete="off"
          />
          {busca ? (
            <button type="button" className={styles.limpar} onClick={() => setBusca('')}>
              {en ? 'Clear search' : 'Limpar busca'}
            </button>
          ) : null}
        </div>
        <div className={styles.grupo} role="group" aria-label={en ? 'Filter by priority' : 'Filtrar por prioridade'}>
          <button type="button" className={styles.chip} aria-pressed={cor === 'todas'} onClick={() => setCor('todas')}>
            {en ? 'All' : 'Todas'} <span className={styles.contagem}>{itens.length}</span>
          </button>
          {coresPresentes.map(({cor: c, total}) => (
            <button
              key={c}
              type="button"
              className={`${styles.chip} ${styles[`chip_${SECAO[c].classe}`]}`}
              aria-pressed={cor === c}
              onClick={() => setCor(cor === c ? 'todas' : c)}>
              <Icon name={SECAO[c].icone} size={16} /> {en ? SECAO[c].en : SECAO[c].pt}{' '}
              <span className={styles.contagem}>{total}</span>
            </button>
          ))}
        </div>

        {temasPresentes.length > 1 ? (
          <div className={styles.grupo} role="group" aria-label={en ? 'Filter by theme' : 'Filtrar por tema'}>
            <button type="button" className={styles.chip} aria-pressed={tema === 'todos'} onClick={() => setTema('todos')}>
              {en ? 'All themes' : 'Todos os temas'}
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

        {filtrando ? (
          <p className={styles.resultado} role="status" aria-live="polite">
            {en ? `${visiveis.length} of ${itens.length} items` : `${visiveis.length} de ${itens.length} itens`}
            {' · '}
            <button type="button" className={styles.limpar} onClick={limpar}>
              {en ? 'Clear filters' : 'Limpar filtros'}
            </button>
          </p>
        ) : null}
      </div>

      {itens.length === 0 ? (
        <p className={styles.vazio}>
          {en ? 'No items recorded for this day.' : 'Nenhum item registrado neste dia.'}
        </p>
      ) : visiveis.length === 0 ? (
        <div className={styles.vazio}>
          <p>{en ? 'No items match this filter combination.' : 'Nenhum item corresponde a esta combinação de filtros.'}</p>
          <button type="button" className={styles.chip} onClick={limpar}>
            {en ? 'Clear filters' : 'Limpar filtros'}
          </button>
        </div>
      ) : (
        <>
          {COR_ORDER.map((c) => {
            const grupo = visiveis.filter((i) => i.cor === c && !i.secao);
            if (grupo.length === 0) return null;
            const secao = SECAO[c];
            return (
              <section key={c} className={styles.secao} aria-label={en ? secao.en : secao.pt}>
                <h2 className={styles.secaoTitulo}>
                  <span className={`${styles.secaoIcone} ${styles[`secaoIcone_${secao.classe}`]}`}>
                    <Icon name={secao.icone} size={22} />
                  </span>{' '}
                  {en ? secao.en : secao.pt}
                  <span className={styles.secaoTotal}>{grupo.length}</span>
                </h2>
                <ol className={styles.lista}>
                  {grupo.map((item) => renderCard(item, secao.classe))}
                </ol>
              </section>
            );
          })}
          {secoesProprias.map(([nome, grupo]) => (
            <section key={nome} className={styles.secao} aria-label={nome}>
              <h2 className={styles.secaoTitulo}>
                <span className={styles.secaoIcone}>
                  <Icon name="sinal" size={22} />
                </span>{' '}
                {nome}
                <span className={styles.secaoTotal}>{grupo.length}</span>
              </h2>
              <ol className={styles.lista}>
                {grupo.map((item) => renderCard(item, SECAO[item.cor].classe))}
              </ol>
            </section>
          ))}
        </>
      )}

      {videos.length > 0 ? (
        <section className={styles.secao} aria-labelledby="radar-dia-videos">
          <h2 className={styles.secaoTitulo} id="radar-dia-videos">
            <span className={styles.secaoIcone}>
              <Icon name="videos" size={22} />
            </span>{' '}
            {en ? 'Videos selected this day' : 'Vídeos selecionados neste dia'}
            <span className={styles.secaoTotal}>{videos.length}</span>
          </h2>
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
                      aria-label={`${en ? 'Watch' : 'Assistir'}: ${video.titulo}${en ? ' (opens in a new tab)' : ' (abre em nova aba)'}`}>
                      <img src={thumb} alt="" width={320} height={180} loading="lazy" />
                      <span className={styles.play} aria-hidden="true"><Icon name="play" size={22} /></span>
                    </a>
                  ) : null}
                  <div>
                    <h3 className={styles.videoTitulo}>
                      <a href={video.url} target="_blank" rel="noopener noreferrer">
                        {video.titulo}
                        <span aria-hidden="true"> ↗</span>
                        <span className={styles.srOnly}>{en ? ' (opens in a new tab)' : ' (abre em nova aba)'}</span>
                      </a>
                    </h3>
                    {video.canal ? <p className={styles.fonte}>{video.canal}</p> : null}
                    {video.resumo ? <p className={styles.resumo}>{video.resumo}</p> : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <ChamadaRadar origem="radar-dia" en={en} />
    </section>
  );
}
