# Handoff: Equipment profile overview (widget visibility)

Settings → Equipment Profile. Admins choose, for each role, which widgets that role sees on the equipment
**Overview** tab. There is one organization default, and each role either follows it or has its own copy.

| | |
|---|---|
| **Live prototype (this page only)** | https://easyvibesuxui-sketch.github.io/EquipmentProfile/administration/#equipment-profile |
| **Code of this page** | https://github.com/easyvibesuxui-sketch/EquipmentProfile/tree/claude/ecstatic-bardeen-mshtwj/apps/administration/src/visibility |
| **This handoff on GitHub** | https://github.com/easyvibesuxui-sketch/EquipmentProfile/tree/claude/ecstatic-bardeen-mshtwj/handoff/equipment-profile-overview |
| **Figma, layout A (page frame)** | https://www.figma.com/design/uNTCaDLpRs00HJFMOWXxP6/Design-system-library--Copy-?node-id=7966-17387&m=dev |
| **Design system** | Syn (`@syn/design-system`, submodule `vendor/syn-design-system`) |
| **Stack of the prototype** | React 18, TypeScript, Vite; plain CSS with Syn tokens (no Tailwind) |

States that the sample data never reaches can be opened with a `?state=` query on the live link:

| State | Link |
|---|---|
| Loading | https://easyvibesuxui-sketch.github.io/EquipmentProfile/administration/?state=loading#equipment-profile |
| List failed to load | https://easyvibesuxui-sketch.github.io/EquipmentProfile/administration/?state=error#equipment-profile |
| Organization without roles | https://easyvibesuxui-sketch.github.io/EquipmentProfile/administration/?state=empty#equipment-profile |
| Every save fails | https://easyvibesuxui-sketch.github.io/EquipmentProfile/administration/?state=save-error#equipment-profile |

`?state=` is a prototype device only. Production code drives these states from the real requests.

---

## 1. Screens

All screenshots are at 2×, desktop 1440 px and phone 375 px wide. They are in [`screens/`](screens).

| State | Desktop | Phone |
|---|---|---|
| Default list | ![](screens/default-1440.png) | ![](screens/default-375.png) |
| Row "…" menu | ![](screens/row-menu-1440.png) | ![](screens/row-menu-375.png) |
| Loading | ![](screens/loading-1440.png) | ![](screens/loading-375.png) |
| **Error:** list failed to load | ![](screens/load-error-1440.png) | ![](screens/load-error-375.png) |
| **Empty:** organization has no roles | ![](screens/no-roles-1440.png) | ![](screens/no-roles-375.png) |
| **Empty:** search finds no role | ![](screens/search-no-match-1440.png) | ![](screens/search-no-match-375.png) |
| Manage Widgets drawer | ![](screens/drawer-1440.png) | ![](screens/drawer-375.png) |
| **Empty:** drawer search finds no widget | ![](screens/drawer-search-no-match-1440.png) | ![](screens/drawer-search-no-match-375.png) |
| Saved (toast with Undo) | ![](screens/saved-toast-1440.png) | ![](screens/saved-toast-375.png) |
| **Error:** Submit failed | ![](screens/save-error-1440.png) | ![](screens/save-error-375.png) |

---

## 2. Layout: Administration layout A

Every Administration page uses one of two general layouts (Figma "Settings templates"):

- **A** (`7966:17387`) is for a page whose list is its only content. **This page uses A.**
- **B** (`7966:19001`) is for a page with a card above the list, such as a view switcher.

In code they are the classes `ad-section ad-section--a` and `ad-section ad-section--b`.

The structure, top to bottom, inside the white content area to the right of the Settings navigation:

```
Settings content (white, corners 0 12 12 0)                     .ad-settings__content
├─ Label row        44px incl. 1px Cultured line, 0 16px        .ad-tabs.ad-tabs--label
│   └─ h1 "Equipment profile overview (widget visibility)"      Title 5
├─ Toolbar          8px 16px, min 52px, 1px Cultured line       .ad-toolbar
│   └─ Search       TextField sm, 280 × 36 (full width < 768)
├─ List             0 16px 16px, scrolls sideways if too narrow .ad-list.ad-list--scroll (role=region)
│   └─ table.ad-table--roles
│       ├─ header row  40px, labels 24px into each column
│       └─ rows        min 56px, 24px side padding, 1px Cultured line under each
└─ Footer "Count N" 48px, 0 8px, shadow up, corner 0 0 12 0     .ad-count
```

