'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Activity, Lock, QrCode, Shield, Users, Wallet } from 'lucide-react';

interface AdminOverview {
  environment: string;
  partners_total: number;
  catalog_only_total: number;
  moderation_pending: number;
  commercial_rates: {
    local_entrada: number;
    pdv_integrado: number;
    canal_proprio: number;
  };
  pii_exposed: boolean;
}

export default function SuperAdminPage() {
  const [token, setToken] = useState('');
  const [authed, setAuthed] = useState(false);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [feedback, setFeedback] = useState('');

  const apiBase = process.env.NEXT_PUBLIC_B2C_API_URL || 'http://127.0.0.1:8000';

  async function loadOverview(adminToken: string) {
    const res = await fetch(`${apiBase}/api/admin/overview`, {
      headers: { 'x-admin-token': adminToken },
    });
    if (!res.ok) {
      setAuthed(false);
      setFeedback('Token administrativo inválido.');
      return;
    }
    setOverview(await res.json());
    setAuthed(true);
    setFeedback('');
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--koma-surface-page)' }}>
      <header style={{ borderBottom: '1px solid var(--koma-border-subtle)', background: 'var(--koma-surface-panel)' }}>
        <div style={{ maxWidth: 1020, margin: '0 auto', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Shield size={20} color="var(--koma-action-bg)" />
            <strong>Super Admin B2C — Equipe KÔMA</strong>
          </div>
          <Link href="/admin/campaigns" className="koma-btn-secondary" style={{ padding: '6px 10px', fontSize: 12 }}>
            <QrCode size={14} /> Campaigns
          </Link>
        </div>
      </header>

      <main className="koma-container" style={{ display: 'grid', gap: 16 }}>
        {!authed ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadOverview(token);
            }}
            className="koma-card"
            style={{ display: 'grid', gap: 12, maxWidth: 460 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Lock size={18} color="var(--koma-action-bg)" />
              <strong>Acesso Restrito à Equipe KÔMA</strong>
            </div>
            <input
              type="password"
              className="koma-input"
              placeholder="Informe o B2C_CAMPAIGNS_ADMIN_TOKEN"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              required
            />
            <button type="submit" className="koma-btn">Autenticar Super Admin</button>
            {feedback && <p style={{ margin: 0, color: 'var(--koma-danger-text)', fontSize: 13 }}>{feedback}</p>}
          </form>
        ) : (
          <div className="koma-grid">
            <div className="koma-card" style={{ display: 'grid', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}><Users size={16} /> Parceiros & Catálogo</div>
              <div className="koma-num">Parceiros ativos: {overview?.partners_total} · Catalogados: {overview?.catalog_only_total}</div>
            </div>
            <div className="koma-card" style={{ display: 'grid', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}><Shield size={16} /> Moderação & Suporte</div>
              <div className="koma-num">Fila de moderação: {overview?.moderation_pending} pendências</div>
            </div>
            <div className="koma-card" style={{ display: 'grid', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}><Wallet size={16} /> Financeiro & Contrato</div>
              <div className="koma-num">
                Entrada: {((overview?.commercial_rates.local_entrada || 0) * 100).toFixed(0)}% · PDV: {((overview?.commercial_rates.pdv_integrado || 0) * 100).toFixed(0)}% · Próprio: 0%
              </div>
            </div>
            <div className="koma-card" style={{ display: 'grid', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}><Activity size={16} /> Monitoramento</div>
              <div className="koma-num">Ambiente: {overview?.environment} · PII exposta: {overview?.pii_exposed ? 'Sim' : 'Não'}</div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
