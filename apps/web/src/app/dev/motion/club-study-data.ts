/** Editable, independent layers. All three studies share the 680 ms Lab ruler.
 * Do not promote a study to consumer use before visual/eligibility approval.
 *  Units: SVG viewBox px, degrees, unitless scale and opacity.
 */
export type ClubStudyId = 'mesa' | 'vale' | 'encaixe';
type Pose = readonly [offset: number, x: number, y: number, sx: number, sy: number, angle: number, opacity: number];
type Track = { origin: string; poses: readonly Pose[] };
export const CLUB_STUDY_MS = 680;
export const CLUB_STUDIES = [
  { id: 'mesa', title: 'Ô à Mesa', detail: 'O selo oficial chega à mesa; o vapor reage depois da aterrissagem.' },
  { id: 'vale', title: 'Vale Dobrável', detail: 'As abas abrem em sequência e revelam o sinal de benefício.' },
  { id: 'encaixe', title: 'Encaixe de Mesa', detail: 'Dois arcos desencontrados guiam o encaixe do miolo.' },
] as const;

export const CLUB_STUDY_TRACKS: Record<ClubStudyId, Record<string, Track>> = {
  mesa: {
    mark: { origin: '50% 92%', poses: [
      [0, 0, 0, 1, 1, 0, 1], [.14, 0, 2, 1.05, .91, -3, 1],
      [.39, 1, -9, .98, 1.02, 6, 1], [.64, 0, 1, 1.04, .94, -2, 1],
      [.78, 0, -2, 1, 1.02, 1, 1], [1, 0, 0, 1, 1, 0, 1],
    ] },
    contact: { origin: '50% 50%', poses: [
      [0, 0, 0, 1, 1, 0, .8], [.15, 0, 0, 1.14, 1.06, 0, .95],
      [.39, 0, 1, .78, .78, 0, .42], [.64, 0, 0, 1.1, 1, 0, .9], [1, 0, 0, 1, 1, 0, .8],
    ] },
    wisp: { origin: '50% 85%', poses: [
      [0, 1, 2, .86, .6, 8, 0], [.40, 1, 2, .86, .6, 8, 0],
      [.62, 0, 0, 1, 1, 0, .88], [.82, -1, -2, 1.03, .98, -7, .72],
      [1, -2, -4, 1.05, .88, -9, 0],
    ] },
    glint: { origin: '50% 50%', poses: [
      [0, 0, 2, .7, .7, 0, 0], [.59, 0, 2, .7, .7, 0, 0],
      [.81, 0, 0, 1, 1, 0, .85], [1, 0, -2, .92, .92, 0, 0],
    ] },
  },
  vale: {
    back: { origin: '100% 50%', poses: [
      [0, 9, 0, .43, 1, -13, 1], [.16, 9, 0, .43, 1, -13, 1],
      [.48, -1, -1, 1.05, 1.03, 3, 1], [.66, 0, 0, .98, 1, -1, 1], [1, 0, 0, 1, 1, 0, 1],
    ] },
    face: { origin: '0% 50%', poses: [
      [0, -8, 1, .6, .98, 16, 1], [.12, -9, 0, .49, .98, 11, 1],
      [.57, 1, 0, 1.05, 1, -3, 1], [.72, 0, 0, .98, 1, 1, 1], [1, 0, 0, 1, 1, 0, 1],
    ] },
    fold: { origin: '50% 50%', poses: [
      [0, 0, 0, 1, 0, 0, 0], [.35, 0, 0, 1, 0, 0, 0], [.69, 0, 0, 1, 1, 0, .72], [1, 0, 0, 1, 1, 0, .72],
    ] },
    sign: { origin: '50% 50%', poses: [
      [0, 0, 3, .7, .7, -5, 0], [.56, 0, 3, .7, .7, -5, 0],
      [.83, 0, -1, 1.05, 1.05, 0, 1], [1, 0, 0, 1, 1, 0, 1],
    ] },
  },
  encaixe: {
    upper: { origin: '92% 65%', poses: [
      [0, -12, -5, 1, 1, -15, .22], [.22, -10, -7, 1, 1, -19, .52],
      [.60, 1, 1, 1, 1, 3, 1], [.76, 0, -1, 1, 1, -1, 1], [1, 0, 0, 1, 1, 0, 1],
    ] },
    lower: { origin: '12% 50%', poses: [
      [0, 12, 8, 1, 1, 11, .25], [.20, 10, 9, 1, 1, 16, .54],
      [.64, -1, -1, 1, 1, -2, 1], [.81, 0, 1, 1, 1, 1, 1], [1, 0, 0, 1, 1, 0, 1],
    ] },
    insert: { origin: '50% 90%', poses: [
      [0, -3, 11, .84, .7, 14, 0], [.30, -3, 11, .84, .7, 14, 0],
      [.73, 1, -1, 1.02, 1, -4, 1], [1, 0, 0, 1, 1, 0, 1],
    ] },
    spark: { origin: '50% 50%', poses: [
      [0, 4, 4, 1, 1, -25, 0], [.64, 4, 4, 1, 1, -25, 0],
      [.85, -1, -1, 1.05, 1.05, 5, 1], [1, 0, 0, 1, 1, 0, 1],
    ] },
  },
};

export function clubStudyFrames(track: Track): Keyframe[] {
  return track.poses.map(([offset, x, y, sx, sy, angle, opacity], i) => ({
    offset,
    transform: `translate(${x}px,${y}px) rotate(${angle}deg) scale(${sx},${sy})`,
    transformOrigin: track.origin, opacity,
    easing: i === 0 ? 'cubic-bezier(.45,0,.6,1)' : 'cubic-bezier(.22,.65,.35,1)',
  }));
}
