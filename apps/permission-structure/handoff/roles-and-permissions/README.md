# Handoff: Super Admin → Organizations → Roles & Permissions

One page: the roles and permissions of **one organization**, seen by a super admin. This folder holds everything
the front end needs for it: what the page shows, every state (default, empty, error), the copy, the components
and their Material Design 3 counterparts, the design tokens, the icons as SVG, and screenshots of each state.

- Working reference: `apps/permission-structure` → tab **Organizations** (`#organizations`).
  Run `npm run dev -w @sam/permission-structure`, then open `http://localhost:5176/#organizations`.
- Source of the page: [`src/AccessPage.tsx`](../../src/AccessPage.tsx) (`mode="org"`), model and rules in
  [`src/access.ts`](../../src/access.ts), styles in [`src/Access.css`](../../src/Access.css).
- Design system: **Syn** (`vendor/syn-design-system`). Every component below is a Syn component, used as it is.
  The Material column only says what the same element is called in Material Design 3, for teams who think in it.
- Not in this handoff: the Permission Structure page and the Plans page (same table, other pages).

Demo URL parameters (reference app only, not product behaviour):

| Parameter | Shows |
|---|---|
| `?reset` | Starts again: organization with no plan and no roles (empty state) |
| `?fail=load` | The page's load error, once |
| `?fail=save` | The save error toast on the next change, once |

---

## 1. Page anatomy (top to bottom)

| # | Element | Content | Syn component | Material 3 counterpart |
|---|---|---|---|---|
| 1 | App shell | Sidebar, top bar "Super Admin", Settings active | `AppShell` (`@sam/shared`) | Navigation rail + top app bar |
| 2 | Page tabs | Permission Structure · **Organizations** · Plans | `Tabs` size `md` | Primary tabs |
| 3 | Breadcrumb | `Organizations / Neue Bau GmbH` (org name in primary text) | text | Breadcrumb (text) |
| 4 | Title | `Roles & Permissions` — h1 | `syn-title-text` | Headline small |
| 5 | Plan | Label **Select plan**, below it the switch **Basic · Pro · Enterprise** | Syn switcher look (`syn-segmented`), as a radio group | Segmented button (single select) |
| 6 | Primary action | **Add Role** with plus icon, right-aligned on the same row as the plan | `Button` primary, `iconStart="plus"` | Filled button with icon |
| 7 | Tools row | Search field "Search by name or key" (320px), **Expand all**, **Collapse all**, count at the right: `2 of 3 groups visible · 4 roles` | `TextField` sm + `Button` text sm | Outlined search field + text buttons |
| 8 | Empty-state block | Only when the organization has no roles (see §3) | app block `ac-state` | Empty state card |
| 9 | Table | Columns: **Permission**, **Visibility**, one column per role | `<table>`, sticky header | Data table |
| 10 | Toast | Bottom left, after every change, 8 s | `Notification variant="toast"` | Snackbar |
| 11 | Role drawer | Add role / Edit role, right side, 480px | `PanelDrawer` (`@sam/shared`) | Side sheet (modal) |
| 12 | Delete dialog | Confirms deleting a role | `Dialog` | Dialog |

### The table

- **Rows** are the shared Permission Structure: group → its permissions → its sub-groups → their permissions.
  Groups are bold (`titles-title-8`), permissions regular (`text-body-s-2`). Indent 28px per level.
- Each row: chevron (only rows with children) · name · **key** shown as key icon + monospace key
  (`ignition-key` 16px + `<code>`). Rows without a key (e.g. sub-group "Bookings") show the name only.
  Rows carry no other words.
- **Visibility** column: an eye button. `eye` = shown in the organization's Administration, `eye-closed` = hidden
  (muted colour). Hiding a group or sub-group disables everything below it: their eye cell reads
  **Hidden by group** / **Hidden by sub-group**, their name goes muted and their checkboxes are disabled.
