'use client';

import { useEffect, useState } from 'react';
import {
  ArrowLeft, Bell, Bookmark, BookOpen, CheckCircle2, Clock, Coffee, Compass, Flame, Home,
  MapPin, Minus, Moon, Monitor, Plus, QrCode, RotateCcw, Search, ShieldCheck, ShoppingBag,
  Sparkles, Star, Sun, User, Utensils, UtensilsCrossed
} from 'lucide-react';
import {
  CATEGORIES, KOMA_CLUBE_PLANS, SYNTHETIC_RESTAURANTS,
  type PrototypeMenuItem, type PrototypeRestaurant
} from '@koma-b2c/domain';
import { HeroBanner } from '@/components/ds/HeroBanner';
import { DishDetailSheet } from '@/components/ds/DishDetailSheet';
import { KomaTabBarWeb, type KomaTabItem } from '@/components/ds/KomaTabBarWeb';
import { applyThemePreference, type ThemePreference } from '@/components/ThemeSync';

type ConsumerTab = 'inicio' | 'explorar' | 'registrar' | 'pedidos' | 'perfil';

interface CartItem {
  id: string;
  name: string;
  unitPriceCents: number;
  restName: string;
  qty: number;
  summary?: string;
}

const CATEGORY_ICONS: Record<string, typeof Utensils> = {
  Todas: UtensilsCrossed,
  Hamburgueria: Flame,
  Marmitaria: Utensils,
  Regional: MapPin,
  Cafeteria: Coffee,
};

