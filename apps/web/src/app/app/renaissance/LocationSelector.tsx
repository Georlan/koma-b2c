import { useRef, useState } from 'react';
import { ChevronDown, ChevronRight, Crosshair, MapPin } from 'lucide-react';
import {
  chooseDeliveryAddress, DELIVERY_CITIES, deliveryAddressLine, EMPTY_DELIVERY_DRAFT, preferredDeliveryAddress,
  readDeliveryAddress, removeDeliveryAddress, saveDeliveryAddress, type DeliveryDraft,
} from '@koma-b2c/domain/prototype-home-personal';
import { useBrowseLocation } from '../useBrowseLocation';
import { useKomi, useSession } from './context';
import { LinkRow, Sheet } from './common';

export function LocationSelector({home=false, account=false, direct=false, onDirectClose}: {home?:boolean;account?:boolean;direct?:boolean;onDirectClose?:()=>void}) {
  const { city } = useKomi();
  const { data, update } = useSession();
  const personal = data.homePersonal;
  const saved = preferredDeliveryAddress(personal,city);
  const [open, setOpen] = useState(direct);
  const [draft, setDraft] = useState<DeliveryDraft | null>(null);
  const [editing, setEditing] = useState<string>();
  const [removal, setRemoval] = useState<string>();
  const [error, setError] = useState('');
  const trigger = useRef<HTMLButtonElement>(null);
  const gps = useBrowseLocation({ active: open, enabled: false, city,
    onUse: current => update({ city: current.city }) });
  const title = saved ? saved.street + ', ' + saved.number : city;

  function close() {
    gps.cancel(); setOpen(false); setDraft(null); setEditing(undefined); setRemoval(undefined); setError('');
    if(direct)onDirectClose?.();
    else requestAnimationFrame(() => trigger.current?.focus());
  }
  return <>
    {direct ? null : account ? <button ref={trigger} type="button" className="kr-linkrow kr-row" aria-haspopup="dialog" aria-expanded={open} onClick={()=>setOpen(true)}>
      <MapPin size={21}/><span>Meus endereços<small className="kr-muted">{saved ? saved.label : 'Adicionar ou editar endereço'}</small></span><ChevronRight size={18}/>
    </button> : <button ref={trigger} className={'kr-city kr-location-trigger'+(home ? ' kr-home-location' : '')} type="button"
      aria-label={saved ? 'Endereço de entrega: ' + title : 'Escolher localização: ' + title}
      aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
      {!home && <i className="kr-location-pin" aria-hidden="true"><MapPin size={19}/></i>}
      <span><strong>{title}</strong></span>
      <ChevronDown size={home ? 11 : 15} aria-hidden="true"/>
    </button>}
    {open && <Sheet title="Sua localização" close={close}>
      {!draft ? <>
        <LinkRow icon={<Crosshair size={20}/>} detail="Localize sua cidade para explorar restaurantes."
          onClick={()=>{ if (!gps.pending) gps.locate(); }}>{gps.pending ? 'Localizando…' : 'Usar minha localização'}</LinkRow>
        {gps.message && <p role="status">{gps.message}</p>}
        <h3>Endereços salvos</h3>
        {personal.addresses.map(address=><div key={address.id} className="kr-location-saved">
          <LinkRow icon={<MapPin size={19}/>} detail={deliveryAddressLine(address)}
            onClick={()=>{if(update({ city: address.city, homePersonal: chooseDeliveryAddress(personal,address.id) }))close();}}>
            {address.label}{address.id===saved?.id && ' · Selecionado'}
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
      </> : <form className="kr-stack kr-location-form" onSubmit={event=>{
        event.preventDefault();
        const address=readDeliveryAddress({...draft,id:editing??crypto.randomUUID()});
        if(!address){setError('Preencha o apelido, a rua e o número.');return;}
        if(update({city:address.city,homePersonal:chooseDeliveryAddress(saveDeliveryAddress(personal,address),address.id)}))close();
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
        <div className="kr-row kr-location-form-actions">
          <button type="submit" className="kr-btn">Salvar endereço</button>
          <button type="button" className="kr-textlink" onClick={()=>{setDraft(null);setError('');}}>Cancelar</button>
        </div>
      </form>}
    </Sheet>}
  </>;
}
