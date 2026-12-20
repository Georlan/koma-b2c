import { guideStore as getJournalStore, visitName as getJournalVisitName } from '@koma-b2c/domain/renaissance-catalog';
import { useState } from 'react';
import { Check, Download, LockKeyhole, Map, PencilLine, Pin, Share2, Ticket, UsersRound } from 'lucide-react';
import {
  BADGES, BADGE_SERIES, FLAVORS, RULE_VERSION, SHOWCASE_LIMIT,
  badgeProgress, getTaste, type BadgeId, CASHEW, quarterChallenge,
} from '@koma-b2c/domain/identity-engine';
import { formatVisitDate } from '@koma-b2c/domain/prototype-journal';
import { LinkRow } from './common';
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
  return <div className="kr-stack">
    <div className="ki-series">
      <span className="kr-label">Insígnias permanentes</span>
      <h1 className="kr-title">{BADGE_SERIES}</h1>
      <div className="kr-row kr-spread">
        <strong>{identity.awards.length}/{BADGES.length} conquistadas</strong>
        <span>{identity.showcase.length}/{SHOWCASE_LIMIT} na vitrine</span>
      </div>
    </div>
    <div className="ki-badge-grid">{BADGES.map(badge => {
      const unlocked = identity.awards.some(award => award.id === badge.id);
      const pinned = identity.showcase.includes(badge.id);
      return <button key={badge.id} onClick={() => go('badges', badge.id)}>
        <BadgeArt id={badge.id}/>
        <strong>{badge.name}</strong>
        {unlocked ? <span className="ki-award">{pinned ? <Pin size={13}/> : <Check size={14}/>}{pinned ? 'Na vitrine' : 'Conquistada'}</span> :
          <span><LockKeyhole size={13}/><span className="ki-reader">Bloqueada, progresso </span>{scores[badge.id]} de {badge.target}</span>}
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

function Flower({ taste }: { taste: ReturnType<typeof getTaste> }) {
  // Seven fixed axes. Only explicit selections fill a petal. One record can carry multiple flavors.
  return <svg className="ki-flower" viewBox="-86 -86 172 172" aria-hidden="true">
    {FLAVORS.map((flavor, index) => {
      const count = taste.flavors.find(item => item.name === flavor)?.count ?? 0;
      return <g key={flavor} transform={'rotate(' + (index * 360 / FLAVORS.length) + ')'}>
        <path d="M0 -11Q-35 -42 0 -80Q35 -42 0 -11Z" fill="none" strokeWidth="1.8" stroke="currentColor"/>
        <path d="M0 -11Q-26 -42 0 -72Q26 -42 0 -11Z" fill={count ? 'var(--koma-r-' + ['corn','pistachio','orange'][index % 3] + ')' : 'none'}
          stroke="currentColor" strokeWidth="1.2" transform={count ? 'scale(' + (.65 + .35 * Math.sqrt(count / taste.tagged)) + ')' : undefined}/>
        <path d="M0 -13V-59M0 -32L9 -44M0 -32L-9 -44M0 -43L6 -53M0 -43L-6 -53M0 -23L7 -32M0 -23L-7 -32"
          fill="none" stroke={count ? 'var(--koma-r-black)' : 'currentColor'} strokeWidth="1.3"/>
        <g transform="rotate(25.71)" fill="currentColor">
          <path d="M0 -27L-2.3 -57L0 -66L2.3 -57Z"/><circle cy="-72" r="2.7"/>
        </g>
      </g>;
    })}
    <circle r="14" fill="var(--koma-r-palm)" stroke="currentColor" strokeWidth="1.6"/>
    <circle r="10" fill="var(--koma-r-corn)"/>
    <circle r="5" fill="var(--koma-r-palm)"/>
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
  const years = [...new Set(identity.entries.map(entry => entry.date.slice(0, 4)))].sort().reverse();
  const [year, setYear] = useState(years[0]);
  const entries = identity.entries.filter(entry => entry.date.startsWith(year)).reverse().sort((a,b) => a.date.localeCompare(b.date));
  const taste = getTaste({ ...identity, entries });
  return <div className="kr-stack">
    <h1 className="kr-title">Retrospectiva</h1>
    {years.length > 1 && <div className="ki-chips">{years.map(y => <button key={y} aria-pressed={year === y} onClick={() => setYear(y)}>{y}</button>)}</div>}
    {entries.length < 2 ? <div className="ki-empty ki-first">
      <BadgeArt id="words"/>
      <h2>Um ano de memórias</h2>
      <p>Registre duas experiências no mesmo ano.</p>
    </div> : <>
      <article className="ki-year">
        <div>
          <span className="kr-label">Meu ano à mesa</span>
          <h2>{year}</h2>
          <p>{entries.length} registros no Diário</p>
        </div>
        <BadgeArt id={taste.cities.length > 1 ? 'sail' : 'words'}/>
      </article>
      <section className="ki-section">
        <span className="kr-label">A primeira página · {formatVisitDate(entries[0].date)}</span>
        <h2>{getJournalVisitName(entries[0])}</h2>
        {entries[0].dishName && <p>{entries[0].dishName}</p>}
      </section>
      <section className="ki-section">
        <h2>O que ficou</h2>
        {taste.cities.length > 0 && <p>Cidades do Diário — {taste.cities.join(', ')}.</p>}
        {taste.ready && <p>Sabores marcados — {taste.flavors.map(f => f.name).join(', ')}.</p>}
        <p>Você marcou “Repetiria” em {entries.filter(e => identity.details[e.id]?.repeat).length} de {entries.length} registros.</p>
      </section>
    </>}
    <button className="kr-btn" onClick={() => go('journal')}>Ver Diário</button>
  </div>;
}

export function TasteProfile() {
  const { identity, go, route } = useKomi();
  if (route.id === 'duo') return <Duo/>;
  if (route.id === 'year') return <Retrospective/>;
  const taste = getTaste(identity);
  return <div className="kr-stack">
    <h1 className="kr-title">DNA gastronômico</h1>
    <div className="ki-taste">
      <Flower taste={taste}/>
      <div>
        <span className="kr-label">Do seu Diário</span>
        <h2>{taste.ready ? 'Sua paleta' : 'Em formação'}</h2>
        <p>{taste.tagged}{!taste.ready && ' de 3'} registros com sabores</p>
      </div>
    </div>
    {taste.flavors.length > 0 && <section className="ki-section">
      <h2>Sabores marcados</h2>
      {taste.flavors.map(({ name, count }) => <div className="ki-bar" key={name}>
        <span>{name}</span><meter min={0} max={taste.tagged} value={count} aria-label={name}/><strong>{count}</strong>
      </div>)}
    </section>}
    {!taste.ready && <>
      <p>Marque sabores no Diário para preencher as pétalas.</p>
      <button className="kr-btn" onClick={() => go('register', 'flavors')}><PencilLine size={18}/>Registrar sabores</button>
    </>}
    {taste.categories.length > 0 && <section className="ki-section">
      <h2>Cozinhas do Guia</h2>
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
    {taste.cities.length ? <div className="ki-stamps">{taste.cities.map(city =>
      <span key={city}>{city}</span>)}</div> : <p>Cada cidade no Diário rende um carimbo.</p>}
    {inMap && <button className="kr-btn" onClick={() => go('map', 'visited')}><Map size={20}/>Ver mapa pessoal</button>}
    {!inMap && <button className="kr-btn" onClick={() => go('register')}>Registrar experiência</button>}
    <LinkRow icon={<BadgeArt id="sail"/>} onClick={() => go('badges', 'sail')} >Desafio Bons ventos</LinkRow>
  </div>;
}
