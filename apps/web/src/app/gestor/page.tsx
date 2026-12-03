'use client';

import { useState } from 'react';
import { Lock, PackageCheck, Store, Volume2, Wallet } from 'lucide-react';

interface GestorOrder {
  order_id: string;
  restaurant_id: string;
  customer_alias: string;
  items_summary: string;
  total_cents: number;
  origin: string;
  modality: string;
  status: string;
}

interface GestorOrdersPayload {
  restaurant_id: string;
  restaurant_name: string;
  uses_koma_pdv: boolean;
  orders: GestorOrder[];
}

export default function GestorPage() {
  const [token, setToken] = useState('');
  const [restaurantId, setRestaurantId] = useState('rest-01');
  const [authed, setAuthed] = useState(false);
  const [data, setData] = useState<GestorOrdersPayload | null>(null);
  const [feedback, setFeedback] = useState('');
  const [activeSection, setActiveSection] = useState<'pedidos' | 'catalogo' | 'beneficios' | 'recebiveis'>('pedidos');

  const apiBase = process.env.NEXT_PUBLIC_B2C_API_URL || 'http://127.0.0.1:8000';

  async function loadOrders(gestorToken: string, restId: string) {
    const res = await fetch(`${apiBase}/api/gestor/orders`, {
      headers: {
        'x-gestor-token': gestorToken,
        'x-gestor-restaurant-id': restId,
      },
    });
    if (!res.ok) {
      setAuthed(false);
      setFeedback('Acesso negado: informe token válido do estabelecimento.');
      return;
    }
    const payload: GestorOrdersPayload = await res.json();
    setData(payload);
    setAuthed(true);
    setFeedback('');
  }

  async function updateStatus(orderId: string, status: string) {
    const res = await fetch(`${apiBase}/api/gestor/orders/${orderId}/status`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-gestor-token': token,
        'x-gestor-restaurant-id': restaurantId,
      },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      setFeedback('Não foi possível atualizar o pedido.');
      return;
    }
    setFeedback(`Pedido #${orderId} atualizado para ${status}.`);
    await loadOrders(token, restaurantId);
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--koma-surface-page)' }}>
      <header style={{ borderBottom: '1px solid var(--koma-border-subtle)', background: 'var(--koma-surface-panel)' }}>
        <div style={{ maxWidth: 1020, margin: '0 auto', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Store size={20} color="var(--koma-action-bg)" />
            <strong>KÔMA Gestor de Pedidos</strong>
          </div>
          <span className="koma-badge">Ambiente do Restaurante · Fluxo B</span>
        </div>
      </header>

      <main className="koma-container" style={{ display: 'grid', gap: 16 }}>
        {!authed ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadOrders(token, restaurantId);
            }}
            className="koma-card"
            style={{ display: 'grid', gap: 12, maxWidth: 480 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Lock size={18} color="var(--koma-action-bg)" />
              <strong>Autenticação do Estabelecimento</strong>
            </div>
            <label style={{ fontSize: 13, color: 'var(--koma-text-muted)' }}>
              Estabelecimento autorizado
              <select className="koma-input" style={{ marginTop: 4 }} value={restaurantId} onChange={(e) => setRestaurantId(e.target.value)}>
                <option value="rest-01">Brasa do Vale Burger (rest-01)</option>
                <option value="rest-02">Marmitaria Raiz (rest-02)</option>
              </select>
            </label>
            <input
              type="password"
              className="koma-input"
              placeholder="Token do Gestor (B2C_GESTOR_TOKEN)"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              required
            />
            <button type="submit" className="koma-btn">Entrar no Gestor</button>
            {feedback && <p style={{ margin: 0, color: 'var(--koma-danger-text)', fontSize: 13 }}>{feedback}</p>}
          </form>
        ) : (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h1 style={{ margin: 0, fontSize: 24 }}>{data?.restaurant_name}</h1>
                <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--koma-text-muted)' }}>
                  Gestão exclusiva de pedidos B2C sem frente de caixa, mesas, KDS ou fiscal (C5.02).
                </p>
              </div>
              <span className="koma-badge"><Volume2 size={13} /> Alerta sonoro ativo</span>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {(['pedidos', 'catalogo', 'beneficios', 'recebiveis'] as const).map((sec) => (
                <button key={sec} type="button" onClick={() => setActiveSection(sec)} className={activeSection === sec ? 'koma-btn' : 'koma-btn-secondary'}>
                  {sec === 'pedidos' ? 'Pedidos' : sec === 'catalogo' ? 'Catálogo & Disponibilidade' : sec === 'beneficios' ? 'Benefícios' : 'Recebíveis'}
                </button>
              ))}
            </div>

            {feedback && <div role="status" className="koma-card" style={{ padding: '10px 14px', borderColor: 'var(--koma-action-bg)' }}>{feedback}</div>}

            {activeSection === 'pedidos' && (
              <div style={{ display: 'grid', gap: 12 }}>
                {data?.orders.map((o) => (
                  <div key={o.order_id} className="koma-card" style={{ display: 'grid', gap: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <strong className="koma-num">Pedido #{o.order_id} · {o.customer_alias}</strong>
                      <span className="koma-badge">{o.status}</span>
                    </div>
                    <div className="koma-num" style={{ fontSize: 14 }}>{o.items_summary} · R$ {(o.total_cents / 100).toFixed(2)} ({o.modality})</div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button type="button" className="koma-btn" onClick={() => updateStatus(o.order_id, 'em_preparo')}>Aceitar e Preparar</button>
                      <button type="button" className="koma-btn-secondary" onClick={() => updateStatus(o.order_id, 'pronto')}>Marcar Pronto</button>
                      <button type="button" className="koma-btn-secondary" onClick={() => updateStatus(o.order_id, 'em_entrega')}>Saiu p/ Entrega</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeSection === 'catalogo' && (
              <div className="koma-card" style={{ display: 'grid', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}><PackageCheck size={17} /> Catálogo e Disponibilidade</div>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--koma-text-muted)' }}>
                  Controle de pausa de itens e disponibilidade operacional do estabelecimento {data?.restaurant_id}.
                </p>
              </div>
            )}

            {activeSection === 'beneficios' && (
              <div className="koma-card" style={{ display: 'grid', gap: 8 }}>
                <strong>Benefícios KÔMA Clube</strong>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--koma-text-muted)' }}>
                  Configuração das ofertas financiadas pelo restaurante para membros do KÔMA Clube.
                </p>
              </div>
            )}

            {activeSection === 'recebiveis' && (
              <div className="koma-card" style={{ display: 'grid', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}><Wallet size={17} /> Recebíveis e Comissões</div>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--koma-text-muted)' }}>
                  Taxa vigente: {data?.uses_koma_pdv ? '4% (Cliente KÔMA PDV)' : '9% (Local Entrada, R$ 0/mês)'} · 0% no canal próprio.
                </p>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
