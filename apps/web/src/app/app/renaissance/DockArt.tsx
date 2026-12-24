import './dock-art.css';

export type DockArtName = 'home' | 'explore' | 'club' | 'journal' | 'profile';

// One 28-unit grid: editorial plate, compass, ticket, notebook and personal stamp.
export function DockArt({name, animated}: {name: DockArtName; animated: boolean}) {
  return <>
    {name==='club' && <svg className="kr-dock-seal" data-dock-seal aria-hidden="true" focusable="false"
      viewBox="-2 -2 104 104" width="54" height="51" preserveAspectRatio="none">
      <polygon points="49,0 59,6 70,3 77,12 89,14 91,26 99,34 96,46 100,56 93,65 93,77 82,81 77,92 65,92 55,100 45,96 33,99 24,90 12,88 10,77 1,70 4,57 0,46 6,38 6,25 17,20 22,9 34,10"/>
    </svg>}
    <svg className="kr-dock-art" data-dock-icon={name} data-dock-play={animated || undefined}
    width="26" height="26" viewBox="0 0 28 28" aria-hidden="true" focusable="false"
    fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
    {name==='home' && <>
      <path data-dock-part="roof" d="M3.5 12.4 14 4l10.5 8.4"/>
      <path d="M6.4 11.5v10.7a1.6 1.6 0 0 0 1.6 1.6h12a1.6 1.6 0 0 0 1.6-1.6V11.5"/>
      <path d="M10 19.6h8m-7.6-2a3.6 3.6 0 0 1 7.2 0M14 13.7v-.8"/>
    </>}
    {name==='explore' && <>
      <circle cx="14" cy="14" r="9.6"/>
      <path d="M14 5.2v2.1m0 13.4v2.1M5.2 14h2.1m13.4 0h2.1" opacity=".66"/>
      <g data-dock-part="needle"><path d="m18.8 9.2-2.9 6.7-6.7 2.9 2.9-6.7 6.7-2.9Z"/><path d="m12.1 12.1 3.8 3.8"/></g>
    </>}
    {name==='club' && <g data-dock-part="flip">
      <path d="M5.6 6.5h16.8l1.6 1.6v3a2.9 2.9 0 0 0 0 5.8v3l-1.6 1.6H5.6L4 19.9v-3a2.9 2.9 0 0 0 0-5.8v-3l1.6-1.6Z"/>
      <path d="M17.7 8.7v1.2m0 3.5v1.2m0 3.5v1.2" opacity=".72"/>
      <path d="M8 14.2h7.3m-6.9-1.8a3.2 3.2 0 0 1 6.4 0m-3.2-3.2v-.8m-2 7.7h4" />
    </g>}
    {name==='journal' && <>
      <path d="M14 8.6C10.5 6.1 6.9 5.8 4 7.1v14.1c3.2-1.1 6.7-.6 10 1.8 3.3-2.4 6.8-2.9 10-1.8V7.1c-2.9-1.3-6.5-1-10 1.5Zm0 0v14.2M7.6 11.3c1.2-.1 2.3.2 3.5.7m-3.5 3c1.2-.1 2.3.2 3.5.7"/>
      <g data-dock-part="page"><path d="M17 11.9c1.2-.5 2.3-.8 3.5-.7m-3.5 4.4c1.2-.5 2.3-.8 3.5-.7"/></g>
    </>}
    {name==='profile' && <>
      <path data-dock-part="stamp" d="M14 4.2c5.4 0 9.8 4.4 9.8 9.8s-4.4 9.8-9.8 9.8-9.8-4.4-9.8-9.8 4.4-9.8 9.8-9.8Z"/>
      <circle cx="14" cy="11" r="2.8"/>
      <path d="M8.7 20v-.6a5.3 5.3 0 0 1 10.6 0v.6"/>
    </>}
  </svg></>;
}
