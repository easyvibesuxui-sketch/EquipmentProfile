# Werkstatt + Equipment Profile monorepo: სესიის შეჯამება

ეს ფაილი იმ აგენტისთვისაა, ვინც ამ სამუშაოს გააგრძელებს და წინა ჩატს ვერ ხედავს.
მდგომარეობა: 2026-12-03, ბრენჩი `claude/werkstatt-monorepo`, ბოლო კოდის კომიტი `7e8762c`.

---

## 1. მიზანი

- **რას ვაკეთებდით.** მფლობელის Figma დიზაინების (ფაილი `SAM (Design)`, key `Y9mIWBhREjY2aJotdjw3YQ`) აწყობას React-ში, მფლობელის **Syn design system**-ით.
  მთავარი ეკრანია **Werkstatt**: სახელოსნოს Kanban დაფა თიქეთებით, List view, თიქეთის drawer, ფილტრები, არქივი და ზარის ნოტიფიკაციები.
- **რატომ.** კლიკებადი პროტოტიპი, რომელიც ზუსტად მიჰყვება Figma-ს და Syn-ის კომპონენტებს.
  მფლობელი მას ათვალიერებს გაზიარებულ ლინკზე და კომენტარებით ასწორებს.
- **სტრუქტურა.** მფლობელმა ითხოვა ცალკე ბრენჩი და მონორეპო (`apps/` + `packages/`).
  ძველი Equipment Profile-ის ბრენჩი (`claude/optimistic-hypatia-q7dynp`) **ხელუხლებლად** უნდა დარჩეს.
- **გაზიარება.** ერთი ლინკი, რომელშიც აპებს შორის ნავიგაცია გადაბმულია.
  პრივატული artifact: https://claude.ai/artifact/AqMM1Bwnsow8YWTkPWDVz3 (ბოლო ვერსია 11). მფლობელი მასზე კომენტარებს ტოვებს.

## 2. რა გაკეთდა

### აპები და პაკეტები

| ადგილი | რა არის |
|---|---|
| `apps/equipment-profile` | ტექნიკის პროფილი (Overview, Specifications, Telemetry, Upkeep, widgets). ძირითადად ადრეული სამუშაოა, ამ სესიაში მხოლოდ მცირე CSS შესწორება (`Upkeep.css`, phone switcher) |
| `apps/werkstatt` | Kanban დაფა და თიქეთები: ამ სესიის მთავარი სამუშაო |
| `apps/preview` | ერთფაილიანი build (`vite-plugin-singlefile`): ორივე აპი hash route-ებით `#profile`, `#werkstatt`, `#werkstatt-empty`. ეს ფაილი ქვეყნდება artifact-ად |
| `packages/shared` (`@sam/shared`) | საერთო ნაწილები. `AppShell` (sidebar/topbar), `NotificationsBell` + `notifications.ts` store, `ActionMenu`, `forms.tsx` (DateField, ცალკე გამოტანილი `Calendar`, FileRow, UploadField), `DateRangePicker`, `MaskIcon`, `links.ts` (აპებს შორის ლინკები) |
| `vendor/syn-design-system` | Syn, git submodule |

### Werkstatt-ის ფაილები (`apps/werkstatt/src/`)

**`data/werkstatt.ts`**: mock მონაცემები და ტიპები.
- `Task`, `Column`, `Board`, `ArchivedItem`.
- `tagCatalog` / `tagColor`, `people` (6 ადამიანი).
- `blankTask(id, ticket, column)`, `initialArchive`.
- `dueState` (`today | soon | later | overdue | took`), `cardDate`, `dottedDateTime`.

**`werkstatt/WerkstattPage.tsx`**: გვერდის მდგომარეობა.
- დაფის არჩევა: `t.board ?? 'bremen'` და `onBoard` helper.
- Board და List view, ფილტრები, Sort: შექმნის თარიღით ან Due-თი.
- drag-and-drop სვეტებს შორის.
- არქივი: `archiveTask`, `restore`, `deleteArchived`, `openArchived`.
- შექმნა: `addTask(column?)`, `submitTask`. submit-ზე ჩნდება toast და ემატება ნოტიფიკაცია.
- Drawer-ის რეჟიმები: `edit` / `create` / `archived` (archived მხოლოდ საკითხავია).

**`werkstatt/TaskCard.tsx`**: ბარათი.
- assignee და collaborators ერთმანეთზე გადაფენილი წრეებით.
- "Nothing Assigned" ტექნიკისთვის.
- dublecheck/DoneCheck, თეგები bookmark-ებად.
- `ConditionChip` და `PriorityChip`; Destroyed = stop-in-circle გლიფი.

