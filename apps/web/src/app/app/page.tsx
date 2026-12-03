'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, Bookmark, BookOpen, CheckCircle2, Clock, Compass, Home,
  LayoutGrid, List, Moon, Monitor, QrCode, RotateCcw, Search, ShieldCheck, ShoppingBag,
  Sparkles, Star, Sun, User
} from 'lucide-react';
import {
  CATEGORIES, KOMA_CLUBE_PLANS, SYNTHETIC_RESTAURANTS,
  type PrototypeMenuItem, type PrototypeRestaurant
} from '@koma-b2c/domain';
import { CategoryItem } from '@/components/ds/CategoryItem';
import { ClubStrip } from '@/components/ds/ClubStrip';
import { DishCard } from '@/components/ds/DishCard';
import { DishDetail } from '@/components/ds/DishDetail';
import { EditorialDishCard } from '@/components/ds/EditorialDishCard';
import { FloatingCart } from '@/components/ds/FloatingCart';
import { HeroBanner } from '@/components/ds/HeroBanner';
import { KomaHeader } from '@/components/ds/KomaHeader';
import { KomaTabBarWeb, type KomaTabItem } from '@/components/ds/KomaTabBarWeb';
import { PaymentConfirmation } from '@/components/ds/PaymentConfirmation';
import { QuantityStepper } from '@/components/ds/QuantityStepper';
import { RestaurantCard } from '@/components/ds/RestaurantCard';
import { applyThemePreference, resolveTheme, type ThemePreference } from '@/components/ThemeSync';

type ConsumerTab = 'inicio' | 'explorar' | 'registrar' | 'pedidos' | 'perfil';

interface CartItem {
  id: string;
  baseItemId: string;
  name: string;
  unitPriceCents: number;
  restName: string;
  qty: number;
  summary?: string;
}

