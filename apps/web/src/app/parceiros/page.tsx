import { LeadForm } from '@/components/LeadForm';

export default async function ParceirosPage({ searchParams }: { searchParams: Promise<{ qr?: string }> }) {
  const { qr } = await searchParams;
  return (
    <main className="koma-container">
      <span className="koma-badge">KÔMA Local Entrada · Pré-cadastro de Parceiros</span>
      <h1 style={{ fontSize: 34, marginTop: 12 }}>Venda mais sem trocar de sistema.</h1>
      <div className="koma-card" style={{ marginBottom: 20 }}>
        <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7, color: 'var(--koma-text-secondary)' }}>
          <li><strong>Mensalidade: R$ 0</strong> no KÔMA Local Entrada.</li>
          <li><strong>9% de comissão</strong> apenas sobre pedidos originados no marketplace.</li>
          <li><strong>0% de comissão</strong> no seu canal próprio (Instagram, WhatsApp, QR de mesa).</li>
          <li>Compatível com quem já usa <strong>BeeFood, Saipos, GrandChef</strong> ou outro PDV.</li>
          <li><strong>Previsão de lançamento:</strong> fase de validação regional (não disponível em produção ainda).</li>
        </ul>
      </div>
      <LeadForm
        leadType="merchant_b2c"
        title="Quero ser avisado e priorizado como restaurante parceiro"
        submitLabel="Registrar interesse do restaurante"
        showSystemField
        qrCode={qr}
      />
    </main>
  );
}
