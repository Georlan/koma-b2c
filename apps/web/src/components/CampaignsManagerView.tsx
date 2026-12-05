'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Lock, QrCode, RefreshCw, Download, Shield } from 'lucide-react';

interface PersistedQR {
  public_code: string;
  city: string;
  install_location: string;
  target_audience: string;
  target_url: string;
  active: boolean;
}

interface ReportData {
  total_qr_codes: number;
  raw_accesses: number;
  estimated_human_accesses: number;
  landing_views: number;
  valid_leads: number;
  codes: PersistedQR[];
}

export function CampaignsManagerView() {
  const [token, setToken] = useState('');
  const [authed, setAuthed] = useState(false);
  const [report, setReport] = useState<ReportData | null>(null);
  const [selected, setSelected] = useState('');
  const [newUrl, setNewUrl] = useState('https://komafood.com.br/clube');
  const [feedback, setFeedback] = useState('');

  const apiBase = process.env.NEXT_PUBLIC_B2C_API_URL || 'http://127.0.0.1:8000';

  async function loadReport(adminToken: string) {
    const res = await fetch(`${apiBase}/api/campaigns/report`, {
      headers: { 'x-admin-token': adminToken },
    });
    if (!res.ok) {
      setAuthed(false);
      setFeedback('Token administrativo inválido ou expirado.');
      return;
    }
    const data: ReportData = await res.json();
    setReport(data);
    setAuthed(true);
    setFeedback('');
    if (data.codes.length > 0 && !selected) {
      setSelected(data.codes[0].public_code);
    }
  }

  async function handleUpdateTarget(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    const res = await fetch(`${apiBase}/api/campaigns/qr/${selected}/target`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify({ target_url: newUrl, changed_by: 'admin-ui' }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      setFeedback(err.detail || 'Destino bloqueado pela política de segurança.');
      return;
    }
    setFeedback(`Destino do QR ${selected} atualizado e persistido no banco.`);
    await loadReport(token);
  }

  async function handleToggleDeactivate(code: string) {
    await fetch(`${apiBase}/api/campaigns/qr/${code}/deactivate`, {
      method: 'POST',
      headers: { 'x-admin-token': token },
    });
    await loadReport(token);
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--koma-surface-page)' }}>
      <header style={{ borderBottom: '1px solid var(--koma-border-subtle)', background: 'var(--koma-surface-panel)' }}>
        <div style={{ maxWidth: 1020, margin: '0 auto', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <QrCode size={20} color="var(--koma-action-bg)" />
            <strong>KÔMA Campaigns — Marketing Interno</strong>
          </div>
          <Link href="/admin" className="koma-btn-secondary" style={{ padding: '6px 10px', fontSize: 12 }}>
            <Shield size={14} /> Super Admin
          </Link>
        </div>
      </header>

      <main className="koma-container">
        <span className="koma-badge">KÔMA Campaigns · Administração Autenticada</span>
        <h1 style={{ fontSize: 30, marginTop: 10 }}>QR Codes Editáveis (KÔMA pela Cidade)</h1>

        {!authed ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadReport(token);
            }}
            className="koma-card"
            style={{ display: 'grid', gap: 12, maxWidth: 460 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Lock size={18} color="var(--koma-action-bg)" />
              <strong>Autenticação Administrativa Obrigatória</strong>
            </div>
            <input
              type="password"
              className="koma-input"
              placeholder="Informe o B2C_CAMPAIGNS_ADMIN_TOKEN"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              required
            />
            <button type="submit" className="koma-btn">Acessar Painel de Campanhas</button>
            {feedback && <p style={{ margin: 0, color: 'var(--koma-danger-text)', fontSize: 13 }}>{feedback}</p>}
          </form>
        ) : (
          <>
            <div className="koma-grid" style={{ marginBottom: 20 }}>
              <div className="koma-card"><strong>{report?.total_qr_codes}</strong><div style={{ color: 'var(--koma-text-muted)', fontSize: 13 }}>QR Codes</div></div>
              <div className="koma-card"><strong>{report?.raw_accesses}</strong><div style={{ color: 'var(--koma-text-muted)', fontSize: 13 }}>Acessos Brutos</div></div>
              <div className="koma-card"><strong>{report?.estimated_human_accesses}</strong><div style={{ color: 'var(--koma-text-muted)', fontSize: 13 }}>Humanos Est.</div></div>
              <div className="koma-card"><strong>{report?.valid_leads}</strong><div style={{ color: 'var(--koma-text-muted)', fontSize: 13 }}>Leads Válidos</div></div>
            </div>

            <form onSubmit={handleUpdateTarget} className="koma-card" style={{ display: 'grid', gap: 12, marginBottom: 20 }}>
              <h3>Alterar destino sem reimprimir</h3>
              <select className="koma-input" value={selected} onChange={(e) => setSelected(e.target.value)}>
                {report?.codes.map((c) => (
                  <option key={c.public_code} value={c.public_code}>
                    {c.public_code} — {c.city} ({c.install_location})
                  </option>
                ))}
              </select>
              <input className="koma-input" value={newUrl} onChange={(e) => setNewUrl(e.target.value)} placeholder="URL HTTPS na allowlist" />
              <button type="submit" className="koma-btn" style={{ width: 'fit-content' }}>
                <RefreshCw size={16} /> Atualizar destino
              </button>
              {feedback && <p style={{ margin: 0, color: 'var(--koma-accent-text)', fontSize: 13 }}>{feedback}</p>}
            </form>

            <div style={{ display: 'grid', gap: 12 }}>
              {report?.codes.map((c) => (
                <div key={c.public_code} className="koma-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <QrCode size={16} color="var(--koma-action-bg)" />
                      <strong>{c.public_code}</strong> · {c.city} ({c.install_location})
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--koma-text-muted)' }}>Destino: {c.target_url} · Status: {c.active ? 'Ativo' : 'Desativado'}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <a className="koma-btn-secondary" href={`${apiBase}/api/campaigns/qr/${c.public_code}/export?fmt=svg`} target="_blank" rel="noreferrer">
                      <Download size={14} /> SVG
                    </a>
                    <button type="button" className="koma-btn-secondary" onClick={() => handleToggleDeactivate(c.public_code)}>
                      {c.active ? 'Desativar' : 'Desativado'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
