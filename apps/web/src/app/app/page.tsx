'use client';

import { useEffect, useRef, useState } from 'react';
import {
  getPrototypeDiscoveryCategories, KOMA_CLUBE_PLANS, SYNTHETIC_RESTAURANTS,
  type PrototypeMenuItem, type PrototypeRestaurant,
} from '@koma-b2c/domain';
import { findPrototypeHomeMoment } from '@koma-b2c/domain/prototype-home-moment';
import { findPrototypePromotion } from '@koma-b2c/domain/prototype-promotion';
import { KomaVitrine25d } from '@/components/ds/KomaVitrine25d';
import { CategoryItem } from '@/components/ds/CategoryItem';
import { DishCard, DishArt } from '@/components/ds/DishCard';
import { DishDetail } from '@/components/ds/DishDetail';
import { EditorialDishCard } from '@/components/ds/EditorialDishCard';
import { FloatingCart } from '@/components/ds/FloatingCart';
import { formatMoney } from '@/components/ds/formatMoney';
import { KomaHeader } from '@/components/ds/KomaHeader';
import { HomeEditorialBanner } from '@/components/ds/HomeEditorialBanner';
import { KomaIcon } from '@/components/ds/KomaIcon';
import { KomandinhaLocal } from '@/components/ds/KomandinhaLocal';
import { KomaTabBarWeb, type KomaTabItem } from '@/components/ds/KomaTabBarWeb';
import { LocalDialog } from '@/components/ds/LocalDialog';
import { PaymentConfirmation } from '@/components/ds/PaymentConfirmation';
import { QuantityStepper } from '@/components/ds/QuantityStepper';
import { RestaurantArt, RestaurantCard } from '@/components/ds/RestaurantCard';
import { applyThemePreference, resolveTheme, type ThemePreference } from '@/components/ThemeSync';
import { deliveryModes, useConsumerCart } from './useConsumerCart';
import './consumer.css';

type ConsumerTab = 'inicio' | 'explorar' | 'registrar' | 'pedidos' | 'perfil';
const tabs: KomaTabItem[] = [
  { id: 'inicio', label: 'Início', icon: 'home' },
  { id: 'explorar', label: 'Explorar', icon: 'explore' },
  { id: 'registrar', label: 'Registrar', icon: 'journal' },
  { id: 'pedidos', label: 'Pedidos', icon: 'orders' },
  { id: 'perfil', label: 'Perfil', icon: 'profile' },
];
const pendingAcceptance = 'aguardando aceite do restaurante';

function ordersAvailable(restaurant: PrototypeRestaurant) {
  return restaurant.isOpen && restaurant.isPartner && restaurant.menu.length > 0;
}

function normalize(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR').trim();
}

