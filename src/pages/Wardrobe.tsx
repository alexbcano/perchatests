import { useMemo, useRef, useState } from 'react';
import { Camera, ExternalLink, ImageDown, Link2, Loader2, Pencil, Plus, SlidersHorizontal, Sparkles, Trash2 } from 'lucide-react';
import type { Category, ColorKey, GarmentType, Season, WardrobeItem } from '@/domain/types';
import { uid, useApp } from '@/app/store';
import { createWith, go } from '@/app/router';
import { useAround } from './CreateAround';
import { useCreateMode } from './Create';
import { CATEGORY_LABEL, CATEGORY_ORDER, CATEGORY_PLURAL, GARMENT_TYPES, SEASONS, TYPE_INFO, categoryOf, currentSeason, seasonLabel, typeLabel } from '@/domain/garments';
import { COLORS, COLOR_KEYS, colorName } from '@/data/demo/colors';
import { wardrobeToProduct } from '@/services/catalog';
import { ProductThumb } from '@/ui/figure';
import { WardrobeGaps } from './WardrobeGaps';
import { hostOf, readStoreLink, refineWithPreview, sameLink, splitLinks } from '@/features/wardrobe/fromLink';
import { fetchPreview, PREVIEW_ERROR_TEXT } from '@/services/linkPreview';
import { Button, Chip, ColorDot, Confirm, cx, Empty, Field, IconButton, inputCls, Notice, PageHeader, Pill, readImage, Segmented, Sheet } from '@/ui/primitives';

const blank = (): WardrobeItem => ({ id: uid('w'), name: '', type: 'tee', brand: '', color: 'blanco', seasons: [currentSeason()], addedAt: Date.now() });