- **Role columns**: header = role name (button, opens Edit role; ellipsis after 176px) + trash icon button
  (opens the delete dialog). Cells = checkbox.
  - A permission row: checked = the role has that key.
  - A group / sub-group row: checked = all keys below it, **dash** (indeterminate) = some, empty = none.
    Clicking a dash or empty box gives all keys below; clicking a checked box removes them all.
- Header row 48px on `surface-muted`, sticky while the table scrolls; body rows 48px, 1px `border-muted` between rows,
  hover `surface-subtle`. The table sits in a 12px-radius frame with a 1px `border-default` and scrolls inside it
  (height: viewport − 320px).

---

## 2. Behaviour

### Selecting a plan (the main flow)

Choosing **Basic**, **Pro** or **Enterprise** does three things at once, saved immediately, with Undo:

1. **Creates the plan's default roles** that the organization does not have yet (matched by role id).
2. **Sets the eyes** (shown / hidden) to the plan's defaults.
3. **Sets the checkboxes** of each default role to the plan's defaults.

Rule when the plan changes later: **add what is missing, keep what was edited by hand.**
A role's checkboxes or a row's eye are replaced only where they still equal the previous plan's defaults; anything a
super admin changed by hand stays. Roles are never removed by a plan change.
Editing a plan (Plans page) affects only organizations that choose it **from then on**, never existing ones.

Default plans (reference data, the backend owns the real ones):

| Plan | Roles | Hidden at start |
|---|---|---|
| Basic | Administrator (all keys), Driver | Live map, Invoicing |
| Pro | Administrator, Dispatcher, Driver, Workshop | Invoicing |
| Enterprise | Pro roles + Accounting | nothing |

Toast text, e.g. `Neue Bau GmbH is on Pro. 4 roles added.` / `… is on Enterprise. 1 role added, 1 changed role keeps its changes.`

### Every other change

| Action | Result toast (title **Saved**, action **Undo**) |
|---|---|
| Hide / show a row | `Equipment is hidden in Administration for Neue Bau GmbH.` |
| Tick / untick one permission | `Driver can now use view_contract in Neue Bau GmbH.` / `Driver no longer has …` |
| Tick a group | `Driver can now use all 7 permissions in Equipment in Neue Bau GmbH.` |
| Create role | `Created role Auditor in Neue Bau GmbH.` (focus moves to the new column header) |
| Rename role | `Renamed role Auditor to Auditor EU.` |
| Delete role | `Deleted role Workshop from Neue Bau GmbH.` (focus moves to Add Role) |
| Undo | Restores the state before the change, toast `Undone.` |

There is no Save button: every change is saved at once; Undo is the safety net. The toast closes after 8 s.

### Search

Matches row name or key (case-insensitive). Shows each match with the groups above it, opened. Count stays for the
whole organization.

### Keyboard

- Plan switch: one Tab stop (the selected plan, or Basic when none); ←/→/↑/↓ move and select.
- Chevron, eye, role name, trash: buttons (Enter/Space). Checkboxes: Space.
- Drawer and dialog trap focus, Esc closes, focus returns to the control that opened them.
  In the delete dialog **Cancel** has focus.

---

## 3. States

