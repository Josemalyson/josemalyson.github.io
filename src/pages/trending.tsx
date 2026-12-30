import React, {useEffect, useMemo, useState} from 'react';
import Layout from '@theme/Layout';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {Icon, MissionBadge} from '@site/src/components/identidade';
import styles from './trending.module.css';

type Janela = 'daily' | 'weekly' | 'monthly';
type Repo = {
  full_name: string; html_url: string; description: string | null;
  language: string | null; stargazers_count: number | null;
  forks_count: number | null; stars_gained: number | null;
};
type Dados = {source: string; collected_at: string; windows: Record<Janela, Repo[]>};

export default function Trending(): React.ReactElement {
  const {i18n} = useDocusaurusContext();
  const en = i18n.currentLocale === 'en';
  const jsonUrl = useBaseUrl('/data/trending.json');
  const [janela, setJanela] = useState<Janela>('daily');
  const [dados, setDados] = useState<Dados | null>(null);
  const [erro, setErro] = useState(false);
  const [linguagem, setLinguagem] = useState('');
  const [busca, setBusca] = useState('');

  useEffect(() => {
    let vivo = true;
    fetch(jsonUrl)
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then((d) => { if (vivo) setDados(d); })
      .catch(() => { if (vivo) setErro(true); });
    return () => { vivo = false; };
  }, [jsonUrl]);

  const repos = dados?.windows[janela] ?? [];
  const linguagens = useMemo(
    () => Array.from(new Set(repos.map((r) => r.language).filter(Boolean) as string[])).sort(),
    [repos],
  );
  const visiveis = repos.filter((r) =>
    (!linguagem || r.language === linguagem) &&
    (!busca || `${r.full_name} ${r.description ?? ''}`.toLowerCase().includes(busca.toLowerCase())),
  );
  const rotulos: Record<Janela, string> = en
    ? {daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly'}
    : {daily: 'Diário', weekly: 'Semanal', monthly: 'Mensal'};
  const ganhoRotulo: Record<Janela, string> = en
    ? {daily: 'stars today', weekly: 'stars this week', monthly: 'stars this month'}
    : {daily: 'estrelas hoje', weekly: 'estrelas esta semana', monthly: 'estrelas este mês'};
  const fmt = (n: number) => n.toLocaleString(en ? 'en-US' : 'pt-BR');

  return (
    <Layout
      title={en ? 'GitHub Trending — AI Radar' : 'GitHub Trending — Radar de IA'}
      description={en
        ? 'The official GitHub Trending ranking: repositories that gained the most stars today, this week, or this month.'
        : 'O ranking oficial do GitHub Trending: repositórios que mais ganharam estrelas hoje, na semana ou no mês.'}>
      <main className={`container margin-vert--lg ${styles.main}`}>
        <p className={styles.badgeRow}>
          <MissionBadge>{en ? 'GitHub signals · trending' : 'Sinais do GitHub · em alta'}</MissionBadge>
        </p>
        <h1 className="titulo-pagina"><Icon name="radar" size={30} /> GitHub Trending</h1>
        <p className={styles.intro}>
          {en
            ? 'Same ranking as github.com/trending: repositories that gained the most stars in the selected window, in the official order. Filter by language or search to find your target.'
            : 'Mesmo ranking do github.com/trending: repositórios que mais ganharam estrelas na janela escolhida, na ordem oficial. Filtre por linguagem ou busque para achar seu alvo.'}
        </p>

        <div className={styles.filtros} role="group" aria-label={en ? 'Time window' : 'Janela de tempo'}>
          {(Object.keys(rotulos) as Janela[]).map((j) => (
            <button key={j} type="button" aria-pressed={janela === j}
              className={janela === j ? styles.ativo : styles.botao}
              onClick={() => setJanela(j)}>{rotulos[j]}</button>
          ))}
          <label className={styles.campo}>
            <span>{en ? 'Language' : 'Linguagem'}</span>
            <select value={linguagem} onChange={(e) => setLinguagem(e.target.value)}>
              <option value="">{en ? 'All' : 'Todas'}</option>
              {linguagens.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </label>
          <label className={styles.campo}>
            <span>{en ? 'Search' : 'Buscar'}</span>
            <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)}
              placeholder={en ? 'Name or description' : 'Nome ou descrição'} />
          </label>
        </div>

        <p aria-live="polite" className={styles.estado}>
          {!dados && !erro && (en ? 'Scanning…' : 'Varrendo…')}
          {erro && (en ? 'Could not load the collected data now. Reload in a moment.' : 'Não consegui carregar os dados coletados agora. Recarregue em instantes.')}
          {dados && (en
            ? `${visiveis.length} repositories · collected on ${new Date(dados.collected_at).toLocaleString('en-US')} from github.com/trending.`
            : `${visiveis.length} repositórios · coletado em ${new Date(dados.collected_at).toLocaleString('pt-BR')} do github.com/trending.`)}
        </p>

        <ol className={styles.lista}>
          {visiveis.map((r, i) => (
            <li key={r.full_name} className={styles.card}>
              <span className={styles.pos}>{i + 1}</span>
              <div className={styles.corpo}>
                <a className={styles.nome} href={r.html_url} target="_blank" rel="noreferrer">{r.full_name} ↗</a>
                {r.description && <p className={styles.desc}>{r.description}</p>}
                <p className={styles.meta}>
                  {r.stars_gained != null && <>★ +{fmt(r.stars_gained)} {ganhoRotulo[janela]}</>}
                  {r.stargazers_count != null && <>{r.stars_gained != null ? ' · ' : ''}★ {fmt(r.stargazers_count)}</>}
                  {r.forks_count != null && <>{' · '}⑂ {fmt(r.forks_count)}</>}
                  {r.language && <> · {r.language}</>}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <p className={styles.fonte}>
          {en
            ? 'Source: official github.com/trending, collected daily by an automated routine into a static file on this site. If a collection fails, the last good data stays, with its collection date shown above.'
            : 'Fonte: github.com/trending oficial, coletado diariamente por rotina automática para um arquivo estático deste site. Se uma coleta falhar, o último dado bom permanece, com a data da coleta mostrada acima.'}
        </p>
      </main>
    </Layout>
  );
}