**`werkstatt/TaskDrawer.tsx` + `TaskDrawer.css`**: თიქეთის drawer.
- **Header**, მარცხნიდან:
  - Status MenuButton: ფერადი წერტილები და ოფცია "Archived". მფლობელმა აირჩია "სათაურის მარცხენა კუთხე";
  - `CompleteToggle` (Mark complete; ტელეფონზე ჩანს მხოლოდ მრგვალი ყუთი, label sr-only);
  - ticket id.
- **Header-ის მარჯვენა მხარე**: share და "More actions":
  - Archive ან Restore;
  - Duplicate;
  - Move (`MovePanel`: Board / Column / Status select-ები);
  - Delete.
- სათაური და ველები, Checklist, create-რეჟიმში ცარიელი სექციები.

**`werkstatt/TicketFields.tsx`**: რედაქტირებადი ველები.
- `InPlace`: სახელი და აღწერა ადგილზე რედაქტირდება.
- `Pick`: MenuButton-ზე დაფუძნებული არჩევა; hover-ზე ჩნდება X გასასუფთავებლად.
- Condition (გლიფებით), Priority (Low→Blocker), Insurance (radio: Yes / No / Don’t know).
- `DuePick`: კალენდარი პირდაპირ იხსნება.
- `usePanel()` hook: პატარა ბარათი, რომელიც გარეთ დაჭერაზე ან Escape-ზე იკეტება.
  - `AssigneePick`: ლურჯი თეგი ხსნის Syn Select-ს "Choose" (Figma 1024:12998). X ლურჯ თეგზე თეთრია (`.td-pick--on-color`).
  - `TagAdd`: "Add" ხსნის იმავე "Choose" select-ს, მასში მხოლოდ ჯერ არდამატებული თეგებია.
- Collaborators: MenuButton (adduser ხატულა).

**`werkstatt/TicketChecklist.tsx`**: checklist (Figma 13018:12956 და 13018:12992).
- თეთრი რიგები, hover-ზე Eerie Black ჩარჩო.
- რედაქტირება:
  - ტექსტზე დაჭერა რედაქტირებას ხსნის;
  - Enter ან blur ინახავს, Escape აუქმებს, ცარიელი რიგი იშლება;
  - Enter checkbox-ზე რედაქტირებას ხსნის, Space მონიშნავს.
- Add New ამატებს ახალ რიგს უკვე რედაქტირების რეჟიმში.
- "..." მენიუ: Duplicate / Delete.
- ProgressBar ზემოთ, ცარიელ სიაში "No List added".

**დანარჩენი ფაილები:**
- `werkstatt/ListView.tsx`: ჯგუფი თითო სტატუსზე (ჩაკეცვადი, "..."-ში Add task). ცხრილი, ცარიელი "Nothing yet". ბოლოს Archived ჯგუფი (Figma 7877:29034).
- `werkstatt/ArchivePanel.tsx`: არქივის პანელი (Open / Restore / Delete, tooltip-ები მარცხნივ).
- `werkstatt/FiltersDialog.tsx`: ფილტრების დიალოგი.
- `werkstatt/MenuButton.tsx`: dropdown მენიუ. `MenuChoice {value, label, icon?, tone?, dot?}`, props `check`, `radio`, `align`.

### Syn-ში გაკეთებული (მფლობელის ნებართვით)

- Syn ბრენჩი `claude/segmented-hug-track`, ორი კომიტი:
  - `9a199a1`: Segmented `width: fit-content`;
  - `cd65dd8`: Table `position: relative`, რომ ვიზუალურად დამალულმა caption-მა ტელეფონზე გვერდი არ გააფართოოს.
- submodule pointer გადაყვანილია `cd65dd8`-ზე (მფლობელმა თქვა: "კი, გადაიყვანე submodule ახალ კომიტზე").
- Syn-ის `main`-ზე არაფერი გაკეთებულა, PR არ გახსნილა.

## 3. გადაწყვეტილებები და მიზეზები

