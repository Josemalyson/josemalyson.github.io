import React, {useMemo, useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import ChamadaRadar from '@site/src/components/ChamadaRadar';
import styles from './styles.module.css';

/**
 * RadarIndice — página inicial do Radar: hero com totais, edição mais
 * recente em destaque e grade de cards por dia agrupada por mês.
 * Dados vêm do gerador (gerar_pagina_radar.py) via props no MDX.
 */

export type RadarDiaResumo = {
  /** AAAA-MM-DD */
  data: string;
  vermelhos: number;
  amarelos: number;
  verdes: number;
  semCor: number;
  videos: number;
  total: number;
};

const MESES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];
const MESES_CURTOS = [
  'jan', 'fev', 'mar', 'abr', 'mai', 'jun',
  'jul', 'ago', 'set', 'out', 'nov', 'dez',
];
const DIAS_SEMANA = [
  'domingo', 'segunda-feira', 'terça-feira', 'quarta-feira',
  'quinta-feira', 'sexta-feira', 'sábado',
];

function partes(iso: string): {ano: number; mes: number; dia: number} {
  const [ano, mes, dia] = iso.split('-').map(Number);
  return {ano, mes, dia};
}

export function dataCurta(iso: string): string {
  const {mes, dia} = partes(iso);
  return `${dia} de ${MESES_CURTOS[mes - 1]}`;
}

export function dataExtenso(iso: string): string {
  const {ano, mes, dia} = partes(iso);
  const semana = DIAS_SEMANA[new Date(Date.UTC(ano, mes - 1, dia)).getUTCDay()];
  return `${semana}, ${dia} de ${MESES[mes - 1]} de ${ano}`;
}

function Barra({dia}: {dia: RadarDiaResumo}): ReactNode {
  const total = Math.max(dia.total, 1);
  const fatias = [
    {classe: 'alta', valor: dia.vermelhos, rotulo: 'aplicar agora'},
    {classe: 'media', valor: dia.amarelos, rotulo: 'estudar em seguida'},
    {classe: 'baixa', valor: dia.verdes, rotulo: 'contexto'},
    {classe: 'nenhuma', valor: dia.semCor, rotulo: 'sem classificação'},
  ].filter((f) => f.valor > 0);
  const descricao = fatias.map((f) => `${f.valor} ${f.rotulo}`).join(', ');
  return (
    <span className={styles.barra} role="img" aria-label={descricao}>
      {fatias.map((f) => (
        <span
          key={f.classe}
          className={`${styles.fatia} ${styles[`fatia_${f.classe}`]}`}
          style={{width: `${(f.valor / total) * 100}%`}}
        />
      ))}
    </span>
  );
}

function Contagens({dia}: {dia: RadarDiaResumo}): ReactNode {
  const partesTexto: string[] = [];
  if (dia.vermelhos > 0) partesTexto.push(`🔴 ${dia.vermelhos}`);
  if (dia.amarelos > 0) partesTexto.push(`🟡 ${dia.amarelos}`);
  if (dia.verdes > 0) partesTexto.push(`🟢 ${dia.verdes}`);
  if (dia.semCor > 0 && partesTexto.length === 0) {
    partesTexto.push(`${dia.semCor} sem classificação`);
  }
  return <span className={styles.contagens}>{partesTexto.join(' · ')}</span>;
}

