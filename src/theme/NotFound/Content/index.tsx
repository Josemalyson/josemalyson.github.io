import React, {type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {Icon, MissionBadge, SectionBanner} from '@site/src/components/identidade';

/** 404 com volta útil: Radar, newsletter e home, em vez de beco sem saída. */
export default function NotFoundContent(): ReactNode {
  const {i18n} = useDocusaurusContext();
  const en = i18n.currentLocale === 'en';
  return (
    <main className="container margin-vert--xl">
      <div className="row">
        <div className="col col--6 col--offset-3">
          <SectionBanner
            src="/img/radar-banner.jpg"
            alt={en ? 'Dark pixel art radar sweep' : 'Varredura de radar em pixel art escura'}
          />
          <p style={{marginTop: '1.25rem'}}>
            <MissionBadge>{en ? 'No signal here' : 'Sem sinal aqui'}</MissionBadge>
          </p>
          <h1 className="titulo-pagina"><Icon name="sinal" size={30} /> {en ? 'Page not found' : 'Página não encontrada'}</h1>
          <p>
            {en
              ? 'This page does not exist or moved. The daily Radar, the newsletter and the home page are one click away:'
              : 'Esta página não existe ou mudou de lugar. O Radar diário, a newsletter e a página inicial estão a um clique:'}
          </p>
          <ul>
            <li><Link to="/radar/">{en ? "Today's Radar" : 'Radar de hoje'}</Link></li>
            <li><Link to="/newsletter/">{en ? 'Radar newsletter (free)' : 'Newsletter do Radar (grátis)'}</Link></li>
            <li><Link to="/videos/">{en ? 'Selected videos' : 'Vídeos selecionados'}</Link></li>
            <li><Link to="/">{en ? 'Home' : 'Página inicial'}</Link></li>
          </ul>
        </div>
      </div>
    </main>
  );
}
