'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { registerCityInterest } from '@koma-b2c/api-client';
import { LocalDialog } from './LocalDialog';
import { LocalSheetHandle } from './LocalSheetHandle';

export function CityInterest({ city, onClose }: { city: string; onClose: () => void }) {
  const [status, setStatus] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const busy = useRef(false);
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (done) closeButton.current?.focus();
  }, [done]);
  const demo = process.env.NODE_ENV === 'development';
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || done) return;
    const data = new FormData(event.currentTarget);
    busy.current = true;
    setSending(true);
    setStatus('');
    try {
      const duplicate = await registerCityInterest(process.env.NEXT_PUBLIC_B2C_API_URL || 'http://127.0.0.1:8000',
        city, String(data.get('name') ?? ''), String(data.get('contact') ?? ''), data.has('consent'), demo);
      setDone(true);
      setStatus(duplicate ? 'Este contato já consta na lista de interesse.' : demo ? 'Interesse registrado somente na demonstração.' : 'Seu interesse foi registrado.');
    } catch {
      setStatus('Não foi possível confirmar o registro. Confira os dados ou tente de novo.');
    } finally { busy.current = false; setSending(false); }
  }

  return <LocalDialog label="Registrar interesse na cidade" onClose={onClose} sheet dismissOnBackdrop className="komi-home-detail komi-city-interest">
    <LocalSheetHandle onDismiss={onClose} />
    <header className="komi-detail-header"><h2>Quero o KÔMI aqui</h2><button ref={closeButton} type="button" className="local-text-button" onClick={onClose}>Fechar</button></header>
    <p>{city}{demo && ' · Demonstração, use dados fictícios'}</p>
    {!done && <form className="koma-card komi-interest-form" onSubmit={submit}>
      <label>Seu nome<input className="koma-input" name="name" autoComplete="name" required minLength={2} maxLength={160} /></label>
      <label>E-mail ou WhatsApp<input className="koma-input" name="contact" required minLength={5} maxLength={120} /></label>
      <label className="komi-interest-consent"><input type="checkbox" name="consent" required /> Concordo em registrar meu interesse e receber novidades do KÔMI.</label>
      <button className="koma-btn" disabled={sending}>{sending ? 'Enviando…' : 'Registrar interesse'}</button>
    </form>}
    <p role="status">{status}</p>
  </LocalDialog>;
}
