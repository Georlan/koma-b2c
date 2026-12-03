'use client';

import { useState } from 'react';
import {
  ArrowLeft, Bookmark, BookOpen, CheckCircle2, Compass, Home, MapPin,
  Minus, Plus, Search, ShieldCheck, ShoppingBag, Sparkles, Star, Store, User, Volume2
} from 'lucide-react';
import { KOMA_CLUBE_PLANS, SYNTHETIC_RESTAURANTS, type PrototypeRestaurant } from '@koma-b2c/domain';

type Tab = 'inicio' | 'explorar' | 'registrar' | 'pedidos' | 'perfil' | 'gestor';

interface CartItem {
  id: string;
  name: string;
  priceCents: number;
  restName: string;
  qty: number;
}

export default function PrototypeAppPage() {
  const [tab, setTab] = useState<Tab>('inicio');
  const [selectedRest, setSelectedRest] = useState<PrototypeRestaurant | null>(null);
  const [cityFilter, setCityFilter] = useState<string>('Todas');
  const [priceFilter, setPriceFilter] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedIds, setSavedIds] = useState<string[]>(['rest-01']);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [modality, setModality] = useState<'delivery' | 'retirada' | 'presencial'>('delivery');
  const [orderStatus, setOrderStatus] = useState<'aguardando' | 'em_preparo' | 'pronto'>('aguardando');
  const [lastOrderCode, setLastOrderCode] = useState<string>('1042');
  const [diaryNote, setDiaryNote] = useState('');
  const [diaryLogs, setDiaryLogs] = useState<string[]>([
    'Brasa do Vale Burger — Smash Duplo da Casa · Verificado por pedido · 5,0',
  ]);

  const filteredRestaurants = SYNTHETIC_RESTAURANTS.filter((r) => {
    const matchCity = cityFilter === 'Todas' || r.city === cityFilter;
    const matchPrice = priceFilter === 'Todos' || r.priceTier === priceFilter;
    const matchSearch =
      !searchQuery.trim() ||
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCity && matchPrice && matchSearch;
  });

  function addToCart(item: { id: string; name: string; priceCents: number }, restName: string) {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) {
        return prev.map((c) => (c.id === item.id ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { ...item, restName, qty: 1 }];
    });
  }

  function updateQty(id: string, delta: number) {
    setCart((prev) =>
      prev
        .map((c) => (c.id === id ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  }

  function toggleSaved(id: string) {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  const totalCents = cart.reduce((acc, item) => acc + item.priceCents * item.qty, 0);
  const totalCount = cart.reduce((acc, item) => acc + item.qty, 0);

  return (
    <main className="koma-container" style={{ paddingBottom: 104 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
        <div>
          <span className="koma-badge">Protótipo Interativo · Dados Sintéticos</span>
          <h1 style={{ fontSize: 26, margin: '8px 0 0' }}>Descubra o melhor da sua cidade</h1>
        </div>
        <button type="button" className="koma-btn-secondary" onClick={() => { setSelectedRest(null); setTab('gestor'); }}>
          <Store size={16} /> Gestor B2C (Fluxo B)
        </button>
      </div>

      {tab === 'inicio' && selectedRest && (
        <section className="koma-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ position: 'relative', aspectRatio: '16 / 7', background: 'var(--koma-surface-raised)' }}>
            <img src={selectedRest.heroImageUrl} alt={selectedRest.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            <button
              type="button"
              onClick={() => setSelectedRest(null)}
              aria-label="Voltar para lista de restaurantes"
              className="koma-btn-secondary"
              style={{ position: 'absolute', top: 12, left: 12, minHeight: 44 }}
            >
              <ArrowLeft size={16} /> Voltar
            </button>
          </div>
          <div style={{ padding: 20, display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <h2 style={{ margin: 0 }}>{selectedRest.name}</h2>
              <button type="button" className="koma-btn-secondary" onClick={() => toggleSaved(selectedRest.id)}>
                <Bookmark size={16} fill={savedIds.includes(selectedRest.id) ? 'currentColor' : 'none'} />
                {savedIds.includes(selectedRest.id) ? 'Salvo em Quero Provar' : 'Quero Provar'}
              </button>
            </div>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--koma-text-muted)' }}>
              {selectedRest.category} · {selectedRest.city} · {selectedRest.priceTier}
              {selectedRest.verifiedRating ? ` · Nota verificada ${selectedRest.verifiedRating}` : ''}
            </p>
            {selectedRest.menu.length > 0 ? (
              <div style={{ display: 'grid', gap: 10 }}>
                {selectedRest.menu.map((item) => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: 12, borderRadius: 12, background: 'var(--koma-surface-raised)' }}>
                    <div>
                      <div style={{ fontWeight: 700 }}>{item.name}</div>
                      <div style={{ fontSize: 13, color: 'var(--koma-text-muted)', marginTop: 2 }}>{item.description}</div>
                      <div className="koma-num" style={{ fontSize: 13, marginTop: 4, color: 'var(--koma-accent-text)', fontWeight: 600 }}>
                        R$ {(item.priceCents / 100).toFixed(2)}
                        {item.clubPriceCents ? ` · Clube R$ ${(item.clubPriceCents / 100).toFixed(2)}` : ''}
                      </div>
                    </div>
                    <button type="button" className="koma-btn" onClick={() => addToCart(item, selectedRest.name)}>
                      Adicionar
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--koma-text-muted)' }}>Estabelecimento catalogado para diário e avaliações (sem cardápio de pedidos online).</p>
            )}
          </div>
        </section>
      )}

      {tab === 'inicio' && !selectedRest && (
        <section style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {['Todas', 'Limoeiro do Norte', 'Russas'].map((c) => (
              <button key={c} type="button" onClick={() => setCityFilter(c)} className={cityFilter === c ? 'koma-btn' : 'koma-btn-secondary'}>
                <MapPin size={14} /> {c}
              </button>
            ))}
          </div>

          <div className="koma-grid">
            {filteredRestaurants.map((r) => (
              <article key={r.id} className="koma-card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <div style={{ position: 'relative', height: 184, flexShrink: 0, background: 'var(--koma-surface-raised)' }}>
                  <img src={r.heroImageUrl} alt={r.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  <button
                    type="button"
                    aria-label={`Salvar ${r.name} em Quero Provar`}
                    onClick={() => toggleSaved(r.id)}
                    style={{
                      position: 'absolute', top: 10, right: 10, width: 44, height: 44, borderRadius: 999,
                      border: '1px solid var(--koma-border-default)', background: 'var(--koma-surface-panel)',
                      color: savedIds.includes(r.id) ? 'var(--koma-action-bg)' : 'var(--koma-text-primary)',
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                    }}
                  >
                    <Bookmark size={17} fill={savedIds.includes(r.id) ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <div style={{ padding: 16, display: 'grid', gap: 10, flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <strong style={{ fontSize: 17 }}>{r.name}</strong>
                    <span className="koma-badge">{r.isPartner ? (r.usesKomaPdv ? 'PDV Integrado' : 'Parceiro Local') : 'Catalogado'}</span>
                  </div>
                  <div className="koma-num" style={{ fontSize: 13, color: 'var(--koma-text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span>{r.category} · {r.city} · {r.priceTier}</span>
                    {r.verifiedRating && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: 'var(--koma-accent-text)', fontWeight: 700 }}>
                        <Star size={13} fill="currentColor" /> {r.verifiedRating} ({r.verifiedCount})
                      </span>
                    )}
                  </div>
                  {r.clubOfferLabel && (
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--koma-accent-text)', background: 'var(--koma-accent-soft)', padding: '6px 10px', borderRadius: 8 }}>
                      {r.clubOfferLabel}
                    </div>
                  )}
                  <button type="button" className="koma-btn-secondary" style={{ width: '100%', marginTop: 'auto' }} onClick={() => setSelectedRest(r)}>
                    {r.menu.length > 0 ? 'Ver cardápio e pedir' : 'Ver detalhes'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {tab === 'explorar' && (
        <section style={{ display: 'grid', gap: 14 }}>
          <div className="koma-card" style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Search size={18} color="var(--koma-action-bg)" />
              <input
                className="koma-input"
                aria-label="Buscar restaurante ou categoria"
                placeholder="Buscar restaurante, categoria ou prato..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['Todos', '$', '$$'].map((p) => (
                <button key={p} type="button" onClick={() => setPriceFilter(p)} className={priceFilter === p ? 'koma-btn' : 'koma-btn-secondary'}>
                  Faixa {p}
                </button>
              ))}
            </div>
          </div>
          <div className="koma-card">
            <h3>Lista Quero Provar (<span className="koma-num">{savedIds.length}</span>)</h3>
            <p style={{ color: 'var(--koma-text-secondary)', fontSize: 14, marginBottom: 0 }}>
              {SYNTHETIC_RESTAURANTS.filter((r) => savedIds.includes(r.id)).map((r) => r.name).join(' · ') || 'Nenhum restaurante salvo ainda.'}
            </p>
          </div>
          <div className="koma-card">
            <h3>KÔMA Clube (Demonstração)</h3>
            <p className="koma-num" style={{ color: 'var(--koma-text-secondary)', fontSize: 14, marginBottom: 0 }}>
              Mensal: <strong>R$ {(KOMA_CLUBE_PLANS.monthlyCents / 100).toFixed(2)}</strong> · Anual: <strong>R$ {(KOMA_CLUBE_PLANS.annualCents / 100).toFixed(2)}</strong>.
              Benefícios financiados pelos parceiros.
            </p>
          </div>
        </section>
      )}

      {tab === 'registrar' && (
        <section className="koma-card" style={{ display: 'grid', gap: 12 }}>
          <h2>Diário Gastronômico</h2>
          <input
            className="koma-input"
            aria-label="Registrar experiência"
            placeholder="Ex.: Cantina do Sertão — Baião de Dois (Não parceiro)"
            value={diaryNote}
            onChange={(e) => setDiaryNote(e.target.value)}
          />
          <button
            type="button"
            className="koma-btn"
            onClick={() => {
              if (!diaryNote.trim()) return;
              setDiaryLogs((prev) => [`${diaryNote.trim()} · Registro pessoal (fora do ranking oficial)`, ...prev]);
              setDiaryNote('');
            }}
          >
            Salvar Experiência
          </button>
          <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--koma-text-secondary)', fontSize: 14, lineHeight: 1.7 }}>
            {diaryLogs.map((log, i) => <li key={i}>{log}</li>)}
          </ul>
        </section>
      )}

      {tab === 'pedidos' && (
        <section className="koma-card" style={{ display: 'grid', gap: 14 }}>
          <h2>Sacola e Checkout Simulado</h2>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {(['delivery', 'retirada', 'presencial'] as const).map((m) => (
              <button key={m} type="button" onClick={() => setModality(m)} className={modality === m ? 'koma-btn' : 'koma-btn-secondary'}>
                {m.toUpperCase()}
              </button>
            ))}
          </div>
          {cart.length === 0 ? (
            <p style={{ color: 'var(--koma-text-muted)', margin: 0 }}>
              Sacola vazia. Adicione pratos na aba Início ou acompanhe o pedido simulado #{lastOrderCode} no Gestor B2C.
            </p>
          ) : (
            <>
              {cart.map((c) => (
                <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: 10, borderRadius: 12, background: 'var(--koma-surface-raised)' }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{c.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--koma-text-muted)' }}>{c.restName}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button type="button" className="koma-btn-secondary" style={{ width: 44, padding: 0 }} aria-label={`Diminuir ${c.name}`} onClick={() => updateQty(c.id, -1)}><Minus size={14} /></button>
                    <strong className="koma-num">{c.qty}</strong>
                    <button type="button" className="koma-btn-secondary" style={{ width: 44, padding: 0 }} aria-label={`Aumentar ${c.name}`} onClick={() => updateQty(c.id, 1)}><Plus size={14} /></button>
                    <strong className="koma-num" style={{ minWidth: 72, textAlign: 'right' }}>R$ {((c.priceCents * c.qty) / 100).toFixed(2)}</strong>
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
                  setOrderStatus('aguardando');
                  setCart([]);
                  setTab('gestor');
                }}
              >
                <CheckCircle2 size={16} /> Confirmar Simulação (Sem Pagamento Real)
              </button>
            </>
          )}
        </section>
      )}

      {tab === 'perfil' && (
        <section className="koma-card" style={{ display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShieldCheck size={20} color="var(--koma-action-bg)" />
            <h2 style={{ margin: 0 }}>Perfil Gastronômico Público</h2>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--koma-text-muted)' }}>
            Gastos e informações financeiras permanecem privados por padrão (LGPD).
          </p>
          <div>
            <h3 style={{ fontSize: 15, marginBottom: 8 }}>4 Favoritos</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
              {['/images/smash-duplo.jpg', '/images/burger-hero.jpg', '/images/porcao-fritas.jpg', '/images/drink-combo.jpg'].map((src, idx) => (
                <img key={idx} src={src} alt={`Favorito ${idx + 1}`} style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: 10, display: 'block' }} />
              ))}
            </div>
          </div>
          <div className="koma-num" style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--koma-accent-text)', fontSize: 14 }}>
            <Sparkles size={16} /> Quero Provar: {savedIds.length} · DNA gastronômico básico em formação
          </div>
        </section>
      )}

      {tab === 'gestor' && (
        <section className="koma-card" style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <h2 style={{ margin: 0 }}>Gestor de Pedidos B2C (Fluxo B)</h2>
            <span className="koma-badge"><Volume2 size={12} /> Alerta sonoro ativo</span>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--koma-text-muted)' }}>
            Painel exclusivo de marketplace sem frente de caixa, mesas, KDS ou fiscal (anti-canibalização C5.02).
          </p>
          <div className="koma-num" style={{ padding: 14, borderRadius: 12, background: 'var(--koma-surface-raised)' }}>
            <strong>Pedido Sintético #{lastOrderCode}</strong> · Origem: <code>MARKETPLACE_DISCOVERY</code> · Status: <strong>{orderStatus}</strong>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="koma-btn" onClick={() => setOrderStatus('em_preparo')}>Aceitar e Preparar</button>
            <button type="button" className="koma-btn-secondary" onClick={() => setOrderStatus('pronto')}>Marcar Pronto</button>
          </div>
        </section>
      )}

      <nav aria-label="Navegação do aplicativo" style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: 'var(--koma-surface-panel)', borderTop: '1px solid var(--koma-border-default)', display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4, padding: '8px 6px', zIndex: 20 }}>
        <button type="button" className={tab === 'inicio' ? 'koma-btn' : 'koma-btn-secondary'} style={{ flexDirection: 'column', gap: 2, padding: '6px 2px', fontSize: 11 }} onClick={() => { setSelectedRest(null); setTab('inicio'); }}><Home size={15} /><span>Início</span></button>
        <button type="button" className={tab === 'explorar' ? 'koma-btn' : 'koma-btn-secondary'} style={{ flexDirection: 'column', gap: 2, padding: '6px 2px', fontSize: 11 }} onClick={() => setTab('explorar')}><Compass size={15} /><span>Explorar</span></button>
        <button type="button" className={tab === 'registrar' ? 'koma-btn' : 'koma-btn-secondary'} style={{ flexDirection: 'column', gap: 2, padding: '6px 2px', fontSize: 11 }} onClick={() => setTab('registrar')}><BookOpen size={15} /><span>Registrar</span></button>
        <button type="button" className={tab === 'pedidos' ? 'koma-btn' : 'koma-btn-secondary'} style={{ flexDirection: 'column', gap: 2, padding: '6px 2px', fontSize: 11 }} onClick={() => setTab('pedidos')}><ShoppingBag size={15} /><span>Pedidos ({totalCount})</span></button>
        <button type="button" className={tab === 'perfil' ? 'koma-btn' : 'koma-btn-secondary'} style={{ flexDirection: 'column', gap: 2, padding: '6px 2px', fontSize: 11 }} onClick={() => setTab('perfil')}><User size={15} /><span>Perfil</span></button>
      </nav>
    </main>
  );
}
