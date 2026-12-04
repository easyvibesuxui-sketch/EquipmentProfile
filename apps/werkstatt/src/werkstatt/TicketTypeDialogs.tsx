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
              <span className="wk-create-type__icon" aria-hidden><Icon name={t.icon} size={32} /></span>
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
 * Figma "Mark as completed" (17968:17381, 17968:29319, 17968:28140). Marking a ticket completed asks first when it
 * needs a decision:
 * - a maintenance ticket: the next maintenance interval (working hours) and whether to create the next ticket;
 * - a ticket without working hours: the pink warning; other types then answer Yes, or "I will Add first" to go back
 *   to the ticket and add them.
 */
export function MarkCompletedDialog({ task, hasHours, onClose, onResolve, onAddHours }: {
  task: Task | null;
  hasHours: boolean;
  onClose: () => void;
  /** Completes the ticket; for maintenance, `createNext` schedules the next one `interval` hours on. */
  onResolve: (createNext: boolean, interval: number) => void;
  /** "I will Add first": back to the ticket's Working Hours. */
  onAddHours: () => void;
}) {
  const [interval, setIntervalText] = useState('200');
  useEffect(() => { if (task) setIntervalText(String(task.intervalHours ?? 200)); }, [task]);
  const hours = Number(interval.replace(',', '.'));
  const valid = Number.isFinite(hours) && hours > 0;
  const maintenance = task?.type === 'maintenance';
  return (
    <Dialog
      open={!!task} onClose={onClose} title="Mark as completed" icon={null}
      className={`wk-complete-dialog${maintenance ? ' is-maintenance' : ''}`}
      actions={maintenance ? <>
        <Button variant="brand" fullWidth className="wk-complete-dialog__main" disabled={!valid} onClick={() => onResolve(true, hours)}>Resolve and create new</Button>
        <Button variant="secondary" fullWidth className="wk-complete-dialog__only" onClick={() => onResolve(false, hours)}>Only resolve this, and don’t create new</Button>
      </> : <>
        <Button variant="brand" className="wk-complete-dialog__yes" onClick={() => onResolve(false, 0)}>Yes</Button>
        <Button variant="secondary" className="wk-complete-dialog__later" onClick={onAddHours}>I will Add first</Button>
      </>}
    >
      {!hasHours && (
        <div className="wk-complete-warning" role="note">
          <p className="wk-complete-warning__title"><Icon name="warning" size={16} />You don’t have Working hours Added in ticket</p>
          <p className="wk-complete-warning__text">You can add the working hours first and then complete the ticket.</p>
        </div>
      )}
      {maintenance && <>
        <label className="wk-complete-interval">
          <span className="wk-complete-interval__label">Next Maintenance Interval</span>
          <TextField
            label="Next Maintenance Interval" hideLabel size="sm" suffix="h" inputMode="decimal" value={interval}
            onChange={(e) => setIntervalText(e.target.value)}
            error={valid ? undefined : 'Enter the working hours until the next maintenance.'}
          />
        </label>
        <p className="wk-complete-info"><Icon name="info-circle" size={16} />Completing this ticket resolves current maintenance and will create new one</p>
      </>}
    </Dialog>
  );
}
