'use client';

import { useEffect, useRef, useState } from 'react';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { useKomiMotion } from '@/components/ds/KomiMotion';
import { RestaurantAvatar } from '@/components/ds/RestaurantAvatar';
import { RestaurantMenuSkeleton } from '@/components/ds/RestaurantMenuSkeleton';

type Catalog = { name: string; location: string; items: { id: string; name: string; category: string; imageUrl?: string }[] };
type Loading = { kind: 'idle' | 'loading' | 'error' } | { kind: 'success'; catalog: Catalog };

export function RestaurantStudies({ theme, reduced, width }: { theme: 'light' | 'dark'; reduced: boolean; width: number }) {
  const [state, setState] = useState<Loading>({ kind: 'idle' });
  const [empty, setEmpty] = useState(false);
  const [study, setStudy] = useState<'menu' | 'menuAvatar'>('menu');
  const controller = useRef<AbortController | null>(null);
  const surface = useRef<HTMLDivElement>(null);
  const avatar = useRef<HTMLDivElement>(null);
  const { play, stop } = useKomiMotion();
  const palette = KOMI_TOKENS[theme];

  function load() {
    controller.current?.abort();
    const current = new AbortController();
    controller.current = current;
    setState({ kind: 'loading' });
    void fetch(`/dev/motion/catalog-preview?catalogo=${empty ? 'vazio' : 'exemplo'}`, { signal: current.signal, cache: 'no-store' })
      .then(async response => {
        if (!response.ok) throw new Error('catalog unavailable');
        const catalog: Catalog = await response.json();
        if (!current.signal.aborted) setState({ kind: 'success', catalog });
      }).catch(() => {
        if (!current.signal.aborted) setState({ kind: 'error' });
      });
  }

  function reset() {
    controller.current?.abort();
    stop();
    setState({ kind: 'idle' });
  }

  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    if (state.kind === 'success') play(study === 'menu' ? surface.current : avatar.current, study, { reduced });
    return stop;
  }, [state, study, reduced, play, stop]);

  return <section className="komi-consumer" data-koma-theme={theme} aria-label="Estudo de continuidade do cardápio"
    style={{ width, maxWidth: '100%', marginTop: 24, padding: 14, border: `1px solid ${palette.border}`, borderRadius: 12, background: palette.page, color: palette.textPrimary }}>
    <h2>Cardápio: transição e espera</h2>
    <p>Catálogo sintético, solicitado por rede. Para observar espera ou falha, controle a conexão nas ferramentas de desenvolvimento.</p>
    <label>Alternativa <select value={study} onChange={e => setStudy(e.target.value === 'menu' ? 'menu' : 'menuAvatar')}>
      <option value="menu">A · Entrada lateral</option><option value="menuAvatar">B · Continuidade do avatar</option>
    </select></label>
    <label style={{ display: 'block' }}><input type="checkbox" checked={empty} onChange={e => { setEmpty(e.target.checked); reset(); }} /> Catálogo vazio</label>
    <div className="komi-menu-preview-fields"><button type="button" onClick={load}>Abrir cardápio de teste</button>
      <button type="button" onClick={reset}>Voltar ao estudo</button></div>
    <div ref={surface} className="komi-menu-preview" aria-busy={state.kind === 'loading'}>
      {state.kind === 'idle' && <div className="komi-menu-preview-identity">
        <RestaurantAvatar />
        <div><h3>Brasa do Vale Burger</h3><p>Restaurante sintético · origem</p></div>
      </div>}
      {state.kind === 'loading' && <RestaurantMenuSkeleton />}
      {state.kind === 'error' && <div role="alert">Não foi possível carregar o cardápio. <button type="button" onClick={load}>Tentar novamente</button></div>}
      {state.kind === 'success' && <div className="komi-menu-preview-content">
        <header className="komi-menu-preview-identity">
          <div ref={avatar}><RestaurantAvatar /></div>
          <div><h3>{state.catalog.name}</h3><p>{state.catalog.location}</p></div>
        </header>
        <p style={{ margin: 0, fontSize: 12, minHeight: 18 }}>Dados de demonstração</p>
        {!state.catalog.items.length ? <p role="status">Cardápio ainda não disponível.</p> : <>
          <div className="komi-menu-preview-fields">Informações comerciais · Prévia</div>
          <div className="komi-menu-preview-search">Busca de itens · Prévia</div>
          <div className="komi-menu-preview-fields">{[...new Set(state.catalog.items.map(item => item.category))].join(' · ')}</div>
          {state.catalog.items.map(item => <div key={item.id} className="komi-menu-preview-row">
            {item.imageUrl ? <img src={item.imageUrl} alt="" width={52} height={44} /> : <div aria-hidden="true" />}
            <p>{item.name}</p>
          </div>)}
        </>}
      </div>}
    </div>
  </section>;
}
