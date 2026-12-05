'use client';

import { useRef, useState } from 'react';
import { EMPTY_GUIDE_FILTERS, MARKET_CATEGORY_LABELS, getAppliedGuideFilters, removeAppliedGuideFilter, type GuideFilters, type getGuideFilterOptions } from '@koma-b2c/domain/prototype-explore';
import { KomaIcon } from './KomaIcon';
import { LocalDialog } from './LocalDialog';
import { LocalSheetHandle } from './LocalSheetHandle';

const SORT_LABELS = { relevance: 'Relevância', rating: 'Avaliação verificada', name: 'Nome (A–Z)' };
const DISH_SORT_LABELS = { ...SORT_LABELS, rating: 'Avaliação do restaurante' };
const AVAILABILITY_LABELS = { all: 'Todas as situações', open: 'Aberto no momento', orderable: 'Aceita pedidos agora', guide: 'Só no guia' };
const MODALITY_LABELS = { Delivery: 'Entrega', Retirada: 'Retirada' };
const PERSONAL_LABELS = { all: 'Sem filtro pessoal', saved: 'Quero Provar', visited: 'Já provei' };

type GuideFilterOptions = ReturnType<typeof getGuideFilterOptions>;

function SingleChoice<T extends string>({ name, label, values, current, onSelect, labels }: {
  name: string;
  label: string;
  values: readonly T[];
  current: T;
  onSelect: (value: T) => void;
  labels: Record<T, string>;
}) {
  return <fieldset>
    <legend>{label}</legend>
    <div className="komi-guide-filter-options">
      {Array.from(new Set([...values, current])).map(value => <label key={value} className="komi-guide-filter-choice">
        <input type="radio" name={name} value={value} checked={current === value} onChange={() => onSelect(value)} />
        <span>{labels[value]}</span>
      </label>)}
    </div>
  </fieldset>;
}

function MultiChoice<T extends string>({ label, values, current, onSelect, getLabel }: {
  label: string;
  values: readonly T[];
  current: readonly T[];
  onSelect: (next: T[]) => void;
  getLabel: (value: T) => string;
}) {
  return <fieldset>
    <legend>{label}</legend>
    <div className="komi-guide-filter-options">
      {Array.from(new Set([...values, ...current])).map(value => <label key={value} className="komi-guide-filter-choice">
        <input type="checkbox" value={value} checked={current.includes(value)}
          onChange={(event) => onSelect(event.currentTarget.checked ? [...current, value] : current.filter(entry => entry !== value))} />
        <span>{getLabel(value)}</span>
      </label>)}
    </div>
  </fieldset>;
}

export function GuideFilterSheet({ applied, options, resultCount, unit, onApply, onClose }: {
  applied: GuideFilters;
  options: GuideFilterOptions;
  resultCount: (candidate: GuideFilters) => number;
  unit: 'prato' | 'restaurante';
  onApply: (filters: GuideFilters) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(applied);
  const count = resultCount(draft);
  const selected = getAppliedGuideFilters(draft);
  const summaryRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const sorts: GuideFilters['sort'][] = ['relevance', ...(options.canSortByRating ? ['rating'] as const : []), 'name'];

  function update<K extends keyof GuideFilters>(key: K, value: GuideFilters[K]) {
    setDraft(current => ({ ...current, [key]: value }));
  }

  return (
    <LocalDialog id="guide-filter-sheet" className="komi-guide-filter-sheet" label="Filtros do Guia" onClose={onClose} sheet dismissOnBackdrop>
      <div className="komi-guide-filter-head">
        <LocalSheetHandle onDismiss={onClose} />
        <div className="komi-guide-filter-title">
          <h2>Filtros do Guia</h2>
          <button type="button" className="local-icon-button" ref={closeRef} aria-label="Cancelar filtros" onClick={onClose}><KomaIcon name="close" size={21} /></button>
        </div>
      </div>
      <div className="komi-guide-filter-body">
        <SingleChoice name="guide-sort" label="Ordenação" values={sorts} current={draft.sort} labels={unit === 'prato' ? DISH_SORT_LABELS : SORT_LABELS}
          onSelect={value => update('sort', value)} />
        {(options.categories.length > 0 || draft.categories.length > 0) &&
          <MultiChoice label="Categorias gastronômicas" values={options.categories} current={draft.categories}
            getLabel={value => MARKET_CATEGORY_LABELS[value] ?? value} onSelect={value => update('categories', value)} />}
        {(options.availability.length > 1 || draft.availability !== 'all') &&
          <SingleChoice name="guide-availability" label="Disponibilidade" values={options.availability} current={draft.availability}
            labels={AVAILABILITY_LABELS} onSelect={value => update('availability', value)} />}
        {(options.modalities.length > 0 || draft.modalities.length > 0) &&
          <MultiChoice label="Modalidades" values={options.modalities} current={draft.modalities}
            getLabel={value => MODALITY_LABELS[value]} onSelect={value => update('modalities', value)} />}
        {(options.personal.length > 1 || draft.personal !== 'all') &&
          <SingleChoice name="guide-personal" label="Coleções pessoais" values={options.personal} current={draft.personal}
            labels={PERSONAL_LABELS} onSelect={value => update('personal', value)} />}
      </div>
      <div className="komi-guide-filter-bottom">
        {selected.length > 0 && <div className="komi-guide-filter-summary" ref={summaryRef} role="group" aria-label="Filtros selecionados">
          <h3>Na sua seleção</h3>
          <div className="komi-guide-filter-summary-rail">
            {selected.map(({ key, label }, index) => {
              const text = unit === 'prato' && key === 'sort' && draft.sort === 'rating' ? DISH_SORT_LABELS.rating : label;
              return <button type="button" className="explore-pill komi-guide-remove-filter" key={key}
                aria-label={`Remover filtro: ${text}`} onClick={(event) => {
                  const keyboard = event.currentTarget.matches(':focus-visible');
                  setDraft(current => removeAppliedGuideFilter(current, key));
                  if (keyboard) requestAnimationFrame(() => {
                    const buttons = summaryRef.current?.querySelectorAll('button');
                    (buttons?.[Math.min(index, buttons.length - 1)] ?? closeRef.current)?.focus();
                  });
                }}>
                {text}<KomaIcon name="close" size={16} />
              </button>;
            })}
          </div>
        </div>}

        <div className="komi-guide-filter-footer">
          <p role="status">{count} {unit}{count === 1 ? '' : 's'}</p>
          <button type="button" className="local-text-button" onClick={() => setDraft(EMPTY_GUIDE_FILTERS)}>Limpar</button>
          <button type="button" className="koma-btn" onClick={() => onApply(draft)}>Aplicar filtros</button>
        </div>
      </div>
    </LocalDialog>
  );
}
