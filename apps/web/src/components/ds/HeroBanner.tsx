'use client';

interface HeroBannerProps {
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  imageUrl: string;
  onAction: () => void;
}

export function HeroBanner({ badge, title, subtitle, ctaLabel, imageUrl, onAction }: HeroBannerProps) {
  return (
    <section
      aria-label="Destaque KÔMA Local"
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 'var(--koma-radius-xl)',
        background: 'var(--koma-accent-soft)',
        border: '1px solid var(--koma-border-default)',
        padding: '20px',
        display: 'grid',
        gridTemplateColumns: '1fr auto',
        alignItems: 'center',
        gap: 16,
      }}
    >
      {/* Organic asymmetrical curve inspired by editorial food banners */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 180"
        preserveAspectRatio="none"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.35, pointerEvents: 'none' }}
      >
        <path d="M0,120 C110,40 240,170 400,60 L400,180 L0,180 Z" fill="var(--koma-action-bg)" />
      </svg>

      <div style={{ position: 'relative', zIndex: 2, display: 'grid', gap: 8, maxWidth: 460 }}>
        <span className="koma-badge" style={{ width: 'fit-content' }}>{badge}</span>
        <h2 style={{ fontSize: 22, margin: 0, lineHeight: 1.18 }}>{title}</h2>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--koma-text-secondary)', lineHeight: 1.4 }}>{subtitle}</p>
        <div style={{ marginTop: 4 }}>
          <button type="button" className="koma-btn" onClick={onAction}>
            {ctaLabel}
          </button>
        </div>
      </div>

      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: 96,
          height: 96,
          borderRadius: '50%',
          overflow: 'hidden',
          border: '3px solid var(--koma-action-bg)',
          boxShadow: 'var(--koma-shadow-card)',
          flexShrink: 0,
        }}
      >
        <img src={imageUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      </div>
    </section>
  );
}
