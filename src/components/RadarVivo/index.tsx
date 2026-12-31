import React, {useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {usePluginData} from '@docusaurus/useGlobalData';
import s from './styles.module.css';
import {fontesOtimizadas} from '@site/src/components/identidade';

type Cor = 'vermelho' | 'amarelo' | 'verde';
type Item = {titulo: string; url: string; cor: Cor};

// [raio mínimo, raio máximo, rótulo pt, rótulo en]
const FAIXA = {
  vermelho: [10, 40, 'Aplicar agora', 'Apply now'],
  amarelo: [48, 68, 'Estudar em seguida', 'Study next'],
  verde: [74, 90, 'Contexto', 'Context'],
} as const;
const VOLTA = 6; // segundos, igual ao CSS

export default function RadarVivo({en}: {en: boolean}): ReactNode {
  const dados = usePluginData('ultimo-radar') as {data?: string; itens?: Item[]} | undefined;
  const data = dados?.data ?? '';
  const itens = Array.isArray(dados?.itens) ? dados.itens : [];
  const [sel, setSel] = useState(0);
  const pontos = itens.map((item, i) => {
    const [min, max] = FAIXA[item.cor];
    const ang = (i * 137.508) % 360; // ângulo áureo: espalha sem colidir
    const r = (min + ((i * 0.618) % 1) * (max - min)) / 2;
    const rad = ((ang - 90) * Math.PI) / 180;
    return {...item, ang, x: 50 + Math.cos(rad) * r, y: 50 + Math.sin(rad) * r};
  });
  const alvo = pontos.length ? pontos[((sel % pontos.length) + pontos.length) % pontos.length] : undefined;
  const arte = useBaseUrl('/img/radar-banner.jpg');
  if (!alvo) return null;

  return (
    <div className={s.vivo}>
      <div className={s.cena}>
      <picture>
        <source type="image/avif" srcSet={fontesOtimizadas(arte)?.avif} sizes="(max-width: 996px) 100vw, 76rem" />
        <source type="image/webp" srcSet={fontesOtimizadas(arte)?.webp} sizes="(max-width: 996px) 100vw, 76rem" />
        <img
          src={arte}
          width={1600}
          height={640}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          sizes="(max-width: 996px) 100vw, 76rem"
          alt={en ? 'Josemalyson in dark pixel art at the radar screen, coffee in hand' : 'Josemalyson em pixel art escura diante da tela do radar, café na mão'}
        />
      </picture>
      <span className={s.vapor} aria-hidden="true" />
      <div className={s.tela}>
        <div className={s.varredura} aria-hidden="true" />
        {pontos.map((p, i) => (
          <span
            key={`${p.url}-${p.titulo}`}
            aria-hidden="true"
            className={`${s.blip} ${s[p.cor]}`}
            style={{left: `${p.x}%`, top: `${p.y}%`, animationDelay: `${(p.ang / 360) * VOLTA - VOLTA}s`}}
            onClick={() => setSel(i)}
            onPointerEnter={() => setSel(i)}
          />
        ))}
        <span className={s.mira} style={{left: `${alvo.x}%`, top: `${alvo.y}%`}} aria-hidden="true" />
      </div>
      </div>
      <div className={`${s.ficha} ${s[alvo.cor]}`} aria-live="polite">
        <p className={`${s.faixa} ${s[alvo.cor]}`}>
          {FAIXA[alvo.cor][en ? 3 : 2]}, {en ? 'edition of' : 'edição de'} {data.split('-').reverse().join('/')}
        </p>
        <p className={s.titulo} lang="pt-BR">{alvo.titulo}</p>
        <div className={s.acoes}>
          <Link href={alvo.url}>{en ? 'Open source' : 'Abrir fonte'}</Link>
          <span className={s.navAlvos}>
            <button type="button" onClick={() => setSel(sel - 1)}>
              {en ? 'Previous target' : 'Alvo anterior'}
            </button>
            <button type="button" onClick={() => setSel(sel + 1)}>
              {en ? 'Next target' : 'Próximo alvo'}
            </button>
          </span>
        </div>
      </div>
    </div>
  );
}
