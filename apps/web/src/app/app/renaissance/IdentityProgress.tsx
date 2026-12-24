import { guideStore as getJournalStore, visitName as getJournalVisitName } from '@koma-b2c/domain/renaissance-catalog';
import { useState } from 'react';
import { Check, Download, LockKeyhole, Map, PencilLine, Pin, Share2, Ticket, UsersRound } from 'lucide-react';
import {
  BADGES, BADGE_SERIES, FLAVORS, RULE_VERSION, SHOWCASE_LIMIT,
  badgeProgress, getTaste, type BadgeId, CASHEW, quarterChallenge,
} from '@koma-b2c/domain/identity-engine';
import { formatVisitDate } from '@koma-b2c/domain/prototype-journal';
import { LinkRow } from './common';
import { flavorAxes } from '@koma-b2c/domain/identity-caderno';
import { yearInReview } from '@koma-b2c/domain/year-in-review';
import { IdentityMemoryChapters } from './IdentityMemoryChapters';
import { nextPersonalBadge, passportPages } from '@koma-b2c/domain/identity-passport';
import { MarmitinhaArt } from './MarmitinhaArt';
import { Mar } from './IdentityPrint';
import { useKomi } from './context';

export function BadgeArt({ id }: { id: string }) {
  return <img className="ki-art" width={160} height={160} src={'/renaissance/badges/' + id + '.svg'} alt=""/>;
}

// Deliberately exclude the profile, date, unverified review, visit and location.
type Print = typeof BADGES[number] | typeof CASHEW;
async function generateCard(badge: Print, collection: string) {
  const image = new Image();
  image.src = '/renaissance/badges/' + badge.id + '.svg';
  await Promise.all([image.decode(), document.fonts.ready]);
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  const surface = document.querySelector('.ki');
  if (!ctx || !surface) throw new Error();
  const css = getComputedStyle(surface);
  const color = (name: string) => css.getPropertyValue('--koma-r-' + name).trim();
  ctx.fillStyle = color('black');
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.lineWidth = 3;
  ctx.strokeStyle = color('corn');
  ctx.strokeRect(44, 44, 992, 1262);
  ctx.textAlign = 'center';
  ctx.fillStyle = color('corn');
  ctx.font = '700 44px sans-serif';
  ctx.fillText('KÔMI   /   ' + collection.toLocaleUpperCase('pt-BR'), 540, 162, 900);
  ctx.drawImage(image, 165, 212, 750, 750);
  ctx.fillStyle = color('cream');
  ctx.font = "680 102px 'Fraunces K', serif";
  ctx.fillText(badge.name, 540, 1080, 920);
  ctx.font = '600 36px sans-serif';
  ctx.fillText('Insígnia pessoal · Demonstração', 540, 1216);
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(
    result => result ? resolve(result) : reject(new Error('Falha ao exportar cartão.')), 'image/png',
  ));
  return new File([blob], 'komi-' + badge.id + '.png', { type: blob.type });
}

function CardActions({badge, collection}: {badge:Print; collection:string}) {
  const {notify,share}=useKomi();
  async function exportCard(send: boolean) {
    const title = 'KÔMI · ' + collection;
    const text = badge.name + ' · Insígnia pessoal de demonstração.';
    try {
      const file = await generateCard(badge,collection);
      if (send) {
        if (navigator.canShare?.({ files: [file] })) await navigator.share({ title, text, files: [file] });
        else share(title, text);
        return;
      }
      const link = document.createElement('a');
      link.href = URL.createObjectURL(file);
      link.download = file.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      if (send) share(title, text);
      else notify('Não foi possível gerar o cartão. Tente de novo.');
    }
  }
  return <>
      <div className="ki-pair">
        <button className="kr-btn secondary" onClick={() => void exportCard(false)}>
          <Download size={18}/>Baixar cartão
        </button>
        <button className="kr-btn secondary" onClick={() => void exportCard(true)}>
          <Share2 size={18}/>Compartilhar
        </button>
      </div>
      <small>Sem nome, data ou registros privados.</small>
  </>;
}