Page frame around it (not part of this page): Settings navigation 320 px, 2 px gap, outer padding 8 16 24 24.

| Measure | Value | Token |
|---|---|---|
| Label row height | 44 px (incl. line) | — |
| Side padding of label row and toolbar | 16 px | `--syn-space-16` |
| Toolbar vertical padding | 8 px | `--syn-space-8` |
| Search width | 280 px | — |
| List side padding | 16 px | `--syn-space-16` |
| Header row height | 40 px | — |
| Cell side padding (header and rows) | 24 px | `--syn-space-24` |
| Row height | 56 px min (content 4 px top and bottom) | `--syn-space-4` |
| Avatar | 40 × 40, radius 8, icon 24 | `--syn-radius-element` |
| Name to description gap | 2 px | `--syn-space-2` |
| Avatar to text gap | 12 px | `--syn-space-12` |
| Count column width | 96 px, centred | — |
| "…" column width | 56 px, right | — |
| Footer height / side padding | 48 px / 8 px | `--syn-space-8` |
| Footer corner | 0 0 12 0 | `--syn-radius-widget` |
| Footer shadow | `1px -3px 3px rgba(21,21,21,.08)` | — |

---

## 3. Design tokens used

### Colour

| Token | Value | Used for |
|---|---|---|
| `--syn-surface-default` | `#FFFFFF` White | Content, rows, toolbar, footer, drawer cards |
| `--syn-surface-muted` / `--syn-border-default` | `#F1F1F1` Cultured | Page background, every divider line, avatar fill, skeleton bars |
| `--syn-surface-subtle` | `#FBFBFB` Light Smoke | Row hover |
| `--syn-surface-raised` | `#FFFCFC` Snow | Track of the state pills in the drawer |
| `--syn-text-primary` | `#151515` Eerie Black | Page label ("Equipment profile overview"), header labels, role names, numbers |
| `--syn-text-secondary` | `#343434` Jet | Empty and error state titles |
| `--syn-text-muted` | `#A7B0B3` Silver Chalice | "(widget visibility)" after the page label, role description, "All others", Count footer, state explanations, empty-state icon |
| `--syn-text-error` / `--syn-status-error` | `#EC0808` Vermilion | Error icon, error notification edge, "Use organization default" (destructive menu item) |
| `--syn-status-success` | `#71C562` Mantis | ColorDot **Show** |
| `--syn-status-info` | `#459AF7` Dodger Blue | ColorDot **Don’t show** |
| `--syn-action-disabled` | `#B9B9B9` Gray X | ColorDot **No permission** |
| `--syn-action-brand` | `#FF1900` Candy Apple | Selected Settings nav item edge (5% fill) |
| `--syn-shadow-float` | `4px 4px 40px rgba(21,21,21,.14)` | "…" menu |

### Type

| Token | Value | Used for |
|---|---|---|
| `--syn-type-titles-title-5` | ABC Favorit Expanded, 500, 12/15 | Page label; state names in the drawer key |
| `--syn-type-titles-title-4` | ABC Favorit Expanded, 500, 14/20 | Empty and error state titles |
| `--syn-type-text-body-s` | Montserrat, 500, 14/18 | Cells; role name (weight 600); Count footer; empty-state text |
| `--syn-type-text-body-xs-2` | Montserrat, 400, 12/15 | Header labels, role description, state explanations |
| `--syn-type-text-body-xs` | Montserrat, 500, 12 | "…" menu items |

The search field text is **14 px**: Syn `TextField` size `sm`. Figma shows 16 px, and the owner chose to keep 14.

### Spacing, radius, motion

