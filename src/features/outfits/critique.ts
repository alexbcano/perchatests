// Opinión de un outfit montado por el usuario: reglas de estilismo de Percha, sin servicios externos.
// Todo lo que propone son prendas reales del catálogo cargado o del armario del usuario.
import type { Category, ColorKey, Occasion, Outfit, Piece, Product, Season, StyleKey } from '@/domain/types';
import { COLORS, colorName } from '@/data/demo/colors';
import { styleName } from '@/data/demo/styles';
import { seasonLabel, typeLabel, OCCASIONS } from '@/domain/garments';
import { catalog, wardrobeToProduct } from '@/services/catalog';
import { fitVerdict } from '@/features/sizing/recommend';
import { evaluate, harmony, layerClash, paletteLine, rebuildOutfit, type Cand, type EngineCtx } from './engine';

export interface CritiqueFix { text: string; fromRef?: string; to: Product; color: ColorKey; gain: number }
export interface Critique {
  score: number;
  verdict: string;
  style: StyleKey;
  good: string[];
  bad: string[];
  fixes: CritiqueFix[];
  outfit: Outfit;
}

// Minúscula inicial salvo en nombres propios de modelo («Plus Size …», «Dean, zapatos…», «Club Sudadera…»).
const lc = (s: string) => (/^[A-ZÁÉÍÓÚ][\wáéíóúñ]*(,| [A-ZÁÉÍÓÚ0-9])/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
const WARMTH: Record<Season, number> = { verano: 1.2, primavera: 2.2, otono: 3.2, invierno: 4.4 };
const BULKY = ['oversized', 'relaxed'];
const WIDE_BOTTOMS = ['wide', 'cargo', 'jogger'];

/** Estilo dominante: el que más comparten las prendas. */
export function dominantStyle(items: Cand[], fallback: StyleKey[]): StyleKey {
  const count = new Map<StyleKey, number>();
  for (const i of items) for (const s of i.p.styles) count.set(s, (count.get(s) ?? 0) + (i.p.category === 'accessory' ? 0.5 : 1));
  for (const s of fallback) count.set(s, (count.get(s) ?? 0) + 0.6);
  return [...count.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? fallback[0] ?? 'casual';
}

function baseOutfit(style: StyleKey, season: Season, occasion: Occasion, favColors: ColorKey[]): Outfit {
  return {
    id: 'mine', name: 'Tu outfit', style, pieces: [], description: '', occasion, season, total: 0, compat: 0, compatParts: [], reasons: [],
    backdrop: 0, createdAt: Date.now(), budget: 0, fromWardrobe: 0, basis: { styles: [style], favColors, boldness: 3, formalityShift: 0 },
  };
}

function issues(items: Cand[], season: Season, occasion: Occasion, ctx: EngineCtx): { bad: string[]; good: string[]; penalty: number } {
  const bad: string[] = [], good: string[] = [];
  let penalty = 0;
  const by = (c: Category) => items.find((i) => i.p.category === c);
  const top = by('top'), bottom = by('bottom'), layer = by('layer'), shoes = by('shoes');
  const core = items.filter((i) => i.p.category !== 'accessory');
  let registerClash: Cand[] = [];

  // Piezas que faltan
  if (!top && !layer) { bad.push('Falta una parte de arriba.'); penalty += 25; }
  if (!bottom) { bad.push('Falta un pantalón o una parte de abajo.'); penalty += 25; }
  if (!shoes) { bad.push('Falta el calzado: elige unas zapatillas o zapatos para cerrar el look.'); penalty += 10; }

  // Color
  const accents = Array.from(new Set(core.map((i) => i.color).filter((c) => COLORS[c].family !== 'neutro')));
  const h = harmony(core.map((i) => i.color));
  if (accents.length >= 3) { bad.push(`Demasiados colores protagonistas (${accents.map((c) => colorName(c).toLowerCase()).join(', ')}). Deja uno o dos y pasa el resto a neutros (negro, blanco, gris, beige, marino).`); penalty += 10; }
  else if (h < 0.7) { bad.push(`${accents.map((c) => colorName(c)).join(' y ')} no comparten temperatura: uno de los dos chirría. Cambia uno por un neutro o por un color de la misma familia.`); penalty += 6; }
  else if (core.length >= 2) good.push(paletteLine(items, []));
  if (top && bottom && top.color === bottom.color && COLORS[top.color].family !== 'neutro') { bad.push(`Arriba y abajo en el mismo ${colorName(top.color).toLowerCase()}: parece un conjunto sin querer. Cambia uno de los dos o rompe con una capa.`); penalty += 5; }

  // Estampados
  const patterned = core.filter((i) => i.p.traits?.pattern);
  if (patterned.length >= 2) { bad.push(`Dos estampados compiten (${patterned.map((i) => lc(i.p.name)).join(' y ')}). Quédate con uno y deja el resto liso.`); penalty += 6; }

  // Formalidad
  if (core.length >= 2) {
    const sorted = [...core].sort((a, b) => a.p.formality - b.p.formality);
    const lo = sorted[0], hi = sorted[sorted.length - 1];
    registerClash = hi.p.formality - lo.p.formality >= 2.5 ? [hi, lo] : [];
    if (registerClash.length) { bad.push(`Mezcla de registros: ${lc(hi.p.name)} es bastante más arreglado que ${lc(lo.p.name)}. Si es a propósito, que sea en una sola prenda; si no, acércalos.`); penalty += 6; }
    else good.push('Todas las prendas están en un registro parecido: el look se ve coherente.');
    const target = OCCASIONS.find((o) => o.key === occasion)!.formality;
    const avg = core.reduce((a, i) => a + i.p.formality, 0) / core.length;
    if (avg < target - 1.4) { bad.push(`Se queda informal para ${OCCASIONS.find((o) => o.key === occasion)!.label.toLowerCase()}: sube un punto con una camisa, un punto fino o un calzado de piel.`); penalty += 5; }
    else if (avg > target + 1.4) { bad.push(`Demasiado arreglado para ${OCCASIONS.find((o) => o.key === occasion)!.label.toLowerCase()}: relájalo con unas zapatillas o una sudadera.`); penalty += 5; }
  }

  // Temporada
  const garments = items.filter((i) => ['top', 'layer', 'bottom'].includes(i.p.category));
  if (garments.length) {
    const warm = Math.max(...garments.map((i) => i.p.warmth)) * 0.6 + (garments.reduce((a, i) => a + i.p.warmth, 0) / garments.length) * 0.4;
    const diff = warm - WARMTH[season];
    if (diff < -1.2) { bad.push(`Poco abrigo para ${seasonLabel(season).toLowerCase()}: ${layer ? `cambia ${lc(layer.p.name)} por algo más grueso o añade punto debajo` : 'añade una chaqueta o un abrigo'}.`); penalty += 7; }
    else if (diff > 1.4) { bad.push(`Demasiado abrigo para ${seasonLabel(season).toLowerCase()}: quita una capa o cambia a tejidos más ligeros.`); penalty += 5; }
    else good.push(`Abriga lo justo para ${seasonLabel(season).toLowerCase()}.`);
  }

  // Volúmenes y capas
  if (top && bottom && BULKY.includes(top.p.fit) && top.p.fit === 'oversized' && (bottom.p.fit === 'oversized' || (bottom.p.type === 'wide' && bottom.p.fit !== 'regular'))) {
    bad.push('Mucho volumen arriba y abajo a la vez: puede comerte la silueta. Si quieres el look ancho, que el calzado tenga presencia; si no, cierra una de las dos partes.');
    penalty += 3;
  } else if (top && bottom && (top.p.fit === 'slim' || top.p.fit === 'regular') && (WIDE_BOTTOMS.includes(bottom.p.type) || BULKY.includes(bottom.p.fit))) {
    good.push('Arriba más contenido y abajo con volumen: proporción equilibrada.');
  }
  if (layer && top) {
    const c = layerClash(layer.p, top.p);
    if (c >= 0.3) { bad.push(`${typeLabel(layer.p.type)} sobre ${lc(typeLabel(top.p.type))} no queda cómodo ni limpio: cambia la capa o la parte de arriba.`); penalty += Math.round(c * 10); }
  }
  if (shoes && core.length >= 2 && !registerClash.includes(shoes)) {
    const others = core.filter((i) => i !== shoes);
    const avgF = others.reduce((a, i) => a + i.p.formality, 0) / others.length;
    if (Math.abs(shoes.p.formality - avgF) >= 2) { bad.push(`El calzado no va con el resto: ${lc(shoes.p.name)} ${shoes.p.formality > avgF ? 'es demasiado arreglado' : 'es demasiado informal'} para estas prendas.`); penalty += 4; }
  }

  // Talla
  const sized = items.filter((i) => !i.own && ['top', 'layer', 'bottom', 'shoes'].includes(i.p.category));
  const noFit = sized.filter((i) => fitVerdict(i.p, ctx.profile.measures, ctx.profile.fitPreference) === 'bad');
  if (noFit.length) { bad.push(`${noFit.map((i) => i.p.name).join(', ')} no ${noFit.length === 1 ? 'tiene' : 'tienen'} tu talla según la tabla de su marca.`); penalty += 8 * noFit.length; }
  else if (sized.length && !ctx.profile.isExample) good.push('Todo lo que comprarías tiene tu talla según la tabla de su marca.');

  const own = items.filter((i) => i.own).length;
  if (own) good.push(own === items.length ? 'Todo es de tu armario: no tienes que comprar nada.' : `Usa ${own === 1 ? 'una prenda' : `${own} prendas`} de tu armario.`);
  return { bad, good, penalty };
}

function scoreOf(items: Cand[], style: StyleKey, season: Season, occasion: Occasion, ctx: EngineCtx): number {
  const basis = { styles: [style], favColors: [], boldness: 3, formalityShift: 0 };
  const ev = evaluate(items, style, basis, season, occasion, 0);
  return Math.max(0, Math.min(100, ev.compat - issues(items, season, occasion, ctx).penalty));
}

const hasMeasures = (ctx: EngineCtx) => { const m = ctx.profile.measures; return !!(m.chest || m.waist || m.hip || m.shoeEU || m.footLength); };

/** Candidatas para cambiar una pieza: tu armario primero, luego tienda con tu talla. */
function candidates(cat: Category, season: Season, ctx: EngineCtx, exclude: Set<string>): Cand[] {
  const own: Cand[] = ctx.wardrobe.filter((w) => !exclude.has(w.id)).map((w) => ({ p: wardrobeToProduct(w), color: w.color, own: true })).filter((c) => c.p.category === cat && c.p.seasons.includes(season));
  const shop: Cand[] = catalog.list()
    .filter((p) => p.category === cat && !exclude.has(p.id) && p.availability !== 'agotado' && p.seasons.includes(season))
    // Con medidas, solo prendas que tienen tu talla según su tabla; sin medidas, todo lo que no se sabe que no vale.
    .filter((p) => { if (cat === 'accessory') return true; const v = fitVerdict(p, ctx.profile.measures, ctx.profile.fitPreference); return hasMeasures(ctx) ? v === 'good' : v !== 'bad'; })
    .flatMap((p) => p.colors.slice(0, 3).map((color) => ({ p, color, own: false })));
  return [...own, ...shop];
}

export function critique(pieces: Piece[], opts: { season: Season; occasion: Occasion; styles: StyleKey[]; favColors: ColorKey[] }, ctx: EngineCtx): Critique {
  const tmp = rebuildOutfit(baseOutfit(opts.styles[0] ?? 'casual', opts.season, opts.occasion, opts.favColors), pieces, ctx);
  const items: Cand[] = tmp.pieces.map((pc) => {
    const p = pc.own ? wardrobeToProduct(ctx.wardrobe.find((w) => w.id === pc.ref)!) : catalog.get(pc.ref)!;
    return { p, color: pc.color, own: pc.own };
  }).filter((c) => c.p);
  const style = dominantStyle(items, opts.styles);
  const outfit = rebuildOutfit(baseOutfit(style, opts.season, opts.occasion, opts.favColors), pieces, ctx);
  const { bad, good } = issues(items, opts.season, opts.occasion, ctx);
  const score = scoreOf(items, style, opts.season, opts.occasion, ctx);

  // Cambios: probamos a sustituir cada pieza (y a añadir lo que falta) y nos quedamos con lo que más sube la nota.
  const exclude = new Set(items.map((i) => i.p.id));
  const fixes: CritiqueFix[] = [];
  const cats: Category[] = ['top', 'layer', 'bottom', 'shoes'];
  for (const cat of cats) {
    const current = items.find((i) => i.p.category === cat);
    if (!current && cat === 'layer' && WARMTH[opts.season] < 3) continue;
    let best: { c: Cand; s: number } | null = null;
    for (const c of candidates(cat, opts.season, ctx, exclude)) {
      const trial = current ? items.map((i) => (i === current ? c : i)) : [...items, c];
      const s = scoreOf(trial, style, opts.season, opts.occasion, ctx) + (c.own ? 2 : 0);
      if (!best || s > best.s) best = { c, s };
    }
    if (!best) continue;
    const gain = Math.round(best.s - (best.c.own ? 2 : 0) - score);
    if (gain < 4) continue;
    const name = `${lc(best.c.p.name)}${best.c.own ? ' (de tu armario)' : ''}`;
    fixes.push({
      text: current ? `Cambia ${lc(current.p.name)} por ${name}` : `Añade ${name}`,
      fromRef: current ? current.p.id : undefined, to: best.c.p, color: best.c.color, gain,
    });
  }
  fixes.sort((a, b) => b.gain - a.gain);

  const verdict = score >= 85 ? 'Muy buen outfit' : score >= 72 ? 'Buen outfit, con algún detalle por pulir' : score >= 55 ? 'Funciona, pero se puede mejorar bastante' : 'No termina de funcionar';
  if (!bad.length && !fixes.length) good.push(`Encaja con el estilo ${styleName(style).toLowerCase()} sin nada que corregir.`);
  return { score, verdict, style, good, bad, fixes: fixes.slice(0, 3), outfit };
}
