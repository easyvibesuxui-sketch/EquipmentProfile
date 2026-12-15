# EquipmentProfile — working rules

## Syn design system (vendor/syn-design-system)

- Do not change, commit to or push the Syn repository (`vendor/syn-design-system`) without the owner's explicit
  go-ahead in the conversation. Changes made for this project stay in this project until the owner says otherwise.
- When a change looks like it belongs in Syn (a component, token or global style), build it in this app instead
  (e.g. an app component under `src/shared/` or a scoped override stylesheet) and say that it could move to Syn
  later; or ask first.
- Never open a pull request, merge, or move the submodule pointer of Syn without being asked.
- Syn's `main` and default branch are never touched from here.

## Design rules from the owner

- Permission Structure (`apps/permission-structure`) and admin list pages like it: a click on an item opening a
  drawer is the main flow. Rows carry no extra words (no "New" badges, no hints); details live in the drawer.
- Moving items is by drag (the handle, with arrow keys on it), not Move… menus.
- Permission keys are shown as keys (key icon + key), not as invented names, wherever a key is chosen.
