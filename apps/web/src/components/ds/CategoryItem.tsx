'use client';

interface CategoryItemProps {
  id: string;
  label: string;
  active: boolean;
  onSelect: () => void;
}

function CategoryIllustration({ id }: { id: string }) {
  switch (id) {
    case 'Hamburgueria':
      return (
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M6 14C6 9.5 10.5 6 16 6C21.5 6 26 9.5 26 14H6Z" fill="#f59e0b" />
          <rect x="5" y="15" width="22" height="3" rx="1.5" fill="#05c49d" />
          <rect x="6" y="19" width="20" height="3.5" rx="1.5" fill="#7c3f1c" />
          <path d="M6 23.5H26C26 25.4 24.4 27 22.5 27H9.5C7.6 27 6 25.4 6 23.5Z" fill="#f59e0b" />
        </svg>
      );
    case 'Marmitaria':
      return (
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="5" y="11" width="22" height="14" rx="4" fill="#00745f" />
          <path d="M8 11C8 8.2 11.6 6 16 6C20.4 6 24 8.2 24 11H8Z" fill="#05c49d" />
          <circle cx="12" cy="18" r="2.2" fill="#f59e0b" />
          <circle cx="19.5" cy="18" r="2.2" fill="#faf7f2" />
        </svg>
      );
    case 'Regional':
      return (
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M6 16H26C26 22 21.5 26 16 26C10.5 26 6 22 6 16Z" fill="#b45309" />
          <ellipse cx="16" cy="16" rx="10" ry="3" fill="#f59e0b" />
          <path d="M12 10C12 8.5 13 7.5 13 6M16 10C16 8.5 17 7.5 17 6M20 10C20 8.5 21 7.5 21 6" stroke="#05c49d" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'Cafeteria':
      return (
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M8 12H21V21C21 23.8 18.8 26 16 26H13C10.2 26 8 23.8 8 21V12Z" fill="#00745f" />
          <path d="M21 14H23.5C25.2 14 26.5 15.3 26.5 17C26.5 18.7 25.2 20 23.5 20H21" stroke="#05c49d" strokeWidth="2.2" />
          <path d="M12 8C12 6.5 13 6 13 5M16 8C16 6.5 17 6 17 5" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="10" fill="#05c49d" opacity="0.22" />
          <circle cx="16" cy="16" r="7" stroke="#00745f" strokeWidth="2.2" />
          <circle cx="16" cy="16" r="2.8" fill="#f59e0b" />
        </svg>
      );
  }
}

export function CategoryItem({ id, label, active, onSelect }: CategoryItemProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      style={{
        display: 'grid',
        justifyItems: 'center',
        gap: 5,
        background: 'transparent',
        border: 'none',
        padding: 0,
        minWidth: 58,
        flexShrink: 0,
        cursor: 'pointer',
      }}
    >
      <span
        style={{
          width: 52,
          height: 52,
          borderRadius: 15,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: active ? 'var(--koma-accent-soft)' : 'var(--koma-surface-card)',
          border: active ? '2px solid var(--koma-action-bg)' : '1px solid var(--koma-border-subtle)',
          boxShadow: 'var(--koma-shadow-card)',
          transition: 'transform var(--koma-motion-fast) var(--koma-ease-standard)',
        }}
      >
        <CategoryIllustration id={id} />
      </span>
      <span
        style={{
          fontSize: 12,
          fontWeight: active ? 700 : 500,
          color: active ? 'var(--koma-accent-text)' : 'var(--koma-text-secondary)',
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </span>
    </button>
  );
}
