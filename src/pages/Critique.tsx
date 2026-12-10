import { useMemo, useState } from 'react';
import { create } from 'zustand';
import { Check, Eye, Plus, Wand2, X } from 'lucide-react';
import type { Category, ColorKey, Occasion, Piece, Product, Season } from '@/domain/types';
import { useApp } from '@/app/store';
import { CATEGORY_LABEL, OCCASIONS, SEASONS } from '@/domain/garments';
import { colorName } from '@/data/demo/colors';
import { styleName } from '@/data/demo/styles';
import { brandById } from '@/data/demo/brands';
import { euro } from '@/features/outfits/engine';
import { critique, type CritiqueFix } from '@/features/outfits/critique';
import { resolveOutfit } from '@/services/catalog';
import { ProductThumb } from '@/ui/figure';
import { PiecePicker, type Picked } from '@/ui/PiecePicker';
import { Button, Chip, Meter, Notice, Segmented, cx } from '@/ui/primitives';

interface MineState { pieces: Piece[]; set: (pieces: Piece[]) => void }
/** El outfit que montas se guarda mientras la app está abierta. */
export const useMine = create<MineState>((set) => ({ pieces: [], set: (pieces) => set({ pieces }) }));

const SLOTS: Category[] = ['layer', 'top', 'bottom', 'shoes'];

