# Add Equipment (SAM)

Adding a piece of equipment in six steps, then an overview and Save. Layout and UX from the RAM Figma
[Add Equipment](https://www.figma.com/design/9ae7MptHeaaaC1wdeq3jGo/RAM--Copy-?node-id=8369-53897) (page label with
Preview and close, step tabs, fields in three columns with a caption above, the listing preview, the bottom bar); the
steps and fields from today's SAM screens; components from Syn and `@sam/shared`.

1. **General machine information**: asset type*, manufacturer, model, production year and month (each of the first
   three may be "Information is unknown"), listing title* (manufacturer and model until edited), subtitle, category*,
   and the listing preview (the profile photo once there is one, else Syn's default equipment image).
2. **Specific machine information**: inventory No.*, UEID / TOID, serial number, number plate; BGL year and number,
   which load the BGL specifications (the shared BGL editor).
3. **Technical specifications**: the Equipment Profile's editor (weight in Kg / Ton, length, width, height, parameters,
   LECTURA), then the technical descriptions (EN, DE) and other documents with Syn's file-format icons.
4. **Tracking information**: tracker, IMEI, TAG ID, installation images.
5. **Equipment images**: profile photo (one), equipment, type plate, QR code and other images.
6. **Company information**: responsible person, assigning, warehouse, cost center.

Next checks the step's required fields (*) and points to the first missing one; tabs go back to any step reached.
Submit (last step) or Preview opens the **Overview**: a card per step, "Not indicated" where empty, a pencil back to the
step. Save adds the equipment (demo: no API yet), then offers to open the Equipment Profile or add another. Close and
Discard go back to the profile and ask first when something was entered.

Pictures and files stay in the browser (object URLs) until there is an API. Demo options are in `src/data/options.ts`.

The step tabs (`ae-steps`) and the picture upload (`ImageUpload`) are built here; they could move to Syn later.
