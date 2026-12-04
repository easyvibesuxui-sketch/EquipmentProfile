import { useState, type ReactNode } from 'react';
import { Button, Comment, CommentEditor, CommentReply, Icon, IconButton, Tag } from '@syn/design-system';
import { ActionMenu } from '@sam/shared';
import { personName } from '../data/werkstatt';

/* ------------------------------------------------------------------------------------------------------------------
 * Comments (Figma "Activity and history" 3176:12057): the editor for a new comment on top; each comment has its
 * attachment, Reply and "..." (Edit, Delete). Reply opens an editor under the thread (its bubble gets the dark border);
 * Edit puts the editor in place of the text. "See more" shows the older comments.
 * ---------------------------------------------------------------------------------------------------------------- */

interface Reply { id: string; text: string }
interface CommentItem { id: string; by: string; date: string; time: string; text: string; file?: string; replies: Reply[]; replyCount?: number }

const seed: CommentItem[] = [
  { id: 'k1', by: personName('M.M'), date: '11.01.2025', time: '12:23', text: '“The only way to solve the problem is to code for the hardware directly—just make sure that it’s clearly commented”', file: 'PDF', replies: [] },
  { id: 'k2', by: 'Anna Schmidt', date: '12.01.2025', time: '09:45', text: '“Iterating through the data structure helps in optimizing the retrieval process—efficiency is key”', file: 'PDF', replies: [] },
  { id: 'k3', by: 'Anna Schmidt', date: '12.01.2025', time: '09:45', text: '“Iterating through the data structure helps in optimizing the retrieval process—efficiency is key”', replies: [{ id: 'k3r', text: 'The only way to solve the problem is to …' }], replyCount: 12 },
  { id: 'k4', by: 'Lukas Müller', date: '13.01.2025', time: '14:15', text: '“User feedback is crucial for the next version—listening to the audience shapes our direction”', file: 'PDF', replies: [] },
  { id: 'k5', by: 'Jane Doe', date: '14.01.2025', time: '08:10', text: '“The new hoses arrived; fitting them tomorrow morning.”', replies: [] },
  { id: 'k6', by: personName('M.M'), date: '15.01.2025', time: '17:02', text: '“Pressure test passed, ready for the final check.”', replies: [] },
];
const FIRST = 4;

const now = () => {
  const d = new Date();
  return {
    date: d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }),
    time: d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }),
  };
};