function BadgeDetail({ id }: { id: BadgeId }) {
  const { identity, setIdentity, notify, go } = useKomi();
  const badge = BADGES.find(b => b.id === id)!;
  const award = identity.awards.find(earned => earned.id === id);
  const pinned = identity.showcase.includes(id);
  function toggle() {
    if (!pinned && identity.showcase.length >= SHOWCASE_LIMIT) return notify('Retire uma insígnia da vitrine primeiro.');
    const showcase = pinned ? identity.showcase.filter(key => key !== id) : [...identity.showcase, id];
    if (setIdentity({ ...identity, showcase })) notify(pinned ? 'Removida da vitrine' : 'Em destaque no Perfil');
  }
  return <div className="kr-stack">
    <article className="ki-poster">
      <span className="kr-label">KÔMI · {BADGE_SERIES}</span>
      <BadgeArt id={id}/>
      <h1 className="kr-title">{badge.name}</h1>
      <span>{award ? 'Conquistada em ' + formatVisitDate(award.date) : 'Progresso · ' + badgeProgress(identity)[id] + ' de ' + badge.target}</span>
    </article>
    <div className="ki-section">
      <span className="kr-label">Coleção permanente · Regra v{award?.version ?? RULE_VERSION}</span>
      <p>{badge.criteria}</p>
    </div>
    {award ? <>
      <button className="kr-btn" aria-pressed={pinned} onClick={toggle}><Pin size={18}/>{pinned ? 'Retirar da vitrine' : 'Destacar no Perfil'}</button>
      <CardActions badge={badge} collection={BADGE_SERIES}/>
    </> : <button className="kr-btn" onClick={() => id === 'fruit' ? go('home') : go('register')}>
      {id === 'fruit' ? 'Escolher favoritos' : 'Registrar no Diário'}
    </button>}
  </div>;
}

function QuarterDetail() {
  const { identity, go, route } = useKomi();
  const challenge = quarterChallenge(identity);
  const selected = identity.seasons?.find(a => a.edition === route.item) ?? challenge.award;
  const edition = selected ? selected.edition.slice(-1) + 'º trimestre de ' + selected.edition.slice(0,4) : challenge.label;
  const others = identity.seasons?.filter(a => a.edition !== selected?.edition) ?? [];
  return <div className="kr-stack">
    <article className="ki-poster ki-cashew">
      <span className="kr-label">{edition}</span>
      <BadgeArt id="caju"/>
      <h1 className="kr-title">{CASHEW.name}</h1>
      {selected ? <span>Conquistada em {formatVisitDate(selected.date)}</span> :
        <span>{challenge.places}/{CASHEW.places} lugares · {challenge.flavors}/{CASHEW.flavors} sabores</span>}
    </article>
    <div className="ki-section">
      <span className="kr-label">Temporada · Regra v{selected?.version ?? CASHEW.version}</span>
      <p>{CASHEW.criteria}</p>
    </div>
    {selected ? <CardActions badge={CASHEW} collection={edition}/> :
      <button className="kr-btn" onClick={()=>go('register','flavors')}>Registrar sabores</button>}
    {others.length>0 && <details className="kr-details">
      <summary>Outras edições</summary>
      {others.slice().reverse().map(a=><LinkRow key={a.edition}
        onClick={()=>go('badges','caju',a.edition)}>{a.edition} · {formatVisitDate(a.date)}</LinkRow>)}
    </details>}
  </div>;
}

export function BadgeGallery() {
  const { identity, go, route } = useKomi();
  if (route.id === 'caju') return <QuarterDetail/>;
  const challenge=quarterChallenge(identity);
  const selected = BADGES.find(b => b.id === route.id);
  if (selected) return <BadgeDetail id={selected.id}/>;
  const scores = badgeProgress(identity);
  const next = nextPersonalBadge(identity);
  return <div className="kr-stack">
    <div className="ki-series">
      <span className="kr-label">Insígnias permanentes</span>
      <h1 className="kr-title">{BADGE_SERIES}</h1>
      <div className="kr-row kr-spread">
        <strong>{identity.awards.length}/{BADGES.length} conquistadas</strong>
        <span>{identity.showcase.length}/{SHOWCASE_LIMIT} na vitrine</span>
      </div>
    </div>
    {!!next && <section className="ki-next-badge" aria-label="Sua próxima insígnia">
      <div className="kr-row"><MarmitinhaArt/><span className="kr-label">Sua próxima insígnia</span></div>
      <div className="kr-row"><BadgeArt id={next.id}/><div><h2>{next.name}</h2><p>{next.criteria}</p><small>{scores[next.id]} de {next.target} · critério pessoal, sem prazo</small></div></div>
      <button className="kr-btn" onClick={()=>next.id==='fruit'?go('profile','favorites'):next.id==='spice'?go('register','flavors'):go('register')}>{next.id==='fruit'?'Escolher favoritos':'Registrar próxima experiência'}</button>
    </section>}
    <div className="ki-badge-grid">{BADGES.map(badge => {
      const unlocked = identity.awards.some(award => award.id === badge.id);
      const pinned = identity.showcase.includes(badge.id);
      return <button key={badge.id} onClick={() => go('badges', badge.id)}>
        <BadgeArt id={badge.id}/>
        <strong>{badge.name}</strong>
        {unlocked ? <span className="ki-award">{pinned ? <Pin size={13}/> : <Check size={14}/>}{pinned ? 'Na vitrine' : 'Conquistada'}</span> :
          <span><LockKeyhole size={13}/><span className="ki-reader">Bloqueada, progresso </span>{scores[badge.id]} de {badge.target}</span>}
        {!unlocked&&<small className="ki-badge-criterion">{badge.criteria}</small>}
      </button>;
    })}</div>
    <button className="ki-harvest" onClick={()=>go('badges','caju')}>
      <BadgeArt id="caju"/>
      <span>{challenge.label}<strong>{CASHEW.name}</strong></span>
      {challenge.award?<Check/>:<PencilLine size={19}/>}
    </button>
    <small>Progresso salvo neste dispositivo.</small>
  </div>;
}

