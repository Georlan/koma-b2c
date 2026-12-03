'use client';

import { useState } from 'react';
import { BookOpen, Compass, Home, ShoppingBag, User, CheckCircle2, Sparkles, Store } from 'lucide-react';
import { KOMA_CLUBE_PLANS, SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';

type Tab = 'inicio' | 'explorar' | 'registrar' | 'pedidos' | 'perfil' | 'gestor';

export default function PrototypeAppPage() {
  const [tab, setTab] = useState<Tab>('inicio');
  const [cart, setCart] = useState<{ id: string; name: string; priceCents: number; restName: string }[]>([]);
  const [orderStatus, setOrderStatus] = useState<'aguardando' | 'em_preparo' | 'pronto'>('aguardando');
  const [diaryNote, setDiaryNote] = useState('');
  const [diaryLogs, setDiaryLogs] = useState<string[]>([
    'Brasa do Vale Burger — Smash Duplo (Verificado por pedido · 5/5)',
  ]);

  const totalCents = cart.reduce((acc, item) => acc + item.priceCents, 0);

  return (
    <main className="koma-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
        <span className="koma-badge">Protótipo Navegável · Dados Sintéticos (C12.03)</span>
        <button type="button" className="koma-btn-secondary" onClick={() => setTab('gestor')}>
          <Store size={16} /> Abrir Gestor de Pedidos (Fluxo B)
        </button>
      </div>

      {tab === 'inicio' && (
        <section style={{ display: 'grid', gap: 14 }}>
          <h2>Restaurantes em Limoeiro do Norte &amp; Região</h2>
          {SYNTHETIC_RESTAURANTS.map((r) => (
            <div key={r.id} className="koma-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <strong>{r.name}</strong>
                <span className="koma-badge">
                  {r.isPartner ? (r.usesKomaPdv ? 'Parceiro KÔMA PDV' : 'Parceiro Local') : 'Catalogado (Não parceiro)'}
                </span>
              </div>
              <p style={{ margin: '6px 0', fontSize: 13, color: 'var(--koma-text-muted)' }}>
                {r.category} · {r.city} · {r.priceTier}
                {r.verifiedRating ? ` · Nota verificada ${r.verifiedRating} (${r.verifiedCount})` : ' · Sem pedidos verificados'}
              </p>
              {r.clubOfferLabel && <p style={{ fontSize: 13, color: 'var(--koma-accent-text)' }}>{r.clubOfferLabel}</p>}
              {r.menu.length > 0 && (
                <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
                  {r.menu.map((item) => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 10, borderRadius: 10, background: 'var(--koma-surface-raised)' }}>
                      <div>
                        <div style={{ fontWeight: 600 }}>{item.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--koma-text-muted)' }}>
                          Normal: R$ {(item.priceCents / 100).toFixed(2)}
                          {item.clubPriceCents ? ` · Clube: R$ ${(item.clubPriceCents / 100).toFixed(2)}` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="koma-btn"
                        style={{ padding: '8px 12px', fontSize: 13 }}
                        onClick={() => setCart((prev) => [...prev, { id: item.id, name: item.name, priceCents: item.priceCents, restName: r.name }])}
                      >
                        Adicionar
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {tab === 'explorar' && (
        <section className="koma-card">
          <h2>Explorar &amp; Mapa</h2>
          <p style={{ color: 'var(--koma-text-secondary)' }}>
            Filtros planejados: preço, categoria, aberto agora e lista Quero Provar. Em produção, mapa servido por MapLibre + Protomaps (R2).
          </p>
          <p style={{ fontSize: 13, color: 'var(--koma-accent-text)' }}>
            KÔMA Clube (Demonstração): R$ {(KOMA_CLUBE_PLANS.monthlyCents / 100).toFixed(2)}/mês ou R$ {(KOMA_CLUBE_PLANS.annualCents / 100).toFixed(2)}/ano — {KOMA_CLUBE_PLANS.discountNote}.
          </p>
        </section>
      )}

      {tab === 'registrar' && (
        <section className="koma-card" style={{ display: 'grid', gap: 12 }}>
          <h2>Registrar Experiência (Diário)</h2>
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
              setDiaryLogs((prev) => [`${diaryNote.trim()} (Avaliação pessoal · fora do ranking oficial)`, ...prev]);
              setDiaryNote('');
            }}
          >
            Salvar no Diário
          </button>
          <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--koma-text-secondary)', fontSize: 14 }}>
            {diaryLogs.map((log, i) => <li key={i}>{log}</li>)}
          </ul>
        </section>
      )}

      {tab === 'pedidos' && (
        <section className="koma-card" style={{ display: 'grid', gap: 12 }}>
          <h2>Carrinho &amp; Checkout Simulado</h2>
          {cart.length === 0 ? (
            <p style={{ color: 'var(--koma-text-muted)' }}>Nenhum item no carrinho. Adicione na aba Início.</p>
          ) : (
            <>
              {cart.map((c, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>{c.name} ({c.restName})</span>
                  <strong>R$ {(c.priceCents / 100).toFixed(2)}</strong>
                </div>
              ))}
              <hr style={{ borderColor: 'var(--koma-border-default)', width: '100%' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Taxa de serviço KÔMA</span>
                <strong>R$ 0,00</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18 }}>
                <strong>Total simulado</strong>
                <strong>R$ {(totalCents / 100).toFixed(2)}</strong>
              </div>
              <button type="button" className="koma-btn" onClick={() => { setCart([]); setTab('gestor'); }}>
                <CheckCircle2 size={16} /> Simular Pedido (Sem Pagamento Real)
              </button>
            </>
          )}
        </section>
      )}

      {tab === 'perfil' && (
        <section className="koma-card" style={{ display: 'grid', gap: 10 }}>
          <h2>Perfil Gastronômico Público</h2>
          <p style={{ margin: 0, color: 'var(--koma-text-muted)', fontSize: 13 }}>
            Gastos e dados financeiros permanecem privados por padrão.
          </p>
          <div><strong>4 Favoritos:</strong> Smash Duplo da Casa · Marmita M Frango · Café Coado · Pizza Marguerita</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--koma-accent-text)' }}>
            <Sparkles size={16} /> Quero Provar: 3 lugares salvos · DNA básico em coleta
          </div>
        </section>
      )}

      {tab === 'gestor' && (
        <section className="koma-card" style={{ display: 'grid', gap: 12 }}>
          <h2>Gestor de Pedidos B2C (Parceiro Sem PDV — Fluxo B)</h2>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--koma-text-muted)' }}>
            Recebimento, aceite e status sem frente de caixa, mesas ou fiscal (proteção anti-canibalização C5.02).
          </p>
          <div style={{ padding: 12, borderRadius: 12, background: 'var(--koma-surface-raised)' }}>
            <strong>Pedido Sintético #1042</strong> — Status atual: <strong>{orderStatus}</strong>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="koma-btn" onClick={() => setOrderStatus('em_preparo')}>Aceitar e Preparar</button>
            <button type="button" className="koma-btn-secondary" onClick={() => setOrderStatus('pronto')}>Marcar Pronto</button>
          </div>
        </section>
      )}

      <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: 'var(--koma-surface-panel)', borderTop: '1px solid var(--koma-border-default)', display: 'flex', justifyContent: 'space-around', padding: '10px 8px' }}>
        <button type="button" className="koma-btn-secondary" onClick={() => setTab('inicio')}><Home size={16} /> Início</button>
        <button type="button" className="koma-btn-secondary" onClick={() => setTab('explorar')}><Compass size={16} /> Explorar</button>
        <button type="button" className="koma-btn-secondary" onClick={() => setTab('registrar')}><BookOpen size={16} /> Registrar</button>
        <button type="button" className="koma-btn-secondary" onClick={() => setTab('pedidos')}><ShoppingBag size={16} /> Pedidos ({cart.length})</button>
        <button type="button" className="koma-btn-secondary" onClick={() => setTab('perfil')}><User size={16} /> Perfil</button>
      </nav>
    </main>
  );
}