export function TicketComments() {
  const [items, setItems] = useState(seed);
  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [reply, setReply] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [edit, setEdit] = useState('');
  const [all, setAll] = useState(false);
  const shown = all ? items : items.slice(0, FIRST);
  const patch = (id: string, p: Partial<CommentItem>) => setItems((l) => l.map((c) => (c.id === id ? { ...c, ...p } : c)));

  const add = () => {
    const text = draft.trim();
    if (!text) return;
    setItems((l) => [{ id: `k-${Date.now()}`, by: personName('M.M'), ...now(), text, replies: [] }, ...l]);
    setDraft('');
  };
  const saveReply = (c: CommentItem) => {
    const text = reply.trim();
    if (text) patch(c.id, { replies: [...c.replies, { id: `r-${Date.now()}`, text }], replyCount: (c.replyCount ?? c.replies.length) + 1 });
    setReplyTo(null); setReply('');
  };
  const saveEdit = (c: CommentItem) => {
    const text = edit.trim();
    if (text) patch(c.id, { text });
    setEditing(null);
  };

  return (
    <div className="td-comments">
      <Comment
        author={personName('M.M')} {...now()}
        actions={<IconButton icon="attach" label="Attach a file" variant="outline" />}
        editor={<CommentEditor label="Write a comment" value={draft} onChange={(e) => setDraft(e.target.value)} onDiscard={() => setDraft('')} onSave={add} autoFocus={false} />}
      />
      {shown.map((c) => {
        const count = c.replyCount ?? c.replies.length;
        const replying = replyTo === c.id;
        const last = c.replies[c.replies.length - 1];
        return (
          <Comment
            key={c.id} author={c.by} date={c.date} time={c.time} active={replying}
            actions={<ActionMenu label={`Comment by ${c.by}: actions`} compact actions={[
              { id: 'edit', label: 'Edit', icon: 'edit', onSelect: () => { setEditing(c.id); setEdit(c.text); } },
              { id: 'delete', label: 'Delete', icon: 'trash-bin', onSelect: () => setItems((l) => l.filter((x) => x.id !== c.id)) },
            ]} />}
            editor={editing === c.id
              ? <CommentEditor label={`Edit the comment by ${c.by}`} value={edit} onChange={(e) => setEdit(e.target.value)} onDiscard={() => setEditing(null)} onSave={() => saveEdit(c)} />
              : undefined}
            footer={editing === c.id || replying ? undefined : <>
              {c.file && <Tag color="var(--syn-color-secondary-amber)" removeIcon="x-in-circle" onRemove={() => patch(c.id, { file: undefined })} removeLabel={`Remove ${c.file}`}>{c.file}</Tag>}
              <Button size="xs" shape="pill" className="td-reply" onClick={() => { setReplyTo(c.id); setReply(''); }}>Reply</Button>
            </>}
            replies={last || replying ? <>
              {last && <CommentReply end={count > 1 ? <Tag variant="soft" onClick={() => {}}>{count} Replies</Tag> : undefined}>{last.text}</CommentReply>}
              {replying && (
                <CommentReply className="td-reply-editor">
                  <CommentEditor label={`Reply to ${c.by}`} value={reply} onChange={(e) => setReply(e.target.value)} onDiscard={() => setReplyTo(null)} onSave={() => saveReply(c)} />
                </CommentReply>
              )}
            </> : undefined}
          >
            {c.text}
          </Comment>
        );
      })}
      {items.length > FIRST && (
        <Button variant="text" size="sm" className="td-see-more" onClick={() => setAll((a) => !a)}>{all ? 'See less' : 'See more'}</Button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------------------------
 * Activity (Figma "Activity and history" 3176:12059): what changed, by whom and when. Each entry: its mark (blue +
 * added, black pencil edited, red − deleted), the verb and the person, the date and time, the part of the ticket and
 * the change: the old value muted, an arrow and the new one in red; checklist items and Resources rows as small
 * cards, the old row grey and struck through.
 * ---------------------------------------------------------------------------------------------------------------- */

type Kind = 'add' | 'edit' | 'delete';
interface Entry { id: string; kind: Kind; verb: string; by: string; at: string; part?: string; body?: ReactNode }

const Arrow = () => <Icon name="arrow" size={16} className="td-act__arrow" />;
const NoneTo = ({ big }: { big?: boolean }) => <span className={big ? 'td-act__none is-big' : 'td-act__none'}>None <Arrow /></span>;

function Change({ label, from, to }: { label?: string; from: ReactNode; to: ReactNode }) {
  return (
    <p className="td-act__change">
      {label && <span className="td-act__label">{label}</span>}
      <span className="td-act__from">{from}</span><Arrow /><span className="td-act__to">{to}</span>
    </p>
  );
}

function CheckCard({ text, done, who = 'Project Manager', due, changed, boxChanged }: {
  text: string; done?: boolean; who?: string; due: string; changed?: boolean; boxChanged?: boolean;
}) {
  return (
    <div className="td-act-check">
      <p className={changed ? 'td-act-check__text is-new' : 'td-act-check__text'}>
        <span className={`td-act-check__box${done ? ' is-done' : ''}${boxChanged ? ' is-new' : ''}`} aria-label={done ? 'Done' : 'Open'} role="img">
          {done && <Icon name="check" size={12} />}
        </span>
        <span className="td-act-check__line">{text}</span>
      </p>
      <span className="td-act-check__meta">
        <Tag variant="soft" muted icon={who === 'MM.' ? 'close' : 'person'}>{who}</Tag>
        <Tag variant="soft" icon="calendar">{due}</Tag>
      </span>
    </div>
  );
}

function CheckGroup({ title, changed, children }: { title: string; changed?: boolean; children: ReactNode }) {
  return (
    <div className="td-act-group">
      <h5 className={changed ? 'td-act-group__title is-new' : 'td-act-group__title'}>{title}</h5>
      {children}
    </div>
  );
}

interface Res { date: string; name: string; amount: number; unit: string; price: number; file?: boolean }
/** A Resources row: `old` is grey and struck through; `diff` names the values that changed (red), `all` makes all red. */
function ResRow({ r, old, diff = [], all }: { r: Res; old?: boolean; diff?: Array<keyof Res>; all?: boolean }) {
  const red = (k: keyof Res) => (all || diff.includes(k) ? ' is-new' : '');
  return (
    <span className={old ? 'td-act-res is-old' : 'td-act-res'}>
      <span className={`td-act-res__cell${red('date')}`}>{r.date}</span>
      <span className={`td-act-res__cell${red('name')}`}>{r.name}</span>
      <span className="td-act-res__cell"><span className={red('amount')}>{r.amount}</span> <span className="td-act-res__unit">{r.unit}</span></span>
      <span className="td-act-res__cell"><span className={red('price')}>{r.price}</span> <span className="td-act-res__unit">Eur</span></span>
      <span className="td-act-res__cell"><span className={red('price') || red('amount')}>{r.amount * r.price}</span> <span className="td-act-res__unit">Eur</span></span>
      <span className="td-act-res__cell">{r.file ? <Tag color={old ? 'var(--syn-color-secondary-silver-chalince)' : 'var(--syn-color-secondary-amber)'}>PDF</Tag> : <Icon name="plus-in-circle" size={20} className="td-act-res__add" />}</span>
    </span>
  );
}

const roof = 'Conducting a roofing material assessment involves evaluating …';
const pipe = (amount: number, price: number, file = false): Res => ({ date: '01.01.2016', name: 'Pipe', amount, unit: 'Meter', price, file });
const by = personName('M.M');
const at = '10.01.2027 16:32';

const entries: Entry[] = [
  { id: 'a1', kind: 'add', verb: 'Created', by, at },
  { id: 'a2', kind: 'edit', verb: 'Edited', by, at, body: <Change label="Condition" from="Operational" to="Can’t work" /> },
  { id: 'a3', kind: 'edit', verb: 'Edited', by, at, body: <Change label="Priority" from="Low" to="High" /> },
  { id: 'a4', kind: 'edit', verb: 'Edited', by, at, body: <Change label="Tag" from="None" to="Caterpillar 600D, Komatsu PC8000" /> },
  { id: 'a5', kind: 'edit', verb: 'Edited', by, at, body: (
    <div className="td-act__pair">
      <CheckCard text={roof} due="Next Month" />
      <CheckCard text={roof} done changed due="01.02.2026" />
    </div>
  ) },
  { id: 'a6', kind: 'add', verb: 'Added', by, at, body: (
    <div className="td-act__row"><NoneTo />
      <CheckGroup title="Checklist 1Name" changed>
        <CheckCard text={roof} done changed who="MM." due="01.02.2026" />
        <CheckCard text={roof} done changed due="01.02.2026" />
        <CheckCard text={roof} done changed due="01.02.2026" />
      </CheckGroup>
    </div>
  ) },
  { id: 'a7', kind: 'edit', verb: 'Edited', by, at, part: 'Checklist', body: (
    <div className="td-act__pair has-arrow">
      <CheckGroup title="Checklist 1Name">
        <CheckCard text={roof} done who="MM." due="01.02.2026" />
        <CheckCard text={roof} due="01.02.2026" />
      </CheckGroup>
      <Arrow />
      <CheckGroup title="Checklist 1Name" changed>
        <CheckCard text={roof} done changed who="MM." due="01.02.2026" />
        <CheckCard text={roof} done boxChanged due="01.02.2026" />
        <CheckCard text={roof} done changed due="01.02.2026" />
      </CheckGroup>
    </div>
  ) },
  { id: 'a8', kind: 'edit', verb: 'Edited', by, at, part: 'Checklist Item', body: <Change from="None" to={<>Item 2<span className="td-act__gap" />Item 23</>} /> },
  { id: 'a9', kind: 'add', verb: 'Added', by, at, part: 'Checklist', body: <div className="td-act__row"><NoneTo /><CheckCard text={roof} done changed due="Next Month" /></div> },
  { id: 'a10', kind: 'edit', verb: 'Edited', by, at, part: 'Resources', body: (
    <div className="td-act__res-change"><ResRow r={pipe(8, 16)} old /><Arrow /><ResRow r={pipe(12, 20, true)} diff={['amount', 'price']} /></div>
  ) },
  { id: 'a11', kind: 'edit', verb: 'Edited', by, at, part: 'Resources', body: (
    <div className="td-act__res-list">
      <div className="td-act__row"><NoneTo big /><ResRow r={pipe(12, 20, true)} all /></div>
      <div className="td-act__res-change">
        <ResRow r={{ date: '02.01.2016', name: 'Cable', amount: 10, unit: 'Meter', price: 25 }} old /><Arrow />
        <ResRow r={{ date: '02.01.2016', name: 'Cable', amount: 15, unit: 'Meter', price: 30, file: true }} diff={['amount']} />
      </div>
      <div className="td-act__res-change is-removed">
        <ResRow r={{ date: '03.01.2016', name: 'Steel Beam', amount: 5, unit: 'Meter', price: 50 }} old /><span className="td-act__to-none"><Arrow />None</span>
      </div>
      <div className="td-act__res-change">
        <ResRow r={{ date: '03.01.2016', name: 'Steel Beam', amount: 5, unit: 'Meter', price: 50 }} old /><Arrow />
        <ResRow r={{ date: '03.01.2016', name: 'Steel Beam', amount: 8, unit: 'Meter', price: 65, file: true }} diff={['amount']} />
      </div>
    </div>
  ) },
  { id: 'a12', kind: 'add', verb: 'Added', by, at, part: 'Resources', body: <div className="td-act__row"><NoneTo big /><ResRow r={pipe(12, 20, true)} all /></div> },
  { id: 'a13', kind: 'delete', verb: 'Deleted', by, at, part: 'Resources', body: (
    <div className="td-act__res-change is-removed"><ResRow r={pipe(12, 20, true)} old /><span className="td-act__to-none"><Arrow />None</span></div>
  ) },
  { id: 'a14', kind: 'edit', verb: 'Edited', by, at, body: <>
    <Change label="Custom Field – Chassis Damaged" from="No" to="Yes" />
    <Change label="Custom Field – Engine Issues" from="Yes" to="No" />
    <Change label="Custom Field – Tire Wear" from="Moderate" to="Severe" />
  </> },
  { id: 'a15', kind: 'edit', verb: 'Status changed', by, at, body: <Change label="Status" from="Initial" to="In Progress" /> },
  { id: 'a16', kind: 'edit', verb: 'Marked as Completed', by, at },
  { id: 'a17', kind: 'edit', verb: 'Unmarked as Completed', by, at },
  { id: 'a18', kind: 'edit', verb: 'Edited', by, at, body: <Change label="Total Cost" from="None" to="1,465 € (auto-calculated)" /> },
];

const mark: Record<Kind, 'plus' | 'edit' | 'minus'> = { add: 'plus', edit: 'edit', delete: 'minus' };

export function TicketActivityLog() {
  return (
    <ol className="td-act" aria-label="Activity">
      {entries.map((e) => {
        const [date, time] = e.at.split(' ');
        return (
          <li key={e.id} className={`td-act__entry is-${e.kind}`}>
            <span className="td-act__mark" aria-hidden><Icon name={mark[e.kind]} size={12} /></span>
            <div className="td-act__main">
              <p className="td-act__head"><span className="td-act__verb">{e.verb}</span><span className="td-act__by">By</span><span className="td-act__who">{e.by}</span></p>
              <p className="td-act__when"><time>{date}</time> <span>{time}</span></p>
              {e.part && <p className="td-act__part">{e.part}</p>}
              {e.body && <div className="td-act__body">{e.body}</div>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
