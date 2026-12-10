// Comprueba el precio actual de una prenda leyendo su ficha en la tienda.
// El navegador no deja leer páginas de otras webs, así que se usa Microlink (api.microlink.io),
// igual que para las fotos. Solo se le envía el enlace de la tienda: nunca medidas ni datos tuyos.
// Se lee el precio que la propia tienda publica para buscadores (JSON-LD y etiquetas meta de producto).
// Si no se puede leer o sale un precio raro, no se cambia nada: nunca se inventa un precio.
import { create } from 'zustand';
import type { Availability, Product } from '@/domain/types';
import { REAL_CATALOG } from '@/data/real/catalog';
import { buildQuery, pickPrice } from './parse';
export { buildQuery, pickPrice, toNumber, offersFromJsonLd } from './parse';

const ENDPOINT = 'https://api.microlink.io/';
const KEY = 'percha:v1:prices';
const QUOTA_KEY = 'percha:v1:priceQuota';
/** Consultas al día que se permiten desde la app (el plan gratis de Microlink da unas 25 y las fotos también las usan). */
export const DAILY_LIMIT = 20;

export interface PriceRecord {
  /** precio leído en la tienda, en euros */
  price: number;
  /** precio que tenía Percha antes de comprobarlo */
  was: number;
  /** fecha de la comprobación (AAAA-MM-DD) */
  at: string;
  /** true si la ficha tiene varios precios (por color o talla) y se muestra el más bajo */
  from?: boolean;
  availability?: Availability;
}

export type CheckError = 'limit' | 'blocked' | 'network' | 'noprice' | 'odd' | 'nourl';
export type CheckResult =
  | { ok: true; record: PriceRecord; change: 'down' | 'up' | 'same' }
  | { ok: false; error: CheckError; read?: number };

export const CHECK_ERROR_TEXT: Record<CheckError, string> = {
  limit: 'Hoy ya se han hecho muchas consultas al servicio que lee las tiendas. Prueba mañana.',
  blocked: 'Esta tienda no deja leer su página desde la app. Mira el precio en la tienda.',
  network: 'No se ha podido conectar con el servicio que lee las tiendas. Revisa la conexión.',
  noprice: 'La ficha de la tienda no trae un precio que se pueda leer. Mira el precio en la tienda.',
  odd: 'El precio leído es muy distinto del que teníamos y puede ser de otra prenda. No lo cambiamos: míralo en la tienda.',
  nourl: 'Esta prenda no tiene enlace a la tienda.',
};

const today = () => new Date().toISOString().slice(0, 10);

function readAll(): Record<string, PriceRecord> {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; }
}
function writeAll(all: Record<string, PriceRecord>) {
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* sin almacenamiento: solo dura esta visita */ }
}

/** Precio con el que se creó cada prenda, para poder volver atrás. */
const ORIGINAL = new Map(REAL_CATALOG.map((p) => [p.id, { price: p.price, seenAt: p.seenAt, availability: p.availability }]));

function apply(id: string, rec: PriceRecord | undefined) {
  const p = REAL_CATALOG.find((x) => x.id === id);
  const o = ORIGINAL.get(id);
  if (!p || !o) return;
  p.price = rec ? rec.price : o.price;
  p.seenAt = rec ? rec.at : o.seenAt;
  p.availability = rec?.availability ?? o.availability;
  p.priceFrom = rec?.from || undefined;
}

/** Store para que la interfaz se repinte cuando cambia un precio. */
export const usePrices = create<{ records: Record<string, PriceRecord>; busy: string[] }>(() => ({ records: {}, busy: [] }));

/** Aplica al catálogo los precios comprobados en este móvil. Se llama al arrancar. */
export function loadPrices() {
  const all = readAll();
  for (const [id, rec] of Object.entries(all)) {
    // Un precio guardado sigue siendo bueno solo si la prenda tenía el mismo precio de partida.
    // Si el catálogo se ha actualizado desde entonces con un precio más nuevo, gana el catálogo.
    const o = ORIGINAL.get(id);
    if (!o || (o.seenAt && o.seenAt > rec.at)) { delete all[id]; continue; }
    apply(id, rec);
  }
  writeAll(all);
  usePrices.setState({ records: all });
}

