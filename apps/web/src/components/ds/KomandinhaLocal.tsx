import { KOMANDINHA as art } from '@koma-b2c/design-tokens/icons/komandinha';

export function KomandinhaLocal({ wave = false }: { wave?: boolean }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 112 108"
      className={wave ? 'local-mascot local-mascot-greeting' : 'local-mascot'}
      fill="none" stroke={art.ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
      <path d={art.leftHand} fill={art.paper} />
      <path d={art.body} fill={art.paper} />
      <path d={art.foldPath} fill={art.fold} />
      <path d={art.rightHand} fill={art.paper} className="local-mascot-hand" />
      <path d={art.eyes} />
      <path d={art.smile} />
      <path d={art.lines} stroke={art.fold} strokeWidth="3" />
      <ellipse cx="44" cy="54" rx="3.1" ry="1.8" fill={art.cheeks} stroke="none" />
      <ellipse cx="76" cy="54" rx="3.1" ry="1.8" fill={art.cheeks} stroke="none" />
    </svg>
  );
}
