import React, {useEffect, useMemo, useState} from 'react';
import Layout from '@theme/Layout';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {Icon, MissionBadge} from '@site/src/components/identidade';
import styles from './trending.module.css';

type Janela = 'daily' | 'weekly' | 'monthly';
type Repo = {
  id: number; full_name: string; html_url: string; description: string | null;
  stargazers_count: number; forks_count: number; language: string | null;
  created_at: string; topics?: string[];
};
const DIAS: Record<Janela, number> = {daily: 1, weekly: 7, monthly: 30};

export default function Trending(): React.ReactElement {
  const {i18n} = useDocusaurusContext();
  const en = i18n.currentLocale === 'en';
  const [janela, setJanela] = useState<Janela>('weekly');
  const [repos, setRepos] = useState<Repo[]>([]);
  const [estado, setEstado] = useState<'loading' | 'ok' | 'error'>('loading');
  const [linguagem, setLinguagem] = useState('');
  const [busca, setBusca] = useState('');

  useEffect(() => {
    let vivo = true;
    setEstado('loading');
    const desde = new Date(Date.now() - DIAS[janela] * 86400000).toISOString().slice(0, 10);
    const q = encodeURIComponent(`created:>${desde}`);
    fetch(`https://api.github.com/search/repositories?q=${q}&sort=stars&order=desc&per_page=50`, {
      headers: {Accept: 'application/vnd.github+json'},
    })
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then((d) => { if (vivo) { setRepos(d.items ?? []); setEstado('ok'); } })
      .catch(() => { if (vivo) setEstado('error'); });
    return () => { vivo = false; };
  }, [janela]);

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

  return (
    <Layout
      title={en ? 'GitHub Trending — AI Radar' : 'GitHub Trending — Radar de IA'}
      description={en
        ? 'The most-starred new GitHub repositories from the last day, week, or month, filterable by language.'
        : 'Os repositórios novos mais estrelados do GitHub no último dia, semana ou mês, com filtro por linguagem.'}>
      <main className={`container margin-vert--lg ${styles.main}`}>
        <p className={styles.badgeRow}>
          <MissionBadge>{en ? 'GitHub signals · most starred' : 'Sinais do GitHub · mais estrelados'}</MissionBadge>
        </p>
        <h1 className="titulo-pagina"><Icon name="radar" size={30} /> GitHub Trending</h1>
        <p className={styles.intro}>
          {en
            ? 'New repositories created in the selected window, ranked by stars. Filter by language or search to find your target.'
            : 'Repositórios novos criados na janela escolhida, ordenados por estrelas. Filtre por linguagem ou busque para achar seu alvo.'}
        </p>

        <div className={styles.filtros} role="group" aria-label={en ? 'Time window' : 'Janela de tempo'}>
          {(Object.keys(DIAS) as Janela[]).map((j) => (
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
          {estado === 'loading' && (en ? 'Scanning GitHub…' : 'Varrendo o GitHub…')}
          {estado === 'error' && (en
            ? 'GitHub did not answer now (free limit: 10 searches/minute without a key). Wait a minute and reload.'
            : 'O GitHub não respondeu agora (limite gratuito: 10 buscas/minuto sem chave). Aguarde um minuto e recarregue.')}
          {estado === 'ok' && (en
            ? `${visiveis.length} repositories in the ${rotulos[janela].toLowerCase()} window.`
            : `${visiveis.length} repositórios na janela ${rotulos[janela].toLowerCase()}.`)}
        </p>

        <ol className={styles.lista}>
          {visiveis.map((r, i) => (
            <li key={r.id} className={styles.card}>
              <span className={styles.pos}>{i + 1}</span>
              <div className={styles.corpo}>
                <a className={styles.nome} href={r.html_url} target="_blank" rel="noreferrer">{r.full_name} ↗</a>
                {r.description && <p className={styles.desc}>{r.description}</p>}
                <p className={styles.meta}>
                  ★ {r.stargazers_count.toLocaleString(en ? 'en-US' : 'pt-BR')}
                  {' · '}⑂ {r.forks_count.toLocaleString(en ? 'en-US' : 'pt-BR')}
                  {r.language && <> · {r.language}</>}
                  {' · '}{new Date(r.created_at).toLocaleDateString(en ? 'en-US' : 'pt-BR')}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <p className={styles.fonte}>
          {en
            ? 'Source: GitHub public search API, free and keyless (limit of 10 searches/minute per visitor). It ranks repositories created in the window by total stars — close to, but not identical to, github.com/trending, which ranks by stars gained in the period.'
            : 'Fonte: API pública de busca do GitHub, gratuita e sem chave (limite de 10 buscas/minuto por visitante). Ela ordena repositórios criados na janela pelo total de estrelas — próximo, mas não idêntico, ao github.com/trending, que ordena por estrelas ganhas no período.'}
        </p>
      </main>
    </Layout>
  );
}
