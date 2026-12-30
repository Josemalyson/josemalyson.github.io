import React, {type ReactNode} from 'react';
import AvatarLoading from '@site/src/components/AvatarLoading';
import VoltarAoTopo from '@site/src/components/VoltarAoTopo';

/**
 * Root do tema (swizzle): envolve toda a aplicação.
 * Acrescenta o splash curto do avatar e o botão voltar ao topo
 * (todas as páginas, PT e EN); não altera layout,
 * rotas nem providers do Docusaurus.
 */
export default function Root({children}: {children: ReactNode}): ReactNode {
  return (
    <>
      {children}
      <AvatarLoading />
      <VoltarAoTopo />
    </>
  );
}
