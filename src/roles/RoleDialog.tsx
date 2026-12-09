import { useId, useState } from 'react';
import { Button, Dialog, TextField } from '@syn/design-system';
import trashIcon from './assets/trash.svg';

/**
 * Figma "Add edit delete Role" (10662:57228) on Syn's Dialog: 588px card in a 4px Cultured frame, 44px Snow header,
 * the Name field, a Delete Role row when editing, and Discard / Submit. Add uses the same card without the delete row.
 */
export function RoleDialog({ mode, initialName = '', onSubmit, onDelete, onClose }: {
  mode: 'add' | 'edit';
  initialName?: string;
  onSubmit: (name: string) => void;
  onDelete?: () => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(initialName);
  const [tried, setTried] = useState(false);
  const missing = name.trim() === '';
  const fieldId = `rp-role-name-${useId()}`;

  const submit = () => {
    setTried(true);
    if (!missing) onSubmit(name.trim());
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={mode === 'add' ? 'Add Role' : 'Edit Role'}
      icon={null}
      className="rp-role-dialog"
      actions={
        <>
          <Button variant="text" size="lg" onClick={onClose}>Discard</Button>
          <Button variant="accent" size="lg" onClick={submit}>Submit</Button>
        </>
      }
    >
      <form className="rp-role-dialog__form" onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <label htmlFor={fieldId} className="rp-role-dialog__label syn-title-text">
          Name <span className="rp-role-dialog__required" aria-hidden>*</span>
        </label>
        <TextField
          id={fieldId}
          label="Name"
          hideLabel
          size="sm"
          placeholder="name"
          required
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={tried && missing ? 'Enter a name for the role.' : undefined}
        />
      </form>
      {mode === 'edit' && onDelete && (
        <div className="rp-role-dialog__delete">
          <button type="button" className="rp-role-dialog__trash" onClick={onDelete} aria-label="Delete Role">
            <img src={trashIcon} width={20} height={24} alt="" />
          </button>
          <span aria-hidden>Delete Role</span>
        </div>
      )}
    </Dialog>
  );
}
