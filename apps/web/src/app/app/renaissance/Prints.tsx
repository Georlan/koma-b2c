import { guideFacades } from './GuideFacades';
/* Matrizes originais KÔMI. Um punhado de letras desenhadas para estes cartazes.
 * A leitura acessível fica no elemento que contém a gravura. */
const cuts = {
  A:'M0 75 9 2 32 0 40 73 25 75 24 60 15 61 14 75ZM16 48 23 48 20 15Z',
  C:'M36 4 34 24 22 24 21 14Q14 8 15 34L14 59Q20 66 22 56L22 48 36 47 35 69Q25 78 9 74L1 66 0 16Q3 -6 36 4Z',
  H:'M0 3 14 1 15 30 23 29 22 2 37 0 36 74 22 75 22 42 14 44 15 73 1 75Z',
  P:'M1 75 0 2 24 1Q38 0 37 20L36 34Q34 48 15 48L16 74ZM15 35Q24 38 22 19Q22 12 15 14Z',
  T:'M1 1 39 0 37 17 26 17 27 74 12 75 11 18 0 19Z',
  E:'M0 2 34 0 33 16 15 16 15 30 30 28 30 42 14 43 15 59 35 57 33 74 1 75Z',
  R:'M1 75 0 2 23 0Q37 0 36 18L35 31Q35 38 29 41L39 73 23 75 15 45 16 74ZM14 33Q23 35 22 20Q21 12 14 14Z',
  L:'M0 2 16 0 15 59 33 58 33 73 2 75Z',
  I:'M2 2 25 0 24 12 20 12 20 61 26 61 25 74 1 75 0 62 6 62 5 13 1 14Z',
  M:'M0 75 1 1 17 0 23 29 30 2 46 0 48 74 34 75 33 35 25 60 19 59 13 35 13 74Z',
  O:'M1 15Q2 1 19 0Q38 0 38 15L37 60Q37 76 19 75Q0 75 1 56ZM15 18 15 57Q19 67 23 56L23 17Q19 9 15 18Z',
};

export function PosterType({word}:{word:'CHAPA'|'TERRA'|'LIMÃO'}){
  const starts = word==='LIMÃO'?[0,36,65,116,159]:word==='TERRA'?[0,42,80,121,162]:[0,39,79,121,160];
  return <svg aria-hidden viewBox="-2 -12 210 101" className="kr-cut-title">
    <g fill="currentColor" fillRule="evenodd">
      {[...word].map((letter,i)=><g key={i} transform={'translate('+starts[i]+' '+[5,0,-2,0,4][i]+') skewY('+[-6,-3,0,2,6][i]+')'}>
        <path d={cuts[letter==='Ã'?'A':letter as keyof typeof cuts]}/>
        {letter==='Ã' && <path d="M6 -3Q8 -14 18 -10T33 -11Q31 0 21 -4T6 -3"/>}
        <path fill="var(--ink-paper)" d={i%2?'M4 8 6 4 5 31ZM6 49 6 66 4 69Z':'M10 63 9 71 12 68ZM13 17 14 7 12 8Z'}/>
      </g>)}
    </g>
  </svg>;
}

/* Um poente talhado e duas folhas de impressão para as capas fotográficas. */
export function Horizon() {
  return <svg className="kr-horizon" viewBox="0 0 480 300" preserveAspectRatio="xMidYMid slice" aria-hidden>
    <g transform="translate(391 153)" fill="currentColor">
      {Array.from({length:48},(_,i)=><path key={i} transform={'rotate('+7.5*i+')'} d={i%3?'M-4 -125 -1 -160 3 -124Z':'M-4 -125 3 -182 3 -124Z'}/>)}
      <path d="M-118 7Q-124 -112 -3 -117C152 -117 158 113 3 120Q-100 118 -118 7Z"/>
    </g>
    <g fill="var(--ink-strong)">
      <path d="M0 287Q50 250 99 270T201 268Q266 212 335 258L420 213 480 239V301H0Z"/>
      <path d="M194 285Q158 260 165 216Q197 231 195 266Q184 220 211 191Q227 237 201 266Q219 230 244 234Q231 269 194 285"/>
      <path d="M0 33 22 39 0 40M0 9 31 32 0 18M24 0 38 25 16 0"/>
    </g>
    <g fill="var(--ink-paper)">
      <path d="M198 267 207 216 203 248M190 264 172 233 182 254M209 264 230 244 219 257"/>
      {Array.from({length:23},(_,i)=><path key={i} d="M0 7Q13 -4 33 2L18 2Z" transform={'translate('+(i*22-12)+' '+(282+Math.cos(i*.6)*8)+') rotate(-15)'}/>)}
    </g>
  </svg>;
}

