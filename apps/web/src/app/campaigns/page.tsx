'use client';

import { useState } from 'react';
import { Lock, QrCode, RefreshCw, Download } from 'lucide-react';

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

export default function CampaignsManagerPage() {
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
    <main className="koma-container">
      <span className="koma-badge">KÔMA Campaigns · Administração Autenticada</span>
      <h1 style={{ fontSize: 32, marginTop: 10 }}>QR Codes Editáveis (KÔMA pela Cidade)</h1>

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
            <Lock size={18} color="#05c49d" />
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
          {feedback && <p style={{ margin: 0, fontSize: 13, color: '#f87171' }}>{feedback}</p>}
        </form>
      ) : (
        <>
          <div className="koma-grid" style={{ marginBottom: 20 }}>
            <div className="koma-card"><strong>{report?.total_qr_codes ?? 0}</strong><div style={{ fontSize: 12, color: 'var(--koma-text-muted)' }}>QRs cadastrados</div></div>
            <div className="koma-card"><strong>{report?.raw_accesses ?? 0}</strong><div style={{ fontSize: 12, color: 'var(--koma-text-muted)' }}>Acessos brutos</div></div>
            <div className="koma-card"><strong>{report?.estimated_human_accesses ?? 0}</strong><div style={{ fontSize: 12, color: 'var(--koma-text-muted)' }}>Humanos estimados</div></div>
            <div className="koma-card"><strong>{report?.valid_leads ?? 0}</strong><div style={{ fontSize: 12, color: 'var(--koma-text-muted)' }}>Leads reais válidos</div></div>
          </div>

          <form onSubmit={handleUpdateTarget} className="koma-card" style={{ display: 'grid', gap: 12, marginBottom: 20 }}>
            <h3>Alterar destino (allowlist komafood.com.br)</h3>
            <select className="koma-input" value={selected} onChange={(e) => setSelected(e.target.value)}>
              {(report?.codes ?? []).map((q) => (
                <option key={q.public_code} value={q.public_code}>
                  {q.public_code} — {q.city} ({q.install_location})
                </option>
              ))}
            </select>
            <input className="koma-input" value={newUrl} onChange={(e) => setNewUrl(e.target.value)} />
            <button type="submit" className="koma-btn"><RefreshCw size={16} /> Salvar destino</button>
            {feedback && <p style={{ margin: 0, fontSize: 13, color: 'var(--koma-accent-text)' }}>{feedback}</p>}
          </form>

          <div style={{ display: 'grid', gap: 12 }}>
            {(report?.codes ?? []).map((q) => (
              <div key={q.public_code} className="koma-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <QrCode size={18} color="#05c49d" />
                    <strong>/q/{q.public_code}</strong>
                    <span className="koma-badge">{q.active ? 'Ativo' : 'Inativo'}</span>
                  </div>
                  <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--koma-text-muted)' }}>{q.city} · {q.install_location}</p>
                  <p style={{ margin: '4px 0 0', fontSize: 13 }}>Destino: <code>{q.target_url}</code></p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <a className="koma-btn-secondary" href={`${apiBase}/api/campaigns/qr/${q.public_code}/export?fmt=svg`} target="_blank" rel="noreferrer">
                    <Download size={14} /> SVG
                  </a>
                  <button type="button" className="koma-btn-secondary" onClick={() => handleToggleDeactivate(q.public_code)}>
                    Desativar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
