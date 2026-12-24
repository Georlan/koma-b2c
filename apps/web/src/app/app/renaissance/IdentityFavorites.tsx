'use client';

import { useState, type PointerEvent } from 'react';
import { ArrowDown, ArrowUp, BookOpen, GripVertical, Heart, ImageOff, PencilLine } from 'lucide-react';
import { favoriteMemory, moveFavorite } from '@koma-b2c/domain/identity-caderno';
import { MAX_FAVORITES, getJournalDish } from '@koma-b2c/domain/prototype-journal';
import { useKomi } from './context';

type FavoriteCard = { id: string; title: string; subtitle: string; note: string; photo?: string; store: string; item?: string };

function MemoryPhoto({ card }: { card: FavoriteCard }) {
  const [failed, setFailed] = useState(false);
  return <span className="ki-favorite-photo">{card.photo && !failed ?
    <img src={card.photo} alt="" onError={() => setFailed(true)}/> :
    <span aria-hidden="true"><ImageOff size={22}/><small>Sem foto</small></span>}
  </span>;
}
function FavoriteShelf({ title, cards, field }: { title: string; cards: FavoriteCard[]; field: 'favoriteStores' | 'favoriteDishes' }) {
  const { identity, setIdentity, favorite, go, notify } = useKomi();
  const [draft, setDraft] = useState<string[] | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const ids = draft ?? cards.map(card => card.id);
  const ordered = ids.flatMap(id => cards.find(card => card.id === id) ?? []);
  const reorder = (from: string, to: string) => setDraft(prior => prior ? moveFavorite(prior, from, to) : prior);
  function pointerUp(event: PointerEvent<HTMLButtonElement>, id: string) {
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-favorite-id]');
    const targetId = target?.dataset.favoriteId;
    if (targetId && ids.includes(targetId)) reorder(id, targetId);
    setDragging(null);
  }
  function save() {
    if (!draft) return;
    // Preserve favorites not visible in this catalog and refuse edits if membership changed.
    const visible = new Set(cards.map(card=>card.id));
    const current = identity[field].filter(id=>visible.has(id));
    if (current.length !== draft.length || current.some(id=>!draft.includes(id))) {
      setDraft(null); notify('Seus favoritos mudaram. Edite a ordem novamente.'); return;
    }
    const ordered = [...draft];
    const next = identity[field].map(id=>visible.has(id) ? ordered.shift()! : id);
    if (setIdentity({...identity,[field]:next})) {
      setDraft(null); notify('Ordem dos favoritos salva');
    }
  }
  return <section aria-label={title} className="ki-section ki-favorite-shelf">
    <div className="kr-row kr-spread">
      <h2>{title}</h2>
      {!draft && ordered.length > 1 ? <button className="ki-text-btn kr-row" aria-label="Editar ordem" onClick={()=>setDraft(cards.map(card=>card.id))}><PencilLine size={16}/>Editar ordem</button>
      : !draft && <small>Até {MAX_FAVORITES}</small>}
    </div>
    {draft && <p className="kr-muted">Arraste a alça ou use as setas para definir sua ordem.</p>}
    <ol className="ki-favorite-grid" aria-label={title} data-empty={ordered.length===0}>
      {Array.from({length:MAX_FAVORITES}, (_,i)=>{
        const card=ordered[i];
        return <li key={card?.id ?? 'blank-'+i} data-favorite-id={card?.id} data-dragging={card && dragging===card.id}>
          {card ? <>
            <button className="ki-favorite-front" disabled={!!draft} onClick={()=>go(card.item?'dish':'store',card.store,card.item)}>
              <MemoryPhoto card={card}/><span className="ki-favorite-number">{String(i+1).padStart(2,'0')}</span>
              <strong>{card.title}</strong><small>{card.subtitle}</small>
              {card.note && <p className="ki-favorite-note">{card.note}</p>}
            </button>
            {draft ? <div className="ki-favorite-tools">
              <button className="kr-icon" disabled={i===0} aria-label={'Mover '+card.title+' para cima'} onClick={()=>reorder(card.id,ids[i-1])}><ArrowUp size={18}/></button>
              <button className="kr-icon ki-drag" aria-label={'Arrastar '+card.title} onPointerDown={event=>{event.currentTarget.setPointerCapture(event.pointerId);setDragging(card.id);}} onPointerUp={event=>pointerUp(event, card.id)} onPointerCancel={()=>setDragging(null)}><GripVertical size={18}/></button>
              <button className="kr-icon" disabled={i===ordered.length-1} aria-label={'Mover '+card.title+' para baixo'} onClick={()=>reorder(card.id,ids[i+1])}><ArrowDown size={18}/></button>
            </div> : <button className="kr-icon ki-favorite-remove ki-accent" aria-label={'Remover '+card.title+' dos favoritos'} onClick={()=>favorite(card.store,card.item)}><Heart size={20} fill="currentColor"/></button>}
          </> : <div className="ki-favorite-blank"><BookOpen size={22}/><span>{String(i+1).padStart(2,'0')}</span>{!!ordered.length&&<small>Escolha quando quiser</small>}</div>}
        </li>;
      })}
    </ol>
    {!ordered.length&&<p className="kr-muted">Escolha quando quiser, e suas memórias ganham espaço aqui.</p>}
    {draft && <div className="ki-favorite-actions"><button className="kr-btn secondary" onClick={()=>setDraft(null)}>Cancelar</button><button className="kr-btn" onClick={save}>Salvar ordem</button></div>}
  </section>;
}

export function Favorites() {
  const { identity, catalog, go } = useKomi();
  const stores = identity.favoriteStores.flatMap(id => {
    const store = catalog.find(s=>s.id===id); if (!store) return [];
    const memory = favoriteMemory(identity,id);
    return [{id,title:store.name,subtitle:store.city,store:id,...memory,photo:memory.photo || store.marketplace?.storeImageUrl}];
  });
  const dishes = identity.favoriteDishes.flatMap(id=>{
    const dish=getJournalDish(id); if (!dish || !catalog.some(s=>s.id===dish.restaurant.id)) return [];
    const memory=favoriteMemory(identity,dish.restaurant.id,dish.item.id);
    return [{id,title:dish.item.name,subtitle:dish.restaurant.name,store:dish.restaurant.id,item:dish.item.id,...memory,photo:memory.photo || dish.item.imageUrl}];
  });
  return <div className="kr-stack">
    <header><span className="kr-label">Seu caderno · por você</span><h1 className="kr-title">Favoritos</h1><p className="kr-muted">O que você já ama. Diferente dos lugares que ainda quer provar.</p></header>
    <FavoriteShelf title="Restaurantes favoritos" cards={stores} field="favoriteStores"/>
    <FavoriteShelf title="Pratos favoritos" cards={dishes} field="favoriteDishes"/>
    <button className="kr-btn" onClick={()=>go('home')}>Escolher restaurante</button>
  </div>;
}
