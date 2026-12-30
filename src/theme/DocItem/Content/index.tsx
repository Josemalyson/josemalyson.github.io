import React, {type ReactNode} from 'react';
import Content from '@theme-original/DocItem/Content';
import type {Props} from '@theme/DocItem/Content';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import ArticleByline from '@site/src/components/ArticleByline';
import AlvoPrompt from '@site/src/components/AlvoPrompt';

export default function DocItemContentWrapper(props: Props): ReactNode {
  const {metadata} = useDoc();
  const {siteConfig, i18n} = useDocusaurusContext();
  const en = i18n.currentLocale === 'en';
  // Edições do Radar já têm o alvo em cada card (RadarDia); aqui entra
  // nas páginas de guia/docs/playbook, com a URL da própria página.
  const ehRadar = /(^|\/)radar(\/|$)/.test(metadata.permalink);
  return (
    <>
      <ArticleByline />
      <Content {...props} />
      {ehRadar ? null : (
        <section className="alvo-contexto">
          <h2>{en ? 'Implement this page with a code agent' : 'Implemente esta página com um agente de código'}</h2>
          <p>{en ? 'Aim at this page and get a ready-to-paste implementation prompt with its link.' : 'Mire nesta página e receba um prompt de implementação pronto para colar, com o link dela.'}</p>
          <AlvoPrompt
            url={`${siteConfig.url}${metadata.permalink}`}
            titulo={metadata.title}
            en={en}
          />
        </section>
      )}
    </>
  );
}
