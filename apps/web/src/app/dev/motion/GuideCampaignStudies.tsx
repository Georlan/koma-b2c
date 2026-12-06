'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { KOMI_CAMPAIGN_INKS, KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { CAMPAIGN_ARTWORK } from '@koma-b2c/domain/home-campaign-manifest';
import { KomaIcon } from '@/components/ds/KomaIcon';
import {
  HOME_EDITORIAL_VIEWBOX, KOMI_GUIDE_CAMPAIGN_DESIGN, KOMI_GUIDE_CAMPAIGN_STUDIES,
} from '@koma-b2c/domain/prototype-home-editorial-geometry';

const inks = KOMI_CAMPAIGN_INKS.tiles.territorio;
const layouts = {
  editorial: { art: '46%', copy: '57%', photo: '97%', right: '2%', top: '5%', title: '6.35cqi' },
  angular: { art: '41%', copy: '59%', photo: '91%', right: '4%', top: '8%', title: '6.35cqi' },
  typographic: { art: '38%', copy: '65%', photo: '96%', right: '3%', top: '20%', title: '6.85cqi' },
} as const;

export function GuideCampaignStudies({ theme, reduced, width, speed }: {
  theme: 'light' | 'dark'; reduced: boolean; width: number; speed: number;
}) {
  const gallery = useRef<HTMLDivElement>(null);
  const running = useRef<Animation[]>([]);
  const palette = KOMI_TOKENS[theme];
  useEffect(() => () => running.current.forEach(animation => animation.cancel()), [reduced, width, theme, speed]);

  function replay() {
    if (reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    running.current.forEach(animation => animation.cancel());
    const panels = gallery.current?.querySelectorAll('[data-guide-study]') ?? [];
    running.current = Array.from(panels).flatMap(panel => {
      const side = panel.getAttribute('data-guide-study') === 'angular' ? -1 : 1;
      return Array.from(panel.querySelectorAll<HTMLElement | SVGSVGElement>('[data-guide-study-layer]')).flatMap(element => {
        if (!element.animate) return [];
        const layer = element.getAttribute('data-guide-study-layer');
        const food = layer === 'food';
        const from = food ? `translate(${side * 10}px, 4px) scale(.97)` : 'translateY(4px)';
        return [element.animate([
          { opacity: 0, transform: from }, { opacity: 1, transform: 'none' },
        ], {
          duration: (food ? 390 : 250) / Math.max(.25, speed),
          delay: (food ? 65 : layer === 'copy' ? 105 : 0) / Math.max(.25, speed),
          easing: 'cubic-bezier(.18,.8,.25,1)',
          fill: 'backwards',
        })];
      });
    });
  }

  const campaignStyle = {
    containerType: 'inline-size', '--koma-campaign-brand': inks.brand,
    '--koma-campaign-paper': inks.paper, '--koma-campaign-mint': inks.mint,
    '--koma-campaign-shadow': KOMI_CAMPAIGN_INKS.shadow, '--koma-campaign-button': inks.button,
    '--koma-campaign-button-ink': inks.buttonText, '--koma-campaign-button-hover': inks.hover,
  } as CSSProperties;

  return <section aria-labelledby="guide-campaign-study-title" className="komi-campaign-study" style={{
    background: palette.page, color: palette.textPrimary, '--koma-focus-ring': palette.accentText,
  } as CSSProperties}>
    <h2 id="guide-campaign-study-title">Guia local: três direções de arte</h2>
    <p>O mesmo prato, título e altura na comparação. B é a composição aplicada na Home.</p>
    <div className="komi-campaign-study-controls">
      <button type="button" onClick={replay} disabled={reduced}>Reproduzir entradas do Guia</button>
    </div>
    <div ref={gallery} className="komi-campaign-study-grid">
      {(Object.keys(KOMI_GUIDE_CAMPAIGN_STUDIES) as Array<keyof typeof KOMI_GUIDE_CAMPAIGN_STUDIES>).map(key => {
        const recipe = KOMI_GUIDE_CAMPAIGN_STUDIES[key];
        const layout = layouts[key];
        const selected = key === KOMI_GUIDE_CAMPAIGN_DESIGN;
        return <figure key={key} data-guide-study={key} data-applied={selected ? 'true' : undefined}
          style={{ margin: 0, width: Math.round(width * .912), maxWidth: '100%' }}>
          <h3>{recipe.label}{selected && ' · aplicada'}</h3>
          <div className="komi-consumer komi-market-home" data-koma-theme={theme}>
            <div className="local-campaign" style={campaignStyle}>
              <div className="local-campaign-stage" data-campaign="territorio" data-composition={selected ? 'open-album' : undefined}>
                <div className="local-campaign-copy" data-guide-study-layer="copy"
                  style={{ width: layout.copy, paddingInlineStart: selected ? 7 : 12 }}>
                  <p className="local-campaign-badge">Guia local</p>
                  <h2 style={{ fontSize: `clamp(1.2rem, ${layout.title}, 2.25rem)`,
                    fontWeight: key === 'typographic' ? 820 : 740, marginBlock: 0 }}>Restaurantes em destaque</h2>
                  <span className="local-campaign-cta" style={{ cursor: 'default' }}>Explorar restaurantes <KomaIcon name="arrow" size={14} /></span>
                </div>
                <div className="local-campaign-art" aria-hidden="true" style={{ width: layout.art }}>
                  <svg className="local-campaign-plate" data-guide-study-layer="backdrop"
                    viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none" focusable="false">
                    <path d={recipe.geometry.block} fill={inks.panel} fillOpacity={recipe.frame.panelOpacity} />
                    <path d={recipe.geometry.arc} fill={inks.arc} fillOpacity={recipe.frame.arcOpacity} />
                    <path d={recipe.geometry.edge} stroke={inks.edge} strokeOpacity={recipe.frame.lineOpacity}
                      strokeWidth={recipe.frame.lineWidth} fill="none" />
                    <path d={recipe.geometry.accent} stroke={inks.edge} strokeWidth={2} fill="none" />
                  </svg>
                  <span className="local-campaign-contact-shadow" />
                  <img src={CAMPAIGN_ARTWORK.cuscuz} alt="" data-guide-study-layer="food"
                    style={{ width: layout.photo, right: layout.right, top: layout.top, height: key === 'typographic' ? '75%' : '84%' }} />
                </div>
              </div>
            </div>
          </div>
          <figcaption style={{ color: palette.textSecondary, marginBlockStart: 8 }}>{recipe.note}</figcaption>
        </figure>;
      })}
    </div>
  </section>;
}
