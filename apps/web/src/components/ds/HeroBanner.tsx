'use client';

import { ArrowRight } from 'lucide-react';

interface HeroBannerProps {
  title: string;
  subtitle: string;
  ctaLabel: string;
  imageUrl: string;
  onAction: () => void;
}

export function HeroBanner({ title, subtitle, ctaLabel, imageUrl, onAction }: HeroBannerProps) {
  return (
    <section
      aria-label="Destaque gastronômico"
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 'var(--koma-radius-xl)',
        background: 'linear-gradient(135deg, #004e3f 0%, #00745f 62%, #05967a 100%)',
        boxShadow: 'var(--koma-shadow-card)',
        padding: '16px 16px',
        display: 'grid',
        gridTemplateColumns: '1fr auto',
        alignItems: 'center',
        gap: 12,
        color: '#ffffff',
      }}
    >
      {/* Subtle editorial organic curve */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 180"
        preserveAspectRatio="none"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.18, pointerEvents: 'none' }}
      >
        <path d="M0,130 C130,50 260,175 400,65 L400,180 L0,180 Z" fill="#05c49d" />
      </svg>

      <div style={{ position: 'relative', zIndex: 2, display: 'grid', gap: 6, maxWidth: 320 }}>
        <h1
          style={{
            fontFamily: 'var(--koma-font-display)',
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: '-0.02em',
            textTransform: 'uppercase',
            margin: 0,
            lineHeight: 1.08,
            color: '#ffffff',
          }}
        >
          {title}
        </h1>
        <p style={{ margin: 0, fontSize: 12, color: 'rgba(255, 255, 255, 0.9)', lineHeight: 1.35 }}>
          {subtitle}
        </p>
        <div style={{ marginTop: 4 }}>
          <button
            type="button"
            onClick={onAction}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              minHeight: 38,
              padding: '6px 14px',
              borderRadius: 999,
              border: 'none',
              background: '#faf7f2',
              color: '#005847',
              fontWeight: 700,
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            {ctaLabel} <ArrowRight size={14} />
          </button>
        </div>
      </div>

      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: 102,
          height: 102,
          borderRadius: '50%',
          overflow: 'hidden',
          border: '3px solid rgba(250, 247, 242, 0.9)',
          boxShadow: '0 10px 24px rgba(0, 0, 0, 0.28)',
          flexShrink: 0,
        }}
      >
        <img
          src={imageUrl}
          alt=""
          loading="eager"
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      </div>
    </section>
  );
}
