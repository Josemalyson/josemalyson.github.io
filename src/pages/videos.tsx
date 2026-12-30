import React, {useMemo, useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import {formatDate} from '@site/src/data/site';
import videos from '@site/src/data/videos.json';
import selecionadosRaw from '@site/src/data/videos-selecionados.json';
import {Icon, MissionBadge, SectionBanner} from '@site/src/components/identidade';
import home from './index.module.css';
import styles from './videos.module.css';

type Video = {
  id: string;
  url: string;
  title: string;
  channel: string;
  category: string;
  summary_pt: string;
  summary_en?: string;
  collected_at: string | null;
  source: string;
};

const catalog = videos as Video[];
const PAGE_SIZE = 48;

/* ---------- selecionados pelo Radar ----------
   videos-selecionados.json é gerado por outro processo. O
   normalizador aceita os nomes de campo prováveis (pt/en) para
   a página não quebrar se o gerador usar outra convenção:
   array na raiz ou {videos: [...]};
   schema real (2026-12-27): dataSelecao, titulo, canal, dataVideo,
   temas[], resumo, url, diaOrigem — agrupamento por dataSelecao,
   link do dia por diaOrigem (fallback dataSelecao).
   Também aceita: data_selecao|data|selecionado_em|collected_at|date,
   title, channel, summary_pt|summary, youtube_id|video_id|id. */
type Selecionado = {
  chave: string;
  titulo: string;
  url: string;
  canal: string;
  resumo: string;
  resumoEn: string;
  dataSelecao: string; // AAAA-MM-DD ou ''
  diaOrigem: string; // AAAA-MM-DD do Radar de origem, ou ''
  temas: string[];
  youtubeId: string | null;
};

function asRecord(v: unknown): Record<string, unknown> {
  return v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
}
function pick(r: Record<string, unknown>, keys: string[]): string {
  for (const k of keys) {
    const v = r[k];
    if (typeof v === 'string' && v.trim()) return v.trim();
  }
  return '';
}
function youtubeIdFrom(url: string, fallback: string): string | null {
  const m =
    /(?:youtube\.com\/(?:watch\?[^#]*v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/.exec(url);
  if (m) return m[1];
  return /^[\w-]{6,}$/.test(fallback) ? fallback : null;
}

function normalizeSelecionados(raw: unknown): Selecionado[] {
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(asRecord(raw).videos)
      ? (asRecord(raw).videos as unknown[])
      : [];
  return list
    .map((entry, i) => {
      const r = asRecord(entry);
      const url = pick(r, ['url', 'link']);
      const titulo = pick(r, ['titulo', 'title']);
      const dataBruta = pick(r, [
        'dataSelecao',
        'data_selecao',
        'data',
        'selecionado_em',
        'collected_at',
        'date',
      ]);
      const dataSelecao = /^\d{4}-\d{2}-\d{2}/.test(dataBruta)
        ? dataBruta.slice(0, 10)
        : '';
      const origemBruta = pick(r, ['diaOrigem', 'dia_origem']);
      const temas = Array.isArray(r.temas)
        ? (r.temas as unknown[]).filter(
            (t): t is string => typeof t === 'string' && t.trim().length > 0,
          )
        : [];
      return {
        chave: `${url || titulo}-${i}`,
        titulo,
        url,
        canal: pick(r, ['canal', 'channel']),
        resumo: pick(r, ['resumo', 'summary_pt', 'summary']),
        resumoEn: pick(r, ['resumo_en', 'summary_en']),
        dataSelecao,
        diaOrigem: /^\d{4}-\d{2}-\d{2}/.test(origemBruta)
          ? origemBruta.slice(0, 10)
          : dataSelecao,
        temas,
        youtubeId: youtubeIdFrom(url, pick(r, ['youtube_id', 'video_id', 'id'])),
      };
    })
    .filter((v) => v.titulo && v.url);
}

const selecionados = normalizeSelecionados(selecionadosRaw as unknown);

/* ---------- catálogo ---------- */
const categoryLabels: Record<string, string> = {
  'Agentes e loops': 'Agents and loops',
  'Code agents e harnesses': 'Code agents and harnesses',
  'Contexto/memória/skills': 'Context, memory, and skills',
  'Evals e qualidade': 'Evals and quality',
  'Infra e escala': 'Infrastructure and scale',
  Segurança: 'Security',
  'Modelos e execução': 'Models and execution',
  'Carreira/organização AI-First': 'AI-First career and organization',
};

function fold(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR');
}

function categorySlug(category: string): string {
  return fold(category)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const categories: string[] = [];
for (const video of catalog) {
  if (!categories.includes(video.category)) categories.push(video.category);
}
const channels = Array.from(new Set(catalog.map((v) => v.channel))).sort((a, b) =>
  a.localeCompare(b, 'en'),
);

function ThumbLink({
  url,
  youtubeId,
  titulo,
  en,
}: {
  url: string;
  youtubeId: string | null;
  titulo: string;
  en: boolean;
}): ReactNode {
  if (!youtubeId) return null;
  return (
    <a
      className={styles.thumbLink}
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${en ? 'Watch' : 'Assistir'}: ${titulo}${
        en ? ' (opens in a new tab)' : ' (abre em nova aba)'
      }`}>
      <img
        src={`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`}
        alt=""
        width={320}
        height={180}
        loading="lazy"
      />
      <span className={styles.play} aria-hidden="true">
        ▶
      </span>
    </a>
  );
}

export default function VideosPage(): ReactNode {
  const {i18n} = useDocusaurusContext();
  const en = i18n.currentLocale === 'en';
  const [query, setQuery] = useState('');
  const [channel, setChannel] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const gruposSelecionados = useMemo(() => {
    const byDate = new Map<string, Selecionado[]>();
    for (const v of selecionados) {
      const key = v.dataSelecao || 'sem-data';
      byDate.set(key, [...(byDate.get(key) ?? []), v]);
    }
    return [...byDate.entries()]
      .map(([data, items]) => ({data, items}))
      .sort((a, b) => (a.data < b.data ? 1 : -1));
  }, []);

  const filtered = useMemo(() => {
    const needle = fold(query.trim());
    return catalog.filter((video) => {
      if (channel && video.channel !== channel) return false;
      if (!needle) return true;
      const haystack = fold(
        `${video.title} ${video.channel} ${video.summary_pt} ${video.category}`,
      );
      return needle.split(/\s+/).every((word) => haystack.includes(word));
    });
  }, [query, channel]);

  const visible = filtered.slice(0, visibleCount);
  const grouped = categories
    .map((category) => ({
      category,
      items: visible.filter((v) => v.category === category),
      total: filtered.filter((v) => v.category === category).length,
    }))
    .filter((g) => g.items.length > 0);
  const remaining = filtered.length - visible.length;

  return (
    <Layout
      title={en ? 'Videos' : 'Vídeos'}
      description={
        en
          ? 'Videos selected by the daily Radar, plus the full study reference catalog grouped by theme.'
          : 'Vídeos selecionados pelo Radar diário e o catálogo completo de referência de estudo, agrupado por tema.'
      }>
      <main>
        <header className={home.pageHead}>
          <MissionBadge>{en ? 'Radar + reference library' : 'Radar + biblioteca de referência'}</MissionBadge>
          <h1 className="titulo-pagina"><Icon name="videos" size={30} /> {en ? 'Videos' : 'Vídeos'}</h1>
          <p className={home.support}>
            {en
              ? 'First, what the Radar selected day by day. Below, the full catalog of talks and videos I use as a study reference. The content belongs to the channels and the speakers. Video summaries are published in Portuguese on the pt-BR page; titles and channels below are the originals.'
              : 'Primeiro, o que o Radar selecionou dia a dia. Abaixo, o catálogo completo de talks e vídeos que uso como referência de estudo. O conteúdo é dos canais e de quem fala.'}
          </p>
          <div>
            <SectionBanner
              src="/img/videos-banner.jpg"
              alt={en ? 'Josemalyson in dark pixel art at his laptop with coffee' : 'Josemalyson em pixel art escura no laptop, com café'}
            />
          </div>
        </header>

        <section className={styles.library} aria-labelledby="canal-title">
          <div className={styles.groupHead}>
            <h2 id="canal-title" className="titulo-pagina">
              <Icon name="youtube" size={26} />{' '}
              {en ? 'Radar de IA on YouTube' : 'Radar de IA no YouTube'}
            </h2>
            <a
              href="https://www.youtube.com/@JosemalysonOliveira"
              target="_blank"
              rel="noopener noreferrer">
              @JosemalysonOliveira
            </a>
          </div>
          <div className={styles.canalCard}>
            <ThumbLink
              url="https://youtu.be/YtmHoVZjoho"
              youtubeId="YtmHoVZjoho"
              titulo={
                en
                  ? 'Radar de IA · AI generating AI — channel opening'
                  : 'Radar de IA · IA gerando IA — abertura do canal'
              }
              en={en}
            />
            <div>
              <h3 className={styles.selectedTitle}>
                <a
                  href="https://youtu.be/YtmHoVZjoho"
                  target="_blank"
                  rel="noopener noreferrer">
                  {en
                    ? 'Radar de IA · AI generating AI — channel opening'
                    : 'Radar de IA · IA gerando IA — abertura do canal'}
                </a>
              </h3>
              <p className={styles.summary}>
                {en
                  ? 'The channel is the video front of the Radar: briefings and weekly targets, straight from the daily sweep. Subscribe to follow the next missions.'
                  : 'O canal é a frente de vídeo do Radar: briefings e alvos da semana, direto da varredura diária. Inscreva-se para acompanhar as próximas missões.'}
              </p>
              <p className={styles.canalLinks}>
                <a
                  href="https://www.youtube.com/@JosemalysonOliveira"
                  target="_blank"
                  rel="noopener noreferrer">
                  {en ? 'Open the channel' : 'Abrir o canal'}
                </a>
                <a
                  href="https://www.youtube.com/@JosemalysonOliveira?sub_confirmation=1"
                  target="_blank"
                  rel="noopener noreferrer">
                  {en ? 'Subscribe' : 'Inscrever-se'}
                </a>
              </p>
            </div>
          </div>
        </section>

        <section className={styles.library} aria-labelledby="selecionados-title">
          <div className={styles.groupHead}>
            <h2 id="selecionados-title">
              {en ? 'Selected by the Radar' : 'Selecionados pelo Radar'}
            </h2>
            <span>
              {selecionados.length} {en ? 'videos' : 'vídeos'}
            </span>
          </div>

          {gruposSelecionados.length === 0 ? (
            <p className={styles.empty}>
              {en
                ? 'No Radar selections published yet. The full catalog is below.'
                : 'Nenhuma seleção do Radar publicada ainda. O catálogo completo está abaixo.'}
            </p>
          ) : (
            gruposSelecionados.map((grupo) => (
              <section
                key={grupo.data}
                className={styles.group}
                aria-labelledby={`sel-${grupo.data}`}>
                <div className={styles.dayHead}>
                  <h3 id={`sel-${grupo.data}`}>
                    {grupo.data === 'sem-data' ? (
                      en ? 'No selection date' : 'Sem data de seleção'
                    ) : (
                      <time dateTime={grupo.data}>
                        {formatDate(grupo.data, en ? 'en' : 'pt-BR')}
                      </time>
                    )}
                  </h3>
                  {grupo.items[0]?.diaOrigem ? (
                    <Link to={`/radar/${grupo.items[0].diaOrigem}/`}>
                      {en ? 'Radar for this day' : 'Radar deste dia'}
                    </Link>
                  ) : null}
                </div>
                <ul className={styles.selectedList}>
                  {grupo.items.map((video) => (
                    <li key={video.chave} className={styles.selectedCard}>
                      <ThumbLink
                        url={video.url}
                        youtubeId={video.youtubeId}
                        titulo={video.titulo}
                        en={en}
                      />
                      <div>
                        <h4 className={styles.selectedTitle}>
                          <a href={video.url} target="_blank" rel="noopener noreferrer">
                            {video.titulo}
                            <span aria-hidden="true"> ↗</span>
                            <span className={styles.srOnly}>
                              {en ? ' (opens in a new tab)' : ' (abre em nova aba)'}
                            </span>
                          </a>
                        </h4>
                        {video.canal || video.dataSelecao || video.temas.length > 0 ? (
                          <p className={styles.meta}>
                            {video.canal ? <span>{video.canal}</span> : null}
                            {video.dataSelecao ? (
                              <time dateTime={video.dataSelecao}>
                                {formatDate(video.dataSelecao, en ? 'en' : 'pt-BR')}
                              </time>
                            ) : null}
                            {video.temas.length > 0 ? (
                              <span>{video.temas.join(' · ')}</span>
                            ) : null}
                          </p>
                        ) : null}
                        {en ? (video.resumoEn ? <p className={styles.summary}>{video.resumoEn}</p> : null) : video.resumo ? <p className={styles.summary}>{video.resumo}</p> : null}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}
        </section>

        <section className={styles.library} aria-labelledby="catalogo-title">
          <div className={styles.groupHead}>
            <h2 id="catalogo-title">{en ? 'Full catalog' : 'Catálogo completo'}</h2>
            <span>
              {catalog.length} {en ? 'videos' : 'vídeos'}
            </span>
          </div>

          <div className={styles.toolbar}>
            <div className={styles.controls}>
              <label className={styles.field}>
                <span className={styles.fieldLabel}>{en ? 'Search' : 'Busca'}</span>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  placeholder={en ? 'Title, channel, or summary' : 'Título, canal ou resumo'}
                />
              </label>
              <label className={styles.field}>
                <span className={styles.fieldLabel}>{en ? 'Channel' : 'Canal'}</span>
                <select
                  value={channel}
                  onChange={(e) => {
                    setChannel(e.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}>
                  <option value="">{en ? 'All channels' : 'Todos os canais'}</option>
                  {channels.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
              <p className={styles.count} role="status" aria-live="polite">
                {en
                  ? `Showing ${visible.length} of ${filtered.length}`
                  : `Mostrando ${visible.length} de ${filtered.length}`}
                {filtered.length !== catalog.length
                  ? en
                    ? ` (${catalog.length} in the catalog)`
                    : ` (${catalog.length} no catálogo)`
                  : ''}
              </p>
            </div>
            <nav className={styles.index} aria-label={en ? 'Categories' : 'Categorias'}>
              {grouped.map((group) => (
                <a key={group.category} href={`#${categorySlug(group.category)}`}>
                  {en ? categoryLabels[group.category] ?? group.category : group.category}
                  <span>{group.total}</span>
                </a>
              ))}
            </nav>
          </div>

          {grouped.length === 0 ? (
            <p className={styles.empty}>
              {en ? 'No videos match this filter.' : 'Nenhum vídeo corresponde a este filtro.'}
            </p>
          ) : (
            grouped.map((group) => (
              <section
                key={group.category}
                id={categorySlug(group.category)}
                className={styles.group}
                aria-labelledby={`cat-${categorySlug(group.category)}`}>
                <div className={styles.groupHead}>
                  <h3 id={`cat-${categorySlug(group.category)}`} className={styles.catTitle}>
                    {en ? categoryLabels[group.category] ?? group.category : group.category}
                  </h3>
                  <span>
                    {group.items.length}
                    {group.total > group.items.length ? ` / ${group.total}` : ''}{' '}
                    {en ? 'videos' : 'vídeos'}
                  </span>
                </div>
                <ol className={styles.list}>
                  {group.items.map((video) => (
                    <li key={video.id} className={styles.item}>
                      <ThumbLink
                        url={video.url}
                        youtubeId={video.id}
                        titulo={video.title}
                        en={en}
                      />
                      <div>
                        <h4 className={styles.itemTitle}>
                          <a href={video.url} target="_blank" rel="noopener noreferrer">
                            {video.title}
                          </a>
                        </h4>
                        <p className={styles.meta}>
                          <span>{video.channel}</span>
                          {video.collected_at ? (
                            <time dateTime={video.collected_at}>
                              {formatDate(video.collected_at, en ? 'en' : 'pt-BR')}
                            </time>
                          ) : null}
                        </p>
                        {en ? (video.summary_en ? <p className={styles.summary}>{video.summary_en}</p> : null) : <p className={styles.summary}>{video.summary_pt}</p>}
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            ))
          )}

          {remaining > 0 ? (
            <div className={styles.moreWrap}>
              <button
                type="button"
                className={styles.more}
                onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}>
                {en
                  ? `Show ${Math.min(PAGE_SIZE, remaining)} more (${remaining} remaining)`
                  : `Mostrar mais ${Math.min(PAGE_SIZE, remaining)} (${remaining} restantes)`}
              </button>
            </div>
          ) : null}
        </section>
      </main>
    </Layout>
  );
}
