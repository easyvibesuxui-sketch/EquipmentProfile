# SAM front end (monorepo)

SAM screens built with the [Syn design system](https://github.com/easyvibesuxui-sketch/Syn-Design-System), as npm
workspaces in one repository.

| Path | What | Live |
|---|---|---|
| `apps/equipment-profile` | Equipment Profile ([README](apps/equipment-profile/README.md)) | https://easyvibesuxui-sketch.github.io/EquipmentProfile/ |
| `apps/add-equipment` | Add Equipment flow ([README](apps/add-equipment/README.md)) | https://easyvibesuxui-sketch.github.io/EquipmentProfile/add-equipment/ |
| `apps/administration` | Administration (Settings → Equipment Profile) | https://easyvibesuxui-sketch.github.io/EquipmentProfile/administration/ |
| `apps/permission-structure` | Super admin: Permission Structure ([README](apps/permission-structure/README.md)) | https://easyvibesuxui-sketch.github.io/EquipmentProfile/permission-structure/ |
| `packages/sam-shared` | `@sam/shared`: the app shell (side bar, top bar), form fields, drawers, the equipment fields and editors both apps use, demo data | |
| `vendor/syn-design-system` | Syn, a git submodule, imported from source (`@syn/design-system`, its images as `@syn/assets/…`) | |

Anything that belongs to the design system itself (a component, token or global style) goes to Syn, not to
`@sam/shared`; see `CLAUDE.md`.

## Work on it

```bash
git submodule update --init
npm install
npm run dev:profile      # Equipment Profile on :5173
npm run dev:add          # Add Equipment on :5174
npm run dev:admin        # Administration on :5175
npm run dev:perm         # Permission Structure on :5176
npm run typecheck        # every workspace
npm run build:site       # every app into site/ (what GitHub Pages serves)
```

`npm run build:single -w <app>` builds one app as a single HTML file (the review artifacts); there, links between the
apps go to the live site (`.env.single`).