export default function ConsumerAppPage() {
  const [tab, setTab] = useState<ConsumerTab>('inicio');
  const [selectedRest, setSelectedRest] = useState<PrototypeRestaurant | null>(null);
  const [activeDish, setActiveDish] = useState<{ item: PrototypeMenuItem; restName: string } | null>(null);
  const [cityFilter, setCityFilter] = useState<string>('Limoeiro do Norte');
  const [categoryFilter, setCategoryFilter] = useState<string>('Todas');
  const [priceFilter, setPriceFilter] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedIds, setSavedIds] = useState<string[]>(['rest-01']);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [modality, setModality] = useState<'delivery' | 'retirada' | 'presencial'>('delivery');
  const [lastOrderCode, setLastOrderCode] = useState<string>('1042');
  const [lastOrderStatus, setLastOrderStatus] = useState<string>('aguardando confirmação');
  const [diaryNote, setDiaryNote] = useState('');
  const [diaryLogs, setDiaryLogs] = useState<string[]>([
    'Brasa do Vale Burger — Smash Duplo da Casa · Verificado por pedido · 5,0',
  ]);
  const [toastMsg, setToastMsg] = useState<string>('');
  const [themePref, setThemePref] = useState<ThemePreference>('system');

  useEffect(() => {
    const saved = (localStorage.getItem('koma-theme-pref') as ThemePreference | null) || 'system';
    setThemePref(saved);
  }, []);

  function showToast(msg: string) {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2600);
  }

  function handleThemeSelect(pref: ThemePreference) {
    setThemePref(pref);
    applyThemePreference(pref);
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
    r.menu.map((item) => ({ item, rest: r }))
  );

  const recommendedRestaurants = SYNTHETIC_RESTAURANTS.filter((r) => r.verifiedRating && r.verifiedRating >= 4.8);

  function addConfiguredDish(
    payload: { id: string; name: string; unitPriceCents: number; qty: number; summary: string },
    restName: string,
  ) {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === payload.id);
      if (existing) {
        return prev.map((c) => (c.id === payload.id ? { ...c, qty: c.qty + payload.qty } : c));
      }
      return [...prev, { id: payload.id, name: payload.name, unitPriceCents: payload.unitPriceCents, qty: payload.qty, summary: payload.summary, restName }];
    });
    showToast(`${payload.qty}x ${payload.name} adicionado à sacola`);
  }

  function updateQty(id: string, delta: number) {
    setCart((prev) => prev.map((c) => (c.id === id ? { ...c, qty: c.qty + delta } : c)).filter((c) => c.qty > 0));
  }

  function toggleSaved(id: string) {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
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

  return (
    <main className="koma-container" style={{ paddingTop: 14, paddingBottom: 112 }}>
      {/* 1. Consumer Header: City Selector + Notifications */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, flex: 1 }}>
          <MapPin size={17} color="var(--koma-action-bg)" style={{ flexShrink: 0 }} />
          <select
            aria-label="Selecionar cidade"
            className="koma-input"
            style={{ width: 'auto', minWidth: 0, maxWidth: '100%', fontWeight: 700, padding: '8px 12px', fontSize: 14 }}
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
          >
            <option value="Todas">Todas as cidades</option>
            <option value="Limoeiro do Norte">Limoeiro do Norte — CE</option>
            <option value="Russas">Russas — CE</option>
          </select>
        </div>

        <button
          type="button"
          aria-label="Notificações"
          className="koma-btn-secondary"
          style={{ width: 44, padding: 0, flexShrink: 0 }}
          onClick={() => showToast('Nenhuma nova notificação no momento')}
        >
          <Bell size={18} />
        </button>
      </header>

      {toastMsg && (
        <div role="status" className="koma-card" style={{ marginBottom: 12, padding: '10px 14px', borderColor: 'var(--koma-action-bg)', color: 'var(--koma-accent-text)', fontWeight: 600, fontSize: 13 }}>
          {toastMsg}
        </div>
      )}

      {/* Storefront Detail Screen */}
      {tab === 'inicio' && selectedRest && (
        <section className="koma-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ position: 'relative', height: 210, background: 'var(--koma-surface-raised)' }}>
            <img src={selectedRest.heroImageUrl} alt={selectedRest.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            <button type="button" onClick={() => setSelectedRest(null)} aria-label="Voltar" className="koma-btn-secondary" style={{ position: 'absolute', top: 12, left: 12 }}>
              <ArrowLeft size={16} /> Voltar
            </button>
          </div>
          <div style={{ padding: 20, display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <h1 style={{ margin: 0, fontSize: 24 }}>{selectedRest.name}</h1>
              <button type="button" className="koma-btn-secondary" onClick={() => toggleSaved(selectedRest.id)}>
                <Bookmark size={16} fill={savedIds.includes(selectedRest.id) ? 'currentColor' : 'none'} />
                {savedIds.includes(selectedRest.id) ? 'Salvo em Quero Provar' : 'Quero Provar'}
              </button>
            </div>
            <div className="koma-num" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, fontSize: 13, color: 'var(--koma-text-muted)' }}>
              <span>{selectedRest.category} · {selectedRest.neighborhood}, {selectedRest.city}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Clock size={13} /> {selectedRest.hoursLabel}</span>
              <span>{selectedRest.modalities.join(' · ')}</span>
              {selectedRest.verifiedRating && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--koma-warm-accent)', fontWeight: 700 }}>
                  <Star size={13} fill="currentColor" /> {selectedRest.verifiedRating} ({selectedRest.verifiedCount} verificadas)
                </span>
              )}
            </div>
            {selectedRest.clubOfferLabel && (
              <div style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--koma-accent-soft)', color: 'var(--koma-accent-text)', fontWeight: 600, fontSize: 13 }}>
                {selectedRest.clubOfferLabel}
              </div>
            )}
            {selectedRest.menu.length > 0 ? (
              <div style={{ display: 'grid', gap: 10 }}>
                <h2 style={{ fontSize: 18, margin: '4px 0 0' }}>Cardápio</h2>
                {selectedRest.menu.map((item) => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: 12, borderRadius: 14, background: 'var(--koma-surface-raised)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      {item.imageUrl && (
                        <img src={item.imageUrl} alt={item.name} style={{ width: 64, height: 64, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
                      )}
                      <div>
                        <div style={{ fontWeight: 700 }}>{item.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--koma-text-muted)', marginTop: 2 }}>{item.description}</div>
                        <div className="koma-num" style={{ fontSize: 13, marginTop: 4, color: 'var(--koma-accent-text)', fontWeight: 700 }}>
                          R$ {(item.priceCents / 100).toFixed(2)}
                          {item.clubPriceCents ? ` · Clube R$ ${(item.clubPriceCents / 100).toFixed(2)}` : ''}
                        </div>
                      </div>
                    </div>
                    <button type="button" className="koma-btn" onClick={() => setActiveDish({ item, restName: selectedRest.name })}>
                      Escolher
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--koma-text-muted)', margin: 0 }}>Estabelecimento catalogado para avaliações e diário (sem pedidos online).</p>
            )}
          </div>
        </section>
      )}

      {/* Home Tab: Marketplace Protagonist Hierarchy */}
      {tab === 'inicio' && !selectedRest && (
        <section style={{ display: 'grid', gap: 14 }}>
          {/* 2. Search Bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--koma-surface-card)', border: '1px solid var(--koma-border-default)', borderRadius: 14, padding: '2px 12px' }}>
            <Search size={17} color="var(--koma-action-bg)" />
            <input
              className="koma-input"
              style={{ border: 'none', background: 'transparent', padding: '8px 4px', fontSize: 14 }}
              aria-label="Buscar pratos ou restaurantes"
              placeholder="Buscar pratos ou restaurantes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* 3. Compact Gastronomic Highlight */}
          <HeroBanner
            badge="Descoberta Local"
            title="Sabores da sua cidade"
            subtitle="Peça nos melhores locais sem taxa extra de serviço."
            ctaLabel="Explorar pratos"
            imageUrl="/images/smash-duplo.jpg"
            onAction={() => setTab('explorar')}
          />

          {/* 4. Categories with Visual Identity */}
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
            {CATEGORIES.map((cat) => {
              const CatIcon = CATEGORY_ICONS[cat.id] || Utensils;
              const active = categoryFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={active ? 'koma-btn' : 'koma-btn-secondary'}
                  style={{ flexShrink: 0, minHeight: 40, padding: '6px 12px', fontSize: 13 }}
                >
                  <CatIcon size={14} /> {cat.label}
                </button>
              );
            })}
          </div>

          {/* 5. Nearby Restaurants (Visible in First Fold on 360x800) */}
          <div style={{ display: 'grid', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: 19, margin: 0 }}>Restaurantes próximos</h2>
              <button type="button" className="koma-btn-secondary" style={{ minHeight: 34, padding: '4px 10px', fontSize: 12 }} onClick={() => setTab('explorar')}>
                Ver todos
              </button>
            </div>
            <div className="koma-grid">
              {filteredRestaurants.map((r) => (
                <article key={r.id} className="koma-card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ position: 'relative', height: 156, flexShrink: 0, background: 'var(--koma-surface-raised)' }}>
                    <img src={r.heroImageUrl} alt={r.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    <button
                      type="button"
                      aria-label={`Salvar ${r.name} em Quero Provar`}
                      onClick={() => toggleSaved(r.id)}
                      style={{
                        position: 'absolute', top: 10, right: 10, width: 44, height: 44, borderRadius: '50%',
                        border: '1px solid var(--koma-border-default)', background: 'var(--koma-surface-panel)',
                        color: savedIds.includes(r.id) ? 'var(--koma-action-bg)' : 'var(--koma-text-primary)',
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                      }}
                    >
                      <Bookmark size={17} fill={savedIds.includes(r.id) ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <div style={{ padding: 14, display: 'grid', gap: 8, flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <strong style={{ fontSize: 16 }}>{r.name}</strong>
                      {r.verifiedRating && (
                        <span className="koma-num" style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: 'var(--koma-warm-accent)', fontWeight: 700, fontSize: 13 }}>
                          <Star size={13} fill="currentColor" /> {r.verifiedRating}
                        </span>
                      )}
                    </div>
                    <div className="koma-num" style={{ fontSize: 12, color: 'var(--koma-text-muted)' }}>
                      {r.category} · {r.neighborhood} · {r.priceTier}
                    </div>
                    {r.clubOfferLabel && (
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--koma-accent-text)', background: 'var(--koma-accent-soft)', padding: '5px 9px', borderRadius: 8 }}>
                        {r.clubOfferLabel}
                      </div>
                    )}
                    <button type="button" className="koma-btn-secondary" style={{ width: '100%', marginTop: 'auto' }} onClick={() => setSelectedRest(r)}>
                      {r.menu.length > 0 ? 'Ver cardápio' : 'Ver detalhes'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* 6. Popular Dishes */}
          <div style={{ display: 'grid', gap: 10 }}>
            <h2 style={{ fontSize: 19, margin: 0 }}>Pratos populares</h2>
            <div className="koma-grid">
              {popularDishes.map(({ item, rest }) => (
                <div key={item.id} className="koma-card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12 }}>
                  {item.imageUrl && (
                    <img src={item.imageUrl} alt={item.name} style={{ width: 68, height: 68, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }} />
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{item.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--koma-text-muted)' }}>{rest.name}</div>
                    <div className="koma-num" style={{ fontSize: 13, fontWeight: 700, color: 'var(--koma-accent-text)', marginTop: 3 }}>
                      R$ {(item.priceCents / 100).toFixed(2)}
                    </div>
                  </div>
                  <button type="button" className="koma-btn" style={{ minHeight: 40, padding: '6px 14px' }} onClick={() => setActiveDish({ item, restName: rest.name })}>
                    Pedir
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 7. Recommendations */}
          <div style={{ display: 'grid', gap: 10 }}>
            <h2 style={{ fontSize: 19, margin: 0 }}>Recomendações da cidade</h2>
            <div className="koma-grid">
              {recommendedRestaurants.map((r) => (
                <div key={`rec-${r.id}`} className="koma-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: 14 }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{r.name}</div>
                    <div className="koma-num" style={{ fontSize: 12, color: 'var(--koma-text-muted)' }}>
                      {r.verifiedRating} estrelas · {r.verifiedCount} avaliações verificadas
                    </div>
                  </div>
                  <button type="button" className="koma-btn-secondary" onClick={() => setSelectedRest(r)}>Abrir</button>
                </div>
              ))}
            </div>
          </div>

          {/* 8. Complementary Clube Benefits Card (compact, non-blocking) */}
          <div className="koma-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, padding: 14, background: 'var(--koma-accent-soft)' }}>
            <div>
              <strong style={{ fontSize: 15 }}>Benefícios do KÔMA Clube</strong>
              <div className="koma-num" style={{ fontSize: 12, color: 'var(--koma-text-secondary)', marginTop: 2 }}>
                A partir de R$ {(KOMA_CLUBE_PLANS.monthlyCents / 100).toFixed(2)}/mês com vantagens em parceiros locais.
              </div>
            </div>
            <button type="button" className="koma-btn-secondary" onClick={() => setTab('perfil')}>
              Conhecer
            </button>
          </div>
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

      {/* Registrar Tab (Diário + Check-in de consumo por QR, sem gestão de campanhas) */}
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

      {/* Pedidos Tab */}
      {tab === 'pedidos' && (
        <section style={{ display: 'grid', gap: 14 }}>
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
                    <div>
                      <div style={{ fontWeight: 600 }}>{c.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--koma-text-muted)' }}>{c.restName}{c.summary ? ` · ${c.summary}` : ''}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button type="button" className="koma-btn-secondary" style={{ width: 44, padding: 0 }} aria-label={`Diminuir ${c.name}`} onClick={() => updateQty(c.id, -1)}><Minus size={14} /></button>
                      <strong className="koma-num">{c.qty}</strong>
                      <button type="button" className="koma-btn-secondary" style={{ width: 44, padding: 0 }} aria-label={`Aumentar ${c.name}`} onClick={() => updateQty(c.id, 1)}><Plus size={14} /></button>
                      <strong className="koma-num" style={{ minWidth: 72, textAlign: 'right' }}>R$ {((c.unitPriceCents * c.qty) / 100).toFixed(2)}</strong>
                    </div>
                  </div>
                ))}
                <div className="koma-num" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span>Taxa de serviço KÔMA</span>
                  <strong style={{ color: 'var(--koma-accent-text)' }}>R$ 0,00</strong>
                </div>
                <div className="koma-num" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18 }}>
                  <strong>Total ({modality})</strong>
                  <strong>R$ {(totalCents / 100).toFixed(2)}</strong>
                </div>
                <button
                  type="button"
                  className="koma-btn"
                  onClick={() => {
                    setLastOrderCode(String(Math.floor(1043 + Math.random() * 50)));
                    setLastOrderStatus('enviado ao restaurante (simulado)');
                    setCart([]);
                    showToast('Pedido simulado confirmado');
                  }}
                >
                  <CheckCircle2 size={16} /> Finalizar Pedido (Simulado)
                </button>
              </>
            )}
          </div>

          <div className="koma-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <strong>Último pedido #{lastOrderCode}</strong>
              <div style={{ fontSize: 13, color: 'var(--koma-text-muted)' }}>Status: {lastOrderStatus}</div>
            </div>
            <button type="button" className="koma-btn-secondary" onClick={() => setTab('inicio')}>
              <RotateCcw size={15} /> Pedir novamente
            </button>
          </div>
        </section>
      )}

      {/* Perfil Tab (inclui Configurações de Tema do Consumidor) */}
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

      {/* Discrete non-intrusive development indicator */}
      {process.env.NODE_ENV !== 'production' && (
        <p style={{ marginTop: 24, textAlign: 'center', fontSize: 11, color: 'var(--koma-text-muted)' }}>
          Ambiente de demonstração · dados sintéticos locais
        </p>
      )}

      {activeDish && (
        <DishDetailSheet
          item={activeDish.item}
          restaurantName={activeDish.restName}
          onClose={() => setActiveDish(null)}
          onAdd={(payload) => addConfiguredDish(payload, activeDish.restName)}
        />
      )}

      <KomaTabBarWeb items={tabItems} activeId={tab} onSelect={(id) => { setSelectedRest(null); setTab(id as ConsumerTab); }} />
    </main>
  );
}
