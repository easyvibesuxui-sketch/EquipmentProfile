# Handoff: Super Admin → Organizations → Roles And Permissions

One page: the roles and permissions of **one organization**, seen by a super admin. This folder holds everything
the front end needs for it: what the page shows, every state (default, empty, error), the copy, the components and
their Material Design 3 counterparts, the design tokens, the icons as SVG, and screenshots of each state.

- Look: the **super admin** look (syniotec dark menu, Roboto, indigo actions). Super admin is a separate surface:
  it does **not** use the Syn design system. Its small UI kit is in [`src/ui/`](../../src/ui) (tokens in
  [`src/ui/ui.css`](../../src/ui/ui.css)). The components follow Material Design 3 in shape and behaviour, so the
  Material column below names the element to build with, if the product uses a Material library.
- Working reference: `apps/permission-structure`, page **Organizations** (`#organizations`).
  Live: https://easyvibesuxui-sketch.github.io/EquipmentProfile/permission-structure/#organizations
  Local: `npm run dev -w @sam/permission-structure`, then `http://localhost:5176/#organizations`.
- Source of the page: [`src/AccessPage.tsx`](../../src/AccessPage.tsx) (`mode="org"`), model and rules in
  [`src/access.ts`](../../src/access.ts), styles in [`src/Access.css`](../../src/Access.css), shell in
  [`src/ui/Shell.tsx`](../../src/ui/Shell.tsx).
- Not in this handoff: the Permission Structure page and the Plans page (same table, other pages).

Demo URL parameters (reference app only, not product behaviour):

| Parameter | Shows |
|---|---|
| `?reset` | Starts again: organization with no plan and no roles (empty state) |
| `?fail=load` | The page's load error, once |
| `?fail=save` | The save error toast on the next change, once |

---

## 1. Page anatomy (top to bottom)

| # | Element | Content | Kit component (`src/ui`) | Material 3 element |
|---|---|---|---|---|
| 1 | Side menu | 200px, dark `#262636`; logo bar 56px; items Technical Checklist, App versions, Language Control, Telematics, **Organizations** (current: darker row, 3px indigo bar on the left), Users, Equipments, Permission Structure, Plans | `Shell` | Navigation drawer (standard) |
| 2 | Top bar | 56px, white, breadcrumb `Organizations / Neue Bau GmbH` | `Shell` | Top app bar (small) + breadcrumb text |
| 3 | Organization tabs | Basic Info · **Roles And Permissions** (current, indigo underline) · Transportation Providers · Structure · AEMP 2.0 · Charging · Handover Protocols · Tech Checks | `Shell` (`org` prop) | Secondary tabs |
| 4 | Card | White, 1px `border-default`, 8px radius; holds everything below | `ac-card` | Outlined card |
| 5 | Title | `Roles & Permissions` (h1) | text | Title large (22/30 here) |
| 6 | Plan | Label **Select plan**, below it **Basic · Pro · Enterprise** (36px, selected = indigo fill, white text) | `ac-plans`, a radio group | Segmented button, single select |
| 7 | Primary action | **Add Role**, plus icon, right side, bottom-aligned with the plan | `Button` primary `iconStart="plus"` | Filled button with icon |
| 8 | Legend | Grey strip: eye **Visible: shown in Administration** · eye-closed **Hidden: not shown, no effect** · count at the right `2 of 3 groups visible · 4 roles` | `ac-legend` | (plain text row) |
| 9 | Tools | Search "Search by name or key" (256px, search icon, clear button), **Expand all**, **Collapse all** | `TextField` sm + `Button` text sm | Outlined text field + text buttons |
| 10 | No-roles block | Only when the organization has no roles (see §3) | `ac-state--inline` | Empty state |
| 11 | Table | Columns **PERMISSION**, **VISIBILITY**, one per role | `<table>`, sticky header | Data table |
| 12 | Toast | Bottom left, dark, after every change, 8 s | `Toast` | Snackbar |
| 13 | Role drawer | Add role / Edit role, right side, 440px | `Drawer` | Side sheet (modal) |
| 14 | Delete dialog | Confirms deleting a role | `Dialog` | Basic dialog |

