/** C8.03 — A comanda ganha vida. Coordinate space 360×800. */
export const LOCAL_OPENING_MS = 1900;
export const LOCAL_OPENING_FRAMES = [
  'idle-00','look1-00','look1-01','look1-02','jump-00','jump-01','jump-02','jump-03','jump-04',
  'work-00','work-01','work-02','work-03','work-04','work-05',
] as const;

function normalized(t: number, start: number, end: number) {
  'worklet';
  return Math.min(1, Math.max(0, (t - start) / (end - start)));
}
function easeOut(t: number) {
  'worklet';
  return 1 - (1 - t) ** 3;
}
function quad(t: number, a: number, b: number, c: number) {
  'worklet';
  return (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t ** 2 * c;
}
function smooth(t: number) {
  'worklet';
  return t * t * (3 - 2 * t);
}

export function openingFrame(ms: number) {
  'worklet';
  const approach = easeOut(normalized(ms, 145, 600));
  const landing = Math.sin(normalized(ms, 555, 735) * Math.PI);
  const press = Math.sin(normalized(ms, 725, 875) * Math.PI);
  const x = quad(approach, 278, 241, 91) + landing * 4;
  const y = quad(approach, 541, 343, 488) + landing * 7 + press * 3;
  const w = 516 + (108 - 516) * approach;
  const frame = ms < 150 ? 1 + Math.min(2, Math.floor(ms / 52))
    : ms < 600 ? 4 + Math.min(4, Math.floor((ms - 150) / 90))
    : ms < 1084 ? 9 + Math.min(5, Math.floor((ms - 600) / 81)) : 0;
  return {
    x: x - w / 2, y: y - w * 112 / 216, w, frame,
    paper: easeOut(normalized(ms, 711, 1120)),
    print: easeOut(normalized(ms, 1020, 1270)),
    press: smooth(normalized(ms, 675, 839)),
    curtain: smooth(normalized(ms, 1670, 1850)),
  };
}

export const OPENING_TICKET_TEETH = Array.from({ length: 23 }, (_, i) => `l-8 ${i % 2 ? 3 : -3}`).join(' ');

export function ticketShape(paper: number) {
  'worklet';
  const bottom = 356 + 167 * paper;
  return `M135 351H319V${bottom} ${OPENING_TICKET_TEETH} L135 ${bottom}Z`;
}
