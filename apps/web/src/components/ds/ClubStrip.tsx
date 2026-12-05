'use client';

import { useRef } from 'react';
import { KOMA_CLUBE_PLANS } from '@koma-b2c/domain';
import { CLUB_HOME_COPY, CLUB_HOME_NAME, type ClubBenefitCardData, type ClubHomeView, type MemberPrice as Price } from '@koma-b2c/domain/prototype-club-home';
import { EditorialCollection } from './HomeDiscovery';
import { KomiSymbolGlyph } from './KomiSymbol';
import { KomaIcon } from './KomaIcon';
import { LocalDialog } from './LocalDialog';
import { LocalSheetHandle } from './LocalSheetHandle';
import { formatMoney } from './formatMoney';

export function MemberPrice({ price }: { price: Price }) {
  return <p className="komi-club-prices koma-num">
    <span><small className="local-sr-only">Preço normal: </small><del>{formatMoney(price.normalCents)}</del></span>
    <span><small className="local-sr-only">Preço de membro: </small><strong>{formatMoney(price.memberCents)}</strong></span>
  </p>;
}

export function ClubBenefitCard({ item }: { item: ClubBenefitCardData }) {
  return <article className="komi-club-benefit">
    <div className="komi-club-photo">
      {item.imageUrl ? <img src={item.imageUrl} alt="" loading="lazy" decoding="async" width={58} height={58}
        onError={event => { event.currentTarget.hidden = true; }} /> : null}
      <img className="komi-club-fallback" src="/brand/komi/komi-icon-dark.png" alt="" width={32} height={32} />
    </div>
    <div className="komi-club-benefit-copy">
      <h3>{item.dish}</h3>
      <p>{item.restaurant}</p>
      <div className="komi-club-benefit-price"><MemberPrice price={item.price} /><span className="koma-num">−{item.price.discountPercent}%</span></div>
      <p>{item.conditions}</p>
    </div>
  </article>;
}

function eligibleBenefitSignal(view: ClubHomeView) {
  // Synthetic membership may play once only in a build explicitly prepared for QA.
  // The normal public preview, including unavailable states, has no eligible signal.
  if (view.state !== 'member' || !view.benefits.length ||
      (view.demonstration && process.env.NEXT_PUBLIC_KOMI_CLUB_DEMO !== '1')) return;
  return view.benefits.map(({ id }) => id).sort().join('|');
}

export function ClubStrip({ view, city, onLearnMore, compact = false }: { view: ClubHomeView; city: string; onLearnMore: () => void; compact?: boolean }) {
  const scrollMemory = useRef(new Map<string, number>());
  const copy = CLUB_HOME_COPY[view.state];
  const scopedCity = city !== 'Todas' && city !== 'Todas as cidades';
  const coverageOnly = view.state === 'uncovered';
  const priceVisible = view.state === 'visitor' || view.state === 'not-homologated';
  return <section className="komi-club-home" aria-labelledby="komi-club-home-title" data-club-state={view.state} data-club-placement={compact ? 'after-restaurants' : 'feed'}>
    <div className="komi-club-strip">
      <span className="komi-club-mark"><KomiSymbolGlyph name="servir-pouso" signal={eligibleBenefitSignal(view)} enter onSight size={27} /></span>
      <div className="komi-club-copy">
        <div className="komi-club-titleline"><h2 id="komi-club-home-title">{CLUB_HOME_NAME}</h2>{compact && <span className="komi-club-preview-tag">Prévia</span>}</div>
        <div className="komi-club-state" role="status">
          <p>{compact && view.state === 'visitor' ? 'Benefícios de restaurantes parceiros' : <strong>{copy.label}</strong>}{coverageOnly && scopedCity && ` · ${city}`}{view.demonstration && ' · Demonstração'}</p>
          {priceVisible && !compact && <p className="koma-num"><strong>{formatMoney(KOMA_CLUBE_PLANS.monthlyCents)}/mês</strong> · preço previsto</p>}
        </div>
      </div>
      <button className="komi-club-action" type="button" aria-label={coverageOnly ? "Ver cobertura do Clube KÔMI" : compact ? "Conhecer o Clube KÔMI, prévia" : "Ver Clube KÔMI, prévia"} onClick={onLearnMore}>
        {coverageOnly ? 'Ver cobertura' : compact ? 'Conhecer' : 'Ver Clube'} <KomaIcon name="arrow" treatment="outline" size={13} />
      </button>
    </div>
    {!!view.benefits.length && <div className="komi-club-offers">
      <h3>Benefícios demonstrativos</h3>
      <EditorialCollection id={city} scrollMemory={scrollMemory} rail={view.benefits.length > 1}
        label="Benefícios demonstrativos do Clube">
        {view.benefits.map(item => <ClubBenefitCard key={item.id} item={item} />)}
      </EditorialCollection>
    </div>}
  </section>;
}

export function ClubHomePreview({ city, view, onClose }: { city: string; view: ClubHomeView; onClose: () => void }) {
  const copy = CLUB_HOME_COPY[view.state];
  return <LocalDialog label={CLUB_HOME_NAME} onClose={onClose} sheet dismissOnBackdrop className="komi-home-detail">
    <LocalSheetHandle onDismiss={onClose} />
    <header className="komi-detail-header">
      <span className="komi-club-mark"><KomiSymbolGlyph name="servir-pouso" signal={eligibleBenefitSignal(view)} enter onSight size={25} /></span>
      <h2>{CLUB_HOME_NAME}</h2>
      <button type="button" className="local-text-button" onClick={onClose}>Fechar</button>
    </header>
    <p className="komi-detail-scope">{city === 'Todas' || city === 'Todas as cidades' ? 'Cobertura por cidade' : city}</p>
    <p className="komi-detail-status"><strong>{copy.label}</strong>{view.demonstration && ' · Demonstração'}</p>
    <p>{copy.detail}{view.state === 'visitor' && ' Os benefícios são oferecidos pelos restaurantes parceiros.'}</p>
    {(view.state === 'not-homologated' || view.state === 'visitor') && <p className="koma-num"><strong>{formatMoney(KOMA_CLUBE_PLANS.monthlyCents)}/mês</strong> ou <strong>{formatMoney(KOMA_CLUBE_PLANS.annualCents)}/ano</strong> · valores previstos</p>}
    {!!view.benefits.length && <div className="komi-detail-offers" aria-label="Benefícios demonstrativos para membros ativos">
      {view.benefits.map(item => <ClubBenefitCard key={item.id} item={item} />)}
    </div>}
    <p className="komi-detail-footnote">Não é possível assinar ou resgatar benefícios nesta prévia.</p>
  </LocalDialog>;
}