function FlavorRadar({ axes, tagged }: { axes: ReturnType<typeof flavorAxes>['axes']; tagged: number }) {
  const point=(index:number,radius:number)=> {
    const angle=index * Math.PI * 2 / axes.length - Math.PI / 2;
    return [Math.cos(angle)*radius,Math.sin(angle)*radius] as const;
  };
  const ring=(ratio:number)=>axes.map((_,index)=>point(index,ratio*78).join(',')).join(' ');
  const data=axes.map((axis,index)=>point(index,78*axis.count/tagged).join(',')).join(' ');
  return <svg className="ki-radar" viewBox="-135 -116 270 232" role="img" aria-label="Frequência dos sabores nos registros marcados">
    {[.25,.5,.75,1].map(ratio=><polygon key={ratio} points={ring(ratio)} fill="none" stroke="var(--koma-r-line)" />)}
    {axes.map((axis,index)=>{
      const [x,y]=point(index,78),[lx,ly]=point(index,96);
      return <g key={axis.name}><line x1={0} y1={0} x2={x} y2={y} stroke="var(--koma-r-line)"/>
        <text x={lx} y={ly+4} textAnchor="middle" fill="currentColor" fontSize={11}>{axis.name}</text></g>;
    })}
    <polygon points={data} fill="var(--koma-r-accent)" fillOpacity=".18" stroke="var(--koma-r-accent)" strokeWidth={2.5}/>
    {axes.map((axis,index)=>{const [x,y]=point(index,78*axis.count/tagged);return <circle key={axis.name} cx={x} cy={y} r={3} fill="var(--koma-r-accent)"/>;})}
  </svg>;
}

function Duo() {
  const [step, setStep] = useState(0);
  const [choices, setChoices] = useState<string[][]>([[], []]);
  const both = choices[0].filter(key => choices[1].includes(key));
  return <div className="kr-stack">
    <div><span className="kr-label">Duelo de sabores</span><h1 className="kr-title">A dois</h1></div>
    {step < 2 ? <>
      <h2>{step ? 'Agora, passe a vez.' : 'Sua vez.'}</h2>
      <p>Escolha dois sabores. A rodada some ao sair.</p>
      <div className="ki-chips">{FLAVORS.map(flavor => {
        const picked = choices[step].includes(flavor);
        return <button key={flavor} aria-pressed={picked} disabled={!picked && choices[step].length === 2}
          onClick={() => setChoices(choices.map((list, i) => i !== step ? list :
            picked ? list.filter(item => item !== flavor) : [...list, flavor]))}>{flavor}</button>;
      })}</div>
      <button className="kr-btn" disabled={choices[step].length < 2} onClick={() => setStep(step + 1)}>
        {step === 0 ? 'Passar a vez' : 'Ver afinidade'}
      </button>
    </> : <>
      <div className="ki-empty ki-first">
        <BadgeArt id="fruit"/>
        <h2>{both.length ? both.join(' e ') : 'Duas escolhas diferentes'}</h2>
        <p>{both.length ? 'Sabores em comum nesta rodada.' : 'Nenhum sabor em comum nesta rodada.'}</p>
      </div>
      <button className="kr-btn" onClick={() => { setChoices([[], []]); setStep(0); }}>Jogar de novo</button>
    </>}
  </div>;
}

function Retrospective() {
  const { identity, go } = useKomi();
  const [requested, setYear] = useState<string>();
  const { year, years, entries, taste, repeats } = yearInReview(identity, requested);
  return <div className="kr-stack">
    <div><span className="kr-label">Seu caderno · memórias</span><h1 className="kr-title">Retrospectiva</h1></div>
    {years.length > 1 && <div className="ki-chips">{years.map(y => <button key={y} aria-pressed={year === y} onClick={() => setYear(y)}>{y}</button>)}</div>}
    {entries.length>0 && <article className="ki-album-cover">
      <span className="kr-label">Meu ano à mesa</span><h2>{year}</h2>
      <p>{entries.length} {entries.length===1?'memória':'memórias'}{taste.cities.length>0?' · '+taste.cities.join(', '):''}</p>
      {repeats>0 && <small>{repeats} {repeats===1?'experiência que repetiria':'experiências que repetiria'}</small>}
    </article>}
    <IdentityMemoryChapters identity={identity} entries={entries}/>
    <button className="kr-btn" onClick={() => go(entries.length?'journal':'register')}>{entries.length?'Ver Diário':'Registrar primeira experiência'}</button>
  </div>;
}