| # | State | When | What shows | Screenshot |
|---|---|---|---|---|
| 1 | **Empty — no plan, no roles** | New organization | Plan switch with nothing selected; dashed block with `empty-state` icon, title **No roles yet**, text `Select a plan to give Neue Bau GmbH its default roles, or add a role.`; the table still lists every row with its eye so visibility can be set before roles exist | `01-empty-no-plan.png` |
| 2 | Plan chosen | After a plan click | Roles appear as columns; success toast with Undo | `02-plan-chosen-toast.png` |
| 3 | Default | Plan + roles | Full table | `03-default.png` |
| 4 | Partial + hidden + collapsed | Some keys of a group, a hidden group, a closed group | Dash checkboxes, muted hidden rows, "Hidden by group", closed chevron | `04-partial-hidden-collapsed.png` |
| 5 | Search results | Text in search | Matches with their groups | `05-search-results.png` |
| 6 | **Empty — no search results** | Search matches nothing | One table row: `Nothing matches “xyz”.` + text button **Clear search** | `06-search-empty.png` |
| 7 | Add role drawer | Add Role | Field **Role name** (focused), footer Cancel · **Create role** | `07-add-role-drawer.png` |
| 8 | **Error — name missing** | Create with an empty name | Field in error: `Enter a role name.` | `08-add-role-error-empty.png` |
| 9 | **Error — duplicate name** | Name equals an existing role (case-insensitive) | Field in error: `A role with this name already exists.` | `09-add-role-error-duplicate.png` |
| 10 | Edit role drawer | Click a role name | Title **Edit role**, footer Cancel · **Save** | `10-edit-role-drawer.png` |
| 11 | Delete role dialog | Trash icon | `warning` icon, title `Delete role “Workshop”?`, text `Users of Neue Bau GmbH who have this role lose its permissions.`, buttons **Cancel** (focused) · **Delete role** (brand, trash icon) | `11-delete-role-dialog.png` |
| 12 | Keyboard focus | Tab into the plan switch | 1px focus outline, 2px offset | `12-keyboard-focus-plan.png` |
| 13 | **Error — page could not load** | Roles/permissions request fails | Header stays; instead of plan, tools and table: `no-connection` icon, title **Roles and permissions couldn’t load**, text `Check your connection and try again.`, secondary button **Try again** (`refresh-change`). `role="alert"` | `13-error-load.png` |
| 14 | **Error — change not saved** | A save request fails | The change is **not** applied on screen. Error toast: title **Not saved**, text `Your change to Neue Bau GmbH wasn’t saved. Check your connection and try again.`, action **Try again** (sends the same change again) | `14-error-save-toast.png` |

Loading (for the real API): keep the header, show the table frame with 6 skeleton rows of 48px; no spinner.
The plan switch and Add Role are disabled while loading. (Not in the reference app, which reads local data.)

---

## 4. Copy (all strings)

Page: `Organizations` · `Roles & Permissions` · `Select plan` · `Basic` · `Pro` · `Enterprise` · `Add Role` ·
`Search permissions` (label, hidden) · `Search by name or key` (placeholder) · `Expand all` · `Collapse all` ·
`{n} of {m} groups visible · {k} role|roles` · `Permission` · `Visibility` · `Hidden by group` · `Hidden by sub-group` ·
`Nothing matches “{q}”.` · `Clear search` · `No roles yet` ·
`Select a plan to give {org} its default roles, or add a role.`

Drawer / dialog: `Add role` · `Edit role` · `Role name` · `Cancel` · `Create role` · `Save` · `Enter a role name.` ·
`A role with this name already exists.` · `Delete role “{name}”?` ·
`Users of {org} who have this role lose its permissions.` · `Delete role`

Toasts: `Saved` · `Undo` · `Undone.` · `Not saved` · `Try again` ·
`Your change to {org} wasn’t saved. Check your connection and try again.` (+ the action texts in §2)

Errors: `Roles and permissions couldn’t load` · `Check your connection and try again.`

Accessible names: `Collapse|Expand {row}` · `Hide|Show {row} in Administration` · `Delete role {name}` ·
checkbox `{role}: {row} ({key})` · table `Permissions of {org}`.

---

## 5. Design tokens used (Syn)

