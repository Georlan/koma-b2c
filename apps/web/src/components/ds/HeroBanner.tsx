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
      aria-label="Destaque gastronômico"
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 'var(--koma-radius-xl)',
        background: 'var(--koma-accent-soft)',
        border: '1px solid var(--koma-border-default)',
        padding: '14px 16px',
        display: 'grid',
        gridTemplateColumns: '1fr auto',
        alignItems: 'center',
        gap: 12,
      }}
    >
      {/* Organic asymmetrical curve inspired by editorial food banners */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 180"
        preserveAspectRatio="none"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.32, pointerEvents: 'none' }}
      >
        <path d="M0,120 C110,40 240,170 400,60 L400,180 L0,180 Z" fill="var(--koma-action-bg)" />
      </svg>

      <div style={{ position: 'relative', zIndex: 2, display: 'grid', gap: 5, maxWidth: 460 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--koma-accent-text)', letterSpacing: '0.02em' }}>
          {badge}
        </span>
        <h1 style={{ fontSize: 18, margin: 0, lineHeight: 1.2 }}>{title}</h1>
        <p style={{ margin: 0, fontSize: 12, color: 'var(--koma-text-secondary)', lineHeight: 1.35 }}>{subtitle}</p>
        <div style={{ marginTop: 4 }}>
          <button
            type="button"
            className="koma-btn"
            style={{ minHeight: 38, padding: '6px 14px', fontSize: 13 }}
            onClick={onAction}
          >
            {ctaLabel}
          </button>
        </div>
      </div>

      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: 78,
          height: 78,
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
