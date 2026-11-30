# EquipmentProfile — working rules

## Syn design system (vendor/syn-design-system)

- Do not change, commit to or push the Syn repository (`vendor/syn-design-system`) without the owner's explicit
  go-ahead in the conversation. Changes made for this project stay in this project until the owner says otherwise.
- When a change looks like it belongs in Syn (a component, token or global style), build it in this app instead
  (e.g. an app component under `src/shared/` or a scoped override stylesheet) and say that it could move to Syn
  later; or ask first.
- Never open a pull request, merge, or move the submodule pointer of Syn without being asked.
- Syn's `main` and default branch are never touched from here.

## Design rules (owner's)

- Card background icon: a summary card may carry one decorative line icon in its background. It sits in the middle
  of the card, across and down (about 64px in an 80px card), in Cultured (#F1F1F1), whole (never cropped) and not
  rotated; the card's content sits above it and screen readers skip it. Use Syn `Card`'s `art` prop (an icon name or
  an SVG, e.g. from `src/shared/CardArt.tsx`); do not place it by hand.
