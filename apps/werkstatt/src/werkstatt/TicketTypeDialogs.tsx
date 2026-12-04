import { useEffect, useState } from 'react';
import { Button, Dialog, Icon, TextField } from '@syn/design-system';
import { ticketTypes, type Task, type TicketType } from '../data/werkstatt';

/**
 * Figma "Create ticket" (17285:54832): the first step of Add Task. Three cards (Damage, Maintenance, Technical
 * inspection), each with its round type icon and a line on what it is for; a card opens that type's empty ticket.
 */
export function CreateTicketDialog({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (t: TicketType) => void }) {
  return (
    <Dialog open={open} onClose={onClose} title="Create ticket" icon={null} className="wk-create-dialog">
      <ul className="wk-create-types">
        {ticketTypes.map((t) => (
          <li key={t.value}>
            <button type="button" className={`wk-create-type is-${t.value}`} onClick={() => onPick(t.value)}>
              <span className="wk-create-type__icon" aria-hidden><Icon name={t.icon} size={24} /></span>
              <span className="wk-create-type__name">{t.label}</span>
              <span className="wk-create-type__text">{t.text}</span>
            </button>
          </li>
        ))}
      </ul>
    </Dialog>
  );
}

/**
 * Figma "Resolve Maintenance" (17285:69082): marking a maintenance ticket done asks whether to schedule the next one.
 * The interval (working hours) starts at the ticket's own; "Resolve and create new" adds the next maintenance ticket.
 */
export function ResolveMaintenanceDialog({ task, onClose, onResolve }: {
  task: Task | null;
  onClose: () => void;
  onResolve: (createNext: boolean, interval: number) => void;
}) {
  const [interval, setIntervalText] = useState('200');
  useEffect(() => { if (task) setIntervalText(String(task.intervalHours ?? 200)); }, [task]);
  const hours = Number(interval.replace(',', '.'));
  const valid = Number.isFinite(hours) && hours > 0;
  return (
    <Dialog
      open={!!task} onClose={onClose} title="Resolve Maintenance" icon={null} className="wk-resolve-dialog"
      description="Resolving this maintenance will create new one"
      actions={<>
        <Button variant="brand" fullWidth className="wk-resolve-dialog__main" disabled={!valid} onClick={() => onResolve(true, hours)}>Resolve and create new</Button>
        <Button variant="secondary" fullWidth className="wk-resolve-dialog__only" onClick={() => onResolve(false, hours)}>Only resolve this, and don’t create new</Button>
      </>}
    >
      <div className="wk-resolve-dialog__field">
        <TextField
          label="Interval" size="md" persistentLabel suffix="h" inputMode="decimal" value={interval}
          onChange={(e) => setIntervalText(e.target.value)}
          error={valid ? undefined : 'Enter the working hours until the next maintenance.'}
        />
      </div>
    </Dialog>
  );
}
