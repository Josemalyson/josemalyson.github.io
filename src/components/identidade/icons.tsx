import React, {type ReactNode} from 'react';

/**
 * Ícones próprios do Radar de IA (2026-12-27, pedido de Josemalyson:
 * ícone específico por seção e por menu, sem emoji).
 *
 * Desenho: grade 24x24, traço consistente de 1.8, cantos retos
 * (toque pixel), currentColor — a cor vem do contexto (vermelho de
 * sinal, amarelo, verde radar ou tinta). Decorativos por padrão
 * (aria-hidden); o rótulo de texto ao lado é quem nomeia.
 */

export type IconName =
  | 'radar'
  | 'alvo'
  | 'reconhecimento'
  | 'terreno'
  | 'newsletter'
  | 'videos'
  | 'trilhas'
  | 'cafe'
  | 'blog'
  | 'busca'
  | 'sinal'
  | 'rss'
  | 'guias'
  | 'sol'
  | 'play'
  | 'youtube'
  | 'instagram'
  | 'github'
  | 'x'
  | 'linkedin'
  | 'topo';

const PATHS: Record<IconName, ReactNode> = {
  // Varredura: anéis concêntricos, feixe e contato detectado.
  radar: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <path d="M12 12 18.5 5.5" />
      <circle cx="15.5" cy="15.5" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  // Alvo prioritário: retícula com marcas cardeais.
  alvo: (
    <>
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="2.6" />
      <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
    </>
  ),
  // Reconhecimento: olho de varredura com cantos de mira.
  reconhecimento: (
    <>
      <path d="M3 8V4h4M17 4h4v4M21 16v4h-4M7 20H3v-4" />
      <path d="M5 12c2-3 4.4-4.5 7-4.5S17 9 19 12c-2 3-4.4 4.5-7 4.5S7 15 5 12Z" />
      <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
    </>
  ),
  // Terreno: montanha com bandeira no topo.
  terreno: (
    <>
      <path d="M3 20 9 9l4 6 3-4 5 9Z" />
      <path d="M9 9V4h5l-1.6 2L14 8H9" />
    </>
  ),
  // Newsletter: envelope com selo de sinal.
  newsletter: (
    <>
      <rect x="3" y="6" width="18" height="13" />
      <path d="m3 7 9 7 9-7" />
      <circle cx="18.5" cy="5.5" r="2" fill="currentColor" stroke="none" />
    </>
  ),
  // Vídeos: tela com play.
  videos: (
    <>
      <rect x="3" y="5" width="18" height="14" />
      <path d="M10 9.5v5l4.5-2.5Z" fill="currentColor" stroke="none" />
    </>
  ),
  play: <path d="M8 5v14l11-7Z" fill="currentColor" stroke="none" />,
  // Trilhas: caminho com checkpoints até a bandeira.
  trilhas: (
    <>
      <path d="M5 20c6 0 3-6 8-6s3-5 6-6" strokeDasharray="3 3" />
      <circle cx="5" cy="20" r="1.8" fill="currentColor" stroke="none" />
      <circle cx="13" cy="14" r="1.8" fill="currentColor" stroke="none" />
      <path d="M19 8V3h4l-1.4 2L23 7h-4" transform="translate(-2 0)" />
    </>
  ),
  // Apoio: caneca de café com vapor.
  cafe: (
    <>
      <path d="M5 10h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4Z" />
      <path d="M16 11h2a2.5 2.5 0 0 1 0 5h-2" />
      <path d="M8.5 3.5c0 1.4-1 1.8-1 3.2M12.5 3.5c0 1.4-1 1.8-1 3.2" />
    </>
  ),
  // Blog: documento com linhas e filete.
  blog: (
    <>
      <path d="M6 3h8l4 4v14H6Z" />
      <path d="M14 3v4h4" />
      <path d="M9 12h6M9 16h6" />
    </>
  ),
  busca: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 5 5" />
      <circle cx="11" cy="11" r="1.3" fill="currentColor" stroke="none" />
    </>
  ),
  // Sinal: ponto emissor com arcos.
  sinal: (
    <>
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
      <path d="M7.5 7.5a6.4 6.4 0 0 0 0 9M16.5 7.5a6.4 6.4 0 0 1 0 9" />
      <path d="M4.8 4.8a10.2 10.2 0 0 0 0 14.4M19.2 4.8a10.2 10.2 0 0 1 0 14.4" />
    </>
  ),
  rss: (
    <>
      <circle cx="6" cy="18" r="1.8" fill="currentColor" stroke="none" />
      <path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16" />
    </>
  ),
  // Guias: bússola de missão.
  guias: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2 5-5 2 2-5Z" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  // Sol no horizonte: semicírculo com raios sobre a linha do horizonte
  // (página Nascer e pôr do sol).
  sol: (
    <>
      <path d="M5 18a7 7 0 0 1 14 0" />
      <path d="M12 5V2M4.9 8.9 3 7M19.1 8.9 21 7M2 21h20" />
    </>
  ),
  // Voltar ao topo: chevron em degraus sobre a linha de base.
  topo: (
    <>
      <path d="M4 16h3v-3h3v-3h4v3h3v3h3" />
      <path d="M4 20h16" />
    </>
  ),
  // Marcas simplificadas no mesmo traço (redes sincronizadas 2026-12-27).
  youtube: (
    <>
      <rect x="2.5" y="6" width="19" height="12" rx="3" />
      <path d="M10.5 9.5v5l4.5-2.5Z" fill="currentColor" stroke="none" />
    </>
  ),
  instagram: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="4" />
      <circle cx="12" cy="12" r="3.6" />
      <circle cx="17" cy="7" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  github: (
    <path d="M12 3a9 9 0 0 0-2.8 17.5c.4.1.6-.2.6-.4v-1.5c-2.5.5-3-1.2-3-1.2-.4-1-1-1.3-1-1.3-.8-.6.1-.6.1-.6.9.1 1.4.9 1.4.9.8 1.4 2.2 1 2.7.8.1-.6.3-1 .6-1.3-2-.2-4.1-1-4.1-4.4 0-1 .3-1.8.9-2.4-.1-.2-.4-1.1.1-2.3 0 0 .7-.2 2.4.9a8.3 8.3 0 0 1 4.4 0c1.7-1.1 2.4-.9 2.4-.9.5 1.2.2 2.1.1 2.3.6.6.9 1.4.9 2.4 0 3.4-2.1 4.2-4.1 4.4.3.3.6.9.6 1.8v2.6c0 .2.2.5.6.4A9 9 0 0 0 12 3Z" />
  ),
  x: <path d="M4 4l16 16M20 4L4 20" />,
  linkedin: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="2" />
      <path d="M8 10.5V17M8 7.2v.1M11.5 17v-3.6a2.4 2.4 0 0 1 4.8 0V17" />
    </>
  ),
};

export function Icon({
  name,
  size = 20,
  className,
}: {
  name: IconName;
  size?: number;
  className?: string;
}): ReactNode {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false">
      {PATHS[name]}
    </svg>
  );
}