export function TasteProfile() {
  const { identity, go, route, guideStudy } = useKomi();
  if (route.id === 'duo') return <Duo/>;
  if (route.id === 'year') return <Retrospective/>;
  const taste = getTaste(identity), { axes, tagged, ready } = flavorAxes(identity);
  return <div className="kr-stack">
    <div><span className="kr-label">Seu caderno · descobertas</span><h1 className="kr-title">DNA gastronômico</h1></div>
    {!ready ? <article className="ki-dna-paper">
      <span className="kr-label">Do seu Diário</span>
      <h2>Sua primeira página de sabores</h2>
      <p>{tagged ? tagged+(tagged===1?' registro com sabores':' registros com sabores')+' · mínimo de 3 para desenhar sua paleta.' : 'Ainda não há sabores marcados. O desenho nasce das suas escolhas.'}</p>
      <div className="ki-dna-lines">{axes.map(axis=><span key={axis.name}>{axis.name}<i/></span>)}</div>
    </article> : <article className="ki-dna-paper">
      <span className="kr-label">O que você marcou</span><h2>Sua paleta</h2>
      <p>{tagged} registros com sabores · contagem, não avaliação.</p>
      <FlavorRadar axes={axes} tagged={tagged}/>
      <div className="ki-radar-list">{axes.map(({name,count})=><div key={name}><span>{name}</span><strong>{count} de {tagged}</strong></div>)}</div>
      <small>Um registro pode ter vários sabores. O desenho não prevê seu gosto nem mede afinidade com restaurantes.</small>
    </article>}
    {!ready && <button className="kr-btn" onClick={() => go('register', 'flavors')}><PencilLine size={18}/>Registrar sabores</button>}
    {taste.categories.length > 0 && <section className="ki-section">
      <h2>{guideStudy?'Cozinhas do Guia':'Cozinhas das visitas'}</h2>
      {taste.categories.map(category => <div key={category.name} className="kr-row kr-spread">{category.name}<strong>{category.count}</strong></div>)}
    </section>}
    <div>
      <LinkRow icon={<UsersRound/>} onClick={() => go('dna', 'duo')}>Duelo de sabores</LinkRow>
      <LinkRow icon={<Ticket/>} onClick={() => go('dna', 'year')}>Retrospectiva</LinkRow>
    </div>
  </div>;
}

export function Passport() {
  const { identity, go, guideStudy } = useKomi();
  const taste = getTaste(identity);
  const regional = identity.entries.filter(entry => identity.details[entry.id]?.regional);
  const inMap = guideStudy && identity.entries.some(entry => !!getJournalStore(entry.restaurantId)?.marketplace?.location);
  return <div className="kr-stack">
    <h1 className="kr-title">Passaporte</h1>
    <div className="ki-passport">
      <div className="ki-sea"><Mar/><BadgeArt id="sail"/></div>
      <div className="ki-stats">
        <span><strong>{taste.cities.length}</strong>Cidades</span>
        <span><strong>{taste.places}</strong>Lugares</span>
        <span><strong>{regional.length}</strong>Regionais</span>
      </div>
    </div>
    <p className="kr-muted">As páginas guardam cidades do seu Diário. O piloto não representa cobertura comercial.</p>
    <div className="ki-passport-pages">{passportPages(identity).map(page=><article key={page.city} className="ki-passport-leaf" data-stamped={page.stamped}>
      <span className="kr-label">{page.pilot?'Cidade do piloto':'Memória pessoal'}</span>
      <h2>{page.city}</h2>
      <div className="ki-page-stamp">{page.stamped?<><Check size={20}/>Carimbo registrado</>:<><Map size={20}/>Aguardando seu registro</>}</div>
      <p>{page.stamped?'Cidade presente no seu Diário.':'Registre uma experiência nesta cidade.'}</p>
    </article>)}</div>
    {inMap && <button className="kr-btn" onClick={() => go('map', 'visited')}><Map size={20}/>Ver mapa pessoal</button>}
    {!inMap && <button className="kr-btn" onClick={() => go('register')}>Registrar experiência</button>}
    <LinkRow icon={<BadgeArt id="sail"/>} onClick={() => go('badges', 'sail')} detail={BADGES.find(b=>b.id==='sail')?.criteria}>Desafio Bons ventos</LinkRow>
  </div>;
}
