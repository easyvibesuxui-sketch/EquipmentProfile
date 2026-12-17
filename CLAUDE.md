# EquipmentProfile — working rules

## Syn design system (vendor/syn-design-system)

- Do not change, commit to or push the Syn repository (`vendor/syn-design-system`) without the owner's explicit
  go-ahead in the conversation. Changes made for this project stay in this project until the owner says otherwise.
- When a change looks like it belongs in Syn (a component, token or global style), build it in this app instead
  (e.g. an app component under `src/shared/` or a scoped override stylesheet) and say that it could move to Syn
  later; or ask first.
- Never open a pull request, merge, or move the submodule pointer of Syn without being asked.
- Syn's `main` and default branch are never touched from here.

## Administration pages: two general layouts

Every Administration (Settings) page uses one of two general layouts from the Figma file
`uNTCaDLpRs00HJFMOWXxP6` ("Settings templates"):

- **A** (node `7966:17387`): for a page with no card above its list (no view switcher, no summary card). The label or
  tab row (44px, 1px Cultured line under it), the toolbar (search 280 × 36, 8/16 padding, Cultured line), the header
  row (40px, labels 12px Regular in Eerie Black, 24px into each column), the rows and the Count footer (48px, 8px in,
  14px Medium Silver Chalice, shadow up, bottom-right corner 12px) all sit straight on the white content.
  In code: `ad-section ad-section--a`.
- **B** (node `7966:19001`): for a page with a card above the list (e.g. a view switcher). Under the tab row the page
  is a Cultured frame, 12px in, with a 2px white border and a 12px bottom-right corner, holding white cards 16px apart.
  In code: `ad-section ad-section--b`.

Choose by the page's content: when a top card is removed or added, the page moves to the other layout. With no tabs,
the tab row carries the page label instead. Settings → Equipment Profile uses A.