export default function ConsumerAppPage() {
  const [tab, setTab] = useState<ConsumerTab>('inicio');
  const [selectedRest, setSelectedRest] = useState<PrototypeRestaurant | null>(null);
  const [menuCategory, setMenuCategory] = useState<string>('Todas');
  const [menuDensity, setMenuDensity] = useState<'grid' | 'list'>('grid');
  const [activeDish, setActiveDish] = useState<{ item: PrototypeMenuItem; restName: string } | null>(null);
  const [cityFilter, setCityFilter] = useState<string>('Limoeiro do Norte');
  const [categoryFilter, setCategoryFilter] = useState<string>('Todas');
  const [priceFilter, setPriceFilter] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedIds, setSavedIds] = useState<string[]>(['rest-01']);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartPulseKey, setCartPulseKey] = useState(0);
  const [modality, setModality] = useState<'delivery' | 'retirada' | 'presencial'>('delivery');
  const [lastOrder, setLastOrder] = useState<{ code: string; totalCents: number; modality: 'delivery' | 'retirada' | 'presencial'; status: string } | null>(null);
  const [showConfirmed, setShowConfirmed] = useState(false);
  const [checkoutLock, setCheckoutLock] = useState(false);
  const [diaryNote, setDiaryNote] = useState('');
  const [diaryLogs, setDiaryLogs] = useState<string[]>([
    'Brasa do Vale Burger — Smash Duplo da Casa · Verificado por pedido · 5,0',
  ]);
  const [toastMsg, setToastMsg] = useState<string>('');
  const [themePref, setThemePref] = useState<ThemePreference>('system');
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light');
  const menuScrollYRef = useRef(0);

  useEffect(() => {
    const sync = () => {
      const saved = (localStorage.getItem('koma-theme-pref') as ThemePreference | null) || 'system';
      setThemePref(saved);
      setResolvedTheme(resolveTheme(saved));
    };
    sync();
    window.addEventListener('koma-theme-change', sync);
    return () => window.removeEventListener('koma-theme-change', sync);
  }, []);

  function showToast(msg: string) {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2600);
  }

  function handleThemeSelect(pref: ThemePreference) {
    setThemePref(pref);
    applyThemePreference(pref);
    setResolvedTheme(resolveTheme(pref));
    showToast(`Tema atualizado: ${pref === 'system' ? 'Sistema' : pref === 'light' ? 'Claro' : 'Escuro'}`);
  }

  const filteredRestaurants = SYNTHETIC_RESTAURANTS.filter((r) => {
    const matchCity = cityFilter === 'Todas' || r.city === cityFilter;
    const matchCat = categoryFilter === 'Todas' || r.category === categoryFilter;
    const matchPrice = priceFilter === 'Todos' || r.priceTier === priceFilter;
    const matchSearch =
      !searchQuery.trim() ||
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCity && matchCat && matchPrice && matchSearch;
  });

  const popularDishes = SYNTHETIC_RESTAURANTS.flatMap((r) =>
    r.menu.map((item) => ({ item, rest: r })),
  );

  const recommendedRestaurants = SYNTHETIC_RESTAURANTS.filter((r) => r.verifiedRating && r.verifiedRating >= 4.8);

  function addConfiguredDish(
    payload: { id: string; name: string; unitPriceCents: number; qty: number; summary: string },
    restName: string,
    baseItemId?: string,
  ) {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === payload.id);
      if (existing) {
        return prev.map((c) => (c.id === payload.id ? { ...c, qty: c.qty + payload.qty } : c));
      }
      return [
        ...prev,
        {
          id: payload.id,
          baseItemId: baseItemId || payload.id,
          name: payload.name,
          unitPriceCents: payload.unitPriceCents,
          qty: payload.qty,
          summary: payload.summary,
          restName,
        },
      ];
    });
    setCartPulseKey((k) => k + 1);
    setShowConfirmed(false);
    showToast(`${payload.qty}x ${payload.name} adicionado à sacola`);
  }

  function updateQty(id: string, delta: number) {
    setCart((prev) => prev.map((c) => (c.id === id ? { ...c, qty: c.qty + delta } : c)).filter((c) => c.qty > 0));
    if (delta > 0) setCartPulseKey((k) => k + 1);
  }

  function toggleSaved(id: string) {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function openDishWithScrollRestore(item: PrototypeMenuItem, restName: string) {
    menuScrollYRef.current = typeof window !== 'undefined' ? window.scrollY : 0;
    setActiveDish({ item, restName });
  }

  function closeDishAndRestoreScroll() {
    const savedY = menuScrollYRef.current;
    setActiveDish(null);
    if (typeof window !== 'undefined') {
      requestAnimationFrame(() => window.scrollTo(0, savedY));
    }
  }

  function handleOpenRestaurant(r: PrototypeRestaurant) {
    setSelectedRest(r);
    setMenuCategory('Todas');
    if (typeof window !== 'undefined') window.scrollTo(0, 0);
  }

  function handleSimulateCheckout() {
    if (checkoutLock || cart.length === 0) return;
    setCheckoutLock(true);
    const code = String(Math.floor(1043 + Math.random() * 50));
    setLastOrder({
      code,
      totalCents,
      modality,
      status: 'aguardando aceite do restaurante',
    });
    setCart([]);
    setShowConfirmed(true);
    setTimeout(() => setCheckoutLock(false), 600);
  }

  const totalCents = cart.reduce((acc, item) => acc + item.unitPriceCents * item.qty, 0);
  const totalCount = cart.reduce((acc, item) => acc + item.qty, 0);

  const tabItems: KomaTabItem[] = [
    { id: 'inicio', label: 'Início', icon: Home },
    { id: 'explorar', label: 'Explorar', icon: Compass },
    { id: 'registrar', label: 'Registrar', icon: BookOpen },
    { id: 'pedidos', label: 'Pedidos', badgeCount: totalCount || undefined, icon: ShoppingBag },
    { id: 'perfil', label: 'Perfil', icon: User },
  ];

  // Menu sections grouped by category for the selected restaurant
  const restaurantCategories = selectedRest
    ? ['Todas', ...Array.from(new Set(selectedRest.menu.map((m) => m.category)))]
    : ['Todas'];

  const visibleMenuCategories = selectedRest
    ? restaurantCategories.filter((c) => c !== 'Todas' && (menuCategory === 'Todas' || c === menuCategory))
    : [];

  return (
    <main className="koma-container" style={{ paddingTop: 12, paddingBottom: totalCount > 0 && tab !== 'pedidos' ? 148 : 112 }}>
      <KomaHeader
        resolvedTheme={resolvedTheme}
        cityFilter={cityFilter}
        onCityChange={setCityFilter}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onNotifyClick={() => showToast('Nenhuma nova notificação no momento')}
        onProfileClick={() => {
          setSelectedRest(null);
          setTab('perfil');
        }}
      />

      {toastMsg && (
        <div role="status" className="koma-card" style={{ marginBottom: 12, padding: '10px 14px', borderColor: 'var(--koma-action-bg)', color: 'var(--koma-accent-text)', fontWeight: 600, fontSize: 13 }}>
          {toastMsg}
        </div>
      )}

      {/* Restaurant Menu View (Japanese reference inspiration) */}
      {tab === 'inicio' && selectedRest && (
        <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16 }}>
          <div className="koma-card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ position: 'relative', height: 200, background: 'var(--koma-surface-raised)' }}>
              <img src={selectedRest.heroImageUrl} alt={selectedRest.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              <button type="button" onClick={() => setSelectedRest(null)} aria-label="Voltar" className="koma-btn-secondary" style={{ position: 'absolute', top: 12, left: 12 }}>
                <ArrowLeft size={16} /> Voltar
              </button>
            </div>
            <div style={{ padding: 16, display: 'grid', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <h1 style={{ margin: 0, fontSize: 22 }}>{selectedRest.name}</h1>
                <button type="button" className="koma-btn-secondary" onClick={() => toggleSaved(selectedRest.id)}>
                  <Bookmark size={16} fill={savedIds.includes(selectedRest.id) ? 'currentColor' : 'none'} />
                  {savedIds.includes(selectedRest.id) ? 'Salvo' : 'Quero Provar'}
                </button>
              </div>
              <div className="koma-num" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, fontSize: 13, color: 'var(--koma-text-muted)' }}>
                <span>{selectedRest.category} · {selectedRest.neighborhood}, {selectedRest.city}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Clock size={13} /> {selectedRest.hoursLabel}</span>
                {selectedRest.verifiedRating && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--koma-warm-accent)', fontWeight: 700 }}>
                    <Star size={13} fill="currentColor" /> {selectedRest.verifiedRating} ({selectedRest.verifiedCount})
                  </span>
                )}
              </div>
              {selectedRest.clubOfferLabel && (
                <div style={{ padding: '8px 12px', borderRadius: 10, background: 'var(--koma-accent-soft)', color: 'var(--koma-accent-text)', fontWeight: 600, fontSize: 13 }}>
                  {selectedRest.clubOfferLabel}
                </div>
              )}
            </div>
          </div>

          {selectedRest.menu.length > 0 ? (
            <>
              {/* Category Quick Jump + Density Toggle */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2, flex: 1, minWidth: 0 }}>
                  {restaurantCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setMenuCategory(cat)}
                      className={menuCategory === cat ? 'koma-btn' : 'koma-btn-secondary'}
                      style={{ flexShrink: 0, minHeight: 38, padding: '6px 12px', fontSize: 13 }}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                  <button
                    type="button"
                    aria-label="Visualização em grade horizontal"
                    className={menuDensity === 'grid' ? 'koma-btn' : 'koma-btn-secondary'}
                    style={{ width: 40, minHeight: 40, padding: 0 }}
                    onClick={() => setMenuDensity('grid')}
                  >
                    <LayoutGrid size={16} />
                  </button>
                  <button
                    type="button"
                    aria-label="Visualização em lista"
                    className={menuDensity === 'list' ? 'koma-btn' : 'koma-btn-secondary'}
                    style={{ width: 40, minHeight: 40, padding: 0 }}
                    onClick={() => setMenuDensity('list')}
                  >
                    <List size={16} />
                  </button>
                </div>
              </div>

              {/* Categorized Dish Sections */}
              {visibleMenuCategories.map((cat) => {
                const items = selectedRest.menu.filter((m) => m.category === cat);
                return (
                  <div key={cat} style={{ display: 'grid', gap: 10 }}>
                    <h2 style={{ fontSize: 18, margin: 0 }}>{cat}</h2>
                    <div
                      style={
                        menuDensity === 'grid'
                          ? { display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 4 }
                          : { display: 'grid', gap: 10 }
                      }
                    >
                      {items.map((item) => {
                        const directCartItem = cart.find((c) => c.id === item.id);
                        return (
                          <EditorialDishCard
                            key={item.id}
                            item={item}
                            cartQty={directCartItem?.qty ?? 0}
                            layout={menuDensity}
                            onOpenDetail={() => openDishWithScrollRestore(item, selectedRest.name)}
                            onQuickAdd={() =>
                              addConfiguredDish(
                                { id: item.id, name: item.name, unitPriceCents: item.priceCents, qty: 1, summary: '' },
                                selectedRest.name,
                                item.id,
                              )
                            }
                            onDecrement={() => updateQty(item.id, -1)}
                            onIncrement={() => updateQty(item.id, 1)}
                          />
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </>
          ) : (
            <p className="koma-card" style={{ color: 'var(--koma-text-muted)', margin: 0 }}>
              Estabelecimento catalogado para avaliações e diário (sem pedidos online).
            </p>
          )}
        </section>
      )}

      {/* Home Tab: Editorial Gastronomic Composition */}
      {tab === 'inicio' && !selectedRest && (
        <section style={{ display: 'grid', gap: 16 }}>
          <HeroBanner
            title="Sabores da sua cidade."
            subtitle="Peça direto dos restaurantes locais. Sem taxa extra."
            ctaLabel="Explorar agora"
            imageUrl="/images/smash-duplo.jpg"
            onAction={() => setTab('explorar')}
          />

          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
            {CATEGORIES.map((cat) => (
              <CategoryItem
                key={cat.id}
                id={cat.id}
                label={cat.label}
                active={categoryFilter === cat.id}
                onSelect={() => setCategoryFilter(cat.id)}
              />
            ))}
          </div>

          <div style={{ display: 'grid', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: 18, margin: 0 }}>Restaurantes próximos</h2>
              <button type="button" className="koma-btn-secondary" style={{ minHeight: 34, padding: '4px 10px', fontSize: 12 }} onClick={() => setTab('explorar')}>
                Ver todos
              </button>
            </div>
            <div className="koma-grid">
              {filteredRestaurants.map((r) => (
                <RestaurantCard
                  key={r.id}
                  restaurant={r}
                  saved={savedIds.includes(r.id)}
                  onToggleSave={() => toggleSaved(r.id)}
                  onOpen={() => handleOpenRestaurant(r)}
                />
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gap: 10 }}>
            <h2 style={{ fontSize: 18, margin: 0 }}>Pratos populares</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(144px, 1fr))', gap: 10 }}>
              {popularDishes.map(({ item, rest }) => (
                <DishCard
                  key={item.id}
                  item={item}
                  restaurantName={rest.name}
                  onOrder={() => openDishWithScrollRestore(item, rest.name)}
                />
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gap: 10 }}>
            <h2 style={{ fontSize: 18, margin: 0 }}>Recomendações da cidade</h2>
            <div className="koma-grid">
              {recommendedRestaurants.map((r) => (
                <div key={`rec-${r.id}`} className="koma-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: 14 }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{r.name}</div>
                    <div className="koma-num" style={{ fontSize: 12, color: 'var(--koma-text-muted)' }}>
                      {r.verifiedRating} estrelas · {r.verifiedCount} avaliações verificadas
                    </div>
                  </div>
                  <button type="button" className="koma-btn-secondary" onClick={() => handleOpenRestaurant(r)}>Abrir</button>
                </div>
              ))}
            </div>
          </div>

          <ClubStrip
            monthlyPriceLabel={`R$ ${(KOMA_CLUBE_PLANS.monthlyCents / 100).toFixed(2).replace('.', ',')}`}
            onLearnMore={() => setTab('perfil')}
          />
        </section>
      )}

      {/* Explorar Tab */}
      {tab === 'explorar' && (
        <section style={{ display: 'grid', gap: 14 }}>
          <div className="koma-card" style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Search size={18} color="var(--koma-action-bg)" />
              <input className="koma-input" aria-label="Buscar" placeholder="Buscar por prato, categoria ou bairro..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['Todos', '$', '$$'].map((p) => (
                <button key={p} type="button" onClick={() => setPriceFilter(p)} className={priceFilter === p ? 'koma-btn' : 'koma-btn-secondary'}>
                  Preço {p}
                </button>
              ))}
            </div>
          </div>
          <div className="koma-card">
            <h3>Ranking Oficial (Avaliações Verificadas)</h3>
            <ol className="koma-num" style={{ margin: 0, paddingLeft: 18, lineHeight: 1.8, color: 'var(--koma-text-secondary)' }}>
              <li>Brasa do Vale Burger — 4.9 (42 pedidos/QR verificados)</li>
              <li>Marmitaria Raiz — 4.8 (29 pedidos/QR verificados)</li>
            </ol>
          </div>
          <div className="koma-card">
            <h3>Quero Provar (<span className="koma-num">{savedIds.length}</span>)</h3>
            <p style={{ margin: 0, color: 'var(--koma-text-secondary)', fontSize: 14 }}>
              {SYNTHETIC_RESTAURANTS.filter((r) => savedIds.includes(r.id)).map((r) => r.name).join(' · ') || 'Nenhum salvo.'}
            </p>
          </div>
        </section>
      )}

      {/* Registrar Tab */}
      {tab === 'registrar' && (
        <section style={{ display: 'grid', gap: 14 }}>
          <div className="koma-card" style={{ display: 'grid', gap: 12 }}>
            <h2>Diário Gastronômico</h2>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--koma-text-muted)' }}>
              Registre suas experiências locais. Apenas pedidos e check-ins presenciais verificados contam no ranking oficial.
            </p>
            <input className="koma-input" aria-label="Registrar experiência" placeholder="Ex.: Cantina do Sertão — Baião de Dois" value={diaryNote} onChange={(e) => setDiaryNote(e.target.value)} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="koma-btn"
                onClick={() => {
                  if (!diaryNote.trim()) return;
                  setDiaryLogs((prev) => [`${diaryNote.trim()} · Registro pessoal`, ...prev]);
                  setDiaryNote('');
                  showToast('Experiência salva no diário');
                }}
              >
                Salvar Experiência
              </button>
              <button
                type="button"
                className="koma-btn-secondary"
                onClick={() => showToast('Leitura de QR presencial para verificação de consumo (em homologação)')}
              >
                <QrCode size={16} /> Verificar consumo via QR
              </button>
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--koma-text-secondary)', fontSize: 14, lineHeight: 1.7 }}>
              {diaryLogs.map((log, i) => <li key={i}>{log}</li>)}
            </ul>
          </div>
        </section>
      )}

      {/* Pedidos Tab: Review + Demonstrative Checkout + PaymentConfirmation */}
      {tab === 'pedidos' && (
        <section style={{ display: 'grid', gap: 14 }}>
          {showConfirmed && lastOrder ? (
            <PaymentConfirmation
              orderCode={lastOrder.code}
              totalCents={lastOrder.totalCents}
              modality={lastOrder.modality}
              operationalStatus={lastOrder.status}
              onBackToHome={() => {
                setShowConfirmed(false);
                setTab('inicio');
              }}
            />
          ) : (
            <>
              <div className="koma-card" style={{ display: 'grid', gap: 14 }}>
                <h2>Sua Sacola</h2>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {(['delivery', 'retirada', 'presencial'] as const).map((m) => (
                    <button key={m} type="button" onClick={() => setModality(m)} className={modality === m ? 'koma-btn' : 'koma-btn-secondary'}>
                      {m.toUpperCase()}
                    </button>
                  ))}
                </div>
                {cart.length === 0 ? (
                  <p style={{ color: 'var(--koma-text-muted)', margin: 0 }}>Sacola vazia. Escolha um prato na aba Início.</p>
                ) : (
                  <>
                    {cart.map((c) => (
                      <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: 10, borderRadius: 12, background: 'var(--koma-surface-raised)' }}>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 600 }}>{c.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--koma-text-muted)' }}>{c.restName}{c.summary ? ` · ${c.summary}` : ''}</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                          <QuantityStepper
                            compact
                            qty={c.qty}
                            itemName={c.name}
                            onDecrement={() => updateQty(c.id, -1)}
                            onIncrement={() => updateQty(c.id, 1)}
                          />
                          <strong className="koma-num" style={{ minWidth: 68, textAlign: 'right' }}>
                            R$ {((c.unitPriceCents * c.qty) / 100).toFixed(2)}
                          </strong>
                        </div>
                      </div>
                    ))}
                    <div className="koma-num" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                      <span>Taxa de serviço KÔMA</span>
                      <strong style={{ color: 'var(--koma-accent-text)' }}>R$ 0,00</strong>
                    </div>
                    <div className="koma-num" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22 }}>
                      <strong>Total ({modality})</strong>
                      <strong>R$ {(totalCents / 100).toFixed(2)}</strong>
                    </div>
                    <button type="button" className="koma-btn" disabled={checkoutLock} onClick={handleSimulateCheckout}>
                      <CheckCircle2 size={16} /> Finalizar Pedido (Simulado)
                    </button>
                  </>
                )}
              </div>

              {lastOrder && (
                <div className="koma-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <strong>Último pedido #{lastOrder.code}</strong>
                    <div style={{ fontSize: 13, color: 'var(--koma-text-muted)' }}>Status operacional: {lastOrder.status}</div>
                  </div>
                  <button type="button" className="koma-btn-secondary" onClick={() => setTab('inicio')}>
                    <RotateCcw size={15} /> Pedir novamente
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* Perfil Tab */}
      {tab === 'perfil' && (
        <section style={{ display: 'grid', gap: 14 }}>
          <div className="koma-card" style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ShieldCheck size={20} color="var(--koma-action-bg)" />
              <h2 style={{ margin: 0 }}>Perfil Gastronômico</h2>
            </div>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--koma-text-muted)' }}>
              Gastos e informações financeiras permanecem privados por padrão (LGPD).
            </p>
            <div>
              <h3 style={{ fontSize: 15, marginBottom: 8 }}>4 Pratos Favoritos</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                {['/images/smash-duplo.jpg', '/images/burger-hero.jpg', '/images/porcao-fritas.jpg', '/images/drink-combo.jpg'].map((src, idx) => (
                  <img key={idx} src={src} alt={`Favorito ${idx + 1}`} style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: 10, display: 'block' }} />
                ))}
              </div>
            </div>
            <div className="koma-num" style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--koma-accent-text)', fontSize: 14 }}>
              <Sparkles size={16} /> Quero Provar: {savedIds.length} · DNA: Burgers 52% · Regional 28% · Cafés 20%
            </div>
          </div>

          <div className="koma-card" style={{ display: 'grid', gap: 10 }}>
            <h3 style={{ margin: 0, fontSize: 16 }}>Aparência</h3>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--koma-text-muted)' }}>
              Por padrão, o KÔMA acompanha o tema do seu aparelho.
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className={themePref === 'system' ? 'koma-btn' : 'koma-btn-secondary'} onClick={() => handleThemeSelect('system')}>
                <Monitor size={15} /> Sistema
              </button>
              <button type="button" className={themePref === 'light' ? 'koma-btn' : 'koma-btn-secondary'} onClick={() => handleThemeSelect('light')}>
                <Sun size={15} /> Claro
              </button>
              <button type="button" className={themePref === 'dark' ? 'koma-btn' : 'koma-btn-secondary'} onClick={() => handleThemeSelect('dark')}>
                <Moon size={15} /> Escuro
              </button>
            </div>
          </div>

          <div className="koma-card" style={{ display: 'grid', gap: 8 }}>
            <span className="koma-badge" style={{ width: 'fit-content' }}>KÔMA Clube</span>
            <h3 style={{ margin: 0 }}>R$ {(KOMA_CLUBE_PLANS.monthlyCents / 100).toFixed(2)}/mês ou R$ {(KOMA_CLUBE_PLANS.annualCents / 100).toFixed(2)}/ano</h3>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--koma-text-secondary)' }}>
              Benefícios financiados pelos restaurantes parceiros. Sem cobrança antes da homologação C11.
            </p>
          </div>
        </section>
      )}

      {process.env.NODE_ENV !== 'production' && (
        <p style={{ marginTop: 24, textAlign: 'center', fontSize: 11, color: 'var(--koma-text-muted)' }}>
          Ambiente de demonstração · dados sintéticos locais
        </p>
      )}

      {tab !== 'pedidos' && (
        <FloatingCart
          totalCount={totalCount}
          totalCents={totalCents}
          pulseKey={cartPulseKey}
          onOpenCart={() => {
            setSelectedRest(null);
            setTab('pedidos');
          }}
        />
      )}

      {activeDish && (
        <DishDetail
          item={activeDish.item}
          restaurantName={activeDish.restName}
          onClose={closeDishAndRestoreScroll}
          onAdd={(payload) => addConfiguredDish(payload, activeDish.restName, activeDish.item.id)}
        />
      )}

      <KomaTabBarWeb items={tabItems} activeId={tab} onSelect={(id) => { setSelectedRest(null); setTab(id as ConsumerTab); }} />
    </main>
  );
}
