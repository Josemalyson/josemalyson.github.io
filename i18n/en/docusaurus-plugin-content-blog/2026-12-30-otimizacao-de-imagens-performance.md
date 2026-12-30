---
slug: otimizacao-de-imagens-performance
title: 'Image optimization: 39–60% less weight and up to 55% lower LCP, without changing frameworks'
description: 'Before any architecture migration, Radar de IA optimized its images and re-measured with the same Lighthouse 2G/3G/4G/wired matrix: weight -39% to -60%, LCP -17% to -55%, home 54 to 75 on 4G.'
authors: [josemalyson]
tags: [performance, observabilidade]
date: 2026-12-30
---

**Thesis:** before changing frameworks, fix the images. On a content site, images are usually the heaviest part of the page — and that was exactly the case here. Optimizing images, without touching the architecture, cut transferred weight by 39–60% and LCP by up to 55%, measured on the same matrix before and after.

This article is the separate, published part of the site migration plan: image and optimization improvements land first, with numbers, and any later architecture migration builds on top of them. That way, the image gain never mixes with the framework gain — each effect is measured in its own step.

![Radar de IA banner](/img/radar-banner.jpg)

*Radar de IA: the site measured in this article, in production.*

<!-- truncate -->

## 1. The problem, in numbers

The baseline was collected on December 30, 2026 with Lighthouse 13.9.1, cold cache, 3 runs per page and profile, median as the official number: 60 measurements in total (5 pages × 4 network profiles × 3 runs).

On the 4G profile (Lighthouse's default mobile profile), the before was:

| Page | Score | LCP | Weight |
|---|---:|---:|---:|
| Home | 54 | 7.38 s | 1,786 KB |
| Daily edition | 46 | 7.11 s | 1,679 KB |
| Radar index | 45 | 6.80 s | 1,664 KB |
| Videos | 46 | 6.48 s | 1,468 KB |
| Features | 62 | 6.50 s | 1,234 KB |

Weight composition showed the culprit: images dominated at 748–1,319 KB per page, against 185–227 KB of JavaScript, 128–154 KB of fonts and 109 KB of CSS. Two concrete examples: a 186 KB avatar displayed at 48 px and a 733 KB opening GIF.

## 2. The method: measure, optimize, re-measure the same way

The validation plan was defined before optimizing, so the comparison stays honest:

- **Same matrix on both sides:** 2G (RTT 600 ms, 250 Kbps, CPU 4×), 3G (300 ms, 700 Kbps, CPU 4×), 4G (150 ms, 1,638.4 Kbps, CPU 4×) and wired (desktop, 20 ms, 51,200 Kbps, CPU 1×), with recorded simulated throttling.
- **Same pages:** home, daily edition, Radar index, videos and features.
- **Same statistics:** median of 3 runs, cold cache on every measurement.
- **Declared limitation:** measurements ran through a local network relay; simulated throttling is Lighthouse mobile's default mode and is what makes before/after comparable. Lab numbers are not real networks — on 2G especially, read them as simulation.

## 3. What was done

Five fronts, in order of impact:

1. **Responsive variants generated at build time.** Banners, avatar and the Radar card got WebP/AVIF versions at 480/800/1200/1600 px, generated with `sharp` from the versioned original — the optimized binary is born in the build, it does not enter the repository. HTML uses `<picture>` with fallback to the original file.
2. **Splash without the heavy GIF.** The 733 KB GIF became an animated WebP of about 160 KB.
3. **Avatar at display size.** From 186 KB to about 2 KB; the mobile banner, from about 110 KB to about 6 KB.
4. **Right priority.** `fetchPriority="high"` only on the LCP element; everything below the fold lazy-loaded.
5. **Declared dimensions** on every image, so the browser reserves space before download and layout does not shift.

## 4. The after, on the same matrix

Identical re-measurement: 60 runs, median. Overall result: **weight -39% to -60%** and **LCP -17% to -55%** across every profile (2G, 3G, 4G and wired).

On 4G:

| Page | Score before → after | LCP before → after | Weight before → after |
|---|---|---|---|
| Home | 54 → 75 | 7.38 s → 3.83 s | 1,786 KB → 710 KB |
| Daily edition | 46 → 65 | 7.11 s → 3.45 s | 1,679 KB → 892 KB |
| Radar index | 45 → 66 | 6.80 s → 3.43 s | 1,664 KB → 886 KB |
| Videos | 46 → 67 | 6.48 s → 4.21 s | 1,468 KB → 807 KB |
| Features | 62 → 82 | 6.50 s → 3.34 s | 1,234 KB → 665 KB |

Mobile CLS on the daily edition went to zero. Accessibility and SEO stayed at 100.

## 5. What did not improve — declared

A performance article without what got worse is advertising. Two honest points:

- **Wired CLS persists** on the daily edition (0.477) and the index (0.445). It was not images; it stays declared for investigation, likely tied to content arriving after first paint on wide screens.
- **Home 2G score dropped from 46 to 43**, despite better weight and LCP. On an extreme profile, simulation variance outweighs the gain; the number stays as measured, no makeup.

## 6. Why this comes before the migration

Changing frameworks without fixing images delivers partial gain and, worse, credits the framework for merit that belonged to the images. The order of this plan is deliberate: image optimization first, published and measured; then the architecture migration on top of this optimized base, re-measured with the same matrix. The migration article will be able to say, with numbers, what was image and what was architecture.

## Closing: replicable checklist

To repeat this on your site, in the same order:

- [ ] Baseline recorded before optimizing: same tool, same network profiles, median of runs, cold cache?
- [ ] Weight composition by type (image, JS, font, CSS) identifying the biggest culprit before optimizing?
- [ ] Responsive WebP/AVIF variants generated at build time from the original, with fallback?
- [ ] No large image displayed small (avatar, thumbnail, mobile banner)?
- [ ] Heavy GIF replaced by animated WebP or short video?
- [ ] `fetchPriority="high"` only on LCP and lazy loading below the fold?
- [ ] Declared dimensions on every image against layout shift?
- [ ] Re-measurement with the identical method and what got worse declared in the report?
