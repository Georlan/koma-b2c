import { useRef, useState } from 'react';
import { ChevronDown, ChevronRight, Crosshair, MapPin } from 'lucide-react';
import {
  activeDeliveryAddress, DELIVERY_CITIES, deliveryAddressLine, EMPTY_DELIVERY_DRAFT,
  readDeliveryAddress, removeDeliveryAddress, saveDeliveryAddress, type DeliveryDraft,
} from '@koma-b2c/domain/prototype-home-personal';
import { LOCATION_MESSAGES } from '@koma-b2c/domain/prototype-browse-location';
import { useBrowseLocation } from '../useBrowseLocation';
import { useKomi, useSession } from './context';
import { LinkRow, Sheet } from './common';

export function LocationSelector() {
  const { city } = useKomi();
  const { data, update } = useSession();
  const personal = data.homePersonal;
  const activeAddress = activeDeliveryAddress(personal);
  const saved = activeAddress?.city === city ? activeAddress : undefined;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DeliveryDraft | null>(null);
  const [editing, setEditing] = useState<string>();
  const [removal, setRemoval] = useState<string>();
  const [error, setError] = useState('');
  const trigger = useRef<HTMLButtonElement>(null);
  const gps = useBrowseLocation({ active: true, enabled: !!personal.browseByLocation, city, monitor: true,
    onUse: current => update({ city: current.city, homePersonal: { ...personal, browseByLocation: true } }) });
  const nearby = gps.suggestion;
  const warning = nearby ? (nearby.city === city ? 'Você mudou de local' : 'GPS: ' + nearby.city)
    : personal.browseByLocation && gps.message === LOCATION_MESSAGES.outside ? 'Fora da área da prévia' : undefined;
  const title = saved?.label ?? city;
  const label = saved ? 'Entregar em · ' + city : 'Sua localização';

  function close() {
    gps.cancel(); setOpen(false); setDraft(null); setEditing(undefined); setRemoval(undefined); setError('');
    requestAnimationFrame(() => trigger.current?.focus());
  }
  return <>
    <button ref={trigger} className="kr-city kr-location-trigger" type="button"
      aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
      <i className="kr-location-pin"><MapPin size={19}/></i>
      <span><small>{label}</small><strong>{title}</strong>
        {warning && <em role="status">{warning}</em>}</span>
      <ChevronDown size={15}/>
    </button>
    {open && <Sheet title="Sua localização" close={close}>
      {!draft ? <>
        {nearby && <div className="kr-location-warning" role="status">
          <strong>{nearby.city === city ? 'Você mudou de local' : 'Você parece estar em ' + nearby.city}</strong>
          <p>A cidade da vitrine não muda sem sua confirmação. Sua sacola e seu endereço de entrega são mantidos.</p>
          <button className="kr-btn" onClick={gps.accept}>Usar localização detectada</button>
        </div>}
        <LinkRow icon={<Crosshair size={20}/>} detail="Confere sua cidade enquanto você usa o app. Rua e número continuam manuais."
          onClick={()=>{ if (!gps.pending) gps.locate(); }}>{gps.pending ? 'Localizando…' : 'Usar minha localização'}</LinkRow>
        {gps.message && <p role="status">{gps.message}</p>}
        {personal.browseByLocation && <button className="kr-textlink" onClick={()=>{
          if(update({ homePersonal: { ...personal, browseByLocation: undefined } })) gps.clear();
        }}>Desativar atualização por GPS</button>}
        <h3>Endereços salvos</h3>
        {personal.addresses.map(address=><div key={address.id} className="kr-location-saved">
          <LinkRow icon={<MapPin size={19}/>} detail={deliveryAddressLine(address)}
            onClick={()=>{if(update({ city: address.city, homePersonal: { ...personal, activeAddressId: address.id } }))close();}}>
            {address.label}{address.id===personal.activeAddressId && ' · Selecionado'}
          </LinkRow>
          {removal===address.id ? <div className="kr-row">
            <button className="kr-textlink" onClick={()=>{if(update({homePersonal:removeDeliveryAddress(personal,address.id)}))setRemoval(undefined);}}>Confirmar remoção</button>
            <button className="kr-textlink" onClick={()=>setRemoval(undefined)}>Cancelar</button>
          </div> : <div className="kr-row">
            <button className="kr-textlink" aria-label={'Editar '+address.label} onClick={()=>{setEditing(address.id);setDraft(address);}}>Editar</button>
            <button className="kr-textlink" aria-label={'Remover '+address.label} onClick={()=>setRemoval(address.id)}>Remover</button>
          </div>}
        </div>)}
        <button className="kr-btn secondary" onClick={()=>{
          setEditing(undefined);setDraft({...EMPTY_DELIVERY_DRAFT,city:DELIVERY_CITIES.find(item=>item===city)??DELIVERY_CITIES[0]});
        }}>Adicionar endereço</button>
        <h3>Explorar outra cidade</h3>
        {DELIVERY_CITIES.map(candidate=><button type="button" key={candidate} className="kr-linkrow kr-row"
          aria-pressed={city===candidate} onClick={()=>{if(update({city:candidate}))close();}}><MapPin size={18}/><span>{candidate}</span><ChevronRight size={15}/></button>)}
      </> : <form className="kr-stack" onSubmit={event=>{
        event.preventDefault();
        const address=readDeliveryAddress({...draft,id:editing??crypto.randomUUID()});
        if(!address){setError('Preencha o apelido, a rua e o número.');return;}
        if(update({city:address.city,homePersonal:saveDeliveryAddress(personal,address)}))close();
      }}>
        <h3>{editing ? 'Editar endereço' : 'Novo endereço'}</h3>
        <p className="kr-muted">Salvo neste aparelho. Use um endereço fictício na prévia.</p>
        <label className="kr-field">Apelido<input placeholder="Casa ou Trabalho" required maxLength={32} value={draft.label} onChange={e=>setDraft({...draft,label:e.target.value})}/></label>
        <label className="kr-field">Cidade<select value={draft.city} onChange={e=>setDraft({...draft,city:e.target.value as DeliveryDraft['city']})}>
          {DELIVERY_CITIES.map(candidate=><option key={candidate}>{candidate}</option>)}</select></label>
        <div className="kr-location-fields">
          <label className="kr-field">Rua<input required maxLength={100} value={draft.street} onChange={e=>setDraft({...draft,street:e.target.value})}/></label>
          <label className="kr-field">Número<input required maxLength={16} value={draft.number} onChange={e=>setDraft({...draft,number:e.target.value})}/></label>
        </div>
        <label className="kr-field">Complemento (opcional)<input maxLength={100} value={draft.complement} onChange={e=>setDraft({...draft,complement:e.target.value})}/></label>
        {error && <p role="alert">{error}</p>}
        <button type="submit" className="kr-btn">Salvar endereço</button>
        <button type="button" className="kr-textlink" onClick={()=>{setDraft(null);setError('');}}>Cancelar</button>
      </form>}
    </Sheet>}
  </>;
}
