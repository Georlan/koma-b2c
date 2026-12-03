import { LeadForm } from '@/components/LeadForm';

export default async function ParaVocePage({ searchParams }: { searchParams: Promise<{ qr?: string }> }) {
  const { qr } = await searchParams;
  return (
    <main className="koma-container">
      <span className="koma-badge">KÔMA Local · Em breve na sua cidade</span>
      <h1 style={{ fontSize: 34, marginTop: 12 }}>Descubra o que você ainda não provou na sua cidade.</h1>
      <p style={{ color: 'var(--koma-text-secondary)' }}>
        Salve lugares no Quero Provar, acompanhe seu diário gastronômico e peça direto dos restaurantes locais sem taxa de serviço extra.
        Navegação pública aberta — sem exigir instalação do app para conhecer.
      </p>
      <div style={{ marginTop: 20 }}>
        <LeadForm
          leadType="consumer"
          title="Avise-me quando o KÔMA Local abrir na minha cidade"
          submitLabel="Entrar na lista de interessados"
          qrCode={qr}
        />
      </div>
    </main>
  );
}