- Spacing: `--syn-space-2 / 4 / 6 / 8 / 12 / 16 / 20 / 24 / 32 / 40`; the drawer's side margin is `--syn-grid-margin` (32 px).
- Radius: `--syn-radius-xs` 2, `--syn-radius-element` 8, `--syn-radius-widget` 12, `--syn-radius-full`.
- Motion: `--syn-duration-fast` 120 ms (hover colour), `--syn-duration-base` 200 ms.

---

## 4. Components

Syn components are used as they are; nothing in Syn was changed. The app-level pieces are marked **App**; each could
move into Syn later.

| Component | From | Variant / props | Where |
|---|---|---|---|
| `TextField` | Syn | `size="sm" iconStart="search" hideLabel label="Search roles"` | Toolbar search |
| `ColorDot` | Syn | default `ring` (16 px, outlined). **Always the ringed dot** (owner's rule) | Header labels, drawer key, state pills |
| `Button` | Syn | `secondary sm` (Clear search, Try again with `iconStart="refresh-change"`), `text sm` (Undo), primary (Submit) | States, toast, drawer |
| `Notification` | Syn | `variant="toast" tone="success" / "error"`; `variant="inline" tone="error"` in the drawer | Toast, drawer error |
| `IconButton` | Syn | `icon="dotshorizontal" variant="outline" size="sm"` | Row "…" trigger |
| `Icon` | Syn | see section 6 | — |
| `PanelDrawer` | `@sam/shared` | `width={1280}`, title, footer | Manage Widgets drawer |
| `MaskIcon` | `@sam/shared` | `size={24}` | Role avatar glyph |
| `RowMenu` | **App** `settings/RowMenu.tsx` | items: label, icon, tone | Row "…" menu |
| `ListState` | **App** `settings/ListState.tsx` | `icon, title, text, action, tone: neutral / error` | All empty and error states of the list |
| `StatePicker` | **App** in `RoleWidgetsDrawer.tsx` | radiogroup of three pills | Each widget row in the drawer |

### The list

| Column | Content | Notes |
|---|---|---|
| Role | Avatar (organization icon for the default, users icon for roles), name as a button, description | First row is always **Organization default** ("For every role without its own Overview") |
| Users | Number of users; the default row shows "All others" in muted text | |
| Show | Count of widgets in that state | Header has a green ColorDot |
| Don’t show | Count | Blue ColorDot |
| No permission | Count | Grey ColorDot |
| Actions | "…" menu | Visually hidden header "Actions" |

The "…" menu holds **Manage widgets** (icon `edit`) and, only when the role has its own Overview, **Use organization
default** (icon `undo`, error colour).

### The three states (copy is final)

| State | Pill label | Meaning shown in the drawer key |
|---|---|---|
| `default` | Show | The role sees this widget on the equipment Overview. |
| `optional` | Don’t show | The role doesn’t see this widget on the equipment Overview. |
| `unavailable` | No permission | Can’t be shown: the role has no permission for this widget. |

---

## 5. States and interactions

### List page

| Element | State | Behaviour |
|---|---|---|
| Row | Default | White, 1px Cultured line under it, cursor pointer |
| Row | Hover | All cells Light Smoke `#FBFBFB`; the role name underlines; 120 ms |
| Row | Click (anywhere) | Opens the Manage Widgets drawer for that role |
| Role name | Focus | It is a real `<button>`: 1px `--syn-border-strong` outline, 2px offset |
| "…" | Click / Enter | Opens the menu below, aligned right; ↑ ↓ Home End move, Esc closes and returns focus to "…", Tab closes |
| "…" → Manage widgets | Select | Opens the drawer |
| "…" → Use organization default | Select | Saves **at once** (no dialog, because it can be undone); success toast with **Undo** |
| Search | Typing | Filters by role name and description as you type (no submit); Count follows |
| Search | No match | **Empty state**, see below |
| List | Loading | Five skeleton rows (Cultured bars, avatar 40 × 40) pulsing at 1.2 s; `aria-busy`; Count shows "–". No pulse with `prefers-reduced-motion` |
| List | Load failed | **Error state**, see below; the search stays usable |
| List | Too narrow for the table (≈ 1024–1100 px) | The list scrolls sideways inside itself (`overflow-x: auto`, focusable region); the page never scrolls sideways |

### Manage Widgets drawer

| Element | State | Behaviour |
|---|---|---|
| Drawer | Open | Title `Manage Widgets: <role>`; 1280 px wide (full width on a phone); focus moves into it |
| Key | — | Three cards (white, 1px Cultured, radius 8, 12 padding): dot, state name, live count, meaning |
| Search / Type filter | — | Same as the profile's own Manage Widgets: search by widget name, filter by type with counts |
| State pills | Click or ← → ↑ ↓ | Radio group; arrow keys move **and** choose; the chosen pill is Eerie Black |
| Chevron at row end | Click | Shows or hides that widget's preview |
| Discard / Esc / ✕ | — | Closes without saving; focus returns to what opened it |
| Submit | Nothing changed | Closes, nothing saved, no toast |
| Submit | Success | Closes; success toast "`<role>` saved. Equipment profiles show it the next time they open." with **Undo** |
| Submit | **Failure** | Drawer **stays open with every choice kept**; inline error at the top: "Couldn’t save the changes. Your choices are still here. Check your connection and select Submit again." (`role="alert"`) |

### Toast

Bottom right, 24 px from the edges, max width `100vw − 32px`. It closes by itself after **6 s** or with ✕.

| Case | Tone | Title | Text |
|---|---|---|---|
| Role saved | success | Equipment Overview saved | `<role>` saved. Equipment profiles show it the next time they open. **Undo** |
| Role put back on default | success | Equipment Overview saved | `<role>` uses the organization default now. **Undo** |
| "Use organization default" failed | **error** | Couldn’t change the Overview | `<role>` still has its own Overview. Check your connection and try again. |

**Undo** restores the settings exactly as they were before that save, and the toast closes.

---

## 6. Empty and error states

All list states use the App component `ListState`, built on Figma layout A's empty table (`7966:17423`):

- a 36 px icon in Silver Chalice (Vermilion for an error);
- a Title 4 title in Jet;
- a Body S line in Silver Chalice, max 360 px wide;
- an optional secondary button;
- 20 px (`--syn-space-20`) between items, centred, at least 280 px high, padding 40 / 16.

| State | Icon | Title | Text | Action |
|---|---|---|---|---|
| Search finds no role | `search` | No role matches “`<query>`” | Check the spelling, or search by what the role does. | **Clear search** (empties the field) |
| Organization has no roles | `person` | No roles yet | Every user sees the organization default. Roles are created in User Management; each one then gets its own row here. | **Go to User Management** (link to `#users`). The Organization default row stays above it |
| List failed to load | `warning` (error colour) | Couldn’t load the roles | Check your connection and try again. Nothing you saved is lost. | **Try again** (`refresh-change`); shows the loading state, then the list |
| Drawer search finds no widget | — (profile's own empty) | No widgets match “`<query>`” | Check the spelling, or search all types. | **Clear search** (also resets Type to All) |
| Save failed | `pause-circle` (Syn error notification icon) | Couldn’t save the changes | Your choices are still here. Check your connection and select Submit again. | Submit again |

Empty and loading states are announced politely (`role="status"`); errors are announced at once (`role="alert"`).

---

## 7. Icons and assets

All are in [`assets/`](assets). Syn icons are drawn with `currentColor`, so the colour comes from CSS. In code, use
`<Icon name="…" />` rather than the files.

**Mask icons** (`assets/icons/`). These are drawn through `MaskIcon`, which takes their colour from CSS:

| File | Where | Size |
|---|---|---|
| `organization.svg` | Avatar of the Organization default row | 24 in a 40 × 40 Cultured tile |
| `users.svg` | Avatar of every role row | 24 in a 40 × 40 Cultured tile |
| `equipment-profile.svg` | Settings navigation item | 24 |

**Syn icons used on this page** (`assets/syn-icons/`, exported from the running page):

| Icon | Where |
|---|---|
| `search` | Search fields; "no role matches" state |
| `dotshorizontal` | Row "…" button |
| `edit` | Menu: Manage widgets |
| `undo` | Menu: Use organization default |
| `warning` | List load error |
| `refresh-change` | Try again |
| `person` | No roles yet |
| `close` | Drawer ✕, toast ✕ |
| `up` / `down` | Drawer group collapse; widget preview chevron |
| `check-in-circle` | Success toast |
| `pause-circle` | Error notification (Syn's error icon) |

The state colours are not icons: they are Syn `ColorDot`s (ringed, 16 px) in the colours given in section 3.

Fonts: ABC Favorit Expanded (titles) and Montserrat 400/500/600 (body). Both are loaded by Syn.

---

## 8. Responsive behaviour

| Width | Changes |
|---|---|
| ≥ 1024 px | As specified: Settings navigation on the left, the full table |
| 1024–~1100 px | The table keeps its columns and scrolls sideways inside the list |
| < 1024 px | The Settings navigation becomes a scrolling row of tabs above the content |
| < 768 px | Search goes full width. Drawer rows: the chevron sits next to the widget name, and the three state pills take the full width under it |
| ≤ 640 px | The table becomes one block per role (no header row). Line 1 is the name and description with "…" on the right; line 2 is "Users N"; line 3 is "Show N  Don’t show N  No permission N", each kept whole and wrapping as a unit. Rows run edge to edge, content 16 px in. List side padding is 0 |

The page never scrolls sideways at any width (checked at 375, 1024, 1280 and 1440).

---

## 9. Data and behaviour (prototype → API)

```ts
type Visibility = 'default' | 'optional' | 'unavailable';   // Show | Don't show | No permission
interface Role { id: string; name: string; description: string; users: number }
interface View { layout: WidgetLayout; unavailable: string[] }  // widget order and size, plus ids with no permission
interface OverviewSettings {
  org: View;                          // organization default
  roles: Record<string, View | null>; // null = the role follows the organization default
}
```

- **Counts per row**: the number of widgets in each state for that row's *effective* view (`roles[id] ?? org`).
- **Submit** on a role that follows the default creates the role's own copy, but only if something changed.
- **"Use organization default"** sets `roles[id] = null`.
- The prototype stores settings in `localStorage`. Production calls the API and shows the loading, error and toast
  states above around those requests.
- Changes take effect on equipment profiles the next time they open; there is no live push.

**Routing.** The section is `#equipment-profile`. Older links (`#equipment-profile/<roleId>`,
`#equipment-profile/organization`, `#equipment-profile/widgets`) are replaced with `#equipment-profile`; a role link
also opens that role's drawer.

---

## 10. Edge cases

- **Long role name or description**: they wrap inside the Role column, which keeps a 220 px minimum. Do not
  truncate: the description explains the role.
- **Many roles**: the list grows and the page scrolls vertically; the footer follows the list. There is no paging in
  the design, so for a very large number of roles agree paging or virtualisation with design.
- **Count 0** is shown as `0`, never hidden.
- **Longer translations** (German): the header labels do not wrap (`nowrap`), and the table scrolls sideways
  before it breaks.
- **Slow connection**: show the skeleton only after about 300 ms, so a fast response does not flash. While Submit
  is pending, show the button's `loading` state (Syn `Button loading`) and block a second click.

---

## 11. Accessibility

- The page title is an `<h1>`. The table has a visually hidden caption "Equipment Overview of each role", and
  `th scope="col"`; the Actions column header is visually hidden.
- The list is a focusable `role="region"` named "Overviews by role", so it can be scrolled sideways with the
  keyboard.
- Focus order: Settings nav → search → (list region) → for each row the role name button, then "…" → footer.
- The row click is a convenience; the name button and "…" give keyboard users the same actions.
- The state pills are a `radiogroup`, labelled by the widget name; the chosen pill has `aria-checked="true"`
  and `tabindex=0`.
- The menu is `role="menu"` with `menuitem`s, `aria-haspopup`, `aria-expanded` and `aria-controls`.
- State is never shown by colour alone: every dot has its word next to it.
- Live regions: empty and loading use `status`; errors use `alert`; toasts are Syn `Notification`s
  (`status` or `alert`).
- Reduced motion: the skeleton pulse stops.
