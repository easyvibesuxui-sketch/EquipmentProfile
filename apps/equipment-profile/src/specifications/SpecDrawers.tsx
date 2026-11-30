import { useEffect, useState } from 'react';
import { Button } from '@syn/design-system';
import {
  BglEditor, PanelDrawer, TechSpecsEditor, type BglValue, type Dimensions, type SpecParam,
} from '@sam/shared';

export type { BglValue, Dimensions, SpecParam };

/* Edit drawers of the Specifications cards (owner's screenshots): BGL information and Technical specifications.
   Discard drops the changes, Update (Amber) saves them. */

function Footer({ onDiscard, onUpdate, canUpdate = true }: { onDiscard: () => void; onUpdate: () => void; canUpdate?: boolean }) {
  return (
    <>
      <button type="button" className="ep-form-discard" onClick={onDiscard}>Discard</button>
      <Button variant="accent" className="ep-panel-drawer__submit" disabled={!canUpdate} onClick={onUpdate}>Update</Button>
    </>
  );
}

/** BGL information: the shared editor (@sam/shared) in the drawer. */
export function BglDrawer({ open, value, onClose, onUpdate }: { open: boolean; value: BglValue; onClose: () => void; onUpdate: (v: BglValue) => void }) {
  const [form, setForm] = useState(value);
  const [round, setRound] = useState(0);
  useEffect(() => { if (open) { setForm(value); setRound((r) => r + 1); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <PanelDrawer
      open={open} onClose={onClose} title="BGL information" className="ep-specd"
      footer={<Footer onDiscard={onClose} onUpdate={() => { onUpdate(form); onClose(); }} />}
    >
      <div className="ep-specd__body">
        <BglEditor key={round} value={form} onChange={setForm} years={['2010', '2015', '2020']} yearCaption="Enter BGL Year" numberCaption="Type Serial number of equipment" numberLabel="BGL-No" emptyText="No History yet" />
      </div>
    </PanelDrawer>
  );
}

/**
 * Technical specifications: the shared editor (@sam/shared) in the drawer.
 */
export function TechSpecsDrawer({ open, dims, params, onClose, onUpdate }: {
  open: boolean; dims: Dimensions; params: SpecParam[]; onClose: () => void; onUpdate: (d: Dimensions, p: SpecParam[]) => void;
}) {
  const [d, setD] = useState(dims);
  const [list, setList] = useState(params);
  // A fresh editor each time the drawer opens (no half-typed parameter left from before).
  const [round, setRound] = useState(0);
  useEffect(() => {
    if (!open) return;
    setD(dims); setList(params); setRound((r) => r + 1);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <PanelDrawer
      open={open} onClose={onClose} title="Technical specifications" className="ep-specd"
      footer={<Footer onDiscard={onClose} onUpdate={() => { onUpdate(d, list); onClose(); }} />}
    >
      <TechSpecsEditor key={round} dims={d} params={list} onDims={setD} onParams={setList} />
    </PanelDrawer>
  );
}
