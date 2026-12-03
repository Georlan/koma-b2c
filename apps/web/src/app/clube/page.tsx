import { LeadForm } from '@/components/LeadForm';

export default async function ClubePage({ searchParams }: { searchParams: Promise<{ qr?: string }> }) {
  const { qr } = await searchParams;
  return (
    <main className="koma-container">
      <span className="koma-badge">KÔMA Clube · Pesquisa de Interesse</span>
      <h1 style={{ fontSize: 34, marginTop: 12 }}>Comer bem não precisa custar tanto.</h1>
      <p style={{ color: 'var(--koma-text-secondary)' }}>
        Clube de benefícios gastronômicos em pratos selecionados dos restaurantes parceiros da sua cidade.
        Nenhuma cobrança é realizada nesta página antes da homologação oficial do Clube.
      </p>
      <div className="koma-grid" style={{ marginBottom: 20 }}>
        <div className="koma-card">
          <h3>Plano Mensal (Previsto)</h3>
          <p style={{ fontSize: 26, fontWeight: 700, color: 'var(--koma-accent-text)' }}>R$ 19,90/mês</p>
        </div>
        <div className="koma-card">
          <h3>Plano Anual (Previsto)</h3>
          <p style={{ fontSize: 26, fontWeight: 700, color: 'var(--koma-accent-text)' }}>R$ 189,90/ano</p>
          <p style={{ fontSize: 13, color: 'var(--koma-text-muted)' }}>~20,5% de desconto em relação ao mensal.</p>
        </div>
      </div>
      <LeadForm
        leadType="club"
        title="Quero saber quando o KÔMA Clube abrir na minha cidade"
        submitLabel="Registrar interesse no Clube"
        qrCode={qr}
      />
    </main>
  );
}
