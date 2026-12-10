import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { Category, ColorKey, Product } from '@/domain/types';
import { useApp } from '@/app/store';
import { catalog, wardrobeToProduct } from '@/services/catalog';
import { CATEGORY_LABEL, CATEGORY_ORDER } from '@/domain/garments';
import { brandById } from '@/data/demo/brands';
import { colorName } from '@/data/demo/colors';
import { euro } from '@/features/outfits/engine';
import { fitVerdict } from '@/features/sizing/recommend';
import { ProductThumb } from './figure';
import { Chip, ColorDot, Pill, Segmented, Sheet, cx } from './primitives';

export interface Picked { product: Product; color: ColorKey; own: boolean }
type Source = 'mine' | 'shop';

/** Hoja para elegir una prenda de tu armario o de la tienda (con tu talla). */
export function PiecePicker({ open, onClose, onPick, title, category, exclude = [] }: {
  open: boolean; onClose: () => void; onPick: (p: Picked) => void; title: string; category?: Category; exclude?: string[];
}) {
  const wardrobe = useApp((s) => s.wardrobe);
  const profile = useApp((s) => s.profile);
  const [source, setSource] = useState<Source>(wardrobe.length ? 'mine' : 'shop');
  const [cat, setCat] = useState<Category | 'all'>(category ?? 'all');
  const [q, setQ] = useState('');
  const [onlyMine, setOnlyMine] = useState(true);
  const [colorFor, setColorFor] = useState<Product | null>(null);
  const activeCat = category ?? cat;

  const list = useMemo(() => {
    if (!open) return [];
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const match = (p: Product) => words.every((w) => `${p.name} ${brandById(p.brandId)?.name ?? ''} ${p.colors.map(colorName).join(' ')}`.toLowerCase().includes(w));
    const base = source === 'mine'
      ? wardrobe.map(wardrobeToProduct)
      : catalog.list().filter((p) => p.availability !== 'agotado')
        .filter((p) => !onlyMine || p.category === 'accessory' || fitVerdict(p, profile.measures, profile.fitPreference) !== 'bad');
    return base.filter((p) => !exclude.includes(p.id) && (activeCat === 'all' || p.category === activeCat) && match(p)).slice(0, 60);
  }, [open, source, activeCat, q, onlyMine, wardrobe, profile, exclude]);

  const choose = (p: Product, color?: ColorKey) => {
    if (!color && !p.own && p.colors.length > 1) { setColorFor(p); return; }
    onPick({ product: p, color: color ?? p.colors[0], own: !!p.own });
    setColorFor(null); setQ('');
    onClose();
  };

  return (
    <Sheet open={open} onClose={() => { setColorFor(null); onClose(); }} wide title={colorFor ? `¿En qué color? ${colorFor.name}` : title}>
      {colorFor ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-3">
            {colorFor.colors.map((c) => (
              <button key={c} type="button" onClick={() => choose(colorFor, c)} className="flex w-28 flex-col items-center gap-2 text-center text-[13px]">
                <span className="block aspect-square w-full overflow-hidden rounded-sm bg-tile"><ProductThumb product={colorFor} color={c} className="h-full w-full" /></span>
                <span className="inline-flex items-center gap-1.5"><ColorDot color={c} size={14} />{colorName(c)}</span>
              </button>
            ))}
          </div>
          <button type="button" className="self-start text-[13px] text-muted underline underline-offset-4" onClick={() => setColorFor(null)}>Volver a la lista</button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <Segmented<Source> label="De dónde" value={source} onChange={setSource} options={[{ value: 'mine', label: `Mi armario (${wardrobe.length})` }, { value: 'shop', label: 'Tienda' }]} />
          {!category && (
            <div className="no-scrollbar -mx-6 flex gap-2 overflow-x-auto px-6 [&>*]:shrink-0">
              <Chip selected={cat === 'all'} onClick={() => setCat('all')}>Todo</Chip>
              {CATEGORY_ORDER.map((c) => <Chip key={c} selected={cat === c} onClick={() => setCat(c)}>{CATEGORY_LABEL[c]}</Chip>)}
            </div>
          )}
          <label className="flex items-center gap-2 rounded-sm border border-line bg-surface px-3 focus-within:border-ink">
            <Search size={15} className="text-muted" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre, marca o color" aria-label="Buscar prenda" className="h-10 w-full bg-transparent text-sm outline-none" />
          </label>
          {source === 'shop' && (
            <label className="flex items-center gap-2 text-[13px]">
              <input type="checkbox" checked={onlyMine} onChange={(e) => setOnlyMine(e.target.checked)} className="h-4 w-4 accent-[var(--ink)]" />
              Solo prendas con mi talla
            </label>
          )}
          {list.length === 0 && (
            <p className="text-sm text-muted">{source === 'mine' ? (wardrobe.length ? 'No hay prendas de tu armario que coincidan.' : 'Tu armario está vacío: añade prendas en Armario o elige de la tienda.') : 'No hay prendas que coincidan.'}</p>
          )}
          <ul className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
            {list.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => choose(p)} className="group flex w-full flex-col text-left">
                  <span className="block aspect-square w-full overflow-hidden rounded-sm bg-tile ring-accent group-hover:ring-2"><ProductThumb product={p} className="h-full w-full" /></span>
                  <span className="mt-2 text-[13px] font-medium leading-snug">{p.name}</span>
                  <span className={cx('tabular mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted')}>
                    {p.own ? <Pill tone="accent">Tuya</Pill> : <>{euro(p.price)}<span>{brandById(p.brandId)?.name}</span></>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Sheet>
  );
}
