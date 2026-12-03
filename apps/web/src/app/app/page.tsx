'use client';

import { useState } from 'react';
import {
  Bookmark, BookOpen, CheckCircle2, Compass, Home, MapPin, Search,
  ShoppingBag, Sparkles, Star, Store, User, Volume2, ShieldCheck
} from 'lucide-react';
import { KOMA_CLUBE_PLANS, SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';

type Tab = 'inicio' | 'explorar' | 'registrar' | 'pedidos' | 'perfil' | 'gestor';

export default function PrototypeAppPage() {
  const [tab, setTab] = useState<Tab>('inicio');
  const [cityFilter, setCityFilter] = useState<string>('Todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedIds, setSavedIds] = useState<string[]>(['rest-01']);
  const [cart, setCart] = useState<{ id: string; name: string; priceCents: number; restName: string; qty: number }[]>([]);
  const [modality, setModality] = useState<'delivery' | 'retirada' | 'presencial'>('delivery');
  const [orderStatus, setOrderStatus] = useState<'aguardando' | 'em_preparo' | 'pronto'>('aguardando');
  const [diaryNote, setDiaryNote] = useState('');
  const [diaryLogs, setDiaryLogs] = useState<string[]>([
    'Brasa do Vale Burger — Smash Duplo da Casa · Verificado por pedido · 5/5',
  ]);
  const [checkoutDone, setCheckoutDone] = useState(false);

  const filteredRestaurants = SYNTHETIC_RESTAURANTS.filter((r) => {
    const matchCity = cityFilter === 'Todas' || r.city === cityFilter;
    const matchSearch =
      !searchQuery.trim() ||
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCity && matchSearch;
  });

  function addToCart(item: { id: string; name: string; priceCents: number }, restName: string) {
    setCheckoutDone(false);
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) {
        return prev.map((c) => (c.id === item.id ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { ...item, restName, qty: 1 }];
    });
  }

  function toggleSaved(id: string) {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  const totalCents = cart.reduce((acc, item) => acc + item.priceCents * item.qty, 0);
  const totalCount = cart.reduce((acc, item) => acc + item.qty, 0);

  return (
    <main className="koma-container" style={{ paddingBottom: 96 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
        <div>
          <span className="koma-badge">KÔMA Local · Protótipo Editorial (Dados Sintéticos)</span>
          <h1 style={{ fontSize: 26, margin: '8px 0 0' }}>Descubra o melhor da sua cidade</h1>
        </div>
        <button type="button" className="koma-btn-secondary" onClick={() => setTab('gestor')}>
          <Store size={16} /> Gestor B2C (Fluxo B)
        </button>
      </header>

      {tab === 'inicio' && (
        <section style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {['Todas', 'Limoeiro do Norte', 'Russas'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCityFilter(c)}
                className={cityFilter === c ? 'koma-btn' : 'koma-btn-secondary'}
                style={{ padding: '8px 14px', fontSize: 13 }}
              >
                <MapPin size={14} /> {c}
              </button>
            ))}
          </div>

          <div className="koma-grid">
            {filteredRestaurants.map((r) => (
              <article key={r.id} className="koma-card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <div style={{ position: 'relative', height: 160, background: 'var(--koma-surface-raised)' }}>
                  <img
                    src={r.heroImageUrl}
                    alt={r.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                  <button
                    type="button"
                    aria-label="Salvar em Quero Provar"
                    onClick={() => toggleSaved(r.id)}
                    style={{
                      position: 'absolute', top: 10, right: 10, borderRadius: 999,
                      border: '1px solid var(--koma-border-default)', background: 'rgba(10,13,12,0.82)',
                      color: savedIds.includes(r.id) ? '#05c49d' : '#ffffff', padding: 8, cursor: 'pointer',
                    }}
                  >
                    <Bookmark size={16} fill={savedIds.includes(r.id) ? '#05c49d' : 'none'} />
                  </button>
                </div>

                <div style={{ padding: 16, display: 'grid', gap: 8, flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <strong style={{ fontSize: 17 }}>{r.name}</strong>
                    <span className="koma-badge">
                      {r.isPartner ? (r.usesKomaPdv ? 'PDV Integrado' : 'Parceiro Local') : 'Catalogado'}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--koma-text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span>{r.category} · {r.city} · {r.priceTier}</span>
                    {r.verifiedRating && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: '#05c49d', fontWeight: 600 }}>
                        <Star size={13} fill="#05c49d" /> {r.verifiedRating} ({r.verifiedCount})
                      </span>
                    )}
                  </div>
                  {r.clubOfferLabel && (
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--koma-accent-text)', background: 'var(--koma-surface-raised)', padding: '6px 10px', borderRadius: 8 }}>
                      {r.clubOfferLabel}
                    </div>
                  )}

                  {r.menu.length > 0 ? (
                    <div style={{ display: 'grid', gap: 8, marginTop: 6 }}>
                      {r.menu.map((item) => (
                        <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: 10, borderRadius: 10, background: 'var(--koma-surface-raised)' }}>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 14 }}>{item.name}</div>
                            <div style={{ fontSize: 12, color: 'var(--koma-text-muted)' }}>
                              R$ {(item.priceCents / 100).toFixed(2)}
                              {item.clubPriceCents ? ` · Clube R$ ${(item.clubPriceCents / 100).toFixed(2)}` : ''}
                            </div>
                          </div>
                          <button type="button" className="koma-btn" style={{ padding: '7px 12px', fontSize: 12 }} onClick={() => addToCart(item, r.name)}>
                            Pedir
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={{ fontSize: 12, color: 'var(--koma-text-muted)', margin: '6px 0 0' }}>
                      Estabelecimento catalogado para avaliações e diário (ainda sem pedidos online).
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {tab === 'explorar' && (
        <section style={{ display: 'grid', gap: 14 }}>
          <div className="koma-card" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Search size={18} color="#05c49d" />
            <input
              className="koma-input"
              style={{ border: 'none', padding: 4 }}
              placeholder="Buscar restaurante, categoria ou prato..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="koma-card">
            <h3>Lista Quero Provar ({savedIds.length})</h3>
            <p style={{ color: 'var(--koma-text-secondary)', fontSize: 14 }}>
              {SYNTHETIC_RESTAURANTS.filter((r) => savedIds.includes(r.id)).map((r) => r.name).join(' · ') || 'Nenhum salvo ainda.'}
            </p>
          </div>
          <div className="koma-card">
            <h3>KÔMA Clube (Demonstração)</h3>
            <p style={{ color: 'var(--koma-text-secondary)', fontSize: 14 }}>
              Mensal: <strong>R$ {(KOMA_CLUBE_PLANS.monthlyCents / 100).toFixed(2)}</strong> · Anual: <strong>R$ {(KOMA_CLUBE_PLANS.annualCents / 100).toFixed(2)}</strong>.
              Benefícios financiados pelos parceiros; cobrança bloqueada até homologação C11.
            </p>
          </div>
        </section>
      )}

      {tab === 'registrar' && (
        <section className="koma-card" style={{ display: 'grid', gap: 12 }}>
          <h2>Diário Gastronômico</h2>
          <input
            className="koma-input"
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
          <h2>Sacola &amp; Checkout Simulado</h2>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {(['delivery', 'retirada', 'presencial'] as const).map((m) => (
              <button key={m} type="button" onClick={() => setModality(m)} className={modality === m ? 'koma-btn' : 'koma-btn-secondary'} style={{ padding: '8px 12px', fontSize: 12 }}>
                {m.toUpperCase()}
              </button>
            ))}
          </div>
          {cart.length === 0 ? (
            <p style={{ color: 'var(--koma-text-muted)' }}>
              {checkoutDone ? 'Pedido simulado enviado ao Gestor B2C (nenhum pagamento real foi realizado).' : 'Sua sacola está vazia.'}
            </p>
          ) : (
            <>
              {cart.map((c) => (
                <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>{c.qty}x {c.name} ({c.restName})</span>
                  <strong>R$ {((c.priceCents * c.qty) / 100).toFixed(2)}</strong>
                </div>
              ))}
              <hr style={{ borderColor: 'var(--koma-border-default)', width: '100%' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                <span>Taxa de serviço KÔMA</span>
                <strong style={{ color: 'var(--koma-accent-text)' }}>R$ 0,00</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18 }}>
                <strong>Total ({modality})</strong>
                <strong>R$ {(totalCents / 100).toFixed(2)}</strong>
              </div>
              <button type="button" className="koma-btn" onClick={() => { setCart([]); setCheckoutDone(true); setTab('gestor'); }}>
                <CheckCircle2 size={16} /> Confirmar Simulação (Sem Pagamento Real)
              </button>
            </>
          )}
        </section>
      )}

      {tab === 'perfil' && (
        <section className="koma-card" style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShieldCheck size={20} color="#05c49d" />
            <h2 style={{ margin: 0 }}>Perfil Público (Gastos Privados)</h2>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--koma-text-muted)' }}>
            Informações financeiras e gastos permanecem privados por padrão (LGPD).
          </p>
          <div style={{ padding: 12, borderRadius: 10, background: 'var(--koma-surface-raised)' }}>
            <strong>4 Favoritos:</strong> Smash Duplo da Casa · Marmita M Frango · Café Coado · Pizza Marguerita
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--koma-accent-text)', fontSize: 14 }}>
            <Sparkles size={16} /> Quero Provar: {savedIds.length} · DNA gastronômico básico em formação
          </div>
        </section>
      )}

      {tab === 'gestor' && (
        <section className="koma-card" style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <h2 style={{ margin: 0 }}>Gestor de Pedidos B2C (Sem PDV — Fluxo B)</h2>
            <span className="koma-badge"><Volume2 size={12} /> Alerta sonoro ativo</span>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--koma-text-muted)' }}>
            Painel exclusivo de marketplace: sem frente de caixa, mesas, KDS ou fiscal (proteção anti-canibalização C5.02).
          </p>
          <div style={{ padding: 14, borderRadius: 12, background: 'var(--koma-surface-raised)' }}>
            <strong>Pedido Sintético #1042</strong> · Origem: <code>MARKETPLACE_DISCOVERY</code> · Status: <strong>{orderStatus}</strong>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="koma-btn" onClick={() => setOrderStatus('em_preparo')}>Aceitar e Preparar</button>
            <button type="button" className="koma-btn-secondary" onClick={() => setOrderStatus('pronto')}>Marcar Pronto</button>
          </div>
        </section>
      )}

      <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: 'var(--koma-surface-panel)', borderTop: '1px solid var(--koma-border-default)', display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4, padding: '8px 6px', zIndex: 20 }}>
        <button type="button" className={tab === 'inicio' ? 'koma-btn' : 'koma-btn-secondary'} style={{ flexDirection: 'column', gap: 2, padding: '6px 2px', fontSize: 11 }} onClick={() => setTab('inicio')}><Home size={15} /><span>Início</span></button>
        <button type="button" className={tab === 'explorar' ? 'koma-btn' : 'koma-btn-secondary'} style={{ flexDirection: 'column', gap: 2, padding: '6px 2px', fontSize: 11 }} onClick={() => setTab('explorar')}><Compass size={15} /><span>Explorar</span></button>
        <button type="button" className={tab === 'registrar' ? 'koma-btn' : 'koma-btn-secondary'} style={{ flexDirection: 'column', gap: 2, padding: '6px 2px', fontSize: 11 }} onClick={() => setTab('registrar')}><BookOpen size={15} /><span>Registrar</span></button>
        <button type="button" className={tab === 'pedidos' ? 'koma-btn' : 'koma-btn-secondary'} style={{ flexDirection: 'column', gap: 2, padding: '6px 2px', fontSize: 11 }} onClick={() => setTab('pedidos')}><ShoppingBag size={15} /><span>Pedidos ({totalCount})</span></button>
        <button type="button" className={tab === 'perfil' ? 'koma-btn' : 'koma-btn-secondary'} style={{ flexDirection: 'column', gap: 2, padding: '6px 2px', fontSize: 11 }} onClick={() => setTab('perfil')}><User size={15} /><span>Perfil</span></button>
      </nav>
    </main>
  );
}
