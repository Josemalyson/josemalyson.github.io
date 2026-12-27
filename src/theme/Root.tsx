import React, {type ReactNode} from 'react';
import AvatarLoading from '@site/src/components/AvatarLoading';

/**
 * Root do tema (swizzle): envolve toda a aplicação.
 * Só acrescenta o splash curto do avatar; não altera layout,
 * rotas nem providers do Docusaurus.
 */
export default function Root({children}: {children: ReactNode}): ReactNode {
  return (
    <>
      {children}
      <AvatarLoading />
    </>
  );
}
