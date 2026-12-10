// Lectura del precio de una ficha de tienda (sin red ni almacenamiento: se puede probar aparte).
import type { Availability } from '../../domain/types';

/** Convierte «29,99», «29.99», «1.299,00 €» o 29.99 en número. */
export function toNumber(v: unknown): number | undefined {
  if (typeof v === 'number') return Number.isFinite(v) && v > 0 ? v : undefined;
  if (typeof v !== 'string') return undefined;
  let s = v.replace(/[^\d.,]/g, '');
  if (!s) return undefined;
  if (s.includes(',') && s.includes('.')) s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (s.includes(',')) s = /,\d{1,2}$/.test(s) ? s.replace(',', '.') : s.replace(/,/g, '');
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : undefined;
}

interface Offer { price: number; currency?: string; url?: string; availability?: Availability }

const AVAIL_LD: [RegExp, Availability][] = [[/OutOfStock|SoldOut|Discontinued/i, 'agotado'], [/LimitedAvailability/i, 'pocas'], [/InStock|OnlineOnly|InStoreOnly|PreOrder|BackOrder/i, 'disponible']];
const ldAvail = (v: unknown): Availability | undefined => (typeof v === 'string' ? AVAIL_LD.find(([re]) => re.test(v))?.[1] : undefined);

/** Busca las ofertas de producto dentro de los bloques JSON-LD de la página. */
export function offersFromJsonLd(blocks: unknown): Offer[] {
  const raw = (Array.isArray(blocks) ? blocks : [blocks]).filter((b): b is string => typeof b === 'string');
  const out: Offer[] = [];
  const isType = (n: Record<string, unknown>, t: string) => [n['@type']].flat().some((x) => typeof x === 'string' && x.toLowerCase() === t);
  const readOffer = (o: Record<string, unknown>) => {
    const spec = (o.priceSpecification && typeof o.priceSpecification === 'object' ? [o.priceSpecification].flat()[0] : {}) as Record<string, unknown>;
    const price = toNumber(o.price) ?? toNumber(o.lowPrice) ?? toNumber(spec.price);
    if (price) out.push({ price, currency: (o.priceCurrency ?? spec.priceCurrency) as string | undefined, url: typeof o.url === 'string' ? o.url : undefined, availability: ldAvail(o.availability) });
  };
  const walk = (n: unknown, inProduct: boolean, depth: number) => {
    if (!n || typeof n !== 'object' || depth > 8) return;
    if (Array.isArray(n)) { n.forEach((x) => walk(x, inProduct, depth + 1)); return; }
    const o = n as Record<string, unknown>;
    const product = isType(o, 'product') || isType(o, 'productgroup') || isType(o, 'individualproduct');
    if ((inProduct || product) && (isType(o, 'offer') || isType(o, 'aggregateoffer'))) readOffer(o);
    for (const [k, v] of Object.entries(o)) if (k !== '@context') walk(v, inProduct || product, depth + 1);
  };
  for (const s of raw) {
    try { walk(JSON.parse(s.trim()), false, 0); } catch { /* bloque roto: se ignora */ }
  }
  return out;
}

const sameUrl = (a: string, b: string) => { try { const x = new URL(a), y = new URL(b); return x.host.replace(/^www\./, '') === y.host.replace(/^www\./, '') && x.pathname.replace(/\/$/, '') === y.pathname.replace(/\/$/, ''); } catch { return false; } };

/** Saca el precio de lo que devuelve Microlink. Solo euros. */
export function pickPrice(data: Record<string, unknown>, productUrl: string): { price: number; from: boolean; availability?: Availability } | undefined {
  const offers = offersFromJsonLd(data.ld).filter((o) => !o.currency || /^(EUR|€)$/i.test(o.currency));
  const meta = toNumber(first(data.pmeta)) ?? toNumber(first(data.pog)) ?? toNumber(first(data.pitem));
  const metaCur = first(data.cur);
  if (offers.length) {
    const exact = offers.filter((o) => o.url && sameUrl(o.url, productUrl));
    const pool = exact.length ? exact : offers;
    const prices = Array.from(new Set(pool.map((o) => o.price)));
    const price = Math.min(...prices);
    const avs = pool.map((o) => o.availability).filter(Boolean) as Availability[];
    // Solo se marca agotado si todas las ofertas lo están; si hay alguna disponible, disponible.
    const availability = avs.length === 0 ? undefined : avs.includes('disponible') ? 'disponible' : avs.includes('pocas') ? 'pocas' : avs.every((a) => a === 'agotado') ? 'agotado' : undefined;
    return { price, from: prices.length > 1, availability };
  }
  if (meta && (typeof metaCur !== 'string' || /^(EUR|€)$/i.test(metaCur))) return { price: meta, from: false };
  return undefined;
}
const first = (v: unknown) => (Array.isArray(v) ? v[0] : v);

/** Parámetros de la consulta a Microlink: solo el enlace de la tienda y dónde mirar el precio. */
export function buildQuery(url: string): URLSearchParams {
  return new URLSearchParams({
    url, meta: 'false', palette: 'false', audio: 'false', video: 'false', iframe: 'false',
    'data.ld.selectorAll': 'script[type="application/ld+json"]', 'data.ld.attr': 'html',
    'data.pmeta.selector': 'meta[property="product:price:amount"]', 'data.pmeta.attr': 'content',
    'data.pog.selector': 'meta[property="og:price:amount"]', 'data.pog.attr': 'content',
    'data.pitem.selector': '[itemprop="price"]', 'data.pitem.attr': 'content',
    'data.cur.selector': 'meta[property="product:price:currency"]', 'data.cur.attr': 'content',
  });
}

