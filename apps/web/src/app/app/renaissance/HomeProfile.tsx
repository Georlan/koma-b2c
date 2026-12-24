import { useEffect, useRef, useState } from 'react';
import { Camera, UserRound, PencilLine, ReceiptText, CreditCard, MapPin, Settings } from 'lucide-react';
import { localDisplayName } from '@koma-b2c/domain/consumer-profile';
import { Sheet } from './common';
import { useKomi, useSession } from './context';
import { FluidProfileMenu } from './FluidProfileMenu';
import { LocationSelector } from './LocationSelector';
import { DEVICE } from './storage';

async function squarePhoto(file: File) {
  if (file.size > 10 * 1024 * 1024 || !['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error();
  const image=await createImageBitmap(file);
  try {
    const size=Math.min(image.width,image.height);
    const canvas=document.createElement('canvas');
    canvas.width=192;
    canvas.height=192;
    const context=canvas.getContext('2d');
    if (!context || image.width*image.height>50_000_000) throw new Error();
    context.fillStyle='#fff';
    context.fillRect(0,0,192,192);
    context.drawImage(image,(image.width-size)/2,(image.height-size)/2,size,size,0,0,192,192);
    const photo=canvas.toDataURL('image/jpeg',.8);
    if (photo.length>100_000) throw new Error();
    return photo;
  } finally { image.close(); }
}

function Avatar({photo}: {photo?:string}) {
  return <span className="kr-home-avatar" aria-hidden="true">
    {photo ? <img src={photo} alt="" width={46} height={46}/> : <UserRound size={21} strokeWidth={1.8}/>}
  </span>;
}

function useFirstHomeGreeting(enabled: boolean) {
  const [greet,setGreet]=useState(false);
  useEffect(()=>{
    if (!enabled) return;
    const key=DEVICE+':greeting-seen';
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    const welcome=()=>{
      if(document.visibilityState!=='visible') return;
      try {
        if(localStorage.getItem(key)) return;
        localStorage.setItem(key,'1');
        if(!media.matches) setGreet(true);
      } catch { /* No persistence means no decorative replay. */ }
    };
    const start=window.setTimeout(welcome,300);
    document.addEventListener('visibilitychange',welcome);
    return ()=>{
      window.clearTimeout(start);
      document.removeEventListener('visibilitychange',welcome);
    };
  },[enabled]);
  return greet;
}

export function HomeProfile({profile=false}: {profile?:boolean} = {}) {
  const {data,member,update}=useSession();
  const {go}=useKomi();
  const [menu,setMenu]=useState(false);
  const [address,setAddress]=useState(false);
  const [open,setOpen]=useState(false);
  const [name,setName]=useState('');
  const [photo,setPhoto]=useState<string>();
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const trigger=useRef<HTMLButtonElement>(null);
  const input=useRef<HTMLInputElement>(null);
  const revision=useRef(0);
  const greet=useFirstHomeGreeting(!profile);
  const fullName=data.homeName || member.name;
  const firstName=fullName.split(/\s+/u)[0];

  function close() {
    revision.current++;
    setOpen(false);setBusy(false);
    requestAnimationFrame(()=>trigger.current?.focus({preventScroll:true}));
  }

  function edit() {
    setName(fullName);setPhoto(data.homeAvatar);setError('');setOpen(true);
  }
  const menuItems=[
    {id:'profile',label:'Meu perfil',icon:<UserRound/>,action:()=>go('profile')},
    {id:'edit',label:'Editar nome e foto',icon:<PencilLine/>,action:edit},
    {id:'orders',label:'Meus pedidos',icon:<ReceiptText/>,action:()=>go('orders')},
    {id:'payments',label:'Formas de pagamento',icon:<CreditCard/>,action:()=>go('profile','payments')},
    {id:'addresses',label:'Meus endereços',icon:<MapPin/>,action:()=>setAddress(true)},
    {id:'settings',label:'Configurações',icon:<Settings/>,action:()=>go('settings')},
  ];
  return <>
    <button className={profile?'kr-home-identity ki-profile-avatar':'kr-home-identity'} ref={trigger} type="button" aria-label={profile ? 'Editar nome e foto do perfil' : firstName ? 'Abrir menu do perfil de '+firstName : 'Abrir menu do perfil'} aria-haspopup="dialog" aria-expanded={profile?open:menu} onClick={()=>profile?edit():setMenu(true)}>
      <Avatar photo={data.homeAvatar}/>
    </button>
    {!profile && <span className="kr-home-hello" data-first-greeting={greet || undefined}>{firstName ? 'Oi, '+firstName : 'Oi, tudo bem?'}</span>}
    {menu&&!profile&&<FluidProfileMenu anchor={trigger} items={menuItems} onClose={()=>setMenu(false)}/>}
    {address&&!profile&&<LocationSelector direct onDirectClose={()=>{setAddress(false);requestAnimationFrame(()=>trigger.current?.focus({preventScroll:true}));}}/>}
    {open && <Sheet title="Seu perfil" close={close}>
      <form className="kr-stack kr-profile-editor" onSubmit={event=>{
        event.preventDefault();
        if (!busy && update({homeName:localDisplayName(name),homeAvatar:photo})) close();
      }}>
        <div className="kr-row">
          <Avatar photo={photo}/>
          <button type="button" className="kr-btn secondary" disabled={busy} onClick={()=>input.current?.click()}>
            <Camera size={17}/>{busy ? 'Preparando foto…' : photo ? 'Trocar foto' : 'Escolher foto'}
          </button>
          <input ref={input} type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={async event=>{
            const file=event.currentTarget.files?.[0];
            event.currentTarget.value='';
            if(!file) return;
            const current=++revision.current;
            setBusy(true);setError('');
            try { const next=await squarePhoto(file);if(current===revision.current)setPhoto(next); }
            catch { if(current===revision.current)setError('Não consegui abrir a imagem. Escolha JPG, PNG ou WebP de até 10 MB.'); }
            finally { if(current===revision.current)setBusy(false); }
          }}/>
        </div>
        {photo && <button type="button" className="kr-textlink kr-profile-remove" onClick={()=>{revision.current++;setBusy(false);setPhoto(undefined);setError('');}}>Remover foto</button>}
        {error && <p role="alert">{error}</p>}
        <label className="kr-field">Como podemos chamar você?<input value={name} maxLength={32} autoComplete="given-name" onChange={event=>setName(event.currentTarget.value)}/></label>
        <small className="kr-muted">Nome e foto ficam só neste navegador.</small>
        <button className="kr-btn" disabled={busy} type="submit">Salvar perfil</button>
      </form>
    </Sheet>}
  </>;
}