function quota(): { day: string; n: number } {
  try { const q = JSON.parse(localStorage.getItem(QUOTA_KEY) || 'null'); if (q && q.day === today()) return q; } catch { /* nada */ }
  return { day: today(), n: 0 };
}
function spend() { const q = quota(); try { localStorage.setItem(QUOTA_KEY, JSON.stringify({ day: q.day, n: q.n + 1 })); } catch { /* nada */ } }
export const checksLeft = () => Math.max(0, DAILY_LIMIT - quota().n);

/** true si ya se comprobó hoy: no se repite para no gastar consultas. */
export const checkedToday = (id: string) => usePrices.getState().records[id]?.at === today();

export async function checkPrice(product: Product): Promise<CheckResult> {
  if (!product.url) return { ok: false, error: 'nourl' };
  if (checksLeft() <= 0) return { ok: false, error: 'limit' };
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 20000);
  usePrices.setState((s) => ({ busy: [...s.busy, product.id] }));
  try {
    spend();
    const res = await fetch(`${ENDPOINT}?${buildQuery(product.url)}`, { signal: ctl.signal });
    if (res.status === 429) return { ok: false, error: 'limit' };
    const body = await res.json().catch(() => null);
    if (!body || body.status !== 'success' || !body.data) {
      const code = String(body?.code ?? '');
      return { ok: false, error: /RATE/.test(code) ? 'limit' : 'blocked' };
    }
    const got = pickPrice(body.data, product.url);
    if (!got) return { ok: false, error: 'noprice' };
    const base = ORIGINAL.get(product.id)?.price ?? product.price;
    // Un cambio de más de la mitad para abajo o del doble para arriba suele ser otra prenda o un error de lectura.
    if (got.price < base * 0.4 || got.price > base * 2.2) return { ok: false, error: 'odd', read: got.price };
    const record: PriceRecord = { price: got.price, was: product.price, at: today(), from: got.from || undefined, availability: got.availability };
    const all = readAll(); all[product.id] = record; writeAll(all);
    apply(product.id, record);
    usePrices.setState((s) => ({ records: { ...s.records, [product.id]: record } }));
    const change = Math.abs(got.price - record.was) < 0.01 ? 'same' : got.price < record.was ? 'down' : 'up';
    return { ok: true, record, change };
  } catch {
    return { ok: false, error: 'network' };
  } finally {
    clearTimeout(timer);
    usePrices.setState((s) => ({ busy: s.busy.filter((x) => x !== product.id) }));
  }
}

/** Comprueba varias prendas seguidas, saltando las ya comprobadas hoy. */
export async function checkMany(products: Product[], onEach?: (p: Product, r: CheckResult) => void) {
  const todo = products.filter((p) => !p.demo && !p.own && p.url && !checkedToday(p.id));
  const results: { product: Product; result: CheckResult }[] = [];
  for (const p of todo) {
    const r = await checkPrice(p);
    results.push({ product: p, result: r });
    onEach?.(p, r);
    if (!r.ok && (r.error === 'limit' || r.error === 'network')) break;
  }
  return { results, skipped: products.length - todo.length };
}

/** Texto corto del resultado para una prenda. */
export function resultText(r: CheckResult, euro: (n: number) => string): string {
  if (!r.ok) return r.error === 'odd' && r.read ? `Hemos leído ${euro(r.read)}, muy distinto del que teníamos. No lo cambiamos: míralo en la tienda.` : CHECK_ERROR_TEXT[r.error];
  const { record: rec, change } = r;
  const desde = rec.from ? 'desde ' : '';
  if (change === 'same') return `Sigue ${desde}${euro(rec.price)}.`;
  return change === 'down' ? `Ha bajado: ahora ${desde}${euro(rec.price)} (antes ${euro(rec.was)}).` : `Ha subido: ahora ${desde}${euro(rec.price)} (antes ${euro(rec.was)}).`;
}
