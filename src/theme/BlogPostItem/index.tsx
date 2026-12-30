import React, {type ReactNode} from 'react';
import BlogPostItem from '@theme-original/BlogPostItem';
import type {Props} from '@theme/BlogPostItem';
import {useBlogPost} from '@docusaurus/plugin-content-blog/client';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import AlvoPrompt from '@site/src/components/AlvoPrompt';

/**
 * O card "Implemente este artigo" faz parte do conteudo: entra no fim
 * do artigo, antes do rodape da pagina. Antes ele era irmao do
 * BlogPostPage (que ja inclui Layout/rodape) e caia depois do rodape.
 */
export default function BlogPostItemWrapper(props: Props): ReactNode {
  const {metadata, isBlogPostPage} = useBlogPost();
  const {siteConfig, i18n} = useDocusaurusContext();
  const en = i18n.currentLocale === 'en';
  return (
    <>
      <BlogPostItem {...props} />
      {isBlogPostPage ? (
        <section className="alvo-contexto">
          <h2>{en ? 'Implement this article with a code agent' : 'Implemente este artigo com um agente de código'}</h2>
          <p>{en ? 'Aim at this article and get a ready-to-paste implementation prompt with its link.' : 'Mire neste artigo e receba um prompt de implementação pronto para colar, com o link dele.'}</p>
          <AlvoPrompt
            url={`${siteConfig.url}${metadata.permalink}`}
            titulo={metadata.title}
            en={en}
          />
        </section>
      ) : null}
    </>
  );
}