- **მონორეპო, npm workspaces.** მფლობელის მოთხოვნაა. საერთო shell და ნოტიფიკაციები ორივე აპს სჭირდება, ამიტომ ისინი `packages/shared`-შია.
- **Syn-ისნაირი ახალი ნაწილები აპშია და არა Syn-ში.** ეს `CLAUDE.md`-ის წესია (`MenuButton`, `usePanel`, `TicketChecklist`, ბელის პანელი). ყველა მათგანი მომავალში შეიძლება Syn-ში გადავიდეს, მაგრამ მხოლოდ მფლობელის თანხმობით.
- **Figma-ს assets-ის ჩამოტვირთვა შეუძლებელია.** `figma.com` proxy-ით დაბლოკილია და მფლობელმა host-ის დამატება უარყო. ამიტომ ვიყენებთ Syn-ის ხატულებს და Syn playground-ის ფოტოებს. Figma-ს ეკრანის სურათების ნახვა MCP-ით მუშაობს (`get_screenshot`).
- **Preview ერთ ფაილად.** artifact ერთ HTML-ს იღებს. აპებს შორის ლინკები `apps/preview/.env`-ის hash-ებითაა (`VITE_PROFILE_URL="#profile"`).
  - მნიშვნელობები ბრჭყალებშია, რადგან `#` `.env`-ში კომენტარად ითვლება.
  - ეს ფაილი საიდუმლოს არ შეიცავს.
- **Status drawer-ის header-ის მარცხენა კუთხეშია.** ეს მფლობელმა აირჩია.
- **Checklist-ში დაჭერის მდებარეობას ვამოწმებთ.** Syn-ის checkbox-ის input მთელ რიგს ფარავს, ამიტომ label-ზე დაჭერა არ დაიჭირება. ვადარებთ `clientX`-ს და `.syn-choice__box`-ის მარჯვენა კიდეს: ყუთზე დაჭერა მონიშნავს, ტექსტზე დაჭერა რედაქტირებას ხსნის.
- **Escape picker-ში იყენებს `stopPropagation` + `preventDefault`-ს.** სხვაგვარად Escape native `<dialog>`-ს (მთელ drawer-ს) ხურავდა.
- **შესრულებული ბარათების გამჭვირვალობა მოხსნილია.** მფლობელის კომენტარით.

## 4. ტექნიკური დეტალები

### რეპო, ბრენჩები, სტეკი

- **რეპო:** `easyvibesuxui-sketch/EquipmentProfile` (GitHub).
- **სამუშაო ბრენჩი:** `claude/werkstatt-monorepo`, დაპუშულია. ძველი ბრენჩი `claude/optimistic-hypatia-q7dynp` არ შეიცვალოს.
- **Syn submodule:** `vendor/syn-design-system` (`easyvibesuxui-sketch/Syn-Design-System`). alias-ები გაწერილია `vite.shared.ts`-სა და `tsconfig.base.json`-ში, import: `@syn/design-system`.
- **სტეკი:** React 18, Vite 5.4, TypeScript 5.6, npm workspaces, Playwright (შემოწმებისთვის).
- **Backend/API არ არის.** ყველაფერი mock-ია (`data/werkstatt.ts`, `notifications.ts`). ნოტიფიკაციების store: `useSyncExternalStore`, `notifications.add(...)`.

### ბრძანებები

```bash
git submodule update --init
```

```bash
npm install
```

```bash
npm run dev:werkstatt
```

```bash
npm run dev:profile
```

```bash
npm run typecheck && npm run build
```

- `dev:werkstatt` გაეშვება პორტზე 5174, `dev:profile` პორტზე 5173.
- preview: `npm run build -w @sam/preview`. შედეგი იქნება `apps/preview/dist-single/index.html`.

### Artifact-ის workflow

- გამოაქვეყნე იგივე ფაილი `apps/preview/dist-single/index.html`. სხვა სესიიდან `url`-ით, რომ ლინკი არ შეიცვალოს: https://claude.ai/artifact/AqMM1Bwnsow8YWTkPWDVz3
- კომენტარებს კითხულობ, პასუხობ და ხურავ `ArtifactComments`-ით (read / reply / resolve). მფლობელს პასუხი ქართულად.
- ტიპური ციკლი: შესწორება → typecheck/build → Playwright შემოწმება → commit + push → publish → reply + resolve.

### მონაცემების სტრუქტურა (მოკლედ)

```ts
type Priority = 'blocker' | 'high' | 'medium' | 'low';
type Condition = 'can-work' | 'cant-work' | 'destroyed';
type Insurance = 'yes' | 'no' | 'not-relevant';
interface Column { id; label; color; done? }            // done: აქ ჩაგდებული თიქეთი შესრულებულია
interface Task { id; title; ticket; column; done; equipment?; due?; tookDays?; location?; insurance?;
  hours?; priority?; condition?; tags?: string[]; collaborators?: string[]; description?; board?;
  assignee?: string /* initials */; attachments; comments; createdBy; createdAt; resourceTotal? }
interface Board { id; name; columns: Column[] }
interface ArchivedItem { task: Task; by: string; at: string }
interface SamNotification { id; verb; title; subtitle?; board?; ticket?; transporter?; by; at; read }
// TicketChecklist: CheckItem { id; text; done; due?; people?: [name, color][] } (კომპონენტის ლოკალური state)
```