const buildings:Record<string, { roof:string; icon:string; windows:number }> = {
  ...guideFacades,
  'rest-01':{roof:'M18 52 17 31 40 33 47 22 82 21 89 31 110 30 111 54Z',icon:'M62 44Q50 42 56 32L61 36Q66 31 62 24Q83 38 66 44L66 39Z',windows:5},
  'rest-02':{roof:'M16 51 18 39 62 14 111 38 113 52Z',icon:'M63 44Q44 41 48 29Q62 29 63 44M64 44Q64 26 81 27Q82 39 64 44',windows:3},
  'rest-03':{roof:'M14 50V29L26 30Q31 16 47 24Q64 4 82 23Q99 17 103 30L113 29V50Z',icon:'M58 44 58 39Q45 39 48 27H53L54 34H58V24H65V36H70V29H75Q77 42 65 40V44Z',windows:4},
  'rest-04':{roof:'M16 51V32L34 33V22L47 23 47 14 81 15 82 23 95 22V31H111V52Z',icon:'M48 33 58 31 63 21 68 31 79 33 70 38 72 45 63 40 55 45 56 38Z',windows:6},
};
export function Facade({id}:{id:string}){
  const house=buildings[id]??buildings['rest-02'];
  return <svg className="kr-facade" viewBox="0 0 128 120" aria-hidden fill="currentColor">
    <path d="M8 104 17 102 19 49 110 49 112 102 122 104 121 109 9 110Z"/>
    <path d={house.roof}/>
    <g fill="var(--front-wall)">
      <path d={house.icon}/>
      <path d="M26 95 27 68 53 68 53 94ZM77 94 76 68 103 69 103 95ZM57 103 58 70Q64 61 71 70L72 103Z"/>
    </g>
    <path fill="none" stroke="currentColor" strokeWidth="3" d="M39 69V96M89 67V96M61 84H66M26 84H52M78 84H102"/>
    <path d="M13 50 115 50 123 65Q112 72 102 65Q91 74 81 65Q71 74 60 65Q51 73 41 65Q34 73 24 65Q11 71 5 65Z" stroke="var(--front-wall)" strokeWidth="3"/>
    <g fill="var(--front-ink)">
      {Array.from({length:house.windows},(_,i)=><path key={i} d="M-4 51H4L6 64Q0 70 -6 64Z" transform={'translate('+(13+(i+.5)*102/house.windows)+' 0)'}/>)}
      <path d="M10 100 7 85 22 86 20 101M7 85Q1 82 2 73Q11 76 12 85Q8 76 14 70Q20 78 15 85Q17 78 25 76Q25 85 17 85M106 101V80L121 82 119 101M105 81Q97 77 99 71Q108 73 110 81Q107 74 113 69Q119 75 116 82Q120 70 127 73Q126 80 117 82"/>
    </g>
  </svg>;
}
export function Street({id}:{id:string}){
  return <span className="kr-street" data-venue={id} aria-hidden>
    <Horizon/>
    <span><Facade id={id}/></span>
    <svg viewBox="0 0 240 44" preserveAspectRatio="none">
      <path fill="currentColor" d="M0 20Q18 14 29 19L85 14 160 15 208 11 240 13V44H0Z"/>
      {Array.from({length:15},(_,i)=><path key={i} transform={'translate('+(i*17)+' '+(23+5*Math.cos(i))+')'} d="M-5 8 5 0 12 1Z" fill="var(--front-wall)"/>)}
    </svg>
  </span>;
}