export function Critique() {
  const prefs = useApp((s) => s.prefsSlice.prefs);
  const wardrobe = useApp((s) => s.wardrobe);
  const profile = useApp((s) => s.profile);
  const { pieces, set } = useMine();
  const [season, setSeason] = useState<Season>(prefs.season);
  const [occasion, setOccasion] = useState<Occasion>(prefs.occasion);
  const [slot, setSlot] = useState<Category | null>(null);

  const resolved = resolveOutfit(pieces, wardrobe);
  const inSlot = (c: Category) => resolved.filter((r) => r.product.category === c);
  const ready = resolved.some((r) => ['top', 'layer'].includes(r.product.category)) && resolved.some((r) => r.product.category === 'bottom');

  const result = useMemo(() => (ready ? critique(pieces, { season, occasion, styles: prefs.styles, favColors: prefs.favColors }, useApp.getState().ctx()) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pieces, season, occasion, ready, wardrobe, profile]);

  const pick = (p: Picked) => {
    const cat = p.product.category;
    const next = cat === 'accessory' ? pieces : pieces.filter((x) => resolveOutfit([x], wardrobe)[0]?.product.category !== cat);
    set([...next.filter((x) => x.ref !== p.product.id), { ref: p.product.id, own: p.own, color: p.color }]);
  };
  const remove = (ref: string) => set(pieces.filter((p) => p.ref !== ref));
  const apply = (f: CritiqueFix) => {
    const rest = f.fromRef ? pieces.filter((p) => p.ref !== f.fromRef) : pieces;
    set([...rest, { ref: f.to.id, own: !!f.to.own, color: f.color }]);
    useApp.getState().notify('Cambio aplicado');
  };

  const SlotRow = ({ cat, item }: { cat: Category; item?: { piece: Piece; product: Product } }) => (
    <li className="flex items-center gap-3 border-b border-line py-3 last:border-b-0">
      <button type="button" onClick={() => setSlot(cat)} className="block h-16 w-16 shrink-0 overflow-hidden rounded-sm bg-tile" aria-label={item ? `Cambiar ${item.product.name}` : `Elegir ${CATEGORY_LABEL[cat].toLowerCase()}`}>
        {item ? <ProductThumb product={item.product} color={item.piece.color} className="h-full w-full" /> : <span className="flex h-full w-full items-center justify-center text-muted"><Plus size={20} /></span>}
      </button>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-[11px] font-medium text-muted">{CATEGORY_LABEL[cat]}{cat === 'layer' || cat === 'accessory' ? ' (opcional)' : ''}</span>
        {item ? (
          <>
            <span className="truncate text-sm font-medium">{item.product.name}</span>
            <span className="text-xs text-muted">{item.piece.own ? 'Tuya' : `${brandById(item.product.brandId)?.name ?? ''} · ${euro(item.product.price)}`} · {colorName(item.piece.color as ColorKey)}</span>
          </>
        ) : <button type="button" onClick={() => setSlot(cat)} className="self-start text-sm underline underline-offset-4">Elegir</button>}
      </div>
      {item && <button type="button" onClick={() => remove(item.piece.ref)} aria-label={`Quitar ${item.product.name}`} className="p-2 text-muted hover:text-ink"><X size={16} /></button>}
    </li>
  );

  const tone = !result ? 'ink' : result.score >= 80 ? 'ok' : result.score >= 60 ? 'warn' : 'bad';
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-8 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-6">
        <p className="text-sm text-muted">Monta tu outfit con prendas de tu armario o de la tienda y te decimos qué funciona, qué no y qué cambiarías.</p>
        <ul className="rounded-sm border border-line px-3">
          {SLOTS.map((c) => <SlotRow key={c} cat={c} item={inSlot(c)[0]} />)}
          {inSlot('accessory').map((a) => <SlotRow key={a.piece.ref} cat="accessory" item={a} />)}
          <SlotRow cat="accessory" />
        </ul>
        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-medium">Para</span>
          <div className="no-scrollbar -mx-6 flex gap-2 overflow-x-auto px-6 xl:mx-0 xl:flex-wrap xl:px-0 [&>*]:shrink-0">{OCCASIONS.map((o) => <Chip key={o.key} selected={occasion === o.key} onClick={() => setOccasion(o.key)}>{o.label}</Chip>)}</div>
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-medium">Temporada</span>
          <div><Segmented label="Temporada" value={season} onChange={setSeason} options={SEASONS.map((x) => ({ value: x.key, label: x.label }))} /></div>
        </div>
        {pieces.length > 0 && <button type="button" onClick={() => set([])} className="self-start text-[13px] text-muted underline underline-offset-4">Empezar de cero</button>}
      </div>

      <div className="min-w-0">
        {!result && <Notice>{pieces.length ? 'Añade al menos una parte de arriba y una de abajo para ver la opinión.' : 'Elige las prendas de tu outfit para ver la opinión.'}</Notice>}
        {result && (
          <section aria-label="Opinión" className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <div className="flex items-end gap-3"><span className="display tabular text-6xl leading-none">{result.score}</span><span className="pb-1 text-sm text-muted">/ 100</span></div>
              <Meter value={result.score} tone={tone} />
              <h2 className="display mt-1 text-2xl">{result.verdict}</h2>
              <p className="text-xs text-muted">Estilo que más se parece: {styleName(result.style).toLowerCase()}. Opinión hecha con las reglas de estilismo de Percha, en tu móvil.</p>
            </div>
            {result.good.length > 0 && (
              <div className="flex flex-col gap-2">
                <h3 className="text-[13px] font-semibold">Lo que funciona</h3>
                <ul className="flex flex-col gap-2 text-sm">{result.good.map((g, i) => <li key={i} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0" />{g}</li>)}</ul>
              </div>
            )}
            {result.bad.length > 0 && (
              <div className="flex flex-col gap-2">
                <h3 className="text-[13px] font-semibold">Lo que mejoraría</h3>
                <ul className="flex flex-col gap-2 text-sm">{result.bad.map((g, i) => <li key={i} className="flex gap-2"><X size={16} className="mt-0.5 shrink-0" />{g}</li>)}</ul>
              </div>
            )}
            {result.fixes.length > 0 && (
              <div className="flex flex-col gap-3">
                <h3 className="text-[13px] font-semibold">Cambios que lo mejoran</h3>
                <ul className="flex flex-col gap-3">
                  {result.fixes.map((f) => (
                    <li key={f.to.id + f.color} className="flex items-center gap-3 rounded-sm border border-line p-2.5">
                      <span className="block h-14 w-14 shrink-0 overflow-hidden rounded-sm bg-tile"><ProductThumb product={f.to} color={f.color} className="h-full w-full" /></span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-sm leading-snug">{f.text}</span>
                        <span className="text-xs text-muted">{f.to.own ? 'De tu armario' : euro(f.to.price)} · sube {f.gain} puntos</span>
                      </span>
                      <Button size="sm" variant="outline" onClick={() => apply(f)}><Wand2 size={14} />Aplicar</Button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className={cx('flex flex-wrap gap-2')}>
              <Button variant="accent" onClick={() => useApp.getState().openOutfit(result.outfit)}><Eye size={16} />Ver el look</Button>
              <Button variant="outline" onClick={() => useApp.getState().toggleSaveOutfit({ ...result.outfit, name: 'Mi outfit' })}>Guardar</Button>
            </div>
          </section>
        )}
      </div>
      <PiecePicker open={!!slot} onClose={() => setSlot(null)} onPick={pick} title={slot ? `Elegir ${CATEGORY_LABEL[slot].toLowerCase()}` : ''} category={slot ?? undefined} exclude={pieces.map((p) => p.ref)} />
    </div>
  );
}