export function Wardrobe() {
  const wardrobe = useApp((s) => s.wardrobe);
  const { patch, notify } = useApp.getState();
  const [cat, setCat] = useState<'all' | Category>('all');
  const [color, setColor] = useState('');
  const [season, setSeason] = useState('');
  const [q, setQ] = useState('');
  const [form, setForm] = useState<(WardrobeItem & { lookMsg?: string }) | null>(null);
  const [del, setDel] = useState<WardrobeItem | null>(null);
  const [links, setLinks] = useState(false);
  const [adding, setAdding] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const examples = wardrobe.filter((w) => w.example).length;

  const list = wardrobe.filter((w) =>
    (cat === 'all' || categoryOf(w.type) === cat) && (!color || w.color === color) && (!season || w.seasons.includes(season as Season))
    && (!q.trim() || `${w.name} ${w.brand} ${typeLabel(w.type)}`.toLowerCase().includes(q.trim().toLowerCase())));
  const usedColors = Array.from(new Set(wardrobe.map((w) => w.color)));
  const counts = useMemo(() => CATEGORY_ORDER.map((c) => ({ c, n: wardrobe.filter((w) => categoryOf(w.type) === c).length })), [wardrobe]);
  const filtersOn = cat !== 'all' || !!color || !!season || !!q.trim();

  const save = (item: WardrobeItem) => {
    const exists = wardrobe.some((w) => w.id === item.id);
    patch('wardrobe', (cur) => (exists ? cur.map((w) => (w.id === item.id ? item : w)) : [item, ...cur]));
    setForm(null);
    notify(exists ? 'Prenda actualizada' : 'Prenda añadida a tu armario');
  };

  // Busca la foto de cada prenda nueva, de una en una, y la añade cuando llega.
  const fillPhotos = async (items: WardrobeItem[]) => {
    let found = 0; let limit = false;
    for (const it of items) {
      if (!it.url || it.imageUrl || it.photo) continue;
      const r = await fetchPreview(it.url);
      if (!r.ok) { if (r.error === 'limit') { limit = true; break; } continue; }
      found++;
      patch('wardrobe', (cur) => cur.map((w) => (w.id === it.id ? refineWithPreview(w, r.preview) : w)));
    }
    const todo = items.filter((i) => i.url && !i.imageUrl && !i.photo).length;
    if (todo) notify(limit ? `Fotos encontradas: ${found} de ${todo}. Se ha llegado al límite de hoy; las demás, mañana desde «Editar».` : `Fotos encontradas: ${found} de ${todo}.${found < todo ? ' Las que faltan las puedes subir desde «Editar».' : ''}`);
  };

  return (
    <div>
      <PageHeader title="Mi armario" action={<Button onClick={() => setAdding(true)}><Plus size={16} />Añadir</Button>} />

      {examples > 0 && (
        <p className="mt-3 text-[13px] text-muted">Incluye {examples} prendas de ejemplo. <button type="button" className="font-medium text-ink underline underline-offset-4" onClick={() => { patch('wardrobe', (cur) => cur.filter((w) => !w.example)); notify('Prendas de ejemplo quitadas'); }}>Quitarlas</button></p>
      )}

      {wardrobe.length > 0 && (
        <div className="mt-5 flex flex-col gap-4 rounded-sm bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="display text-3xl">{wardrobe.length} {wardrobe.length === 1 ? 'prenda' : 'prendas'}</p>
            <p className="mt-1 text-[13px] text-muted">{counts.filter((x) => x.n).map((x) => `${x.n} ${(x.n === 1 ? CATEGORY_LABEL[x.c] : CATEGORY_PLURAL[x.c]).toLowerCase()}`).join(', ')}</p>
          </div>
          <div><Button variant="accent" onClick={() => createWith({ source: 'wardrobe' })}>Crear looks con mi ropa</Button></div>
        </div>
      )}

      <WardrobeGaps />

      {wardrobe.length === 0 ? (
        <div className="mt-6"><Empty title="Tu armario está vacío" body="Añade las prendas que más usas: con una parte de arriba, una de abajo y un calzado ya se pueden crear looks sin comprar nada." action={<Button onClick={() => setAdding(true)}><Plus size={16} />Añadir mi primera prenda</Button>} /></div>
      ) : (
        <>
          <div className="mt-8 flex items-center justify-between gap-3">
            <h2 className="display text-2xl">Tus prendas</h2>
            <Button size="sm" variant={filtersOn ? 'primary' : 'outline'} aria-expanded={filtersOpen} onClick={() => setFiltersOpen((v) => !v)}><SlidersHorizontal size={14} />Filtrar{filtersOn ? ' (activo)' : ''}</Button>
          </div>
          {filtersOpen && (
          <div className="anim-fade mt-3 flex flex-wrap items-end gap-3">
            <Segmented label="Tipo de prenda" size="sm" value={cat} onChange={setCat} options={[{ value: 'all', label: 'Todas' }, ...CATEGORY_ORDER.map((c) => ({ value: c, label: CATEGORY_PLURAL[c] }))]} />
            <Field id="w-color" label="Color"><select id="w-color" className={cx(inputCls, 'h-10 w-40')} value={color} onChange={(e) => setColor(e.target.value)}><option value="">Todos</option>{usedColors.map((c) => <option key={c} value={c}>{colorName(c)}</option>)}</select></Field>
            <Field id="w-season" label="Temporada"><select id="w-season" className={cx(inputCls, 'h-10 w-36')} value={season} onChange={(e) => setSeason(e.target.value)}><option value="">Todas</option>{SEASONS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}</select></Field>
            <Field id="w-q" label="Buscar por nombre o marca"><input id="w-q" className={cx(inputCls, 'h-10 w-48')} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ej.: vaquero" /></Field>
            {filtersOn && <Button size="sm" variant="ghost" onClick={() => { setCat('all'); setColor(''); setSeason(''); setQ(''); }}>Quitar filtros</Button>}
          </div>
          )}
          {filtersOn && <p className="mt-4 text-[13px] text-muted">{list.length} de {wardrobe.length} prendas</p>}
          {list.length === 0 && <div className="mt-3"><Empty title="Nada con estos filtros" body="Prueba con otra categoría, color o temporada." /></div>}
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
            {list.map((w) => (
              <li key={w.id} className="min-w-0">
                <button type="button" onClick={() => setForm(w)} className="group flex w-full flex-col text-left" aria-label={`Editar ${w.name}`}>
                  <span className="block aspect-square w-full overflow-hidden rounded-sm bg-tile ring-accent group-hover:ring-2"><ProductThumb product={wardrobeToProduct(w)} className="h-full w-full" /></span>
                  <span className="mt-2.5 text-sm font-medium leading-snug">{w.name}</span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted"><ColorDot color={w.color} size={12} />{typeLabel(w.type)}{w.example && <Pill>Ejemplo</Pill>}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <Sheet open={adding} onClose={() => setAdding(false)} title="Añadir prenda">
        <div className="flex flex-col gap-2">
          <Button block onClick={() => { setAdding(false); setLinks(true); }}><Link2 size={16} />Con el enlace de la tienda</Button>
          <Button block variant="outline" onClick={() => { setAdding(false); setForm(blank()); }}><Pencil size={16} />A mano</Button>
          <p className="mt-1 text-xs text-muted">Con el enlace se rellenan solos el nombre y la foto.</p>
        </div>
      </Sheet>
      <WardrobeForm value={form} onClose={() => setForm(null)} onSave={save} onDelete={(w) => { setForm(null); setDel(w); }} />
      <LinkSheet open={links} onClose={() => setLinks(false)}
        existing={(url) => wardrobe.find((w) => w.url && sameLink(w.url, url))}
        onOne={(item) => { setLinks(false); setForm(item); }}
        onMany={(items, skipped) => {
          setLinks(false);
          if (items.length === 0) { notify('Esas prendas ya estaban en tu armario'); return; }
          patch('wardrobe', (cur) => [...items, ...cur]);
          notify(`${items.length} prendas añadidas${skipped ? ` (${skipped} ya las tenías)` : ''}. Buscando sus fotos…`);
          void fillPhotos(items);
        }} />
      <Confirm open={!!del} title="Eliminar prenda" body={`«${del?.name}» se quitará de tu armario${del?.photo ? ' y su fotografía se borrará' : ''}.`} action="Eliminar" onClose={() => setDel(null)}
        onConfirm={() => { patch('wardrobe', (cur) => cur.filter((w) => w.id !== del!.id)); notify('Prenda eliminada'); }} />
    </div>
  );
}

function WardrobeForm({ value, onClose, onSave, onDelete }: { value: (WardrobeItem & { lookMsg?: string }) | null; onClose: () => void; onSave: (w: WardrobeItem) => void; onDelete: (w: WardrobeItem) => void }) {
  const [d, setD] = useState<WardrobeItem | null>(null);
  const [key, setKey] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  const [photoErr, setPhotoErr] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const [looking, setLooking] = useState(false);
  const [lookMsg, setLookMsg] = useState<string | null>(null);
  const wasSaved = useApp((s) => !!value && s.wardrobe.some((w) => w.id === value.id));
  if (value && value.id !== key) { setKey(value.id); setD(value); setTried(false); setPhotoErr(null); setLookMsg(value.lookMsg ?? null); }
  if (!value && key) { setKey(null); setD(null); }
  const set = (p: Partial<WardrobeItem>) => setD((cur) => (cur ? { ...cur, ...p } : cur));
  const seasonErr = tried && d && d.seasons.length === 0 ? 'Elige al menos una temporada.' : null;
  const submit = () => {
    setTried(true);
    if (!d || d.seasons.length === 0) return;
    const name = d.name.trim() || `${typeLabel(d.type)} ${colorName(d.color).toLowerCase()}`;
    onSave({ ...(({ lookMsg: _m, ...rest }) => rest)(d as WardrobeItem & { lookMsg?: string }), name, brand: d.brand.trim(), url: d.url?.trim() || undefined, imageUrl: d.imageUrl?.trim() || undefined, example: undefined });
  };
  return (
    <Sheet open={!!value} onClose={onClose} title={value && wasSaved ? 'Editar prenda' : 'Añadir prenda'} wide
      footer={<>{wasSaved && value ? <Button variant="ghost" className="mr-auto text-bad" onClick={() => onDelete(value)}><Trash2 size={15} />Eliminar</Button> : null}<Button variant="ghost" onClick={onClose}>Cancelar</Button><Button onClick={submit}>Guardar</Button></>}>
      {d && wasSaved && value && (
        <Button variant="outline" block className="mb-5" onClick={() => {
          useAround.getState().set({ piece: { product: wardrobeToProduct(value), color: value.color, own: true }, results: [], notes: [] });
          useCreateMode.getState().setMode('prenda');
          onClose(); go('crear');
        }}><Sparkles size={15} />Diseñar looks con esta prenda</Button>
      )}
      {d && (
        <div className="grid gap-6 sm:grid-cols-[180px_1fr]">
          <div className="flex flex-col gap-2">
            <div className="aspect-square w-40 overflow-hidden rounded-sm bg-tile sm:w-full"><ProductThumb product={wardrobeToProduct(d)} className="h-full w-full" /></div>
            <input ref={file} id="w-photo" type="file" accept="image/*" className="sr-only" onChange={async (e) => {
              const f = e.target.files?.[0]; e.target.value = '';
              if (!f) return;
              try { set({ photo: await readImage(f, 520) }); setPhotoErr(null); } catch { setPhotoErr('No se pudo leer la imagen. Prueba con un JPG o PNG.'); }
            }} />
            <Button size="sm" variant="outline" onClick={() => file.current?.click()}><Camera size={14} />{d.photo ? 'Cambiar foto' : 'Subir foto'}</Button>
            {d.photo && <Button size="sm" variant="ghost" onClick={() => set({ photo: undefined })}>Quitar foto</Button>}
            {d.url && !d.photo && (
              <Button size="sm" variant="outline" disabled={looking} onClick={async () => {
                setLooking(true); setLookMsg(null);
                const r = await fetchPreview(d.url!.trim());
                setLooking(false);
                if (!r.ok) { setLookMsg(PREVIEW_ERROR_TEXT[r.error]); return; }
                if (!r.preview.image) { setLookMsg('La tienda no trae foto en su página. Súbela tú.'); return; }
                setD((cur) => (cur ? { ...cur, imageUrl: r.preview.image } : cur)); setLookMsg('Foto encontrada en la tienda.');
              }}>{looking ? <Loader2 size={14} className="animate-spin" /> : <ImageDown size={14} />}{looking ? 'Buscando…' : d.imageUrl ? 'Volver a buscar la foto' : 'Buscar foto en la tienda'}</Button>
            )}
            {d.imageUrl && !d.photo && <Button size="sm" variant="ghost" onClick={() => set({ imageUrl: undefined })}>Quitar foto de la tienda</Button>}
            {lookMsg && <p className="text-2xs leading-relaxed text-muted">{lookMsg}</p>}
            {photoErr && <p className="text-2xs text-bad">{photoErr}</p>}
            <p className="text-2xs leading-relaxed text-muted">{d.photo ? 'La foto se guarda solo en este dispositivo.' : d.imageUrl ? 'La foto se carga desde la web de la tienda.' : 'Sin foto se muestra un dibujo según el tipo y el color.'}</p>
          </div>
          <div className="flex flex-col gap-4">
            {d.url && !wasSaved && (
              <Notice>{d.catalogId
                ? <>Esta prenda ya está en el catálogo de Percha: hemos copiado su nombre, tipo y color de la ficha{d.imageUrl ? ', y su foto' : ' (de esta no tenemos foto)'}.</>
                : <>Hemos leído la ficha de la tienda{d.imageUrl ? ' y su foto' : ''}. <strong>Repasa el tipo y el color</strong> antes de guardar: se deducen del nombre.</>}</Notice>
            )}
            <Field id="w-type" label="Tipo de prenda">
              <select id="w-type" className={inputCls} value={d.type} onChange={(e) => set({ type: e.target.value as GarmentType })}>
                {CATEGORY_ORDER.map((c) => <optgroup key={c} label={CATEGORY_PLURAL[c]}>{GARMENT_TYPES.filter((t) => TYPE_INFO[t].category === c).map((t) => <option key={t} value={t}>{TYPE_INFO[t].label}</option>)}</optgroup>)}
              </select>
            </Field>
            <Field id="w-name" label="Nombre" optional hint="Si lo dejas vacío usamos el tipo y el color."><input id="w-name" className={inputCls} value={d.name} onChange={(e) => set({ name: e.target.value })} placeholder={`${typeLabel(d.type)} ${colorName(d.color).toLowerCase()}`} /></Field>
            <Field id="w-brand" label="Marca" optional><input id="w-brand" className={inputCls} value={d.brand} onChange={(e) => set({ brand: e.target.value })} /></Field>
            <Field id="w-url" label="Enlace de la tienda" optional hint="La ficha donde la compraste. Sale como botón en los looks."><input id="w-url" type="url" inputMode="url" className={inputCls} value={d.url ?? ''} onChange={(e) => set({ url: e.target.value, catalogId: undefined })} placeholder="https://…" />{d.url && wasSaved && <a href={d.url} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 self-start text-xs font-medium underline underline-offset-2"><ExternalLink size={12} />Abrir en {hostOf(d.url)}</a>}</Field>
            {!d.photo && <Field id="w-img" label="Enlace de la foto" optional hint="En la web de la tienda: mantén pulsada la foto (o clic derecho) y copia la dirección de la imagen."><input id="w-img" type="url" inputMode="url" className={inputCls} value={d.imageUrl ?? ''} onChange={(e) => set({ imageUrl: e.target.value })} placeholder="https://…jpg" /></Field>}
            <div className="flex flex-col gap-2">
              <span className="text-[13px] font-medium">Color principal: <span className="font-normal text-muted">{colorName(d.color)}</span></span>
              <div role="radiogroup" aria-label="Color principal" className="flex flex-wrap gap-2">
                {COLOR_KEYS.map((c: ColorKey) => <button key={c} type="button" role="radio" aria-checked={d.color === c} aria-label={COLORS[c].name} onClick={() => set({ color: c })}><ColorDot color={c} size={28} ring={d.color === c} /></button>)}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-[13px] font-medium">Temporadas en las que la usas</span>
              <div className="flex flex-wrap gap-2">
                {SEASONS.map((s) => { const on = d.seasons.includes(s.key); return <Chip key={s.key} selected={on} onClick={() => set({ seasons: on ? d.seasons.filter((x) => x !== s.key) : [...d.seasons, s.key] })}>{s.label}</Chip>; })}
                <Chip selected={d.seasons.length === 4} onClick={() => set({ seasons: d.seasons.length === 4 ? [] : SEASONS.map((s) => s.key) })}>Todo el año</Chip>
              </div>
              {seasonErr && <p className="text-2xs text-bad">{seasonErr}</p>}
            </div>
          </div>
        </div>
      )}
    </Sheet>
  );
}

function LinkSheet({ open, onClose, onOne, onMany, existing }: { open: boolean; onClose: () => void; onOne: (w: WardrobeItem & { lookMsg?: string }) => void; onMany: (w: WardrobeItem[], skipped: number) => void; existing: (url: string) => WardrobeItem | undefined }) {
  const [text, setText] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const found = splitLinks(text);
  const read = async () => {
    const items = found.map(readStoreLink).flatMap((r) => (r.ok && r.item ? [r.item] : []));
    if (items.length === 0) { setErr('Pega al menos un enlace de una tienda, por ejemplo https://scuffers.com/products/…'); return; }
    setErr(null);
    if (items.length === 1) {
      const had = items[0].url ? existing(items[0].url) : undefined;
      if (had) { setText(''); onOne({ ...had, lookMsg: 'Esta prenda ya estaba en tu armario: aquí la puedes editar.' }); return; }
      let item: WardrobeItem & { lookMsg?: string } = items[0];
      if (!item.imageUrl && item.url) {
        setBusy(true);
        const r = await fetchPreview(item.url);
        setBusy(false);
        item = r.ok ? refineWithPreview(item, r.preview) : { ...item, lookMsg: PREVIEW_ERROR_TEXT[r.error] };
      }
      setText('');
      onOne(item);
      return;
    }
    setText('');
    const fresh = items.filter((w) => !(w.url && existing(w.url)));
    onMany(fresh.map((w) => ({ ...w, name: w.name || `${typeLabel(w.type)} ${colorName(w.color).toLowerCase()}` })), items.length - fresh.length);
  };
  return (
    <Sheet open={open} onClose={onClose} title="Añadir desde enlace"
      footer={<><Button variant="ghost" onClick={onClose}>Cancelar</Button><Button disabled={busy} onClick={() => void read()}>{busy ? <><Loader2 size={15} className="animate-spin" />Leyendo la tienda…</> : found.length > 1 ? `Añadir ${found.length} prendas` : 'Leer enlace'}</Button></>}>
      <div className="flex flex-col gap-4">
        <Field id="w-links" label="Enlaces de las prendas que usas" hint="Uno por línea. Con uno solo puedes repasar los datos antes de guardar; con varios se añaden de golpe y los editas después.">
          <textarea id="w-links" rows={5} className={cx(inputCls, 'h-auto py-2.5 leading-relaxed')} value={text} onChange={(e) => { setText(e.target.value); setErr(null); }} placeholder={'https://scuffers.com/products/original-black-hoodie\nhttps://www.levi.com/…'} />
        </Field>
        {err && <p className="text-[13px] text-bad">{err}</p>}
        <p className="text-[13px] leading-relaxed text-muted">Percha lee la ficha de la tienda para traer la foto y el nombre. Para eso envía el enlace (solo el enlace, nada tuyo) a Microlink, un servicio que lee páginas web; permite unas 25 consultas al día. Algunas tiendas no se dejan leer: entonces la foto la subes tú.</p>
      </div>
    </Sheet>
  );
}
