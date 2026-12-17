// Two cuts of the same sun for the covers. These marks are decorative, never earned stamps.
function Sun({ x, y }: { x: string; y: string }) {
  // The ground stretches with the paper, the sun keeps a circular face.
  return <svg x={x} y={y} viewBox="-156 -78 312 156" overflow="visible">
    {Array.from({ length: 36 }, (_, i) => <path key={i} transform={`rotate(${i * 10})`}
      d={i % 2 ? 'M-1 -35L0 -50L1 -35Z' : 'M-1.5 -35L0 -66L1.5 -35Z'}/>)}
    <circle r="30" stroke="currentColor" strokeWidth="2.4" fill="var(--koma-r-orange)"/>
    <path d="M-24 3A24 24 0 0 1 13 -20M-19 -5Q-15 -18 -5 -19" stroke="currentColor" strokeWidth="1.6" fill="none"/>
  </svg>;
}

export function Sertao() {
  return <svg className="ki-cut" aria-hidden="true" fill="currentColor">
    <Sun x="22%" y="-15%"/>
    <svg viewBox="0 0 360 180" preserveAspectRatio="none">
      <path d="M139 48q9 -4 15 2q2 -8 11 -8q-6 2 -10 13q-6 -7 -16 -7M171 25q8 -5 14 1q3 -8 13 -7q-8 1 -12 12q-5 -7 -15 -6"/>
      <path d="M0 138Q50 135 90 151L195 110L244 96L267 101L328 78L360 87V180H0Z"/>
      <g fill="none" stroke="var(--koma-r-corn)" strokeWidth="1.5">
        <path d="M124 142L207 110L245 100L268 105L333 81M165 134L227 111L242 105L264 110M278 108L329 88L356 93M301 101L330 93L351 97M320 102L338 99"/>
        <path d="M3 142Q50 138 98 159M0 146Q62 146 100 166M0 152Q58 152 78 165M0 167Q24 156 72 169M10 169L33 165L61 170M28 170H47M2 175L111 173"/>
      </g>
      <path d="M331 121L330 75Q314 76 314 63L315 46Q317 42 320 45L321 62Q321 67 330 66L330 27Q333 20 337 26L338 52Q344 53 344 47L346 33Q350 29 352 34L351 50Q350 59 338 60L340 120Z"/>
      <path d="M333 30L334 91M349 36L348 49L345 54M318 49L318 63L321 69" fill="none" stroke="var(--koma-r-corn)" strokeWidth="1.5"/>
      <path d="M0 179L155 136L260 121L360 133V180ZM178 124L176 92H193L193 124M168 96L184 77L204 78L219 96Z"/>
      <path fill="var(--koma-r-corn)" fillRule="evenodd" d="M177 97L185 86L193 97V119H177ZM182 119V104H188V119ZM195 98H214V115H195ZM200 102V109H206V102Z"/>
      <path fill="none" stroke="var(--koma-r-corn)" strokeWidth="1.5" d="M95 176L170 153L201 151M125 174L166 160L181 159M155 171L177 166M264 174L316 169L354 171M295 166L332 164L358 166M319 157L356 159M329 152L358 153"/>
    </svg>
  </svg>;
}

export function Mar() {
  return <svg className="ki-cut" aria-hidden="true" fill="currentColor">
    <Sun x="22%" y="-2%"/>
    <svg viewBox="0 0 360 180" preserveAspectRatio="none">
      <path d="M25 66q10 -5 15 1q2 -8 11 -8q-6 2 -10 13q-6 -7 -16 -6M60 46q8 -4 14 2q3 -8 13 -7q-8 1 -12 12q-5 -7 -15 -7"/>
      <path d="M0 106H360V180H0Z" fill="var(--koma-r-palm)"/>
      {Array.from({ length: 8 }, (_, i) => <path key={i}
        d={`M-32 ${111 + 9 * i}q15 -7 30 0${'t30 0'.repeat(13)}`} transform={`translate(${i % 2 * 18})`}
        stroke="currentColor" strokeWidth={i % 2 ? 1.3 : 2.4} fill="none"/>)}
    </svg>
  </svg>;
}

export function Sketchbook() {
  return <svg className="ki-sketch" viewBox="0 0 350 212" fill="currentColor" aria-hidden="true">
    <g stroke="currentColor" strokeWidth="2.8" strokeLinejoin="round">
      <path d="M41 30Q110 7 180 27L304 29L317 186Q240 176 179 196Q110 176 33 193Z" fill="var(--koma-r-palm)"/>
      <path d="M47 21Q134 11 179 31Q223 7 300 20L311 177Q226 168 180 188Q127 168 40 184Z" fill="var(--koma-r-corn)"/>
      <path d="M51 15Q126 3 178 28Q219 6 295 12L304 168Q221 161 179 181Q125 159 45 175Z" fill="var(--koma-r-cream)"/>
      <path d="M178 28L179 181M75 165L73 196L82 189L89 198L91 164Z" fill="var(--koma-r-orange)"/>
    </g>
    <g stroke="currentColor" strokeWidth="1.5" fill="none">
      {Array.from({ length: 10 }, (_, i) => <path key={i} transform={`translate(0 ${i * 13})`}
        d="M60 34Q119 25 159 39M194 39Q223 26 286 30"/>)}
    </g>
    <g transform="translate(318 52) rotate(31)" stroke="currentColor" strokeLinejoin="round" strokeWidth="3">
      <path fill="var(--koma-r-corn)" d="M-11 2L10 2L11 138L0 170L-11 138Z"/>
      <path fill="var(--koma-r-orange)" d="M-11 -4Q-11 -16 10 -10L10 7L-11 7ZM-11 19L0 20V137L-11 138Z"/>
      <path d="M-11 138L-3 135L3 138L10 136M-11 13L10 14M-5 157L4 157L0 170Z"/>
    </g>
    <path fill="var(--koma-r-ink)" d="M9 56L31 69L5 63ZM26 41L35 60L18 43ZM9 85L30 78L10 79ZM327 149L344 139L341 147ZM328 156L349 161L346 167ZM320 165L328 179L334 178Z"/>
  </svg>;
}

export function Seed() {
  return <svg viewBox="0 0 84 70" aria-hidden="true" fill="currentColor">
    {Array.from({ length: 10 }, (_, i) => <g key={i} transform={`translate(40 35) rotate(${36 * i})`}>
      <path d="M0 -6Q-17 -21 0 -34Q15 -20 0 -6Z"/>
      <path d="M0 -10L-2 -20L0 -29L1 -17Z" fill="var(--koma-r-bg)"/>
    </g>)}
    <circle cx="40" cy="35" r="10" fill="var(--koma-r-corn)" stroke="currentColor" strokeWidth="3"/>
    <path d="M34 34L40 29L45 34L40 41Z"/>
  </svg>;
}

export function Boat() {
  return <svg viewBox="0 0 84 70" aria-hidden="true" fill="currentColor">
    <circle cx="58" cy="24" r="15" fill="var(--koma-r-corn)"/>
    <path d="M14 45L35 3L38 43ZM40 42L39 2L72 38ZM5 46L79 41L68 54L16 56ZM0 58Q11 54 21 58T42 58T63 58T84 58V62Q73 58 63 62T42 62T21 62T0 62ZM14 65L31 67L16 68ZM45 66L71 64L60 68Z"/>
    <path fill="var(--koma-r-bg)" d="M23 41L33 16L27 41ZM44 17L62 36L57 36ZM15 49L64 46L21 52Z"/>
  </svg>;
}