/* Vinheta da marmita, sem atribuir foto real à casa fictícia. */
export function LunchPrint(){
  return <svg className="kr-lunch" viewBox="0 0 210 180" aria-hidden fill="var(--koma-r-black)">
    <path d="M18 97C7 39 69 5 125 11C235 21 225 167 113 169C59 174 20 139 18 97Z"/>
    <path d="M18 90C7 32 69 -2 125 4C235 14 225 160 113 162C59 167 20 132 18 90Z" fill="var(--koma-r-cream)" stroke="currentColor" strokeWidth="4"/>
    <path d="M33 83C35 35 77 13 125 19C210 33 197 143 114 148C65 151 31 122 33 83Z"/>
    <path d="M64 94Q27 94 41 66Q28 49 56 45Q48 27 74 33Q86 15 106 31Q113 18 126 38Q147 27 149 46L98 91Z" fill="var(--koma-r-pistachio)"/>
    <path d="M69 82 51 52 78 73 69 43 87 65 91 35 96 69 117 42 107 79Z" fill="var(--koma-r-palm)"/>
    <path d="M65 96Q60 116 92 138Q123 147 147 126Q171 113 148 90Z" fill="var(--koma-r-cream)"/>
    {Array.from({length:26},(_,i)=><path d="M0 2Q0 -2 7 1Q9 5 0 2Z" key={i} transform={'translate('+(74+(i%8)*9+Math.floor(i/8)*5)+' '+(104+Math.floor(i/8)*9)+') rotate('+(i%4*35)+')'}/>)}
    <path d="M43 103Q41 80 69 82L89 92 77 123Q53 130 43 103" fill="var(--koma-r-tomato)"/>
    <path d="M48 94Q60 80 74 94L69 116Q50 114 48 94" fill="var(--koma-r-corn)"/>
    <path d="M54 96 61 100 53 102M63 108 65 102 67 110M65 99 61 90 66 91Z"/>
    <path d="M92 66C114 32 159 25 172 61Q189 102 154 115Q134 122 119 103Q79 101 92 66Z" stroke="currentColor" strokeWidth="4" fill="var(--koma-r-orange)"/>
    <path d="M99 66 118 92 115 80 138 107 113 57 109 59 113 72 100 61M124 49 156 105 154 91 132 48M147 46 166 89 160 60Z"/>
    <path fill="var(--koma-r-corn)" d="M122 47 135 42 154 45 122 51M98 73Q108 93 118 95L103 92Z"/>
    <path d="M14 56 0 48 4 43M22 38 9 15 18 13M34 25 32 9 38 11M178 141 204 153 201 161M177 151 188 170 182 171"/>
  </svg>;
}

/* Prato de peixe e limão do bilhete. Três tintas fixas nos dois temas. */
export function Supper(){
  return <svg className="kr-supper" viewBox="0 0 320 218" aria-hidden>
    <g stroke="currentColor" strokeWidth="3" fill="var(--koma-r-corn)">
      <path d="M38 132C-2 33 204 -2 273 60Q325 106 257 155C203 194 67 194 38 132Z" fill="currentColor"/>
      <path d="M36 119C-4 21 202 -15 271 48Q323 94 255 143C201 182 65 182 36 119Z" fill="var(--koma-r-cream)"/>
      <path d="M51 110C26 35 199 -2 258 57Q299 95 243 133C196 164 75 161 51 110Z" fill="none"/>
      <path d="M109 102Q168 20 227 57Q245 75 252 90L234 88 243 95Q197 133 118 112Q86 143 62 142Q96 100 68 74Q100 79 109 102Z" fill="var(--koma-r-orange)"/>
      <path d="M178 55Q165 97 204 112Q161 128 111 109L103 102Q121 72 178 55Z" fill="currentColor"/>
      <path d="M137 75 140 55 172 53 177 61M166 114 163 133 149 124 129 129 135 111M219 71Q225 80 213 83Q204 80 208 72Z"/>
      <circle cx="215" cy="76" r="2.6" fill="currentColor"/>
      <path d="M214 92 247 88M198 62Q188 85 207 101M76 82 104 106 77 130M81 91 91 104 82 117" fill="none"/>
      <path d="M179 64Q170 101 190 112L180 113Q162 94 179 64ZM164 67Q157 98 170 111L159 111Q147 93 164 67ZM147 76Q141 93 151 111L141 109Q130 91 147 76ZM130 88 130 106 123 105Z" fill="var(--koma-r-cream)" stroke="none"/>
      <path d="M66 74Q46 26 85 16Q117 9 127 47Z" fill="var(--koma-r-pistachio)"/>
      <path d="M73 65Q56 32 89 23Q110 24 116 46Z"/>
      <path d="M92 57 71 44M92 57 86 25M92 57 105 30"/>
      <path d="M179 29Q139 43 141 12Q164 9 179 29M177 31Q169 8 196 1Q210 23 177 31" fill="var(--koma-r-palm)"/>
    </g>
    <g fill="currentColor">
      <path d="M81 170Q72 163 81 158L145 177Q159 164 177 169L203 177 160 173 202 182 158 179 201 187 156 185 198 194 160 191Q149 191 145 184Z" transform="rotate(-22 150 175) translate(-6 7)"/>
      <path d="M114 186Q216 155 267 168L270 176 206 174 203 181Q116 198 114 186" transform="rotate(-12 240 180) translate(2 -4)"/>
      <path d="M2 93 30 108 3 103M12 69 34 98 18 87M292 137 312 155 286 145M302 127 318 125 317 133"/>
    </g>
  </svg>;
}