### The table

- **Rows** are the shared Permission Structure: group → its permissions → its sub-groups → their permissions.
  Current listing: **Planner** (`planner_tab`) with sub-groups Products, Price lists, Equipment, Persons, Inventory,
  Contracts, Client, Sites (each View · Add · Edit · Delete) and Bookings (Add · Edit · Delete); **Invoicing**
  (`invoice_tab`, no children); **Administration** (`administration_tab`: Webhooks, Templates, Users); **App**
  (`app_tab`: Equipment management, Tasks, Handover, Tech Check, IoT Configurator). Permission names are the
  action only (View, Add …); the key says what it acts on (`view_product`).
  Groups and sub-groups are medium weight on a light row (`surface-subtle`); permissions regular on white.
  Indent 28px per level; rows 40px, 1px `#f1f1f5` between rows.
- Each row: chevron (`right` icon, turned 90° when open; only rows with children) · name · **key** in a grey
  monospace chip (`<code>`, 12px). Rows without a key show the name only. Rows carry no other words.
- **Visibility** column: a two-button switch, 44×28 each, icons only, with accessible names **Visible** / **Hidden**
  (`aria-pressed`). Visible on = green soft (`#e6f4ea`, eye `#1e6b34`); Hidden on = grey (`#e4e4ea`).
  Hiding a group or sub-group turns off everything below it: their cell reads *Hidden by group* /
  *Hidden by sub-group* (italic, muted), names go muted and their checkboxes are disabled (38% opacity).
- **Role columns**: header = a role chip (32px, 1px `#d5d5dd`, 6px radius): the name is a button that opens Edit role
  (ellipsis after 74px), next to it a red trash icon button that opens the delete dialog.
  Cells = checkbox, 20px, 2px border `#6b6b76`, 4px radius; on = indigo fill with white tick.
  - A permission row: checked = the role has that key.
  - A group / sub-group row: checked = all keys below it, **dash** (`aria-checked="mixed"`) = some, empty = none.
    Clicking a dash or empty box gives all keys below; clicking a checked box removes them all.
- Header row 48px on `surface-subtle`, uppercase 12px labels with 0.04em spacing (role chips are not uppercase),
  sticky while the table scrolls. The table scrolls inside the card (height: viewport − 380px, at least 240px).

---

## 2. Behaviour

### Selecting a plan (the main flow)

Choosing **Basic**, **Pro** or **Enterprise** does three things at once, saved immediately, with Undo:

1. **Creates the plan's default roles** that the organization does not have yet (matched by role id).
2. **Sets the visibility** (Visible / Hidden) to the plan's defaults.
3. **Sets the checkboxes** of each default role to the plan's defaults.

Rule when the plan changes later: **add what is missing, keep what was edited by hand.**
A role's checkboxes or a row's visibility are replaced only where they still equal the previous plan's defaults;
anything a super admin changed by hand stays. Roles are never removed by a plan change.
Editing a plan (Plans page) affects only organizations that choose it **from then on**, never existing ones.

Default plans (reference data, the backend owns the real ones):

| Plan | Roles | Hidden at start |
|---|---|---|
| Basic | Administrator (all keys), Driver | Invoicing, App › IoT Configurator |
| Pro | Administrator, Dispatcher, Driver, Workshop | Invoicing |
| Enterprise | Pro roles + Accounting | nothing |

Toast text, e.g. `Neue Bau GmbH is on Pro. 4 roles added. Saved.` /
`Neue Bau GmbH is on Enterprise. 1 role added, 1 changed role keeps its changes. Saved.`

### Every other change

Every toast ends with **Saved.** and has the action **Undo**.

