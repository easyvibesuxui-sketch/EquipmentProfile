import { useEffect, useRef, useState } from 'react';
import { EmptyState, Radio, RadioGroup, TextField } from '@syn/design-system';
import { BglSpecList } from './fields';
import { bglLookup, type BglSpec } from './data';

export interface BglValue { year: string; number: string; specs: BglSpec[] }

/**
 * BGL information: the BGL year (2010, 2015, 2020) and the BGL number; with both, the BGL specifications of that
 * number load below (demo lookup, after a short wait as a server call would take). Shared by the Equipment Profile
 * drawer and the Add Equipment flow.
 */
export function BglEditor({
  value: form, onChange, years = ['2010', '2015', '2020'], yearCaption = 'Year of BGL-Version', numberCaption = 'Type in BGL number of equipment',
  numberLabel = 'BGL Number', emptyText = 'The list is empty', className,
}: {
  value: BglValue; onChange: (v: BglValue) => void; years?: string[]; yearCaption?: string; numberCaption?: string; numberLabel?: string;
  emptyText?: string; className?: string;
}) {
  const [loading, setLoading] = useState(false);
  const latest = useRef(form);
  latest.current = form;
  const first = useRef(true);
  useEffect(() => {
    // The specifications already shown belong to the starting year and number; look up only after a change.
    if (first.current) { first.current = false; return undefined; }
    setLoading(true);
    const t = window.setTimeout(() => { onChange({ ...latest.current, specs: bglLookup(latest.current.number, latest.current.year) }); setLoading(false); }, 400);
    return () => window.clearTimeout(t);
  }, [form.year, form.number]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={className ? `ep-specd__bgl-editor ${className}` : 'ep-specd__bgl-editor'}>
      <div className="ep-specd__bgl">
        <div className="ep-specd__field">
          <span className="ep-specd__caption">{yearCaption}</span>
          <RadioGroup label={yearCaption} hideLabel inline value={form.year} onChange={(year) => onChange({ ...form, year })}>
            {years.map((y) => <Radio key={y} value={y} label={y} />)}
          </RadioGroup>
        </div>
        <div className="ep-specd__field">
          <span className="ep-specd__caption">{numberCaption}</span>
          <TextField label={numberLabel} persistentLabel size="sm" value={form.number} onChange={(e) => { const number = e.currentTarget.value; onChange({ ...form, number }); }} />
        </div>
      </div>
      <section className={form.specs.length ? 'ep-specd__well is-filled' : 'ep-specd__well'} aria-label="BGL Specifications" aria-busy={loading}>
        <p className="ep-specd__well-head"><span className="syn-title-text">BGL Specifications</span> <span className="ep-specd__count">Count {form.specs.length}</span></p>
        {loading ? <p className="ep-specd__loading" role="status">Loading BGL specifications…</p>
          : form.specs.length ? <BglSpecList specs={form.specs} /> : <EmptyState icon="empty-state">{emptyText}</EmptyState>}
      </section>
    </div>
  );
}
