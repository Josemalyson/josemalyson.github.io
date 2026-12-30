import React, {type ReactNode} from 'react';
import BlogPostPage from '@theme-original/BlogPostPage';
import type {Props} from '@theme/BlogPostPage';

import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import AlvoPrompt from '@site/src/components/AlvoPrompt';

function AlvoDoPost({metadata}: {metadata: {permalink: string; title: string}}): ReactNode {
  
  const {siteConfig, i18n} = useDocusaurusContext();
  return (
    <div className="container margin-vert--lg">
      <AlvoPrompt
        url={`${siteConfig.url}${metadata.permalink}`}
        titulo={metadata.title}
        en={i18n.currentLocale === 'en'}
      />
    </div>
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
