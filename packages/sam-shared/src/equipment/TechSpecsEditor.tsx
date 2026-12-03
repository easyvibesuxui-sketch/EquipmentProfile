import { useEffect, useRef, useState } from 'react';
import { Button, EmptyState, Icon, IconButton, Select, TextField } from '@syn/design-system';
import { NumberField, isNumber } from './fields';

/* Technical specifications editor, shared by the Equipment Profile drawer and the Add Equipment flow. */

export interface SpecParam { id: string; label: string; value: string; unit: string }
export interface Dimensions { weight: string; weightUnit: 'kg' | 't'; length: string; width: string; height: string }

const UNITS = ['kg', 't', 'm', 'mm', 'm³', 'l', 'l/min', 'hp', 'kW', 'km/h', 'rpm', 'bar', 'h', '%'];
const unitOptions = (current: string) => [
  { value: '', label: '—' },
  ...[...new Set([...(current ? [current] : []), ...UNITS])].map((u) => ({ value: u, label: u === 'kg' ? 'Kg' : u === 't' ? 'Ton' : u })),
];
const syncText = (d: Date) => `${d.getMonth() + 1}/${d.getDate()}/${String(d.getFullYear()).slice(2)} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
let seq = 0;

/**
 * Technical specifications: the dimensions (weight in Kg or Ton, length, width and height in m), then every
 * parameter as a card (its value with arrows, its unit, the bin). LECTURA syncs them; + adds a parameter.
 */
export function TechSpecsEditor({ dims: d, params: list, onDims, onParams, className, floatingLabels }: {
  dims: Dimensions; params: SpecParam[]; onDims: (d: Dimensions) => void; onParams: (p: SpecParam[]) => void; className?: string;
  /** Floating labels on the dimension fields (an empty form, e.g. Add Equipment). */
  floatingLabels?: boolean;
}) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({ label: '', value: '', unit: '' });
  const [fresh, setFresh] = useState<string | null>(null);
  const [synced, setSynced] = useState(new Date(2024, 8, 30, 3, 25));
  const [syncing, setSyncing] = useState(false);
  const keyRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (adding) requestAnimationFrame(() => keyRef.current?.querySelector('input')?.focus()); }, [adding]);

  const setD = (f: (x: Dimensions) => Dimensions) => onDims(f(d));
  const setList = (f: (x: SpecParam[]) => SpecParam[]) => onParams(f(list));
  const setParam = (id: string, patch: Partial<SpecParam>) => setList((l) => l.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const add = () => {
    const id = `new-${++seq}`;
    setList((l) => [{ id, label: draft.label.trim(), value: draft.value.trim(), unit: draft.unit }, ...l]);
    setFresh(id); setAdding(false); setDraft({ label: '', value: '', unit: '' });
  };
  const sync = () => { setSyncing(true); window.setTimeout(() => { setSynced(new Date()); setSyncing(false); }, 900); };
  const canAdd = !!draft.label.trim() && !!draft.value.trim() && !!draft.unit;

  return (
  <div className={className ? `ep-specd__body ${className}` : 'ep-specd__body'}>
      <div className="ep-specd__dims">
        <span className="ep-specd__caption">Enter Dimensions of equipment</span>
        <div className="ep-specd__weight">
          <NumberField floatingLabel={floatingLabels} label="Weight" value={d.weight} onChange={(weight) => setD((x) => ({ ...x, weight }))} />
          <div className="ep-specd__units" role="radiogroup" aria-label="Weight unit">
            {(['kg', 't'] as const).map((u) => (
              <button
                key={u} type="button" role="radio" aria-checked={d.weightUnit === u}
                // The weight is converted with the unit: 34500 Kg is 34.5 Ton.
                onClick={() => setD((x) => (x.weightUnit === u ? x : {
                  ...x, weightUnit: u,
                  weight: isNumber(x.weight) ? String(Math.round(Number(x.weight.replace(',', '.')) * (u === 't' ? 0.001 : 1000) * 1000) / 1000) : x.weight,
                }))}
              >
                {u === 'kg' ? 'Kg' : 'Ton'}
              </button>
            ))}
          </div>
        </div>
        <div className="ep-specd__lwh">
          <NumberField floatingLabel={floatingLabels} label="Length" value={d.length} unit="m" onChange={(length) => setD((x) => ({ ...x, length }))} />
          <NumberField floatingLabel={floatingLabels} label="Width" value={d.width} unit="m" onChange={(width) => setD((x) => ({ ...x, width }))} />
          <NumberField floatingLabel={floatingLabels} label="Height" value={d.height} unit="m" onChange={(height) => setD((x) => ({ ...x, height }))} />
        </div>
      </div>

      <section className="ep-specd__well" aria-label="Parameters">
        <div className="ep-specd__sync">
          <span className="ep-specd__synced">Last sync date {syncText(synced)}</span>
          <button type="button" className={syncing ? 'ep-specd__lectura is-syncing' : 'ep-specd__lectura'} onClick={sync} disabled={syncing} aria-label={syncing ? 'Syncing with LECTURA' : 'Sync with LECTURA'}>
            <Icon name="refresh-change" size={14} /><span className="ep-specd__lectura-name">LECTURA</span>
          </button>
          <IconButton icon="plus-in-circle" label="Add parameter" size="xs" className="ep-upkeep__add" aria-expanded={adding} onClick={() => setAdding(true)} disabled={adding} />
        </div>

        {adding && (
          <div className="ep-specd__add" role="group" aria-label="Add parameter">
            <p className="ep-specd__add-title">Add parameter</p>
            <div className="ep-specd__add-fields">
              <div className="ep-specd__add-field" ref={keyRef}>
                <span className="ep-specd__add-label">Key <span className="ep-form-section__req">*</span></span>
                <TextField label="Key" hideLabel size="sm" placeholder="Enter" value={draft.label} onChange={(e) => { const label = e.currentTarget.value; setDraft((x) => ({ ...x, label })); }} />
              </div>
              <div className="ep-specd__add-field">
                <span className="ep-specd__add-label">Value <span className="ep-form-section__req">*</span></span>
                <TextField label="Value" hideLabel size="sm" placeholder="Enter" value={draft.value} onChange={(e) => { const value = e.currentTarget.value; setDraft((x) => ({ ...x, value })); }} />
              </div>
              <div className="ep-specd__add-field">
                <span className="ep-specd__add-label">Unit <span className="ep-form-section__req">*</span></span>
                <Select label="Unit" size="sm" placeholder="Enter" options={unitOptions('').slice(1)} value={draft.unit} onChange={(unit) => setDraft((x) => ({ ...x, unit }))} />
              </div>
            </div>
            <div className="ep-specd__add-actions">
              <button type="button" className="ep-form-discard" onClick={() => { setAdding(false); setDraft({ label: '', value: '', unit: '' }); }}>Discard</button>
              <Button size="md" disabled={!canAdd} onClick={add}>Add</Button>
            </div>
          </div>
        )}

        <ul className={adding ? 'ep-specd__params is-behind' : 'ep-specd__params'} {...(adding ? { inert: '' } : {})}>
          {list.map((p) => (
            <li key={p.id} className={p.id === fresh ? 'ep-specd__param is-fresh' : 'ep-specd__param'}>
              <p className="ep-specd__param-name">{p.label}</p>
              <div className="ep-specd__param-row">
                <NumberField label={p.label} hideLabel value={p.value} onChange={(value) => setParam(p.id, { value })} />
                <Select label={`${p.label} unit`} size="sm" options={unitOptions(p.unit)} value={p.unit} onChange={(unit) => setParam(p.id, { unit })} className="ep-specd__unit" />
                <IconButton icon="trash-bin" label={`Remove ${p.label}`} size="xs" tooltipPlacement="bottom" className="ep-tip-end" onClick={() => setList((l) => l.filter((x) => x.id !== p.id))} />
              </div>
            </li>
          ))}
        </ul>
        {!list.length && !adding && <EmptyState icon="empty-state">No parameters yet</EmptyState>}
      </section>
    </div>
  );
}