export default function ConsumerAppPage() {
  const [tab, setTab] = useState<ConsumerTab>('inicio');
  const [restaurant, setRestaurant] = useState<PrototypeRestaurant | null>(null);
  const [menuCategory, setMenuCategory] = useState('Todas');
  const [menuDensity, setMenuDensity] = useState<'grid' | 'list'>('grid');
  const [activeDish, setActiveDish] = useState<{ item: PrototypeMenuItem; restaurant: PrototypeRestaurant } | null>(null);
  const [city, setCity] = useState('Limoeiro do Norte');
  const [category, setCategory] = useState('Todas');
  const [orderableOnly, setOrderableOnly] = useState(false);
  const [priceFilter, setPriceFilter] = useState('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedIds, setSavedIds] = useState(['rest-01']);
  const [diaryNote, setDiaryNote] = useState('');
  const [diaryLogs, setDiaryLogs] = useState(['Brasa do Vale Burger · Smash Duplo da Casa · Pedido verificado · 5,0']);
  const [toast, setToast] = useState('');
  const [momentClock, setMomentClock] = useState<Date | null>(null);
  const [themePref, setThemePref] = useState<ThemePreference>('system');
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light');
  const toastTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const restaurantScroll = useRef(0);
  const restaurantOrigin = useRef<'inicio' | 'explorar'>('inicio');
  const cart = useConsumerCart(showToast);

  useEffect(() => {
    const sync = () => {
      const preference = (localStorage.getItem('koma-theme-pref') as ThemePreference | null) || 'system';
      setThemePref(preference);
      setResolvedTheme(resolveTheme(preference));
    };
    sync();
    window.addEventListener('koma-theme-change', sync);
    return () => {
      window.removeEventListener('koma-theme-change', sync);
      if (toastTimeout.current) clearTimeout(toastTimeout.current);
    };
  }, []);

  useEffect(() => {
    let timer: number | undefined;
    const update = () => {
      if (timer !== undefined) window.clearTimeout(timer);
      const current = new Date();
      setMomentClock(current);
      timer = window.setTimeout(update, 60_000 - current.getTime() % 60_000);
    };
    update();
    window.addEventListener('focus', update);
    return () => { if (timer !== undefined) window.clearTimeout(timer); window.removeEventListener('focus', update); };
  }, []);

  function showToast(message: string) {
    if (toastTimeout.current) clearTimeout(toastTimeout.current);
    setToast(message);
    toastTimeout.current = setTimeout(() => setToast(''), 2700);
  }

  function openTab(id: ConsumerTab) {
    setRestaurant(null);
    setTab(id);
    window.scrollTo(0, 0);
  }

  function openRestaurant(value: PrototypeRestaurant) {
    restaurantScroll.current = window.scrollY;
    restaurantOrigin.current = tab === 'explorar' ? 'explorar' : 'inicio';
    setTab('inicio');
    setMenuCategory('Todas');
    setRestaurant(value);
    window.scrollTo(0, 0);
  }

  function closeRestaurant() {
    setRestaurant(null);
    setTab(restaurantOrigin.current);
    requestAnimationFrame(() => window.scrollTo(0, restaurantScroll.current));
  }

  function toggleSaved(id: string) {
    setSavedIds((previous) => previous.includes(id) ? previous.filter((saved) => saved !== id) : [...previous, id]);
  }

  const query = normalize(searchQuery);
  const cityRestaurants = SYNTHETIC_RESTAURANTS.filter((entry) => city === 'Todas' || entry.city === city);
  const relevantCategories = getPrototypeDiscoveryCategories(cityRestaurants);
  const showCategories = relevantCategories.length > 1;
  const restaurants = cityRestaurants.filter((entry) => (
    (category === 'Todas' || entry.category === category) &&
    (!orderableOnly || ordersAvailable(entry)) &&
    (tab !== 'explorar' || priceFilter === 'Todos' || entry.priceTier === priceFilter) &&
    (!query || normalize(`${entry.name} ${entry.category} ${entry.neighborhood} ${entry.menu.map((item) => item.name).join(' ')}`).includes(query))
  ));
  const showHomeBanner = tab === 'inicio' && !restaurant && !query && category === 'Todas' && !orderableOnly && cityRestaurants.length > 0;
  const promotion = !query && category === 'Todas' ? findPrototypePromotion(restaurants) : null;
  const moment = showHomeBanner && momentClock ? findPrototypeHomeMoment(
    cityRestaurants, momentClock, promotion && { restaurantId: promotion.restaurant.id, itemId: promotion.item.id },
  ) : null;
  const featured = restaurants.flatMap((entry) => ordersAvailable(entry)
    ? entry.menu.filter((item) => item.available !== false && (
        !query || normalize(`${item.name} ${entry.name} ${entry.category} ${entry.neighborhood}`).includes(query)
      )).slice(0, 2).map((item) => ({ item, restaurant: entry }))
    : []).slice(0, 4);
  const ranking = cityRestaurants.filter((entry) => entry.verifiedRating !== null && entry.verifiedCount > 0)
    .sort((left, right) => right.verifiedRating! - left.verifiedRating!);
  const menuCategories = restaurant ? Array.from(new Set(restaurant.menu.map((item) => item.category))) : [];
  const cartOrderCode = cart.order?.order_id.slice(0, 8).toUpperCase();

  return (
    <main className={tab === 'inicio' && !restaurant ? 'local-app local-inicio' : 'local-app'}>
      <KomaHeader
        compact={tab === 'inicio' && !restaurant}
        resolvedTheme={resolvedTheme}
        cityFilter={city}
        onCityChange={(value) => {
          setCity(value);
          setCategory('Todas');
          setRestaurant(null);
          if (tab !== 'explorar') setTab('inicio');
        }}
        searchQuery={searchQuery}
        onSearchChange={(value) => {
          setSearchQuery(value);
          setRestaurant(null);
          if (tab !== 'explorar') setTab('inicio');
        }}
        onNotifyClick={() => showToast('Nenhuma nova notificação')}
        onProfileClick={() => openTab('perfil')}
      />
      <div role="status" className="local-toast">{toast && <span>{toast}</span>}</div>
      <div role="tabpanel" id={`local-panel-${tab}`} aria-labelledby={`local-tab-${tab}`}>
        {tab === 'inicio' && restaurant && (
          <section className="local-menu">
            <div className="local-menu-art">
              <RestaurantArt restaurant={restaurant} eager />
              <button type="button" className="local-icon-button" aria-label="Voltar" onClick={closeRestaurant}>
                <KomaIcon name="back" size={22} />
              </button>
            </div>
            <div className="local-menu-copy">
              <div className="local-menu-heading">
                <h1>{restaurant.name}</h1>
                <button type="button" className="local-text-button" aria-pressed={savedIds.includes(restaurant.id)} onClick={() => toggleSaved(restaurant.id)}>
                  <KomaIcon name="bookmark" size={19} />
                  {savedIds.includes(restaurant.id) ? 'Salvo' : 'Quero Provar'}
                </button>
              </div>
              <p>{restaurant.category} · {restaurant.neighborhood}, {restaurant.city}</p>
              <p>
                {restaurant.menu.length > 0 && (!restaurant.isOpen ? 'Fechado agora · ' : 'Aberto · ')}
                {restaurant.hoursLabel}
              </p>
            </div>
            {!!menuCategories.length ? (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, minWidth: 0 }}>
                  <div style={{ display: 'flex', gap: 5, overflowX: 'auto', flex: 1, padding: 3 }}>
                    {['Todas', ...menuCategories].map((option) => (
                      <button
                        key={option} type="button" aria-pressed={menuCategory === option} onClick={() => setMenuCategory(option)}
                        className={menuCategory === option ? 'koma-btn' : 'koma-btn-secondary'}
                        style={{ flexShrink: 0, paddingInline: 10, fontSize: 12 }}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
                    <button type="button" aria-label="Visualização em grade horizontal" aria-pressed={menuDensity === 'grid'} className="local-icon-button" onClick={() => setMenuDensity('grid')}>
                      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="4" width="7" height="16" rx="2" /><rect x="14" y="4" width="7" height="16" rx="2" /></svg>
                    </button>
                    <button type="button" aria-label="Visualização em lista" aria-pressed={menuDensity === 'list'} className="local-icon-button" onClick={() => setMenuDensity('list')}>
                      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
                    </button>
                  </div>
                </div>
                {menuCategories.filter((option) => menuCategory === 'Todas' || option === menuCategory).map((option) => (
                  <section key={option}>
                    <h2 style={{ fontSize: 18, margin: '0 0 8px' }}>{option}</h2>
                    <div style={menuDensity === 'grid'
                      ? { display: 'flex', gap: 10, overflowX: 'auto', padding: 3 }
                      : { display: 'grid', gap: 9 }}>
                      {restaurant.menu.filter((item) => item.category === option).map((item) => {
                        const simpleLine = cart.bag?.restaurant.id === restaurant.id
                          ? cart.bag.lines.find(({ itemId, configuration }) => itemId === item.id && !configuration.sizeId && !configuration.addonIds?.length)
                          : undefined;
                        return (
                          <EditorialDishCard
                            key={item.id}
                            item={item}
                            cartQty={simpleLine?.quantity ?? 0}
                            orderingAvailable={ordersAvailable(restaurant)}
                            layout={menuDensity}
                            onOpenDetail={() => setActiveDish({ item, restaurant })}
                            onQuickAdd={() => cart.placeItem(restaurant, { itemId: item.id, configuration: {}, quantity: 1 })}
                            onDecrement={() => simpleLine && cart.updateQuantity(simpleLine.id, -1)}
                            onIncrement={() => simpleLine && cart.updateQuantity(simpleLine.id, 1)}
                          />
                        );
                      })}
                    </div>
                  </section>
                ))}
              </>
            ) : <p className="local-demo">Só no guia. Você pode conhecer o restaurante, mas ele não recebe pedidos pelo KÔMA Local.</p>}
          </section>
        )}

        {(tab === 'explorar' || (tab === 'inicio' && !restaurant)) && (
          <section className="local-home">
            {showHomeBanner && (
              <HomeEditorialBanner onExplore={() => openTab('explorar')} />
            )}
            {showCategories && (
            <div className="local-categories" role="group" aria-label="Categorias gastronômicas">
              {relevantCategories.map((entry) => (
                <CategoryItem key={entry.id} id={entry.id} label={entry.label} active={category === entry.id} onSelect={() => setCategory(entry.id)} />
              ))}
            </div>
            )}

            {tab === 'explorar' && (
              <div>
                <h1 style={{ marginBottom: 8 }}>Explorar</h1>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {['Todos', '$', '$$'].map((price) => (
                    <button key={price} type="button" aria-pressed={priceFilter === price} onClick={() => setPriceFilter(price)} className={priceFilter === price ? 'koma-btn' : 'koma-btn-secondary'}>
                      {price === 'Todos' ? 'Todos os preços' : price}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <section className="local-section" aria-labelledby="local-restaurants">
              <div className="local-section-head">
                {tab === 'inicio'
                  ? <h1 id="local-restaurants">{query ? 'Restaurantes encontrados' : 'Restaurantes próximos'}</h1>
                  : <h2 id="local-restaurants">{query ? 'Restaurantes encontrados' : 'Restaurantes próximos'}</h2>}
                {tab === 'inicio' && !query && (
                  <button className="local-text-button" type="button" onClick={() => { setCategory('Todas'); openTab('explorar'); }}>
                    Ver todos <KomaIcon name="arrow" size={16} />
                  </button>
                )}
              </div>
              <div className="local-discovery-filters" role="group" aria-label="Disponibilidade dos restaurantes">
                <button type="button" className="koma-btn-secondary" aria-pressed={orderableOnly}
                  onClick={() => setOrderableOnly((value) => !value)}>Aceita pedidos agora</button>
              </div>
              {restaurants.length > 0 ? (
                <div className="local-restaurant-grid">
                  {restaurants.map((entry) => (
                    <RestaurantCard key={entry.id} restaurant={entry} saved={savedIds.includes(entry.id)}
                      onToggleSave={() => toggleSaved(entry.id)} onOpen={() => openRestaurant(entry)} />
                  ))}
                </div>
              ) : (
                <div className="local-empty">
                  <KomandinhaLocal />
                  <p>{orderableOnly ? 'Nenhum restaurante aceita pedidos agora com estes filtros.' : 'Nenhum restaurante encontrado. Experimente outra busca, cidade ou categoria.'}</p>
                  {orderableOnly && <button type="button" className="local-text-button" onClick={() => setOrderableOnly(false)}>Mostrar todos os restaurantes</button>}
                </div>
              )}
            </section>

            {moment && (
              <section className="local-section local-moment" aria-labelledby="local-moment-title">
                <p className="local-moment-kicker">DA COZINHA LOCAL</p>
                <h2 id="local-moment-title">{moment.title}</h2>
                <button type="button" className="local-moment-card"
                  aria-label={`Ver prato: ${moment.item.name}, ${moment.restaurant.name}`}
                  onClick={() => setActiveDish({ item: moment.item, restaurant: moment.restaurant })}>
                  <span className="local-moment-art" aria-hidden="true"><DishArt item={moment.item} /></span>
                  <span className="local-moment-copy">
                    <small>{moment.restaurant.name}</small>
                    <strong>{moment.item.name}</strong>
                    {moment.priceCents !== null && <span className="local-moment-price koma-num">{moment.adjustable ? 'A partir de ' : ''}{formatMoney(moment.priceCents)}</span>}
                    <span className="local-moment-link">Ver prato <KomaIcon name="arrow" size={16} /></span>
                  </span>
                </button>
              </section>
            )}

            {tab === 'inicio' && promotion && (
              <button type="button" className="local-promo"
                onClick={() => setActiveDish({ item: promotion.item, restaurant: promotion.restaurant })}>
                <span className="local-promo-copy">
                  <span className="local-promo-label">Oferta de demonstração</span>
                  <strong>{promotion.item.name}</strong>
                  <span className="local-promo-link">Ver prato <KomaIcon name="arrow" size={15} /></span>
                </span>
                <span className="local-promo-art" aria-hidden="true"><KomaVitrine25d name="offer" size={52} /></span>
              </button>
            )}

            {featured.length > 0 && (tab === 'explorar' || query) && (
              <section className="local-section">
                <div className="local-section-head"><h2>{query ? 'Pratos encontrados' : 'Da cozinha local'}</h2></div>
                <div className="local-dish-grid">
                  {featured.map(({ item, restaurant: entry }) => (
                    <DishCard key={item.id} item={item} restaurantName={entry.name} onOrder={() => setActiveDish({ item, restaurant: entry })} />
                  ))}
                </div>
              </section>
            )}

            {tab === 'explorar' && (
              <>
                <section className="koma-card">
                  <h2 style={{ fontSize: 20 }}>Ranking Oficial</h2>
                  <p className="local-demo">Exemplo com avaliações verificadas de demonstração</p>
                  <ol style={{ lineHeight: 1.7, paddingLeft: 21 }}>
                    {ranking.map((entry) => <li key={entry.id}>{entry.name} · {entry.verifiedRating?.toLocaleString('pt-BR')} ({entry.verifiedCount})</li>)}
                  </ol>
                  {!ranking.length && <p className="local-demo">Ainda sem avaliações nesta cidade.</p>}
                </section>
                <section className="koma-card">
                  <h2 style={{ fontSize: 20 }}>Quero Provar ({savedIds.length})</h2>
                  {SYNTHETIC_RESTAURANTS.filter((entry) => savedIds.includes(entry.id)).map((entry) => (
                    <button key={entry.id} type="button" className="local-text-button" onClick={() => openRestaurant(entry)}>{entry.name}</button>
                  ))}
                  {!savedIds.length && <p className="local-demo">Nenhum restaurante salvo.</p>}
                </section>
              </>
            )}
          </section>
        )}

        {tab === 'registrar' && (
          <section className="koma-card" style={{ display: 'grid', gap: 12 }}>
            <h2 style={{ margin: 0 }}>Diário Gastronômico</h2>
            <p className="local-demo">Registre seus pratos e visitas. Apenas experiências verificadas entram no ranking.</p>
            <input className="koma-input" aria-label="Registrar experiência" placeholder="O que você provou?" value={diaryNote} onChange={(event) => setDiaryNote(event.target.value)} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="koma-btn" disabled={!diaryNote.trim()} onClick={() => {
                setDiaryLogs((previous) => [`${diaryNote.trim()} · Registro pessoal`, ...previous]);
                setDiaryNote('');
                showToast('Experiência salva no diário');
              }}>Salvar experiência</button>
              <button type="button" className="koma-btn-secondary" onClick={() => showToast('Verificação por QR em homologação')}>
                <KomaIcon name="qr" size={19} /> Verificar consumo via QR
              </button>
            </div>
            <ul style={{ paddingLeft: 19, margin: 0, lineHeight: 1.6 }}>
              {diaryLogs.map((entry, index) => <li key={index}>{entry}</li>)}
            </ul>
          </section>
        )}

        {tab === 'pedidos' && (
          cart.showConfirmation && cart.order && cartOrderCode ? (
            <PaymentConfirmation
              orderCode={cartOrderCode}
              totalCents={cart.order.total_cents}
              modality={cart.order.fulfillment_modality}
              operationalStatus={pendingAcceptance}
              onBackToHome={() => { cart.dismissConfirmation(); openTab('inicio'); }}
            />
          ) : (
            <section className="koma-card" style={{ display: 'grid', gap: 14, maxWidth: 680, margin: 'auto' }}>
              <h2 style={{ margin: 0 }}>Sua Sacola</h2>
              {cart.bag ? (
                <>
                  <strong>{cart.bag.restaurant.name}</strong>
                  <div role="group" aria-label="Como receber" style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {cart.bag.restaurant.modalities.map((mode) => (
                      <button key={mode} type="button" disabled={cart.busy} aria-pressed={cart.modality === deliveryModes[mode]}
                        className={cart.modality === deliveryModes[mode] ? 'koma-btn' : 'koma-btn-secondary'}
                        onClick={() => cart.setModality(deliveryModes[mode])}>{mode}</button>
                    ))}
                  </div>
                  <div>
                    {cart.bag.lines.map((line) => (
                      <div key={line.id} className="local-order-line">
                        <div><b>{line.name}</b>{line.summary && <p className="local-demo">{line.summary}</p>}</div>
                        <strong>{formatMoney(line.unitPriceCents * line.quantity)}</strong>
                        <QuantityStepper compact qty={line.quantity} itemName={line.name} incrementDisabled={cart.busy || line.quantity >= line.quantityLimit}
                          decrementDisabled={cart.busy} onDecrement={() => cart.updateQuantity(line.id, -1)} onIncrement={() => cart.updateQuantity(line.id, 1)} />
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 13 }}>
                    <span>Taxa de serviço KÔMA</span><strong>R$ 0,00</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 22 }}>
                    <strong>Total da simulação</strong><strong>{formatMoney(cart.totalCents)}</strong>
                  </div>
                  {cart.error && <p role="alert" style={{ margin: 0, color: 'var(--koma-danger-text)' }}>{cart.error}</p>}
                  <button type="button" className="koma-btn" disabled={cart.busy} onClick={cart.checkout}>
                    <KomaIcon name="checked" size={20} /> {cart.busy ? 'Validando sacola…' : 'Finalizar Pedido (Simulado)'}
                  </button>
                </>
              ) : (
                <div className="local-empty"><KomandinhaLocal /><p>Sacola vazia. Escolha um restaurante na aba Início.</p></div>
              )}
              {cartOrderCode && <p className="local-demo">Último pedido simulado #{cartOrderCode} · {pendingAcceptance}</p>}
            </section>
          )
        )}

        {tab === 'perfil' && (
          <section style={{ display: 'grid', gap: 14, maxWidth: 680, margin: 'auto' }}>
            <div className="koma-card">
              <h2>Perfil Gastronômico</h2>
              <p className="local-demo">Perfil de demonstração. Gastos e dados financeiros são privados.</p>
              <h3 style={{ margin: '16px 0 8px' }}>Pratos favoritos</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 }}>
                {['/images/smash-duplo.jpg', '/images/burger-hero.jpg', '/images/porcao-fritas.jpg', '/images/drink-combo.jpg'].map((src) => (
                  <img key={src} src={src} alt="" loading="lazy" style={{ width: '100%', aspectRatio: 1, objectFit: 'cover', borderRadius: 8 }} />
                ))}
              </div>
              <p className="local-demo">Quero Provar · {savedIds.length} salvos</p>
            </div>
            <div className="koma-card">
              <h3>Aparência</h3>
              <div role="group" aria-label="Tema" style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {([['system', 'Sistema'], ['light', 'Claro'], ['dark', 'Escuro']] as const).map(([preference, label]) => (
                  <button key={preference} type="button" aria-pressed={themePref === preference}
                    className={themePref === preference ? 'koma-btn' : 'koma-btn-secondary'}
                    onClick={() => { setThemePref(preference); applyThemePreference(preference); setResolvedTheme(resolveTheme(preference)); }}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div id="koma-clube" className="koma-card">
              <KomaIcon name="club" size={34} color="var(--koma-accent-text)" />
              <h3>KÔMA Clube</h3>
              <p>{formatMoney(KOMA_CLUBE_PLANS.monthlyCents)}/mês ou {formatMoney(KOMA_CLUBE_PLANS.annualCents)}/ano</p>
              <p className="local-demo">Ofertas são dos restaurantes parceiros. Não há ofertas ativas nesta demonstração.</p>
            </div>
          </section>
        )}
      </div>

      {tab !== 'pedidos' && cart.bag && (
        <FloatingCart totalCount={cart.totalCount} totalCents={cart.totalCents} pulseKey={cart.pulse}
          restaurantName={cart.bag.restaurant.name} onOpenCart={() => openTab('pedidos')} />
      )}
      {activeDish && (
        <DishDetail item={activeDish.item} restaurantName={activeDish.restaurant.name} orderingAvailable={ordersAvailable(activeDish.restaurant)}
          onAdd={(dish) => cart.placeItem(activeDish.restaurant, dish)} onClose={() => setActiveDish(null)} />
      )}
      {cart.replacement && cart.bag && (
        <LocalDialog label="Trocar de restaurante?" onClose={cart.cancelReplacement}>
          <div className="local-exchange">
            <KomaIcon name="bag" size={33} />
            <h2>Trocar de restaurante?</h2>
            <p>Sua sacola é de <strong>{cart.bag.restaurant.name}</strong>. Para pedir de <strong>{cart.replacement.restaurant.name}</strong>, confirme a troca e os itens atuais serão removidos.</p>
            <div className="local-exchange-actions">
              <button type="button" className="koma-btn-secondary" onClick={cart.cancelReplacement}>Manter sacola</button>
              <button type="button" className="koma-btn" onClick={cart.acceptReplacement}>Trocar sacola</button>
            </div>
          </div>
        </LocalDialog>
      )}
      <KomaTabBarWeb items={tabs.map((entry) => entry.id === 'pedidos' ? { ...entry, badgeCount: cart.totalCount || undefined } : entry)}
        activeId={tab} onSelect={(id) => openTab(id as ConsumerTab)} />
    </main>
  );
}
