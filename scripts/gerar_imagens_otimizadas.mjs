// Gera variantes responsivas WebP/AVIF das imagens raster do site em
// static/img/otimizado/ (gitignored): os binários não vivem no repo,
// são produzidos no build a partir dos originais versionados.
// Rodado por prebuild/prestart. Falha alto se um original sumir.
import {mkdir, stat} from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const raiz = path.resolve(import.meta.dirname, '..');
const entrada = path.join(raiz, 'static/img');
const saida = path.join(entrada, 'otimizado');

const BANNERS = ['radar-banner', 'newsletter-banner', 'videos-banner', 'trilhas-banner'];
const LARGURAS_BANNER = [480, 800, 1200, 1600];

async function gerar(origem, nome, larguras, opcoes = {}) {
  const fonte = path.join(entrada, origem);
  await stat(fonte); // original ausente = erro de build, não silêncio
  for (const largura of larguras) {
    const base = sharp(fonte, opcoes).resize({width: largura, withoutEnlargement: true});
    await base.clone().webp({quality: 72, effort: 5}).toFile(path.join(saida, `${nome}-${largura}.webp`));
    await base.clone().avif({quality: 55, effort: 4}).toFile(path.join(saida, `${nome}-${largura}.avif`));
  }
}

await mkdir(saida, {recursive: true});
for (const banner of BANNERS) {
  await gerar(`${banner}.jpg`, banner, LARGURAS_BANNER);
}
// Card do Radar na home: SVG com JPEG embutido (164 KB) rasterizado nas mesmas larguras.
await gerar('radar-card-banner.svg', 'radar-card-banner', LARGURAS_BANNER);
await gerar('avatar.png', 'avatar', [96, 192]);
// Splash animado: WebP animado no tamanho exibido (240px), fallback GIF no <picture>.
await sharp(path.join(entrada, 'avatar-loading.gif'), {animated: true})
  .resize({width: 240})
  .webp({quality: 70, effort: 5})
  .toFile(path.join(saida, 'avatar-loading-240.webp'));
console.log('imagens otimizadas geradas em static/img/otimizado/');
