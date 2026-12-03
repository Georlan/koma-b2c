export const KOMA_EDITORIAL_VIEWBOX = '0 0 360 216';

type ArtTone = 'paper' | 'ink' | 'mint' | 'warm' | 'frame';
type ArtShape = {
  d: string;
  tone: ArtTone;
  stroke?: number;
  opacity?: number;
};

const COVER: ArtShape[] = [
  { tone: 'mint', opacity: 0.13, d: 'M112 216c42-60 81-90 150-103 49-9 84-32 98-57v160Z' },
  { tone: 'mint', opacity: 0.48, stroke: 1.4, d: 'M86 216c46-72 101-109 175-125 41-9 72-32 99-68M135 216c40-52 80-77 145-94 32-8 59-23 80-42M210 216c30-24 62-39 104-49 17-4 34-12 46-20' },
  { tone: 'warm', d: 'M274 27l8 9 11 4-11 4-8 9-2-10-11-4 11-3Z' },
  { tone: 'paper', d: 'M139 87h123v88H139Z' },
  { tone: 'mint', d: 'M228 112h34v63h-34Z' },
  { tone: 'ink', d: 'M153 116h58v36h-58ZM225 122h24v53h-24Z' },
  { tone: 'mint', opacity: 0.42, d: 'M158 121h18l-14 26h-4Zm25 0h14l-14 26h-14Z' },
  { tone: 'warm', d: 'M151 152h63v5h-63Z' },
  { tone: 'mint', d: 'M148 60h103l20 41H125Z' },
  { tone: 'paper', d: 'M167 60h16l-6 41h-22Zm32 0h16l5 41h-22Zm33 0h16l19 41h-23Z' },
  { tone: 'mint', d: 'M125 101h24v3a12 12 0 01-24 0Zm48 0h24v3a12 12 0 01-24 0Zm48 0h24v3a12 12 0 01-24 0Z' },
  { tone: 'paper', d: 'M149 101h24v3a12 12 0 01-24 0Zm48 0h24v3a12 12 0 01-24 0Zm48 0h26v3a13 13 0 01-26 0Z' },
  { tone: 'ink', stroke: 2, d: 'M125 101h146M230 139v12' },
  { tone: 'paper', opacity: 0.7, stroke: 1.5, d: 'M132 176h147m-175-8h12m167-16h16m-158 39h29' },
  { tone: 'warm', d: 'M110 141l4 6 7 2-7 2-4 6-2-6-7-2 7-2Z' },
];

const PLATE: ArtShape[] = [
  { tone: 'frame', opacity: 0.12, d: 'M0 0h54v27H27v27H0Zm54 54h27v27H54ZM0 108h27v27H0Zm306 27h27v27h-27Zm27 27h27v54h-54v-27h27Z' },
  { tone: 'frame', opacity: 0.24, stroke: 1.3, d: 'M0 178h360M24 190h312M24 196h264' },
  { tone: 'frame', opacity: 0.2, d: 'M86 157c0-20 44-37 97-37s96 17 96 37-43 37-96 37-97-17-97-37Z' },
  { tone: 'frame', stroke: 1.7, opacity: 0.54, d: 'M97 157c0-16 39-29 86-29s85 13 85 29-38 29-85 29-86-13-86-29Z' },
];

