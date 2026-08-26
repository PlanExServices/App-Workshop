import type { SketchData, SketchStroke } from './types';
import { SKETCH_VB_H, SKETCH_VB_W } from './types';

/** True when the kid actually drew or stamped something. */
export function hasSketchContent(sketch: SketchData | undefined | null): boolean {
  if (!sketch) return false;
  return sketch.strokes.some((s) => s.points.length > 0) || sketch.stamps.length > 0;
}

/** Clamp a point into the canvas coordinate space (1000 x 1600). */
export function clampSketchPoint(x: number, y: number): { x: number; y: number } {
  const clamp = (v: number, max: number) => Math.max(0, Math.min(max, Math.round(v)));
  return { x: clamp(x, SKETCH_VB_W), y: clamp(y, SKETCH_VB_H) };
}

function strokeToPathD(s: SketchStroke): string {
  if (s.points.length === 0) return '';
  if (s.points.length === 1) {
    const p = s.points[0];
    // A single tap becomes a dot.
    return `M ${p.x} ${p.y} L ${p.x + 1} ${p.y}`;
  }
  return `M ${s.points.map((p) => `${p.x} ${p.y}`).join(' L ')}`;
}

/**
 * Render a sketch as a standalone SVG string (for the printable worksheet,
 * PDF, and any HTML surface). Coordinates are in the 1000x1600 space; pass a
 * display width in pixels to scale it.
 */
export function sketchToSvg(sketch: SketchData | undefined | null, displayWidth = 260): string {
  const header = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SKETCH_VB_W} ${SKETCH_VB_H}" width="${displayWidth}" style="max-width:100%;border:2.5px solid #241E4E;border-radius:24px;background:#FFFFFF" role="img" aria-label="First screen sketch">`;
  if (!hasSketchContent(sketch)) {
    const note = `<text x="500" y="820" text-anchor="middle" font-family="Arial, sans-serif" font-size="44" fill="#5E5A7A">No sketch yet — draw it! 🎨</text>`;
    return `${header}${note}</svg>`;
  }
  const paths = sketch!.strokes
    .map(
      (s) =>
        `<path d="${strokeToPathD(s)}" stroke="${s.color}" stroke-width="${s.width}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    )
    .join('');
  const stamps = sketch!.stamps
    .map(
      (t) =>
        `<text x="${t.x}" y="${t.y}" font-size="${t.size}" text-anchor="middle" dominant-baseline="central">${t.emoji}</text>`
    )
    .join('');
  return `${header}${paths}${stamps}</svg>`;
}

/** Convert a stroke to an SVG path `d` string (used by the native canvas too). */
export function strokeD(s: SketchStroke): string {
  return strokeToPathD(s);
}
