import { useState } from 'react';
import { noteShown } from '@/features/outfits/variety';
import { create } from 'zustand';
import { RefreshCw, Shirt, Sparkles } from 'lucide-react';
import type { GenRequest, Outfit, SourceMode, StyleKey } from '@/domain/types';
import { baseRequest, useApp } from '@/app/store';
import { OCCASIONS } from '@/domain/garments';
import { brandById } from '@/data/demo/brands';
import { colorName } from '@/data/demo/colors';
import { euro, generateOutfits } from '@/features/outfits/engine';
import { OutfitCard } from '@/ui/cards';
import { ProductThumb } from '@/ui/figure';
import { PiecePicker, type Picked } from '@/ui/PiecePicker';
import { Button, Chip, Notice, Segmented } from '@/ui/primitives';

interface AroundState { piece: Picked | null; results: Outfit[]; notes: string[]; set: (p: Partial<AroundState>) => void }
/** Se guarda mientras la app está abierta, para no perder la prenda al cambiar de pestaña. */
export const useAround = create<AroundState>((set) => ({ piece: null, results: [], notes: [], set: (p) => set(p) }));

const BUDGETS = [100, 150, 250, 400];

export function CreateAround() {
  const prefs = useApp((s) => s.prefsSlice.prefs);
  const wardrobeCount = useApp((s) => s.wardrobe.length);
  const { piece, results, notes, set } = useAround();
  const [picking, setPicking] = useState(false);
  const [occasion, setOccasion] = useState(prefs.occasion);
  const [source, setSource] = useState<SourceMode>(wardrobeCount ? 'mix' : 'catalog');
  const [budget, setBudget] = useState(prefs.budget);

  const run = (p = piece) => {
    if (!p) return;
    const shared = p.product.styles.filter((s) => prefs.styles.includes(s));
    const styles: StyleKey[] = shared.length ? shared : p.product.styles.slice(0, 2).length ? p.product.styles.slice(0, 2) : prefs.styles;
    const req: GenRequest = {
      ...baseRequest(prefs), styles, occasion, budget, source, count: 4,
      lockRefs: [p.product.id], lockColors: { [p.product.id]: p.color }, seed: Math.floor(Math.random() * 1e9),
    };
    const res = generateOutfits(req, useApp.getState().ctx());
    noteShown(res.outfits, req.lockRefs ?? []);
    set({ results: res.outfits, notes: res.notes });
  };

  const pick = (p: Picked) => { set({ piece: p, results: [], notes: [] }); };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-8 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-6">
        <p className="text-sm text-muted">Elige una prenda que quieras llevar sí o sí y te diseñamos looks alrededor de ella, con tu ropa o con ropa de tu talla.</p>
        {piece ? (
          <div className="flex items-center gap-4 rounded-sm border border-line p-3">
            <span className="block h-24 w-24 shrink-0 overflow-hidden rounded-sm bg-tile"><ProductThumb product={piece.product} color={piece.color} className="h-full w-full" /></span>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="text-[15px] font-medium leading-snug">{piece.product.name}</span>
              <span className="text-xs text-muted">{piece.own ? 'De tu armario' : `${brandById(piece.product.brandId)?.name ?? ''} · ${euro(piece.product.price)}`} · {colorName(piece.color)}</span>
              <button type="button" onClick={() => setPicking(true)} className="self-start text-[13px] underline underline-offset-4">Cambiar prenda</button>
            </div>
          </div>
        ) : (
          <Button size="lg" variant="outline" block onClick={() => setPicking(true)}><Shirt size={17} />Elegir prenda</Button>
        )}

        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-medium">Para</span>
          <div className="no-scrollbar -mx-6 flex gap-2 overflow-x-auto px-6 xl:mx-0 xl:flex-wrap xl:px-0 [&>*]:shrink-0">{OCCASIONS.map((o) => <Chip key={o.key} selected={occasion === o.key} onClick={() => setOccasion(o.key)}>{o.label}</Chip>)}</div>
        </div>
        {wardrobeCount > 0 && (
          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-medium">Con qué prendas</span>
            <div><Segmented<SourceMode> label="Origen de las prendas" value={source} onChange={setSource} options={[{ value: 'mix', label: 'Mi ropa + comprar' }, { value: 'wardrobe', label: 'Solo mi ropa' }, { value: 'catalog', label: 'Comprar' }]} /></div>
          </div>
        )}
        {source !== 'wardrobe' && (
          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-medium">Presupuesto para lo que compres</span>
            <div className="no-scrollbar -mx-6 flex gap-2 overflow-x-auto px-6 xl:mx-0 xl:flex-wrap xl:px-0 [&>*]:shrink-0">
              {BUDGETS.map((b) => <Chip key={b} selected={budget === b} onClick={() => setBudget(b)}>{b} €</Chip>)}
              <Chip selected={budget === 0} onClick={() => setBudget(0)}>Sin límite</Chip>
            </div>
          </div>
        )}
        <Button size="lg" variant="accent" block disabled={!piece} onClick={() => run()}><Sparkles size={17} />Diseñar looks con esta prenda</Button>
      </div>

      <div className="min-w-0">
        {results.length > 0 && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="display text-3xl">{results.length} looks con tu prenda</h2>
              <Button variant="outline" size="sm" onClick={() => run()}><RefreshCw size={14} />Otras ideas</Button>
            </div>
            {notes.map((n, i) => <Notice key={i} tone="warn">{n}</Notice>)}
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-2 2xl:grid-cols-3">{results.map((o) => <OutfitCard key={o.id} outfit={o} />)}</div>
          </div>
        )}
        {piece && results.length === 0 && notes.length > 0 && <div className="flex flex-col gap-3">{notes.map((n, i) => <Notice key={i} tone="warn">{n}</Notice>)}</div>}
      </div>
      <PiecePicker open={picking} onClose={() => setPicking(false)} onPick={pick} title="¿Qué prenda quieres llevar?" />
    </div>
  );
}