### მნიშვნელოვანი წესები (`CLAUDE.md` და სესიის წესები)

- Syn-ში ცვლილება, commit ან push მხოლოდ მფლობელის აშკარა თანხმობით. PR, merge და submodule pointer-ის გადატანა მხოლოდ მოთხოვნით. Syn-ის `main`-ს არ ეხები.
- PR-ს არ ხსნი, სანამ მომხმარებელი არ ითხოვს.
- Commit-ის ბოლოს attribution სტრიქონები (Co-Authored-By / Claude-Session), ისე როგორც სისტემა მიუთითებს. მოდელის სახელი კოდში ან კომენტარებში არ იწერება.
- ფერები და ზომები მხოლოდ Syn-ის token-ებით (`--syn-*`), hex არ გამოიყენება.

## 5. რა დარჩა და ცნობილი პრობლემები

- **ღია კითხვა მფლობელთან (Insurance).** მენიუში წერია "Don’t know", ბარათზე კი "Not relevant" (`Insurance = 'not-relevant'`). მფლობელმა უნდა თქვას, რომელი წარწერა დარჩეს ორივე ადგილას. artifact-ის thread `2d243ede-b910-43ba-aba6-bbf97551ec9d` ღიაა პასუხამდე.
- **ახალი კომენტარები.** მიჰყევი `ArtifactComments` read-ს; თითოეული შეასწორე, უპასუხე და დახურე.
- **Checklist-ის footer.** "Assignee" და "Due Date" თეგები ჯერ მხოლოდ საჩვენებელია (არ რედაქტირდება). Checklist-ის მონაცემი მხოლოდ კომპონენტის state-შია და Task-ში არ ინახება.
- **ყველა ცვლილება მეხსიერებაშია.** გვერდის განახლებაზე ქრება, რადგან backend არ არის.
- **Figma assets.** ჩამოტვირთვა ვერ ხერხდება (იხ. ზემოთ). თუ ზუსტი სურათები გახდება საჭირო, მფლობელმა უნდა დაუშვას `figma.com` host.
- **Syn-ის დახვეწა.** შესაძლებელია `MenuButton`, `usePanel` + Select-ბარათი და checklist-ის ქცევის Syn-ში გადატანა, მაგრამ მხოლოდ მფლობელის თანხმობით.
- **Build warning.** chunk-ის ზომის გაფრთხილება (>500 kB) არ არის შეცდომა.

## 6. ტერმინები და ბიზნეს-ლოგიკა

- **SAM.** მფლობელის პროდუქტის/დიზაინის სახელი (Figma ფაილი "SAM (Design)"). ტექნიკის (სამშენებლო მანქანების) მართვის პლატფორმაა. ამ რეპოს ფრონტენდები მისი ნაწილია.
- **Equipment Profile.** ერთი ტექნიკის ერთეულის გვერდი: overview widget-ები, სპეციფიკაციები, ტელემეტრია (tracker, dashcam, gauge-ები), Upkeep (მომსახურება).
- **Werkstatt** (გერმ. "სახელოსნო"). სარემონტო თიქეთების Kanban დაფა. დაფები ლოკაციების მიხედვითაა (მაგ. Bremen Board). სვეტები სტატუსებია; `done: true` სვეტში ჩაგდებული თიქეთი შესრულებულად ითვლება.
- **Ticket.** სარემონტო ამოცანა, id-ით მაგ. `DR-12457`. ველები:
  - Equipment;
  - Condition: Can work / Can't work / Destroyed;
  - Priority: Low / Medium / High / Blocker;
  - Insurance case;
  - Due date;
  - Assignee და Collaborators;
  - Tags;
  - Checklist;
  - Resources (`resourceTotal`, Eur).
- **Due-ს მდგომარეობა.** today / soon / later / overdue. შესრულებულზე ჩანს "took N days".
- **Archive.** თიქეთი არქივში გადადის (ვინ და როდის), იხსნება მხოლოდ წასაკითხად, შეიძლება აღდგეს (Restore) ან წაიშალოს.
- **Notifications (ზარი).** Updated / Deleted / Edited / Added / Technical inspection Created და სხვა. წაუკითხავი მონიშნულია. Werkstatt-ში ახალი თიქეთი ნოტიფიკაციას ამატებს.
- **RAM, Charging Rules.** ამ სესიაში არ განხილულა და კოდში არ გამოიყენება. მათი მნიშვნელობა მფლობელთან დააზუსტე.
