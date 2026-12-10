import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import type { Product } from '@/domain/types';
import { euro } from '@/features/outfits/engine';
import { checkMany, checkedToday, checksLeft, resultText, usePrices, type CheckResult } from '@/services/prices';
import { Button, cx } from './primitives';

/** Botón «Comprobar precios»: lee en cada tienda el precio actual de las prendas dadas. */
export function PriceCheck({ products, label = 'Comprobar precios', className }: { products: Product[]; label?: string; className?: string }) {
  usePrices((s) => s.records);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState<{ product: Product; result: CheckResult }[] | null>(null);
  const [progress, setProgress] = useState(0);
  const checkable = products.filter((p) => !p.demo && !p.own && p.url);
  if (checkable.length === 0) return null;
  const pending = checkable.filter((p) => !checkedToday(p.id));
  const left = checksLeft();

  const run = async () => {
    setRunning(true); setDone([]); setProgress(0);
    const { results } = await checkMany(pending, (product, result) => { setDone((d) => [...(d ?? []), { product, result }]); setProgress((n) => n + 1); });
    setDone(results);
    setRunning(false);
  };

  const ups = done?.filter((d) => d.result.ok && d.result.change === 'up').length ?? 0;
  const downs = done?.filter((d) => d.result.ok && d.result.change === 'down').length ?? 0;
  const fails = done?.filter((d) => !d.result.ok).length ?? 0;
  const summary = done && !running && done.length > 0
    ? [downs && `${downs} ${downs === 1 ? 'ha bajado' : 'han bajado'}`, ups && `${ups} ${ups === 1 ? 'ha subido' : 'han subido'}`, fails && `${fails} sin poder comprobar`].filter(Boolean).join(', ') || 'Todos los precios siguen igual'
    : null;

  return (
    <div className={cx('flex flex-col gap-2', className)}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Button variant="outline" size="sm" onClick={run} disabled={running || pending.length === 0 || left === 0}>
          <RefreshCw size={14} className={running ? 'animate-spin' : ''} />
          {running ? `Comprobando ${Math.min(progress + 1, pending.length)} de ${pending.length}…` : pending.length === 0 ? 'Precios comprobados hoy' : checkable.length > 1 ? `${label} (${pending.length})` : label}
        </Button>
        {!running && pending.length > 0 && (
          <span className="text-2xs text-muted">{left === 0 ? 'Hoy no quedan consultas; prueba mañana.' : `Lee el precio en cada tienda. Quedan ${left} consultas hoy.`}</span>
        )}
      </div>
      {summary && <p role="status" className="text-[13px] font-medium">{summary}.</p>}
      {done && done.length > 0 && (
        <ul className="flex flex-col gap-1.5 text-[13px]">
          {done.map(({ product, result }) => (
            <li key={product.id} className="leading-snug">
              <span className="font-medium">{product.name}:</span>{' '}
              <span className={cx(result.ok && result.change === 'down' && 'text-ok', result.ok && result.change === 'up' && 'text-bad', !result.ok && 'text-muted')}>{resultText(result, euro)}</span>
              {result.ok && result.record.availability === 'agotado' && <span className="text-bad"> La tienda la marca como agotada.</span>}
            </li>
          ))}
        </ul>
      )}
      {!running && pending.length > left && left > 0 && <p className="text-2xs text-muted">Solo se pueden comprobar {left} más hoy; el resto, mañana.</p>}
    </div>
  );
}
