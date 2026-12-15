import { useEffect, useState } from 'react';
import { Button, Select, TextField } from '@syn/design-system';
import { PanelDrawer } from '@sam/shared';
import { KeyMultiSelect } from './KeyMultiSelect';
import { KeyLabel } from './KeyLabel';
import {
  findKey, groupById, pathOf, place, saveGroup, suggestName, unplace, updatePermission, type Group, type Structure,
} from './model';

export type DrawerState =
  | { kind: 'group'; id: string | null; parent: string | null }
  | { kind: 'perm'; key: string }
  | null;

type Save = (next: Structure, text: string) => void;

const UNSORTED = '__unsorted';

/**
 * A permission group or sub-group, new or existing: its names, its own permission (one key, single select) and its
 * child permissions (any number of keys, the second dropdown). Opened by a click on the group.
 */
export function GroupDrawer({ state, s, onClose, onSave, onDelete }: {
  state: Extract<DrawerState, { kind: 'group' }> | null;
  s: Structure;
  onClose: () => void;
  onSave: Save;
  onDelete: (g: Group) => void;
}) {
  const existing = state?.id ? groupById(s, state.id) : undefined;
  const sub = !!state?.parent;
  const [en, setEn] = useState('');
  const [de, setDe] = useState('');
  const [key, setKey] = useState('');
  const [children, setChildren] = useState<string[]>([]);
  const [tried, setTried] = useState(false);

  useEffect(() => {
    if (!state) return;
    setEn(existing?.en ?? ''); setDe(existing?.de ?? ''); setKey(existing?.key ?? '');
    setChildren(existing?.items.map((p) => p.key) ?? []); setTried(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const own = existing?.key ? [existing.key] : [];
  const mine = existing?.items.map((p) => p.key) ?? [];
  const keyOptions = [...own, ...s.unsorted.filter((k) => !children.includes(k))];
  const childOptions = [...mine, ...s.unsorted.filter((k) => k !== key && !mine.includes(k))];
  const enError = tried && !en.trim() ? 'Enter a name in English.' : undefined;
  const kind = sub ? 'Sub-Group' : 'Group';
  const title = existing ? existing.en : state?.parent ? `New permission Sub-Group in ${groupById(s, state.parent)?.en ?? ''}` : 'New permission Group';

  const submit = () => {
    setTried(true);
    if (!state || !en.trim()) return;
    const id = state.id ?? `g-${Date.now().toString(36)}`;
    const next = saveGroup(s, id, state.parent, { en: en.trim(), de: de.trim(), key, children });
    onSave(next, existing ? `Changed ${kind.toLowerCase()} ${en.trim()}.` : `Created ${kind.toLowerCase()} ${en.trim()}${state.parent ? ` in ${pathOf(s, state.parent)}` : ''}.`);
  };

  return (
    <PanelDrawer
      open={!!state}
      onClose={onClose}
      title={title}
      width={560}
      className="ps-drawer"
      footer={(
        <div className="ps-drawer__footer">
          {existing && <Button variant="text" size="md" iconStart="trash-bin" className="ps-danger" onClick={() => onDelete(existing)}>{`Delete ${kind.toLowerCase()}`}</Button>}
          <span className="ps-drawer__spacer" />
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={submit}>{existing ? 'Done' : 'Create'}</Button>
        </div>
      )}
    >
      {state && (
        <form className="ps-form" onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <TextField label="Name in English" value={en} onChange={(e) => setEn(e.currentTarget.value)} onBlur={() => en && setTried(true)} error={enError} autoFocus={!existing} />
          <TextField label="Name in German" value={de} onChange={(e) => setDe(e.currentTarget.value)} />
          <Select
            label={`${kind} permission`}
            hideLabel={false}
            iconStart="ignition-key"
            options={[{ value: '', label: 'None' }, ...keyOptions.map((k) => ({ value: k, label: k }))]}
            value={key}
            onChange={setKey}
            hint="One key. It switches the whole group on or off in a role."
          />
          <KeyMultiSelect
            label="Child permissions"
            options={childOptions}
            value={children}
            onChange={setChildren}
            hint="Any number of keys from Unsorted, or the ones already here."
          />
          <button type="submit" hidden />
        </form>
      )}
    </PanelDrawer>
  );
}

/** One permission, or a key in Unsorted: its names and its place. Opened by a click on the row or the key. */
export function PermissionDrawer({ state, s, onClose, onSave }: {
  state: Extract<DrawerState, { kind: 'perm' }> | null;
  s: Structure;
  onClose: () => void;
  onSave: Save;
}) {
  const found = state ? findKey(s, state.key) : null;
  const perm = found ? found.group.items[found.index] : null;
  const [en, setEn] = useState('');
  const [de, setDe] = useState('');
  const [where, setWhere] = useState('');
  const [tried, setTried] = useState(false);

  useEffect(() => {
    if (!state) return;
    setEn(perm?.en ?? suggestName(state.key)); setDe(perm?.de ?? '');
    setWhere(found?.group.id ?? ''); setTried(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const places = [
    ...s.groups.map((g) => ({ value: g.id, label: pathOf(s, g.id) })),
    ...(found ? [{ value: UNSORTED, label: 'Unsorted' }] : []),
  ];
  const enError = tried && !en.trim() ? 'Enter a name in English.' : undefined;
  const placeError = tried && !where ? 'Choose a group.' : undefined;

  const submit = () => {
    setTried(true);
    if (!state || !en.trim() || !where) return;
    const key = state.key;
    let next = s;
    let text: string;
    if (where === UNSORTED) {
      next = unplace(s, [key]);
      text = `${perm?.en ?? key} is back in Unsorted.`;
    } else {
      if (where !== found?.group.id) next = place(next, [key], where);
      next = updatePermission(next, key, en.trim(), de.trim());
      text = !found ? `Added ${en.trim()} to ${pathOf(s, where)}.` : where !== found.group.id ? `Moved ${en.trim()} to ${pathOf(s, where)}.` : `Changed ${en.trim()}.`;
    }
    onSave(next, text);
  };

  return (
    <PanelDrawer
      open={!!state}
      onClose={onClose}
      title={perm ? perm.en : state?.key ?? ''}
      width={560}
      className="ps-drawer"
      footer={(
        <div className="ps-drawer__footer">
          <span className="ps-drawer__spacer" />
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={submit}>{found ? 'Done' : 'Add'}</Button>
        </div>
      )}
    >
      {state && (
        <form className="ps-form" onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <div className="ps-form__key"><span className="ps-form__key-label">Key</span><KeyLabel k={state.key} /></div>
          <Select label="Group" hideLabel={false} options={places} value={where} onChange={setWhere} placeholder="Choose a group" error={placeError} />
          {where !== UNSORTED && (
            <>
              <TextField label="Name in English" value={en} onChange={(e) => setEn(e.currentTarget.value)} error={enError} />
              <TextField label="Name in German" value={de} onChange={(e) => setDe(e.currentTarget.value)} />
            </>
          )}
          <button type="submit" hidden />
        </form>
      )}
    </PanelDrawer>
  );
}
