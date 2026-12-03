'use client';

import { useState } from 'react';
import { QrCode, RefreshCw } from 'lucide-react';

interface LocalQR {
  public_code: string;
  campaign: string;
  city: string;
  install_location: string;
  target_url: string;
  active: boolean;
}

const INITIAL_QRS: LocalQR[] = [
  { public_code: 'a001', campaign: 'Campanha A — Curiosidade', city: 'Tabuleiro do Norte', install_location: 'Barbearia Central', target_url: 'https://komafood.com.br/para-voce', active: true },
  { public_code: 'c001', campaign: 'Campanha C — Outros Sistemas', city: 'Limoeiro do Norte', install_location: 'Distribuidora Jaguaribe', target_url: 'https://komafood.com.br/parceiros', active: true },
  { public_code: 'd001', campaign: 'Campanha D — KÔMA PDV', city: 'Russas', install_location: 'Contabilidade Vale', target_url: 'https://komafood.com.br/pdv', active: true },
];

export default function CampaignsManagerPage() {
  const [qrs, setQrs] = useState<LocalQR[]>(INITIAL_QRS);
  const [selected, setSelected] = useState('a001');
  const [newUrl, setNewUrl] = useState('https://komafood.com.br/clube');
  const [feedback, setFeedback] = useState('');

  function handleUpdateTarget(e: React.FormEvent) {
    e.preventDefault();
    try {
      const parsed = new URL(newUrl);
      if (!['komafood.com.br', 'www.komafood.com.br', 'local.komafood.com.br'].includes(parsed.hostname)) {
        setFeedback('Bloqueado: destino fora da allowlist komafood.com.br (anti-open-redirect).');
        return;
      }
      setQrs((prev) => prev.map((q) => (q.public_code === selected ? { ...q, target_url: newUrl } : q)));
      setFeedback(`Destino do QR ${selected} atualizado sem alterar o código impresso.`);
    } catch {
      setFeedback('URL inválida.');
    }
  }

  return (
    <main className="koma-container">
      <span className="koma-badge">KÔMA Campaigns · Gerenciador MVP</span>
      <h1 style={{ fontSize: 32, marginTop: 10 }}>QR Codes Editáveis (KÔMA pela Cidade)</h1>
      <p style={{ color: 'var(--koma-text-secondary)' }}>
        Código impresso estável (<code>/q/codigo</code>) com destino editável no servidor, allowlist de segurança e exportação SVG/PNG.
      </p>

      <form onSubmit={handleUpdateTarget} className="koma-card" style={{ display: 'grid', gap: 12, marginBottom: 20 }}>
        <h3>Alterar destino de QR Code</h3>
        <select className="koma-input" value={selected} onChange={(e) => setSelected(e.target.value)}>
          {qrs.map((q) => (
            <option key={q.public_code} value={q.public_code}>
              {q.public_code} — {q.city} ({q.install_location})
            </option>
          ))}
        </select>
        <input className="koma-input" value={newUrl} onChange={(e) => setNewUrl(e.target.value)} />
        <button type="submit" className="koma-btn">
          <RefreshCw size={16} /> Atualizar destino
        </button>
        {feedback && <p style={{ margin: 0, fontSize: 13, color: 'var(--koma-accent-text)' }}>{feedback}</p>}
      </form>

      <div style={{ display: 'grid', gap: 12 }}>
        {qrs.map((q) => (
          <div key={q.public_code} className="koma-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <QrCode size={18} color="#05c49d" />
                <strong>/q/{q.public_code}</strong>
                <span className="koma-badge">{q.active ? 'Ativo' : 'Inativo'}</span>
              </div>
              <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--koma-text-muted)' }}>
                {q.campaign} · {q.city} · {q.install_location}
              </p>
              <p style={{ margin: '4px 0 0', fontSize: 13 }}>Destino: <code>{q.target_url}</code></p>
            </div>
            <button
              type="button"
              className="koma-btn-secondary"
              onClick={() => setQrs((prev) => prev.map((item) => item.public_code === q.public_code ? { ...item, active: !item.active } : item))}
            >
              {q.active ? 'Desativar' : 'Reativar'}
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}
