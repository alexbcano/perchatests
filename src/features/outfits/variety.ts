// Variedad entre tandas: recuerda qué prendas de tienda se han enseñado hace poco para no repetirlas siempre.
// Se guarda solo en este móvil. Cada tanda nueva resta peso a lo anterior, así una prenda vuelve a salir al poco.
import type { Outfit } from '@/domain/types';

const KEY = 'percha:v1:recent';
/** Cuánto pesa lo ya visto en cada tanda nueva (0,5 = la mitad). */
const DECAY = 0.5;

export function readRecent(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; }
}

/** Apunta las prendas de tienda de una tanda (las del armario no cuentan: son las que hay). */
export function noteShown(outfits: Outfit[], skip: string[] = []) {
  const cur = readRecent();
  const next: Record<string, number> = {};
  for (const [id, w] of Object.entries(cur)) { const v = w * DECAY; if (v >= 0.1) next[id] = Math.round(v * 100) / 100; }
  for (const o of outfits) for (const p of o.pieces) if (!p.own && !skip.includes(p.ref)) next[p.ref] = (next[p.ref] ?? 0) + 1;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* sin almacenamiento: solo variedad dentro de cada tanda */ }
}

export function clearRecent() { try { localStorage.removeItem(KEY); } catch { /* nada */ } }
