import Link from 'next/link';
import { QrCode, Smartphone, Store, Sparkles, UtensilsCrossed } from 'lucide-react';

export default function HomePage() {
  return (
    <main className="koma-container">
      <span className="koma-badge">KÔMA Local · Ambiente de Protótipo &amp; Aquisição v1.1</span>
      <h1 style={{ fontSize: 36, marginTop: 12 }}>Ecossistema KÔMA B2B2C</h1>
      <p style={{ color: 'var(--koma-text-secondary)', maxWidth: 680 }}>
        Ambiente local de demonstração com dados sintéticos: 4 jornadas de aquisição da campanha{' '}
        <strong>KÔMA pela Cidade</strong>, gerenciador de QR Codes editáveis e protótipo navegável do KÔMA Local.
      </p>

      <div className="koma-grid" style={{ marginTop: 24 }}>
        <Link href="/para-voce" className="koma-card">
          <UtensilsCrossed size={20} color="#05c49d" />
          <h3 style={{ marginTop: 10 }}>Landing A — Consumidor</h3>
          <p style={{ color: 'var(--koma-text-muted)', fontSize: 14 }}>Lista de interessados sem exigir instalação ou conta.</p>
        </Link>
        <Link href="/parceiros" className="koma-card">
          <Store size={20} color="#05c49d" />
          <h3 style={{ marginTop: 10 }}>Landing B — Parceiro Marketplace</h3>
          <p style={{ color: 'var(--koma-text-muted)', fontSize: 14 }}>R$ 0 mensalidade + 9% marketplace, sem trocar de PDV.</p>
        </Link>
        <Link href="/pdv" className="koma-card">
          <Smartphone size={20} color="#05c49d" />
          <h3 style={{ marginTop: 10 }}>Landing C — KÔMA PDV</h3>
          <p style={{ color: 'var(--koma-text-muted)', fontSize: 14 }}>Planos Pocket, Pro e Premium com 0% comissão no canal próprio.</p>
        </Link>
        <Link href="/clube" className="koma-card">
          <Sparkles size={20} color="#05c49d" />
          <h3 style={{ marginTop: 10 }}>Landing D — KÔMA Clube</h3>
          <p style={{ color: 'var(--koma-text-muted)', fontSize: 14 }}>R$ 19,90/mês ou R$ 189,90/ano (pesquisa de interesse).</p>
        </Link>
        <Link href="/campaigns" className="koma-card">
          <QrCode size={20} color="#05c49d" />
          <h3 style={{ marginTop: 10 }}>KÔMA Campaigns (QR Manager)</h3>
          <p style={{ color: 'var(--koma-text-muted)', fontSize: 14 }}>Destinos editáveis, geração SVG/PNG e métricas de campanha.</p>
        </Link>
        <Link href="/app" className="koma-card">
          <Smartphone size={20} color="#05c49d" />
          <h3 style={{ marginTop: 10 }}>Protótipo KÔMA Local (5 Abas)</h3>
          <p style={{ color: 'var(--koma-text-muted)', fontSize: 14 }}>Início, Explorar, Registrar, Pedidos, Perfil e Gestor B2C.</p>
        </Link>
      </div>
    </main>
  );
}
