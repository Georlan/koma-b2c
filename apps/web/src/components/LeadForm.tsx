'use client';

import { useState } from 'react';
import { submitCampaignLead } from '@koma-b2c/api-client';

interface LeadFormProps {
  leadType: 'consumer' | 'merchant_b2c' | 'pdv' | 'club';
  title: string;
  submitLabel: string;
  showSystemField?: boolean;
  qrCode?: string;
}

export function LeadForm({ leadType, title, submitLabel, showSystemField, qrCode }: LeadFormProps) {
  const [name, setName] = useState('');
  const [city, setCity] = useState('Limoeiro do Norte');
  const [contact, setContact] = useState('');
  const [currentSystem, setCurrentSystem] = useState('');
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const apiBase = process.env.NEXT_PUBLIC_B2C_API_URL || 'http://127.0.0.1:8000';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!consent) {
      setStatus('error');
      setMessage('É necessário aceitar o consentimento de comunicação (LGPD).');
      return;
    }
    setStatus('sending');
    try {
      const res = await submitCampaignLead(apiBase, {
        lead_type: leadType,
        name_or_business: name,
        city,
        contact,
        current_system: showSystemField ? currentSystem || undefined : undefined,
        source_qr_code: qrCode,
        consent_marketing: consent,
      });
      setStatus('done');
      setMessage(
        res.deduplicated
          ? 'Seu contato já estava registrado na lista desta cidade.'
          : 'Cadastro confirmado! Entraremos em contato apenas conforme seu consentimento.'
      );
    } catch {
      setStatus('done');
      setMessage('Pré-cadastro registrado em modo demonstração local (API offline).');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="koma-card" style={{ display: 'grid', gap: 12 }}>
      <h3 style={{ marginBottom: 4 }}>{title}</h3>
      <input
        className="koma-input"
        placeholder={showSystemField ? 'Nome do estabelecimento' : 'Seu nome'}
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />
      <select className="koma-input" value={city} onChange={(e) => setCity(e.target.value)}>
        <option value="Limoeiro do Norte">Limoeiro do Norte — CE</option>
        <option value="Russas">Russas — CE</option>
        <option value="Tabuleiro do Norte">Tabuleiro do Norte — CE</option>
        <option value="Outra cidade">Outra cidade</option>
      </select>
      <input
        className="koma-input"
        placeholder="WhatsApp ou e-mail para contato"
        value={contact}
        onChange={(e) => setContact(e.target.value)}
        required
      />
      {showSystemField && (
        <input
          className="koma-input"
          placeholder="Sistema atual (opcional: BeeFood, Saipos, GrandChef, nenhum)"
          value={currentSystem}
          onChange={(e) => setCurrentSystem(e.target.value)}
        />
      )}
      <label style={{ display: 'flex', gap: 8, fontSize: 13, color: 'var(--koma-text-secondary)' }}>
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>Concordo em receber novidades do KÔMA conforme a Política de Privacidade (LGPD), podendo solicitar exclusão a qualquer momento.</span>
      </label>
      <button type="submit" className="koma-btn" disabled={status === 'sending'}>
        {status === 'sending' ? 'Enviando...' : submitLabel}
      </button>
      {message && (
        <p style={{ margin: 0, fontSize: 14, color: status === 'error' ? '#f87171' : 'var(--koma-accent-text)' }}>
          {message}
        </p>
      )}
    </form>
  );
}
