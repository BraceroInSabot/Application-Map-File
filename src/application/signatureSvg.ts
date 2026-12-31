import type { Point, Signature } from '../domain/signature';

const STROKE_WIDTH = 3;
/** Smallest area shown, so that a short mark is not blown up to fill the line. */
const MIN_WIDTH = 150;
const MIN_HEIGHT = 50;

function toPath(stroke: Point[]): string {
  const [first, ...rest] = stroke;
  if (!first) return '';
  // A single tap still has to leave a dot.
  const lines = rest.length ? rest.map(([x, y]) => `L${x} ${y}`).join('') : 'l0.1 0';
  return `M${first[0]} ${first[1]}${lines}`;
}

/** The smallest range holding the values, padded for the stroke and never below `minimum`. */
function range(values: number[], minimum: number): [start: number, size: number] {
  const low = Math.min(...values) - STROKE_WIDTH;
  const high = Math.max(...values) + STROKE_WIDTH;
  const size = Math.max(high - low, minimum);
  return [(low + high - size) / 2, size];
}

export const signaturePath = (signature: Signature) => signature.map(toPath).join('');

/** The drawing cropped to its ink, as used by the review, the preview and the PDF. */
export function signatureSvg(signature: Signature): string {
  const points = signature.flat();
  const [x, width] = range(points.map((point) => point[0]), MIN_WIDTH);
  const [y, height] = range(points.map((point) => point[1]), MIN_HEIGHT);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${x} ${y} ${width} ${height}">` +
    `<path d="${signaturePath(signature)}" fill="none" stroke="#1a1a1a" stroke-width="${STROKE_WIDTH}" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  );
}