const SUBJECTS = {
  burger: [
    { tone: 'paper', d: 'M110 148h144c-3 20-14 25-33 25h-79c-18 0-29-5-32-25Z' },
    { tone: 'mint', d: 'M102 132h160v13H102Z' },
    { tone: 'paper', d: 'M117 126h122l-40 18-17-13-28 8Z' },
    { tone: 'warm', d: 'M105 116c5-35 37-60 78-60 41 0 73 25 78 60 0 5-3 8-8 8H113c-5 0-8-3-8-8Z' },
    { tone: 'paper', d: 'M138 94l12-7 3 5-12 8Zm31-17 12-2 1 6-12 2Zm27 9 12 3-1 6-13-3Zm24 14 10 3-2 6-10-3Z' },
    { tone: 'ink', stroke: 1.5, d: 'M133 159h99' },
  ],
  pizza: [
    { tone: 'warm', d: 'M101 67c46-33 107-30 155 3l-77 107Z' },
    { tone: 'paper', d: 'M114 84c38-26 91-24 128 2l-63 87Z' },
    { tone: 'warm', d: 'M133 93a11 11 0 1122 0 11 11 0 01-22 0Zm64 10a11 11 0 1122 0 11 11 0 01-22 0Zm-38 33a11 11 0 1122 0 11 11 0 01-22 0Z' },
    { tone: 'mint', d: 'M172 94l13-7-4 14Zm18 36 9-5-2 13Zm-23-21 4 8-11 1Z' },
    { tone: 'ink', stroke: 1.5, opacity: 0.5, d: 'M111 72c37-24 91-26 134 0' },
  ],
  marmita: [
    { tone: 'paper', d: 'M101 106l25-23h112l24 23v44l-23 24H125l-24-24Z' },
    { tone: 'mint', d: 'M101 110h161v40l-23 24H125l-24-24Z' },
    { tone: 'ink', stroke: 2, d: 'M105 110h152m-112 19h75m-75 10h62m-62 10h75' },
    { tone: 'warm', stroke: 3, d: 'M155 71c-8-9 6-14 1-25m23 24c-8-9 6-15 1-25m23 24c-8-9 6-15 1-25' },
  ],
  dessert: [
    { tone: 'mint', d: 'M115 101l90-46 47 48v55l-15 11H115Z' },
    { tone: 'paper', d: 'M115 101l90-46 47 48-15 14H115Zm0 35h122l15-12v13l-15 13H115Z' },
    { tone: 'warm', d: 'M187 59c0-7 6-13 13-13s13 6 13 13c0 6-6 13-13 13s-13-7-13-13Z' },
    { tone: 'warm', stroke: 3, d: 'M201 46c0-9 5-14 13-16' },
    { tone: 'ink', stroke: 1.5, d: 'M237 116v51' },
  ],
  regional: [
    { tone: 'paper', d: 'M113 115c5-25 32-43 69-43s64 18 69 43Z' },
    { tone: 'warm', d: 'M106 115h152v10h-10v7c0 24-19 42-43 42h-46c-24 0-43-18-43-42v-7h-10Z' },
    { tone: 'mint', d: 'M174 73v-7a8 8 0 0116 0v7ZM95 124h22v12h-12Zm153 0h22l-10 12h-12Z' },
    { tone: 'ink', stroke: 2, d: 'M125 126h114m-94 26c8 8 16 11 29 11' },
  ],
  coffee: [
    { tone: 'mint', d: 'M116 99h116v30c0 27-22 45-58 45s-58-18-58-45Z' },
    { tone: 'mint', stroke: 9, d: 'M229 109h15a14 14 0 010 28h-15' },
    { tone: 'paper', d: 'M116 99c0-8 26-13 58-13s58 5 58 13-26 14-58 14-58-6-58-14Z' },
    { tone: 'ink', d: 'M124 99c0-4 24-8 50-8s50 4 50 8-24 8-50 8-50-4-50-8Z' },
    { tone: 'warm', stroke: 2.6, d: 'M153 76c-7-8 7-16 2-26m21 24c-7-8 7-16 2-26m21 24c-7-8 7-16 2-26' },
  ],
  restaurant: [
    { tone: 'paper', d: 'M117 94h126v80H117Z' },
    { tone: 'ink', d: 'M134 117h48v34h-48Zm66 0h24v57h-24Z' },
    { tone: 'mint', opacity: 0.62, d: 'M139 123h17l-9 21h-8Zm21 0h10l-9 21h-10Z' },
    { tone: 'warm', d: 'M129 62h102l20 40H109Z' },
    { tone: 'paper', d: 'M146 62h17l-5 40h-25Zm34 0h17l6 40h-23Zm35 0h16l20 40h-25Z' },
    { tone: 'ink', stroke: 1.8, d: 'M109 102h142m-33 38v10' },
  ],
} satisfies Record<string, ArtShape[]>;

type ArtSubject = keyof typeof SUBJECTS;
export type KomaEditorialVariant = 'cover' | ArtSubject;

const ART_BY_ICON: Partial<Record<string, ArtSubject>> = {
  burger: 'burger',
  coffee: 'coffee',
  dessert: 'dessert',
  marmita: 'marmita',
  pizza: 'pizza',
  regional: 'regional',
};

export function komaEditorialVariant(icon: string): ArtSubject {
  return Object.hasOwn(ART_BY_ICON, icon) ? ART_BY_ICON[icon] ?? 'restaurant' : 'restaurant';
}

export function komaEditorialShapes(variant: KomaEditorialVariant): ArtShape[] {
  if (variant === 'cover') return COVER;

  return variant === 'restaurant' ? SUBJECTS.restaurant : [...PLATE, ...SUBJECTS[variant]];
}