| Action | Toast |
|---|---|
| Hide / show a row | `Administration is hidden for Neue Bau GmbH. Saved.` / `… is visible for …` |
| Tick / untick one permission | `Driver can now use view_contract in Neue Bau GmbH. Saved.` / `Driver no longer has …` |
| Tick a group | `Driver can now use all 4 permissions in Products in Neue Bau GmbH. Saved.` |
| Create role | `Created role Auditor in Neue Bau GmbH. Saved.` (focus moves to the new role chip) |
| Rename role | `Renamed role Auditor to Auditor EU. Saved.` |
| Delete role | `Deleted role Workshop from Neue Bau GmbH. Saved.` (focus moves to Add Role) |
| Undo | Restores the state before the change: `Undone. Saved.` |

There is no Save button: every change is saved at once; Undo is the safety net. The toast closes after 8 s or with
its close button.

### Search

Matches row name or key (case-insensitive). Shows each match with the groups above it, opened. The count in the
legend stays for the whole organization.

### Keyboard

- Plan switch: one Tab stop (the selected plan, or Basic when none); ←/→/↑/↓ move and select.
- Chevron, Visible, Hidden, role name, trash: buttons (Enter/Space). Checkboxes: Space.
- Focus ring: 2px indigo outline, 2px offset.
- Drawer and dialog trap focus; Esc closes only the top layer (the dialog, not the drawer behind it); focus
  returns to the control that opened them. In the delete dialog **Cancel** has focus.

---

## 3. States

| # | State | When | What shows | Screenshot |
|---|---|---|---|---|
| 1 | **Empty: no plan, no roles** | New organization | Plan switch with nothing selected; dashed block with `empty-state` icon, title **No roles yet**, text `Select a plan to give Neue Bau GmbH its default roles, or add a role.`; the table still lists every row with its visibility so it can be set before roles exist | `01-empty-no-plan.png` |
| 2 | Plan chosen | After a plan click | Roles appear as columns; toast with Undo | `02-plan-chosen-toast.png` |
| 3 | Default | Plan + roles | Full table | `03-default.png` |
| 4 | Partial + hidden + collapsed | Some keys of a group, a hidden group, a closed group | Dash checkboxes, muted hidden rows, *Hidden by group*, closed chevron | `04-partial-hidden-collapsed.png` |
| 5 | Search results | Text in search | Matches with their groups | `05-search-results.png` |
| 6 | **Empty: no search results** | Search matches nothing | One table row: `Nothing matches “xyz”.` + text button **Clear search** | `06-search-empty.png` |
| 7 | Add role drawer | Add Role | Field **Role name** (focused), footer Cancel · **Create role** | `07-add-role-drawer.png` |
| 8 | **Error: name missing** | Create with an empty name | Field in error (red border), text `Add a role name.` under it | `08-add-role-error-empty.png` |
| 9 | **Error: duplicate name** | Name equals an existing role (case-insensitive) | Field in error: `A role with this name already exists.` | `09-add-role-error-duplicate.png` |
| 10 | Edit role drawer | Click a role name | Title **Edit role**, footer Cancel · **Save** | `10-edit-role-drawer.png` |
| 11 | Delete role dialog | Trash icon | Title `Delete role “Workshop”?`, text `Users of Neue Bau GmbH who have this role lose its permissions. You can undo it right after.`, buttons **Cancel** (focused) · **Delete role** (red) | `11-delete-role-dialog.png` |
| 12 | Keyboard focus | Tab into the plan switch | Indigo focus ring inside the selected option | `12-keyboard-focus-plan.png` |
| 13 | **Error: page could not load** | Roles/permissions request fails | Title and Add Role stay; instead of plan, legend, tools and table: `no-connection` icon, title **Roles and permissions couldn’t load**, text `Check your connection and try again.`, secondary button **Try again** (`refresh-change`). `role="alert"` | `13-error-load.png` |
| 14 | **Error: change not saved** | A save request fails | The change is **not** applied on screen. Error toast (red bar on its left, `warning` icon): `Not saved: your change to Neue Bau GmbH didn’t go through. Check your connection and try again.`, action **Try again** (sends the same change again) | `14-error-save-toast.png` |

