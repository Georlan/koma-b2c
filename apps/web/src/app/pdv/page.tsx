import { LeadForm } from '@/components/LeadForm';

export default async function PdvPage({ searchParams }: { searchParams: Promise<{ qr?: string }> }) {
  const { qr } = await searchParams;
  return (
    <main className="koma-container">
      <span className="koma-badge">KÔMA PDV · Produto Comercial Disponível</span>
      <h1 style={{ fontSize: 34, marginTop: 12 }}>Seu sistema complica mais do que ajuda?</h1>
      <p style={{ color: 'var(--koma-text-secondary)' }}>
        Frente de caixa, mesas, comandas, KDS, impressão térmica, estoque e cardápio digital próprio com <strong>0% de comissão</strong>.
      </p>
      <div className="koma-grid" style={{ marginBottom: 20 }}>
        <div className="koma-card">
          <h3>Kôma Pocket</h3>
          <p style={{ fontSize: 24, fontWeight: 700, color: 'var(--koma-accent-text)' }}>R$ 99,90/mês</p>
          <p style={{ fontSize: 13, color: 'var(--koma-text-muted)' }}>Mesas, comandas, caixa, app do garçom, cardápio digital e delivery com 0% comissão.</p>
        </div>
        <div className="koma-card">
          <h3>Kôma Pro</h3>
          <p style={{ fontSize: 24, fontWeight: 700, color: 'var(--koma-accent-text)' }}>R$ 179,90/mês</p>
          <p style={{ fontSize: 13, color: 'var(--koma-text-muted)' }}>Tudo do Pocket + KDS, impressão automática, estoque e relatórios.</p>
        </div>
        <div className="koma-card">
          <h3>Kôma Premium</h3>
          <p style={{ fontSize: 24, fontWeight: 700, color: 'var(--koma-accent-text)' }}>R$ 299,90/mês</p>
          <p style={{ fontSize: 13, color: 'var(--koma-text-muted)' }}>Tudo do Pro + entregador PWA, fidelidade, cashback e cupons.</p>
        </div>
      </div>
      <LeadForm
        leadType="pdv"
        title="Solicitar demonstração do KÔMA PDV"
        submitLabel="Solicitar demonstração"
        showSystemField
        qrCode={qr}
      />
    </main>
  );
}
