/* Original two-ink cuts. All lettering and venue names stay in HTML. */
function Sun({ x, y, r }: { x:number; y:number; r:number }) {
  return <g transform={`translate(${x} ${y}) scale(${r / 15})`} fill="currentColor">
    {Array.from({length:24}, (_,i) => <path key={i} transform={`rotate(${i * 15})`}
      d={i%2 ? 'M-1 -17 L.3 -23 1 -18Z' : 'M-1.3 -18 L1 -28 1.3 -17Z'}/>)}
    <path d="M-14 1Q-15-13-1-15Q12-16 15-2Q17 12 1 15Q-12 15-14 1"/>
  </g>;
}

function Mandacaru() {
  return <g fill="currentColor">
    <path d="M26 80 23 48Q4 51 4 37L4 19Q8 12 12 20L13 35Q15 39 23 36L22 8Q27-6 32 6L33 50Q43 51 44 41L44 29Q49 21 52 29L52 47Q50 60 33 60L31 80Z"/>
    <path d="M4 27 0 22 5 25 M32 13 36 9 31 17 M23 23 17 17 23 20 M52 34 56 30 51 38 M33 68 39 64 32 71"/>
    <path fill="var(--cut-paper)" d="M26 6 27 66 29 13 M8 20 10 36 7 31M47 30 47 48 49 37M33 55 44 50 41 54"/>
  </g>;
}

/** Decorative relief only. All plotted locations come from discoveryMap. */
export function Sertao() {
  return <g className="kr-x-land" fill="currentColor">
    <Sun x={64} y={72} r={20}/>
    <path d="M0 98 35 78 70 95 95 81 158 111 105 104 63 110 0 104Z"/>
    <path fill="var(--cut-paper)" d="M36 82 18 95 37 86 61 95ZM94 86 79 96 94 90 113 95Z"/>
    <path d="M0 108 92 115 0 113ZM0 118 49 122 0 124Z M121 50q9-4 17 1 5-10 18-9-14 4-17 15-7-7-18-7M108 65q7-4 12 1 5-7 12-6-7 3-11 10-8-5-13-5"/>
    <g transform="translate(8 64) scale(.56)"><Mandacaru/></g>
    <g transform="translate(241 211) rotate(7)"><Mandacaru/></g>
    <g transform="translate(214 257) rotate(-16) scale(.49)"><Mandacaru/></g>
    <path d="M155 320Q205 269 320 285V320ZM268 278 277 266 276 275 296 261 285 276 310 273 291 282Z"/>
    <path fill="var(--cut-paper)" d="M192 313Q251 289 318 291Q255 293 192 313 M224 314 286 300 258 309M277 313 320 302 320 306Z"/>
    <g fill="none" stroke="currentColor" opacity=".32">
      {Array.from({length:6},(_,i)=><path key={i} transform={`translate(0 ${6*i})`}
        d="M-7 186C67 127 84 181 142 123S174 8 242-36M81 337C112 273 152 287 181 234S276 125 359 133"/>)}
    </g>
    <path opacity=".2" d="M-4 321Q72 283 51 218T124 137Q214 118 219 74T359-10L349 16Q245 4 232 76T132 145Q46 152 62 214T0 337Z"/>
  </g>;
}

export function Panorama() {
  return <svg aria-hidden="true" className="kr-x-panorama" viewBox="0 0 170 80" fill="currentColor">
    <Sun x={62} y={36} r={17}/>
    <path d="M0 71 28 44 76 55 100 38 168 68 147 74 58 71ZM1 77 90 74 161 78Z"/>
    <path fill="var(--cut-paper)" d="M28 49 10 66 28 54 52 57ZM102 43 74 64 99 50 139 60Z"/>
    <g transform="translate(116 3) scale(.85)"><Mandacaru/></g>
  </svg>;
}

function Pan() {
  return <g fill="currentColor">
    <path d="M69 42Q62 31 79 31Q93 31 88 42Q112 43 124 56L38 58Q45 46 69 42ZM34 60 128 59 131 65 30 66Z"/>
    <path d="M39 69 121 68 119 75Q151 61 144 79Q140 89 118 88Q113 110 104 112L54 112Q45 107 42 89Q12 85 15 72Q17 65 41 76Z"/>
    <path fill="var(--cut-paper)" d="M21 74 40 80 41 85ZM139 74 118 80 118 84ZM47 72 50 93 52 72ZM55 74 55 98 59 76ZM65 74 63 104 68 83ZM106 100 115 75 112 94ZM48 53 68 45 62 50ZM77 36 83 36 82 39Z"/>
    <path d="M32 115 141 114 121 118 17 117ZM43 121 124 121 48 124ZM59 37Q44 33 52 22T49 7Q65 14 57 25T59 37M96 37Q86 30 97 19T97 3Q112 15 102 24T96 37M74 26Q68 21 75 14T75 2Q85 7 79 15T74 26"/>
    <path d="M24 33 27 41 34 42 27 46 25 54 21 46 12 44 21 40ZM135 20 138 32 147 35 138 39 134 50 131 39 123 34 131 32Z"/>
  </g>;
}

function Chapa() {
  return <g fill="currentColor">
    <path d="M95 35 116 35 132 7 153 11 152 16 135 13 124 36 147 36 138 108 109 107ZM92 31 148 32 149 37 91 36Z"/>
    <path fill="var(--cut-paper)" d="M122 42 120 99 126 55 126 42ZM137 44 132 102 139 79 141 45Z"/>
    <path d="M10 64Q14 31 58 31Q105 29 111 62L104 67 14 68Z"/>
    <path fill="var(--cut-paper)" d="M21 58 28 48 25 57ZM30 61 36 46 34 58ZM40 58 45 48 43 56ZM50 41 58 38 54 43ZM65 48 74 45 70 50ZM86 45 91 52 86 50ZM52 59 57 53 58 59ZM74 60 82 55 80 61Z"/>
    <path d="M10 70Q20 78 26 70L84 70 105 69Q116 72 110 79Q102 83 94 76L76 90 51 76Q39 76 34 81Q24 73 15 79Q5 80 10 70ZM11 84 24 80 34 86 51 80 76 94 95 81 111 85 109 96 11 96ZM13 100 107 99 102 111 21 111Z"/>
    <path d="M3 114 143 113 121 117 6 117ZM27 121 112 121 47 124ZM20 34 17 18 29 29ZM39 26 36 9 46 24ZM60 23 65 5 69 23ZM77 26 94 13 86 28Z"/>
  </g>;
}

export function CoverArt({ snack }: { snack:boolean }) {
  return <svg aria-hidden="true" viewBox="0 0 160 128" className="kr-x-cut">
    {snack ? <Chapa/> : <Pan/>}
  </svg>;
}
