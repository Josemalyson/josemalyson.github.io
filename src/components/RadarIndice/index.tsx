import React, {useMemo, useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import ChamadaRadar from '@site/src/components/ChamadaRadar';
import {Icon, MissionBadge, SignalLegend} from '@site/src/components/identidade';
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
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];
const WEEKDAYS = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

function partes(iso: string): {ano: number; mes: number; dia: number} {
  const [ano, mes, dia] = iso.split('-').map(Number);
  return {ano, mes, dia};
}

export function dataCurta(iso: string, en = false): string {
  const {mes, dia} = partes(iso);
  return en ? `${MONTHS_SHORT[mes - 1]} ${dia}` : `${dia} de ${MESES_CURTOS[mes - 1]}`;
}

export function dataExtenso(iso: string, en = false): string {
  const {ano, mes, dia} = partes(iso);
  const dow = new Date(Date.UTC(ano, mes - 1, dia)).getUTCDay();
  return en
    ? `${WEEKDAYS[dow]}, ${MONTHS[mes - 1]} ${dia}, ${ano}`
    : `${DIAS_SEMANA[dow]}, ${dia} de ${MESES[mes - 1]} de ${ano}`;
}

function Barra({dia, en = false}: {dia: RadarDiaResumo; en?: boolean}): ReactNode {
  const total = Math.max(dia.total, 1);
  const fatias = [
    {classe: 'alta', valor: dia.vermelhos, rotulo: en ? 'apply now' : 'aplicar agora'},
    {classe: 'media', valor: dia.amarelos, rotulo: en ? 'study next' : 'estudar em seguida'},
    {classe: 'baixa', valor: dia.verdes, rotulo: en ? 'context' : 'contexto'},
    {classe: 'nenhuma', valor: dia.semCor, rotulo: en ? 'unclassified' : 'sem classificação'},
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

function Contagens({dia, en = false}: {dia: RadarDiaResumo; en?: boolean}): ReactNode {
  const partes: ReactNode[] = [];
  if (dia.vermelhos > 0) {
    partes.push(
      <span key="v" className={styles.contagemItem}>
        <span style={{color: 'var(--signal-red)', display: 'inline-flex'}}>
          <Icon name="alvo" size={15} />
        </span>{' '}
        {dia.vermelhos}
      </span>,
    );
  }
  if (dia.amarelos > 0) {
    partes.push(
      <span key="a" className={styles.contagemItem}>
        <span style={{color: 'var(--signal-yellow)', display: 'inline-flex'}}>
          <Icon name="reconhecimento" size={15} />
        </span>{' '}
        {dia.amarelos}
      </span>,
    );
  }
  if (dia.verdes > 0) {
    partes.push(
      <span key="g" className={styles.contagemItem}>
        <span style={{color: 'var(--radar-green)', display: 'inline-flex'}}>
          <Icon name="terreno" size={15} />
        </span>{' '}
        {dia.verdes}
      </span>,
    );
  }
  if (dia.semCor > 0 && partes.length === 0) {
    partes.push(<span key="s">{dia.semCor} {en ? 'unclassified' : 'sem classificação'}</span>);
  }
  return (
    <span className={styles.contagens}>
      {partes.map((parte, i) => (
        <span key={i}>
          {i > 0 ? ' · ' : ''}
          {parte}
        </span>
      ))}
    </span>
  );
}


/** Tela de radar da edição mais recente: varredura animada, anéis por
 * faixa (alvos no centro, reconhecimento no meio, terreno na borda) e
 * um blip por item real da edição. Posições determinísticas por hash. */
function hash01(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function RadarScope({dia, en}: {dia: RadarDiaResumo; en: boolean}): ReactNode {
  const faixas = [
    {classe: 'alta', total: dia.vermelhos, rMin: 12, rMax: 38, rotulo: en ? 'apply now' : 'aplicar agora'},
    {classe: 'media', total: dia.amarelos, rMin: 44, rMax: 68, rotulo: en ? 'study next' : 'estudar em seguida'},
    {classe: 'baixa', total: dia.verdes, rMin: 74, rMax: 94, rotulo: en ? 'context' : 'contexto'},
  ];
  const blips: ReactNode[] = [];
  let seed = 1;
  for (const f of faixas) {
    for (let i = 0; i < f.total; i++) {
      const ang = hash01(seed) * Math.PI * 2;
      const r = f.rMin + hash01(seed + 500) * (f.rMax - f.rMin);
      const cx = 100 + Math.cos(ang) * r;
      const cy = 100 + Math.sin(ang) * r;
      blips.push(
        <circle key={`${f.classe}-${i}`} cx={cx.toFixed(1)} cy={cy.toFixed(1)} r={f.classe === 'alta' ? 2.6 : 2} className={`${styles.blip} ${styles[`blip_${f.classe}`]}`} />,
      );
      seed++;
    }
  }
  const descricao = faixas.map((f) => `${f.total} ${f.rotulo}`).join(', ');
  return (
    <figure className={styles.scope} role="img" aria-label={`${en ? 'Radar screen of the latest edition' : 'Tela de radar da edição mais recente'}: ${descricao}`}>
      <svg viewBox="0 0 200 200" className={styles.scopeSvg} aria-hidden="true">
        <circle cx="100" cy="100" r="96" className={styles.anel} />
        <circle cx="100" cy="100" r="72" className={styles.anel} />
        <circle cx="100" cy="100" r="48" className={styles.anel} />
        <circle cx="100" cy="100" r="24" className={styles.anel} />
        <line x1="100" y1="4" x2="100" y2="196" className={styles.grade} />
        <line x1="4" y1="100" x2="196" y2="100" className={styles.grade} />
        <line x1="32" y1="32" x2="168" y2="168" className={styles.grade} />
        <line x1="168" y1="32" x2="32" y2="168" className={styles.grade} />
        {blips}
        <circle cx="100" cy="100" r="3" className={styles.centro} />
      </svg>
      <span className={styles.sweep} aria-hidden="true" />
      <figcaption className={styles.scopeLegenda}>
        <span><Icon name="alvo" size={14} /> {dia.vermelhos} {en ? 'targets' : 'alvos'}</span>
        <span><Icon name="reconhecimento" size={14} /> {dia.amarelos} {en ? 'recon' : 'reconhecimento'}</span>
        <span><Icon name="terreno" size={14} /> {dia.verdes} {en ? 'terrain' : 'terreno'}</span>
      </figcaption>
    </figure>
  );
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
        vistos.set(chave, en ? `${MONTHS[mes - 1]} ${ano}` : `${MESES[mes - 1][0].toUpperCase()}${MESES[mes - 1].slice(1)} de ${ano}`);
      }
    }
    return [...vistos.entries()].map(([chave, rotulo]) => ({chave, rotulo}));
  }, [ordenados, en]);

  const visiveis =
    mesFiltro === 'todos'
      ? ordenados
      : ordenados.filter((d) => d.data.startsWith(mesFiltro));

  const grupos = useMemo(() => {
    const mapa = new Map<string, RadarDiaResumo[]>();
    for (const d of visiveis) {
      const {ano, mes} = partes(d.data);
      const rotulo = en ? `${MONTHS[mes - 1]} ${ano}` : `${MESES[mes - 1][0].toUpperCase()}${MESES[mes - 1].slice(1)} de ${ano}`;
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
      <header className={styles.hero}>
        <div className={styles.heroMain}>
        <MissionBadge>{en ? 'Daily mission · AI Radar' : 'Missão diária · Radar de IA'}</MissionBadge>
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
            <dd>{totais.itens.toLocaleString(en ? 'en-US' : 'pt-BR')}</dd>
          </div>
          <div>
            <dt className={styles.totalRotulo}>
              <span style={{color: 'var(--signal-red)', display: 'inline-flex'}}>
                <Icon name="alvo" size={15} />
              </span>{' '}
              {en ? 'apply now' : 'aplicar agora'}
            </dt>
            <dd>{totais.vermelhos}</dd>
          </div>
          <div>
            <dt>{en ? 'videos' : 'vídeos'}</dt>
            <dd>{totais.videos}</dd>
          </div>
        </dl>
        <SignalLegend en={en} compact />
        </div>
        {recente ? <RadarScope dia={recente} en={en} /> : null}
      </header>

      <ChamadaRadar origem="radar-indice" en={en} />

      {recente ? (
        <Link className={styles.destaque} to={`/radar/${recente.data}/`}>
          <span className={styles.destaqueRotulo}>{en ? 'Latest edition' : 'Edição mais recente'}</span>
          <span className={styles.destaqueData}>{dataExtenso(recente.data, en)}</span>
          <Barra dia={recente} en={en} />
          <span className={styles.destaqueMeta}>
            <Contagens dia={recente} en={en} />
            <span>
              {recente.total} {en ? 'items' : 'itens'}
              {recente.videos > 0 ? ` · ${recente.videos} ${en ? 'videos' : 'vídeos'}` : ''}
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
                    <span className={styles.cardData}>{dataCurta(dia.data, en)}</span>
                    <span className={styles.cardTotal}>
                      {dia.total} {en ? (dia.total === 1 ? 'item' : 'items') : dia.total === 1 ? 'item' : 'itens'}
                      {dia.videos > 0 ? (
                        <>
                          {' · '}
                          <Icon name="videos" size={14} /> {dia.videos}
                        </>
                      ) : null}
                    </span>
                  </span>
                  <Barra dia={dia} en={en} />
                  <Contagens dia={dia} en={en} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}