export default function RadarIndice({
  dias,
}: {
  dias: RadarDiaResumo[];
}): ReactNode {
  const {i18n} = useDocusaurusContext();
  const en = i18n.currentLocale === 'en';
  const ordenados = useMemo(
    () => [...dias].sort((a, b) => b.data.localeCompare(a.data)),
    [dias],
  );
  const [mesFiltro, setMesFiltro] = useState<string>('todos');

  const totais = useMemo(
    () => ({
      dias: ordenados.length,
      itens: ordenados.reduce((s, d) => s + d.total, 0),
      videos: ordenados.reduce((s, d) => s + d.videos, 0),
      vermelhos: ordenados.reduce((s, d) => s + d.vermelhos, 0),
    }),
    [ordenados],
  );

  const meses = useMemo(() => {
    const vistos = new Map<string, string>();
    for (const d of ordenados) {
      const {ano, mes} = partes(d.data);
      const chave = `${ano}-${String(mes).padStart(2, '0')}`;
      if (!vistos.has(chave)) {
        vistos.set(chave, `${MESES[mes - 1]} de ${ano}`);
      }
    }
    return [...vistos.entries()].map(([chave, rotulo]) => ({chave, rotulo}));
  }, [ordenados]);

  const visiveis =
    mesFiltro === 'todos'
      ? ordenados
      : ordenados.filter((d) => d.data.startsWith(mesFiltro));

  const grupos = useMemo(() => {
    const mapa = new Map<string, RadarDiaResumo[]>();
    for (const d of visiveis) {
      const {ano, mes} = partes(d.data);
      const rotulo = `${MESES[mes - 1]} de ${ano}`;
      if (!mapa.has(rotulo)) mapa.set(rotulo, []);
      mapa.get(rotulo)!.push(d);
    }
    return [...mapa.entries()];
  }, [visiveis]);

  const recente = ordenados[0];

  return (
    <section className={styles.indice} aria-label={en ? 'Daily Radar index' : 'Índice do Radar diário'}>
      {en ? (
        <p lang="en" role="note">
          The Radar is published in Portuguese (pt-BR). Editions below keep
          their original Portuguese titles and summaries.{' '}
          <a href="/radar/">Open the original pt-BR index</a>.
        </p>
      ) : null}
      <img
        className={styles.banner}
        src="/img/radar-banner.jpg"
        alt={en ? 'Josemalyson in dark pixel art typing at his laptop with coffee' : 'Josemalyson em pixel art escura digitando no laptop, com café'}
        width={1600}
        height={640}
        decoding="async"
      />
      <header className={styles.hero}>
        <p className={styles.eyebrow}>{en ? 'Daily AI Radar' : 'Radar diário de IA'}</p>
        <p className={styles.heroTexto}>
          {en ? 'Daily curation of AI, engineering, and platform topics — only what is worth studying, with source and original link. Content in Portuguese.' : 'Curadoria diária de IA, engenharia e plataforma — só o que vale estudar, com fonte e link original.'}
        </p>
        <dl className={styles.totais}>
          <div>
            <dt>{en ? 'editions' : 'edições'}</dt>
            <dd>{totais.dias}</dd>
          </div>
          <div>
            <dt>{en ? 'curated items' : 'itens curados'}</dt>
            <dd>{totais.itens.toLocaleString('pt-BR')}</dd>
          </div>
          <div>
            <dt>{en ? '🔴 apply now' : '🔴 aplicar agora'}</dt>
            <dd>{totais.vermelhos}</dd>
          </div>
          <div>
            <dt>{en ? 'videos' : 'vídeos'}</dt>
            <dd>{totais.videos}</dd>
          </div>
        </dl>
        <p className={styles.legenda}>
          <span><i className={`${styles.ponto} ${styles.ponto_alta}`} /> {en ? 'apply now' : 'aplicar agora'}</span>
          <span><i className={`${styles.ponto} ${styles.ponto_media}`} /> {en ? 'study next' : 'estudar em seguida'}</span>
          <span><i className={`${styles.ponto} ${styles.ponto_baixa}`} /> {en ? 'context' : 'contexto'}</span>
          <span><i className={`${styles.ponto} ${styles.ponto_nenhuma}`} /> {en ? 'pre-classification era' : 'era anterior à classificação'}</span>
        </p>
      </header>

      <ChamadaRadar origem="radar-indice" />

      {recente ? (
        <Link className={styles.destaque} to={`/radar/${recente.data}/`}>
          <span className={styles.destaqueRotulo}>{en ? 'Latest edition' : 'Edição mais recente'}</span>
          <span className={styles.destaqueData}>{dataExtenso(recente.data)}</span>
          <Barra dia={recente} />
          <span className={styles.destaqueMeta}>
            <Contagens dia={recente} />
            <span>
              {recente.total} itens
              {recente.videos > 0 ? ` · ${recente.videos} vídeos` : ''}
            </span>
            <span className={styles.cta}>{en ? 'Read edition →' : 'Ler edição →'}</span>
          </span>
        </Link>
      ) : null}

      {meses.length > 1 ? (
        <div className={styles.filtroMes} role="group" aria-label={en ? 'Filter by month' : 'Filtrar por mês'}>
          <button
            type="button"
            className={styles.chip}
            aria-pressed={mesFiltro === 'todos'}
            onClick={() => setMesFiltro('todos')}>
            {en ? 'All months' : 'Todos os meses'}
          </button>
          {meses.map(({chave, rotulo}) => (
            <button
              key={chave}
              type="button"
              className={styles.chip}
              aria-pressed={mesFiltro === chave}
              onClick={() => setMesFiltro(mesFiltro === chave ? 'todos' : chave)}>
              {rotulo}
            </button>
          ))}
        </div>
      ) : null}

      {grupos.map(([rotulo, diasDoMes]) => (
        <section key={rotulo} className={styles.mes} aria-label={rotulo}>
          <h2 className={styles.mesTitulo}>{rotulo}</h2>
          <ul className={styles.grade}>
            {diasDoMes.map((dia) => (
              <li key={dia.data}>
                <Link className={styles.card} to={`/radar/${dia.data}/`}>
                  <span className={styles.cardTopo}>
                    <span className={styles.cardData}>{dataCurta(dia.data)}</span>
                    <span className={styles.cardTotal}>
                      {dia.total} {dia.total === 1 ? 'item' : 'itens'}
                      {dia.videos > 0 ? ` · 🎬 ${dia.videos}` : ''}
                    </span>
                  </span>
                  <Barra dia={dia} />
                  <Contagens dia={dia} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}
