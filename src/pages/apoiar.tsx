import React, {useState} from 'react';
import Layout from '@theme/Layout';

const CHAVE = '5209b921-da8f-4dde-bd31-9a9586a894cd';

export default function Apoiar(): React.ReactElement {
  const [copiado, setCopiado] = useState(false);
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(CHAVE);
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
  };
  return (
    <Layout title="Apoiar" description="Apoie o Radar de IA · Josemalyson via Pix ou Ko-fi.">
      <main className="container margin-vert--lg" style={{maxWidth: 640}}>
        <h1>Apoiar o Radar de IA</h1>
        <p>
          Este site é meu frontend de estudos: todo dia o Radar registra as
          fontes, os vídeos e as pesquisas em um único ponto. Se o conteúdo
          te ajuda, um Pix de qualquer valor mantém a rotina rodando.
        </p>
        <p>
          <img src="/img/pix-qr.svg" alt="QR Code Pix" width={240} height={240} />
        </p>
        <p>Chave Pix (aleatória):</p>
        <p>
          <code style={{wordBreak: 'break-all'}}>{CHAVE}</code>
        </p>
        <button className="button button--primary" onClick={copiar}>
          {copiado ? 'Chave copiada' : 'Copiar chave Pix'}
        </button>
        <h2>Fora do Brasil: Ko-fi</h2>
        <p>
          A página <a href="https://ko-fi.com/josemalyson">ko-fi.com/josemalyson</a>{' '}
          tem a meta “Manter o Radar no ar” (US$ 20/mês, custo das
          ferramentas). O recebimento via PayPal/Stripe ainda está sendo
          conectado; até lá, o Pix acima é o canal que já funciona.
        </p>
      </main>
    </Layout>
  );
}
