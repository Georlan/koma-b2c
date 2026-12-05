import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Lock, QrCode, Shield, ShoppingBag, Store, Terminal } from 'lucide-react';

export default function DevHubPage() {
  if (process.env.NODE_ENV === 'production' && process.env.KOMA_ALLOW_DEV_HUB !== 'true') {
    notFound();
  }

  return (
    <main className="koma-container" style={{ display: 'grid', gap: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Terminal size={20} color="var(--koma-action-bg)" />
        <span className="koma-badge">Ambiente Interno de Desenvolvimento</span>
      </div>
      <h1 style={{ margin: 0, fontSize: 28 }}>Hub de Ambientes — KÔMA B2C</h1>
      <p style={{ margin: 0, color: 'var(--koma-text-muted)', fontSize: 14 }}>
        Rota exclusiva de desenvolvimento local. Bloqueada em produção para não expor ferramentas internas aos consumidores.
      </p>

      <div className="koma-grid">
        <Link href="/app" className="koma-card" style={{ display: 'grid', gap: 6, textDecoration: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}><ShoppingBag size={17} /> /app — KÔMA Local (Consumidor)</div>
          <span style={{ fontSize: 13, color: 'var(--koma-text-muted)' }}>Descoberta, restaurantes, pratos, diário, pedidos e perfil com tema.</span>
        </Link>

        <Link href="/gestor" className="koma-card" style={{ display: 'grid', gap: 6, textDecoration: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}><Store size={17} /> /gestor — Gestor de Pedidos (Restaurante)</div>
          <span style={{ fontSize: 13, color: 'var(--koma-text-muted)' }}>Catálogo, pedidos Fluxo B, preparo, entrega e recebíveis (autenticado).</span>
        </Link>

        <Link href="/admin" className="koma-card" style={{ display: 'grid', gap: 6, textDecoration: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}><Shield size={17} /> /admin — Super Admin B2C (Equipe KÔMA)</div>
          <span style={{ fontSize: 13, color: 'var(--koma-text-muted)' }}>Administração, suporte, moderação, parceiros, financeiro e monitoramento.</span>
        </Link>

        <Link href="/admin/campaigns" className="koma-card" style={{ display: 'grid', gap: 6, textDecoration: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}><QrCode size={17} /> /admin/campaigns — KÔMA Campaigns</div>
          <span style={{ fontSize: 13, color: 'var(--koma-text-muted)' }}>Campanhas, QR Codes editáveis, leads LGPD e analytics.</span>
        </Link>
      </div>

      <section className="koma-card" style={{ display: 'grid', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
          <Lock size={16} color="var(--koma-action-bg)" /> Credenciais de Desenvolvimento Local
        </div>
        <div style={{ fontSize: 13, color: 'var(--koma-text-secondary)' }}>
          Admin/Campaigns token: <code>koma-local-dev-admin</code> · Gestor token: <code>koma-local-dev-gestor</code>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
          <Link href="/para-voce" className="koma-btn-secondary">/para-voce</Link>
          <Link href="/parceiros" className="koma-btn-secondary">/parceiros</Link>
          <Link href="/pdv" className="koma-btn-secondary">/pdv</Link>
          <Link href="/clube" className="koma-btn-secondary">/clube</Link>
        </div>
      </section>
    </main>
  );
}