Loading (for the real API): keep the shell and the card's title; show the table area with 6 skeleton rows of 40px;
no spinner. The plan switch and Add Role are disabled while loading. (Not in the reference app, which reads local
data.)

---

## 4. Copy (all strings)

Page: `Organizations` · `Roles And Permissions` (tab) · `Roles & Permissions` (title) · `Select plan` · `Basic` ·
`Pro` · `Enterprise` · `Add Role` · `Visible: shown in Administration` · `Hidden: not shown, no effect` ·
`{n} of {m} groups visible · {k} role|roles` · `Search permissions` (label, hidden) · `Search by name or key`
(placeholder) · `Expand all` · `Collapse all` · `Permission` · `Visibility` · `Visible` · `Hidden` ·
`Hidden by group` · `Hidden by sub-group` · `Nothing matches “{q}”.` · `Clear search` · `No roles yet` ·
`Select a plan to give {org} its default roles, or add a role.`

Drawer / dialog: `Add role` · `Edit role` · `Role name` · `Cancel` · `Create role` · `Save` · `Add a role name.` ·
`A role with this name already exists.` · `Delete role “{name}”?` ·
`Users of {org} who have this role lose its permissions. You can undo it right after.` · `Delete role`

Toasts: `{action text} Saved.` · `Undo` · `Undone. Saved.` · `Try again` · `Dismiss message` (close, hidden label) ·
`Not saved: your change to {org} didn’t go through. Check your connection and try again.` (+ the texts in §2)

Errors: `Roles and permissions couldn’t load` · `Check your connection and try again.` · `Try again`

Accessible names: `Collapse|Expand {row}` · group `Visibility of {row} ({key})` · `Delete role {name}` ·
checkbox `{role}: {row} ({key})` · `Clear Search permissions` · table `Permissions of {org}`.

---

## 5. Design tokens (`src/ui/ui.css`, prefix `--sa-`)

| Token | Value | Used for |
|---|---|---|
| `--sa-font` | Roboto 400/500/700 | Everything |
| `--sa-mono` | ui-monospace, Menlo, Consolas | Permission keys |
| `--sa-text-primary` | #1f1f24 | Names, titles, role names |
| `--sa-text-secondary` | #4a4a55 | Labels, legend, state text, key text |
| `--sa-text-muted` | #6b6b76 | Hidden rows, *Hidden by group* |
| `--sa-text-faint` | #8a8a96 | Placeholder, state icons, inactive seg icon |
| `--sa-text-success` | #1e6b34 | Visible eye |
| `--sa-action` | #3f51b5 (Material Indigo 500) | Primary button, selected plan, checked box, focus ring, current tab |
| `--sa-action-hover` | #283593 | Primary button hover |
| `--sa-action-soft` | #eef0fb | Hover on plan options, role chip, text buttons |
| `--sa-action-line` | #9fa8da | Role chip hover border |
| `--sa-danger` | #b3261e (M3 error) | Delete role button, trash icon, field error |
| `--sa-danger-soft` | #fbeceb | Trash icon hover |
| `--sa-surface-page` | #f4f4f6 | Page behind the card |
| `--sa-surface-muted` | #f6f6f9 | Legend strip |
| `--sa-surface-subtle` | #fafafb | Table header, group rows |
| `--sa-surface-inverse` | #262636 | Side menu, toast |
| `--sa-surface-inverse-deep` | #1d1d29 | Logo bar, current menu item |
| `--sa-visible-soft` | #e6f4ea | Visible on |
| `--sa-hidden-soft` | #e4e4ea | Hidden on |
| `--sa-border-default` | #e3e3e8 | Card, state block |
| `--sa-border-muted` | #ececf1 | Top bar, table header line, drawer lines |
| `--sa-border-control` | #c9c9d2 | Plan switch, inputs |
| `--sa-border-soft` | #d5d5dd | Role chips, visibility switch, secondary button, dashed block |
| `--sa-radius-xs` | 4px | Checkbox, key chip |
| `--sa-radius-control` | 6px | Buttons, inputs, plan switch, chips |
| `--sa-radius-element` | 8px | Card, dialog, toast, state blocks |
| `--sa-type-title-page` | 500 22/30 | h1 |
| `--sa-type-title-section` | 500 18/28 | Drawer and dialog titles |
| `--sa-type-title-group` | 500 16/24 | State titles |
| `--sa-type-body` | 400 14/20 | Rows, body text |
| `--sa-type-body-strong` | 500 14/20 | Select plan label, group rows |
| `--sa-type-small` | 400 13/18 | Legend, role names, text buttons |
| `--sa-type-caption` | 400 12/16 | Field hints and errors |
| `--sa-type-overline` | 500 12/16, uppercase, 0.04em | Table header |
| `--sa-duration-fast` | 150ms, `cubic-bezier(.16,1,.3,1)` | Chevron turn, hovers; drawer enters 200ms, dialog/toast 150ms; all off with reduced motion |

