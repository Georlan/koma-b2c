'use client';

interface IngredientTagProps {
  label: string;
}

export function IngredientTag({ label }: IngredientTagProps) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '4px 10px',
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 500,
        background: 'var(--koma-surface-raised)',
        color: 'var(--koma-text-secondary)',
        border: '1px solid var(--koma-border-subtle)',
      }}
    >
      {label}
    </span>
  );
}
