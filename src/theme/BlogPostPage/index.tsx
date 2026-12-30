import React, {type ReactNode} from 'react';
import BlogPostPage from '@theme-original/BlogPostPage';
import type {Props} from '@theme/BlogPostPage';

/**
 * Passthrough: o card do alvo mora no BlogPostItem (fim do artigo,
 * antes do rodape). Aqui ele caia depois do rodape da pagina.
 */
export default function BlogPostPageWrapper(props: Props): ReactNode {
  return <BlogPostPage {...props} />;
}