Sizes: buttons 36px (md) / 32px (sm); inputs 36 / 32px; plan options 36px; icon buttons 32 / 28px; table header
48px, rows 40px; drawer head 64px, foot 72px; dialog 440px wide, 24px padding.
Spacing (4/8 scale): card padding 24; title → plan 16; label → switch 8; legend padding 8×12; tools 16 above,
12 below; indent 28 per level; state block 48×24 (load error) / 20×24 (no roles).
Elevation: drawer `-8px 0 24px rgba(20,20,40,.12)`; dialog `0 16px 48px rgba(20,20,40,.28)`; toast
`0 8px 24px rgba(20,20,40,.24)`; scrim `rgba(20,20,40,.24)` (drawer) / `.32` (dialog).

---

## 6. Icons (SVG, `icons/`)

20×20 line icons, 1.5px stroke, `currentColor`, drawn for this app (`src/ui/icons.tsx`). If the product uses
Material Symbols (Outlined), the equivalent names are given.

| File | Where | Material Symbol |
|---|---|---|
| `eye.svg` | Visible, legend | `visibility` |
| `eye-closed.svg` | Hidden, legend | `visibility_off` |
| `right.svg` | Row chevron (turned 90° when open) | `chevron_right` |
| `down.svg` | (spare) | `expand_more` |
| `plus.svg` | Add Role | `add` |
| `search.svg` | Search field | `search` |
| `close.svg` | Clear search, close drawer, close toast | `close` |
| `trash-bin.svg` | Delete role (chip) | `delete` |
| `undo.svg` | (spare: Undo is a text action) | `undo` |
| `refresh-change.svg` | Try again (page and toast) | `refresh` |
| `warning.svg` | Error toast | `warning` |
| `empty-state.svg` | No roles yet (32px) | `inbox` |
| `no-connection.svg` | Page could not load (32px) | `cloud_off` |
| `checkbox-check.svg` | Checked checkbox (12px, white) | `check` |
| `checkbox-dash.svg` | Dash checkbox (12px, white) | `remove` |

No images or illustrations are used on this page. Font: Roboto, bundled with `@fontsource/roboto` (400, 500, 700).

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

- The breadcrumb "Organizations" is text in the reference; in the product it links to the organization list.
  The side menu items other than Organizations, Permission Structure and Plans are placeholders.
- Desktop admin page; the table scrolls horizontally inside the card when roles do not fit.
- The kit in `src/ui` is only what this app needs (button, icon button, field, select, drawer, dialog, toast,
  shell). If super admin grows, it can become a shared package for all super admin pages.
