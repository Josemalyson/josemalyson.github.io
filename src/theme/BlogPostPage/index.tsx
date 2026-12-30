import React, {type ReactNode} from 'react';
import BlogPostPage from '@theme-original/BlogPostPage';
import type {Props} from '@theme/BlogPostPage';

import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import AlvoPrompt from '@site/src/components/AlvoPrompt';

function AlvoDoPost({metadata}: {metadata: {permalink: string; title: string}}): ReactNode {
  
  const {siteConfig, i18n} = useDocusaurusContext();
  return (
    <section className="container">
      <div className="alvo-contexto">
        <h2>{i18n.currentLocale === 'en' ? 'Implement this article with a code agent' : 'Implemente este artigo com um agente de código'}</h2>
        <p>{i18n.currentLocale === 'en' ? 'Aim at this article and get a ready-to-paste implementation prompt with its link.' : 'Mire neste artigo e receba um prompt de implementação pronto para colar, com o link dele.'}</p>
        <AlvoPrompt
        url={`${siteConfig.url}${metadata.permalink}`}
        titulo={metadata.title}
          en={i18n.currentLocale === 'en'}
        />
      </div>
    </section>
  );
}

export default function BlogPostPageWrapper(props: Props): ReactNode {
  return (
    <>
      <BlogPostPage {...props} />
      <AlvoDoPost metadata={props.content.metadata} />
    </>
  );
}
