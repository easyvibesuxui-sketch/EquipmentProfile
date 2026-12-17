# Permission Structure (super admin)

One structure of permission groups for all organizations. Super admins sort the backend permission keys into
**permission Groups** and **Sub-Groups**; customers' role editors show that structure.

Live: https://easyvibesuxui-sketch.github.io/EquipmentProfile/permission-structure/ (`?reset` restores the demo data)

Look: the super admin look (syniotec dark menu, Roboto, indigo `#3f51b5` actions), not Syn.

## What is on the page

- **Groups**: each has a drag handle, a chevron, its name (a click opens its drawer), the count and its own key.
  **New permission Sub-Group** is on the group's head; **New permission Group** is in the toolbar.
- **Sub-Groups**: the same head, indented; drag the handle to choose their position inside the group.
- **Permission rows**: the name and the key. A click opens the drawer (names in English and German, the group);
  the handle drags the row to another place, or to Unsorted. Arrow keys, Home and End move the row or group on the
  handle.
- **Unsorted**: one list of keys only (key icon, no names, no buttons). New keys have a default place in
  Administration until they are moved. A click opens the drawer to place the key; or drag it into a group.
- **Group drawer**: Name in English, Name in German, **Group permission** (one key, single select) and **Child
  permissions** (any number of keys, a second dropdown). Delete is in the drawer's footer, with a confirmation.
- **Saving**: every action saves at once (here to `localStorage`); a message says what changed and offers Undo.
  There is no Save bar, no Edit/Preview switch and no EN/DE switch.

## Organizations and Plans

Two more tabs, one table: rows are the structure above, an eye per row (shown or hidden in the organization's
Administration) and a checkbox column per role.

- **Organizations** (`#organizations`): one organization's Roles & Permissions. **Select plan** (Basic, Pro,
  Enterprise) adds the plan's default roles, eyes and checkboxes; changing plan later adds what is missing and keeps
  hand edits. Handoff with every state, icons and screenshots: [`handoff/roles-and-permissions`](handoff/roles-and-permissions/README.md).
- **Plans** (`#plans`): edit each plan's defaults. Edits apply only to organizations that choose the plan afterwards.
- `?reset` starts again; `?fail=load` / `?fail=save` show the error states once.

## Rules from the owner (keep them)

- Click on an item and a drawer is the main flow. Rows carry no extra words (no "New", no hints); everything else
  is in the drawer.
- Moving is by drag only (the handle; keyboard arrows on the handle), no Move… menus.
- Unsorted and the drawer's key lists show keys only, with the key icon.

## Code

- `src/model.ts`: the structure, the demo data and every change (place, unplace, move, save and delete a group).
- `src/App.tsx`: the page; `src/Drawers.tsx`: the group and permission drawers.
- `src/KeyMultiSelect.tsx`: the multi-select dropdown for keys.
- `src/AccessPage.tsx`, `src/access.ts`: Organizations and Plans (roles, visibility, plans).
- `src/ui/`: the super admin kit: shell (dark menu, top bar, organization tabs), buttons, fields, drawer, dialog,
  toast, icons and the `--sa-*` tokens in `ui.css`. Super admin is a separate surface: it does not use Syn.

```bash
npm run dev -w @sam/permission-structure    # :5176
```