| Token | Value | Used for |
|---|---|---|
| `--syn-text-primary` | #151515 | Names, titles, role headers |
| `--syn-text-muted` | #A7B0B3 | Breadcrumb, header labels, count, hidden rows, state text |
| `--syn-surface-default` | #FFFFFF | Page card, rows |
| `--syn-surface-muted` | #F1F1F1 | Table header, switch track |
| `--syn-surface-subtle` | #FBFBFB | Row hover |
| `--syn-surface-inverse` | #151515 | Selected plan pill |
| `--syn-border-default` | #F1F1F1 | Table frame, state block |
| `--syn-border-muted` | #A7B0B3 | Row dividers |
| `--syn-border-strong` | #151515 | Focus outline |
| `--syn-action-selected` | #343434 | Checked / dash checkbox fill |
| `--syn-color-disabled-gray-x` | #B9B9B9 | Disabled checked checkbox |
| `--syn-border-error` | #EC0808 | Field error |
| `--syn-radius-widget` | 12px | Page card, table frame, state block |
| `--syn-radius-full` | 999px | Plan switch and pills |
| `--syn-radius-xs` | 2px | Checkbox, role-name focus |
| `--syn-size-control-xs` | 24px | Plan pill height (min width 128px) |
| `--syn-type-titles-display-2` | 500 24/32 ABC Favorit Expanded | h1 |
| `--syn-type-titles-title-3` | 500 16/20 ABC Favorit Expanded | Empty / error state title |
| `--syn-type-titles-title-8` | 600 14/20 Montserrat | Group rows |
| `--syn-type-text-body-s-2` | 400 14/18 Montserrat | Rows, role headers, state text |
| `--syn-type-text-body-xs-2` | 400 12/15 Montserrat | Breadcrumb, header labels, count, plan pills, "Hidden by group" |
| `--syn-duration-fast` | 120ms | Chevron rotation, pill colour (off with reduced motion) |

Spacing: Syn 4/8 scale — page padding 24, section gap 16, label→switch 8, cell padding 8, indent 28 per level,
state block padding 48 (load error) / 24 (no roles). Keys in the system monospace font.

---

## 6. Icons (SVG, `icons/`)

All 20×20 Syn line icons, `currentColor`, from `vendor/syn-design-system/src/icons/icon-data.ts`.

| File | Syn name | Where |
|---|---|---|
| `eye.svg` | `eye` | Row shown |
| `eye-closed.svg` | `eye-closed` (alias `eye-off`) | Row hidden |
| `ignition-key.svg` | `ignition-key` | Before every permission key (16px) |
| `down.svg` | `down` (alias `chevron-down`) | Expand/collapse, rotated −90° when closed |
| `trash-bin.svg` | `trash-bin` | Delete role (header), Delete role button |
| `plus.svg` | `plus` | Add Role |
| `search.svg` | `search` | Search field |
| `close.svg` | `close` | Clear search, close drawer, close toast |
| `undo.svg` | `undo` | Undo in toast |
| `refresh-change.svg` | `refresh-change` | Try again |
| `empty-state.svg` | `empty-state` | No roles yet (32px) |
| `no-connection.svg` | `no-connection` | Page could not load (32px) |
| `warning.svg` | `warning` | Delete dialog |
| `check-in-circle.svg` | `check-in-circle` | Success toast |
| `pause-circle.svg` | `pause-circle` | Error toast (Syn's error-tone icon) |

No images or illustrations are used on this page. Fonts: Montserrat (bundled), ABC Favorit Expanded (titles, Syn).

---

## 7. Data the page needs (suggested API shape)

```ts
// GET /organizations/{orgId}/access
interface OrgAccess {
  name: string;                        // "Neue Bau GmbH"
  plan: 'basic' | 'pro' | 'enterprise' | null;
  roles: { id: string; name: string }[];
  grants: Record<string /* roleId */, string[] /* permission keys */>;
  hidden: string[];                    // ids of hidden groups / sub-groups / permissions
}
// GET /permission-structure → the rows (groups, sub-groups, permissions with keys), shared by all organizations
// PUT /organizations/{orgId}/plan { plan }  → server applies "add missing, keep edits" and returns OrgAccess
// PATCH /organizations/{orgId}/access      → one change (role / grant / hidden); Undo = PATCH back
```

Role names are unique per organization, compared case-insensitively. Group checkboxes are not stored: they are
computed from the keys below them.

---

## 8. Notes and open points

- The **dash** (indeterminate) checkbox and the radio-group use of the switch are app-level styles
  (`Access.css`); they could move into Syn's Checkbox / Segmented later.
- Breadcrumb "Organizations" is text in the reference; in the product it links to the organization list.
- Desktop admin page; the table scrolls horizontally inside its frame when roles do not fit.
