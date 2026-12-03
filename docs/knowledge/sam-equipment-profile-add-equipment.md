# SAM: Equipment Profile და Add Equipment (სესიის შეჯამება)

ეს ფაილი AI აგენტისთვისაა, რომელიც სამუშაოს გააგრძელებს და წინა ჩატს ვერ ხედავს. ბოლოს განახლდა 2026-12-03-ს.
მფლობელს (დიზაინერს) მივმართავთ **ქართულად**. კოდი, კომიტები და კომენტარები **ინგლისურადაა**.

---

## 1. მიზანი

- SAM-ის (syniotec-ის აღჭურვილობის მართვის პროდუქტი) ეკრანები იწყობა React-ზე, მფლობელის საკუთარი **Syn design system**-ით, Figma-ს დიზაინების მიხედვით.
- სესიაში ორი დიდი ნაწილი გაკეთდა:
  1. **Equipment Profile**: Overview (ვიჯეტები, Edit mode, Manage Widgets), Specifications, Upkeep, Telemetry ტაბები და მრავალი drawer. ბოლოს ვიჯეტების პრევიუებად Lottie ანიმაციები დაემატა.
  2. **Add Equipment**: ახალი ფლოუ ექვსი ნაბიჯით, Overview-თი და Save-ით. აწყობილია **მონორეპოს პრინციპით** (npm workspaces): ორივე აპი საერთო კოდს (`@sam/shared`) და Syn-ს იზიარებს.
- ბოლო ნაბიჯი: Add Equipment-ის მთელი ფლოუ Figma-შიც გადავიდა (SAM Design ფაილი, Syn-ის ბიბლიოთეკის კომპონენტებით).
- მიზეზი: ინტერაქტიული პროტოტიპი, რომელსაც მფლობელი არტიფაქტის კომენტარებით ამოწმებს. ის მომავალში SAM-ის რეალური front-end-ის საფუძველი გახდება.

## 2. რა გაკეთდა

### რეპოს სტრუქტურა (`easyvibesuxui-sketch/EquipmentProfile`)

```
apps/equipment-profile/      Equipment Profile (Vite + React + TS)
  src/overview/              Overview ვიჯეტები, charts.tsx (Operating hours, KW chooser, range picker), drawer-ები
  src/specifications/        SpecificationsTab, InfoDrawers.tsx (Equipment Details, Machine info, Calculation), SpecDrawers.tsx (BGL, Tech specs)
  src/upkeep/                Upkeep ტაბი (Technical inspection, Maintenance ცხრილები, drawer-ები)
  src/telemetry/             Telemetry ტაბი, dashcam
  src/profile/               ProfileHeader, TrackerDrawer
  src/widgets/               Edit mode, layout.ts (12 სვეტი), registry.tsx, ManageWidgetsDrawer, previews/*.json (Lottie)
  scripts/make-widget-lotties.mjs   ქმნის ყველა Lottie JSON-ს (npm run lotties -w @sam/equipment-profile)
  .env.single                ერთფაილიანი ბილდისთვის: Create-ის ლინკი ცოცხალ საიტზე
apps/add-equipment/          Add Equipment ფლოუ
  src/flow/model.ts          მონაცემების მოდელი, ნაბიჯები, ვალიდაცია
  src/flow/AddEquipment.tsx  გვერდი: ტაბები, Back/Next, Overview, Saved, Discard-ის დიალოგი
  src/flow/Overview.tsx      Overview-ს ექვსი ბარათი
  src/flow/ImageUpload.tsx   სურათების ჯგუფი (Upload, რაოდენობა, ფილები ურნით)
  src/steps/Steps.tsx        ექვსი ნაბიჯის კომპონენტი
  src/data/options.ts        dropdown-ების სანიმუშო ვარიანტები (Cost center-ის ჩათვლით)
  .env.single                ერთფაილიანი ბილდისთვის: პროფილის ლინკი ცოცხალ საიტზე
packages/sam-shared/         @sam/shared — ორივე აპის საერთო კოდი
  src/layout/AppShell.tsx    გვერდითა მენიუ + ზედა ბარი (prop-ები: module, current, onCreate)
  src/forms/                 forms.tsx (FormSection, ChoiceSwitch, DateField, FileRow, UploadField, fileIconFor, fileSizeText),
                             PanelDrawer, DateRangePicker, FlowActions.tsx (FlowTextAction, LongArrow)
  src/equipment/             fields.tsx (Captioned, YearField, NumberField, BglSpecList, ListingPreview), TechSpecsEditor, BglEditor, data.ts
  src/styles/base.css        საერთო :root მუდმივები, ep-tip-end, ep-req (წითელი ასტერისკი)
vendor/syn-design-system/    Syn, git submodule (მისი წყარო import-დება პირდაპირ)
scripts/build-site.mjs       ორივე აპი site/-ში: / = პროფილი, /add-equipment/ = ფლოუ
vite.shared.ts               საერთო alias-ები: @syn/design-system, @sam/shared, @syn/assets
tsconfig.base.json
```

### Add Equipment-ის ნაბიჯები

1. **General machine information**:
   - ველები: Asset type*, Manufacturer, Model, Production year, Month.
   - Manufacturer-ს, Model-ს და წელს აქვს "Information is unknown" მონიშვნა; მისი მნიშვნელობა `null`-ია.
   - Listing title* თავიდან Manufacturer-სა და Model-ს მიჰყვება (`systemTitle`), სანამ იუზერი თვითონ არ შეცვლის.
   - შემდეგ Subtitle და Category*.
   - ქვემოთ ListingPreview: Syn-ის default equipment სურათი, ან Profile photo, თუ ატვირთულია.
2. **Specific**:
   - Inventory No.*, UEID/TOID, Serial number, Number plate.
   - BGL: წელი (2020/2015/2010) და BGL Number. ორივეს შეყვანის შემდეგ, 400ms-ში, BGL Specifications იტვირთება (სანიმუშო lookup, 50 ხაზი).
3. **Technical**:
   - TechSpecsEditor (Kg/Ton, Length/Width/Height, პარამეტრები, LECTURA sync).
   - Technical description EN/DE (PDF) და Other documents (ბევრი ფაილი, Syn-ის file-format აიქონებით).
4. **Tracking**: Tracker, IMEI, TAG ID, Installation images.
5. **Images**: Profile photo (ერთი), Equipment, Type plate, QR code, Other.
6. **Company**: Responsible person, Assigning, Warehouse, **Cost center**. ბოლო ნაბიჯზე ღილაკი "Submit" წერია.

ფლოუს მთლიანი ქცევა:
- **Overview**: თითო ნაბიჯზე ერთი ბარათი, ცარიელ ველებზე "Not indicated". ფანქარი შესაბამის ნაბიჯზე აბრუნებს.
- **Preview**: ზედა მარჯვენა ღილაკით Overview ნებისმიერ დროს იხსნება.
- **Save**: ამოწმებს ყველა ნაბიჯს. თუ რამე აკლია, აჩვენებს შეცდომის Notification-ს.
- **Saved**: "Open equipment profile" ან "Add another equipment".
- **Close/Discard**: გადადის პროფილზე. თუ რამე უკვე შეყვანილია, ჯერ Dialog-ით ეკითხება.

### Equipment Profile (ძირითადი, ადრინდელი სესიიდან)

- Overview-ს ვიჯეტები 12 სვეტზე იწყობა: მწკრივი 213px, დაშორება 24px.
- Edit mode: გადაადგილება, ზომის ცვლა, Min Size. Manage Widgets drawer-ში თითო ვიჯეტს Lottie პრევიუ აქვს.
- Lottie პრევიუები:
  - ნეიტრალურია და ყველა იუზერისთვის ერთნაირი (რეალური მონაცემი არ ჩანს).
  - კუთხეები 4px-ია.
  - გამოყენებულია Syn-ის default images და file icons.
  - Telemetry-ის დევაისი outline-ით არის დახატული.
- Specifications ტაბის ბარათები edit drawer-ებს ხსნის.
- Upkeep, Telemetry და Dashcam ტაბებიც აწყობილია.
- ზედა ბარის **Create** ღილაკი Add Equipment-ს ხსნის.

### Figma

- SAM Design ფაილი, "Equipment Profile" გვერდი (`Y9mIWBhREjY2aJotdjw3YQ`, page node `8874:32508`).
- ქვემოთ, "Tacho"-ს შემდეგ, არის სექცია **"Add Equipment"** (სათაური: y≈54400). მასში 8 ეკრანია (y=55500), ეკრანებს შორის 2100px:
  - `18234:11726` 1 General
  - `18235:12151` 2 Specific
  - `18236:12566` 3 Technical
  - `18236:12954` 4 Tracking
  - `18237:13369` 5 Images (1420px სიმაღლის)
  - `18237:13546` 6 Company
  - `18238:14044` 7 Overview
  - `18238:14281` 8 Saved
- ლოკალური კომპონენტები დაფაზე "Add Equipment components" (`18233:11645`):
  - AE / Step tab (Current, Done, Upcoming)
  - AE / Field caption
  - AE / Overview row
  - AE / Image tile
  - AE / BGL line
  - AE / Unit switch
- ბიბლიოთეკა: "Design system library (Copy)" (Syn). გამოყენებულია:
  - Dropdown
  - input small size
  - Checkbox 20 px, radio group 20 px
  - Drag and drop
  - Buttons large (არ არის გამოქვეყნებული, ამიტომ კლონირდება ფაილში არსებული instance-დან `14982:67694`)
  - Smallest Button, Helper buttons
  - Side bar
  - Top Navigation (ლოკალური `349:9272`)
  - File formats
  - Notification Inline
  - Track pic frame/No image Equipment

### ცოცხალი საიტი და არტიფაქტები

- GitHub Pages (`gh-pages` ბრენჩი, საჯაროა):
  - https://easyvibesuxui-sketch.github.io/EquipmentProfile/ (პროფილი)
  - https://easyvibesuxui-sketch.github.io/EquipmentProfile/add-equipment/ (ფლოუ)
- claude.ai არტიფაქტები (პირადია):
  - პროფილი: https://claude.ai/artifact/6J4fhQUAMTe44ZWHnpz4tu (v86)
  - Add Equipment: https://claude.ai/artifact/GBhhopdLnxLtGj3Bgod1kB (v5; კომენტარების მისამართი `claude.ai/code/artifact/7af79a21-…`)
  - ორივე ერთფაილიანი ბილდია (`npm run build:single -w <app>`).
  - მფლობელი კომენტარებს ამ არტიფაქტებზე ტოვებს. პასუხი იწერება ტრედში, ქართულად. ტრედს თვითონ არ ვხურავთ (resolve არ ვაკეთებთ).

## 3. გადაწყვეტილებები და მიზეზები

- **მონორეპო = npm workspaces იმავე რეპოში** (მფლობელმა აირჩია): `apps/*` და `packages/*`.
  - Syn ისევ submodule-ია.
  - საერთო კოდი `@sam/shared`-შია: shell, ფორმები, აღჭურვილობის ველები და რედაქტორები.
  - პროფილის drawer-ები ახლა იმავე რედაქტორებს იყენებს, რასაც Add Equipment-ი.
- **Syn-ს ნებართვის გარეშე არ ვეხებით** (CLAUDE.md და მფლობელის პირდაპირი თხოვნა).
  - რაც Syn-ს ეკუთვნის, ჯერ აპში ან `@sam/shared`-ში იწყობა. მაგალითები: KW chooser, range picker, step tabs, ImageUpload, FlowTextAction. მფლობელს ვეუბნებით, რომ მოგვიანებით Syn-ში შეიძლება გადავიდეს.
  - default images და file icons Syn-ში უკვე იყო (`vendor/syn-design-system/assets/`), ამიტომ Syn-ში ცვლილება არ დაჭირდა.
- **პრიორიტეტი:** Syn library და სხვა პროექტები (პროფილი) > Figma > ძველი SAM-ის UI. მფლობელის ცხადი მოთხოვნა ყველაფერზე მაღლაა.
- **ვალიდაცია Next-ზე ხდება** (Next არ არის disabled). Next ჩვენებს შეცდომას და ფოკუსს პირველ ცარიელ ველზე გადაიტანს. ტაბებით მხოლოდ უკვე გავლილ ნაბიჯებზე გადასვლაა შესაძლებელი.
- **ცარიელ ფორმაში floating label-ები** (`persistentLabel` გარეშე). Syn-ის persistent label ცარიელ ველზე Candy Apple ფერისაა და შეცდომას ჰგავს. ამიტომ NumberField-სა და BglEditor-ს აქვს `floatingLabel` prop.
- **წითელი ასტერისკი:** Syn-ის label მხოლოდ string-ს იღებს, ამიტომ ველს ემატება კლასი `ep-req`, ხოლო "*" CSS `::after`-ით იხატება.
- **ქვედა ზოლის ღილაკები** RAM-ის ფიგმის "Buttons large"-ის მიხედვითაა:
  - Discard და Back: სათაურის ფონტი 12px, ხაზგასმის გარეშე (ჩანს მხოლოდ hover-ზე).
  - Back-ზე და Next-ზე Syn-ის `arrow` აიქონია 16px-ზე. Tabs-ის თხელი ისარი მფლობელს "მიჭყლეტილი" ეჩვენა.
- **BGL Specifications ბოქსი** ძველი SAM-ის სქრინის მიხედვითაა: თეთრი ბოქსი სათაურით და Count-ით, ცარიელზე Smoke პანელი ტექსტით და აიქონით. Add flow-ში სია სქროლავს, მაქსიმუმ 360px.
- **Lottie პრევიუები:**
  - lottie-web 5.12.2-ის light SVG ფლეიერი გამოიყენება და იტვირთება მხოლოდ მაშინ, როცა პრევიუ იხსნება.
  - მარკერები: `intro` ერთხელ თამაშდება, `loop` მეორდება.
  - reduced motion-ზე ერთი უძრავი კადრი ჩანს.
  - JSON ხელით არ სწორდება, მხოლოდ სკრიპტით გენერირდება.
- **ფოტოები და ფაილები** მხოლოდ ბრაუზერში ინახება (object URL), რადგან API ჯერ არ არის. ყველა მონაცემი სანიმუშოა.

## 4. ტექნიკური დეტალები

- **რეპო:** `easyvibesuxui-sketch/EquipmentProfile`.
  - სამუშაო ბრენჩი: `claude/ecstatic-bardeen-mshtwj`. სხვა ბრენჩზე push არ ხდება. `gh-pages` მხოლოდ ბილდისთვისაა.
  - ბოლო კოდის კომიტი, ამ ფაილამდე: `b863dfe`.
  - PR არ იქმნება, თუ არ გთხოვენ.
- **Syn:** `easyvibesuxui-sketch/Syn-Design-System` (submodule `vendor/syn-design-system`, commit `2e1c852`).
  - Syn-ის რეპოს, მისი submodule-ის pointer-ის, main ბრენჩის შეცვლა და PR-ის გახსნა ნებართვის გარეშე **აკრძალულია**.
  - ახალ კონტეინერში ჯერ: `git submodule update --init`.
- **სტეკი:** Vite 5.4, React 18.3, TypeScript 5.6, lottie-web 5.12.2 (ზუსტი ვერსია), leaflet, @fontsource/montserrat, vite-plugin-singlefile.
- **ბრძანებები (რეპოს ძირიდან):**
  - `npm install`
  - `npm run dev:profile` (:5173), `npm run dev:add` (:5174)
  - `npm run typecheck`, `npm run build`
  - `npm run build:site` → `site/`
  - `npm run build:single -w <app>` → `apps/<app>/dist-single/index.html`
- **Alias-ები** (`vite.shared.ts` და tsconfig paths):
  - `@syn/design-system` → `vendor/syn-design-system/src/index.ts`
  - `@sam/shared` → `packages/sam-shared/src/index.ts`
  - `@syn/assets/*` → `vendor/syn-design-system/assets/*`
- **დეპლოი (ყოველი ცვლილების შემდეგ, მფლობელის თხოვნით):**
  1. commit/push ბრენჩზე.
  2. `npm run build:site`.
  3. `site/` შიგთავსი → `gh-pages` (`git worktree`-ით; ძირში `.nojekyll`).
  4. არტიფაქტისთვის: single-file ბილდიდან ამოიღე `<head>`/`<body>`, ამოშალე charset/viewport/title და თავში ჩასვი `<title>` და `<style>:root{color-scheme:light}body{background:#f1f1f1}</style>`.
  5. გამოაქვეყნე იმავე არტიფაქტის URL-ზე.
- **კომიტის ტრეილერები** (გარემოს მოთხოვნა): `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` და `Claude-Session: …`. მოდელის სახელი კოდში ან კომიტის ტექსტში არ იწერება.
- **მოდელი** (`apps/add-equipment/src/flow/model.ts`):

```ts
NewEquipment = {
  general:  { assetType, manufacturer: string|null, model: string|null, year: string|null, month, title, subtitle, category },
  specific: { inventoryNo, ueid, serial, numberplate, bgl: { year, number, specs: BglSpec[] } },
  technical:{ dims: { weight, weightUnit: 'kg'|'t', length, width, height }, params: SpecParam[], descriptionEn, descriptionDe: PickedFile|null, otherDocs: PickedFile[] },
  tracking: { tracker, imei, tagId, installation: PickedImage[] },
  images:   { profile: PickedImage|null, equipment, typeplate, qr, other: PickedImage[] },
  company:  { responsible, assigning, warehouse, costCenter },
}
// სავალდებულო ველები: general.assetType, general.title, general.category, specific.inventoryNo
```

- **Syn-ის ტოკენები:**
  - ფერები: `--syn-*` (Candy Apple #FF1900, Eerie Black #151515, Cultured #F1F1F1, Smoke #FBFBFB, Silver Chalice #A7B0B3, Amber #FE7D00, Honey #FFB30F, Mantis #71C562).
  - რადიუსები: xs 2, element 8, widget 12.
  - ფონტები: სათაურისთვის "ABC Favorit Expanded", ტექსტისთვის Montserrat.
- **ტესტები:** Playwright სკრიპტები. Chromium წინასწარ დაყენებულია.
  - ტესტის თითოეულ გაშვებას თავისი preview სერვერი სჭირდება: `npx vite preview --port 4173` (პროფილი) ან `4174` (ფლოუ), გაშვების ბოლოს `pkill`-ით ჩერდება.
  - ძველი სკრიპტები scratchpad-ში იყო და ახალ კონტეინერში აღარ არის. საჭიროების შემთხვევაში თავიდან უნდა დაიწეროს: სრული ფლოუს გავლა (31 შემოწმება), პროფილის მდგომარეობები, drawer-ები, Lottie პრევიუები, 390–1920px სიგანე.
- **Figma MCP:** `figma.com/api/mcp/asset` URL-ები ამ გარემოს პროქსის მიღმაა და ჩამოტვირთვა არ მუშაობს. SVG-ს მისაღებად გამოიყენე `use_figma` + `exportAsync({format:'SVG_STRING'})`.

## 5. დარჩენილი სამუშაო და ცნობილი პრობლემები

- **Figma:**
  - შეცდომის მდგომარეობა არ არის დახატული: ბიბლიოთეკის Dropdown-სა და Input-ს error ვარიანტი არ აქვთ.
  - Discard-ის დასტურის Dialog არ არის დახატული, რადგან ბიბლიოთეკაში Dialog კომპონენტი ვერ მოიძებნა.
  - Preview ღილაკი Figma-ში Syn-ის თეთრი "Smallest Button"-ია, აპში კი შავი.
  - ატვირთული ფოტოების ადგილას default equipment სურათია.
- **API არ არის.** ყველა dropdown-ის ვარიანტი სანიმუშოა (`src/data/options.ts`, `packages/sam-shared/src/equipment/data.ts`), მათ შორის Cost center-ის სია. მფლობელისგან რეალური სიაა საჭირო.
- **RAM-ის ფიგმის "Product" ველი** (dummy ტექსტი) ჩასმული არ არის. მფლობელს ვკითხეთ, რას ირჩევს; პასუხი ჯერ არ მოსულა.
- **Syn-ში გადასატანი კანდიდატები** (მხოლოდ მფლობელის თანხმობით):
  - step tabs, ImageUpload, FlowTextAction/LongArrow;
  - KW chooser, DateRangePicker;
  - `DefaultImage` კომპონენტი (Syn-ს სურათები აქვს, კომპონენტი არა);
  - long arrow, როგორც Icon.
- **widget ბარათის რადიუსი:** Syn-ის `--syn-radius-widget` 12px-ია. მფლობელს ვკითხეთ, ვიჯეტის ბარათებსაც ხომ არ უნდა 4px. პასუხი არ მოსულა, Syn-ის ტოკენი არ შეცვლილა.
- **ძველი ღია კითხვები, Upkeep-ზე:**
  - როდის ჩანს Next tech inspection;
  - რას ნიშნავს ✉ ღილაკი;
  - რა წესით ჩანს Notify ბლოკი;
  - რა არის Template სვეტი;
  - Special Information იგივეა, რაც special equipment number?
- **github.io-ს ხელმისაწვდომობა ამ გარემოდან ვერ მოწმდება** (პროქსი ბლოკავს). push-ის შედეგი მხოლოდ `git log`-ით ჩანს.

## 6. ტერმინები და ბიზნეს-ლოგიკა

- **SAM:** syniotec-ის აღჭურვილობის (fleet/asset) მართვის აპი. ამ რეპოს ეკრანები SAM-ისაა. ზედა ბარის მოდული: "Fleet" (პროფილი), "Equipment" (Add).
- **RAM:** syniotec-ის მეორე პროდუქტი (Rental). მისი Figma-ს "Add Equipment" ფლოუ UI/UX-ის ორიენტირად გამოვიყენეთ: ტაბები, სამ სვეტიანი ველები, პრევიუ ბარათი, Preview, ქვედა ზოლი.
- **Syn:** მფლობელის design system: ტოკენები, აიქონები, React კომპონენტები. Figma-ში მისი ბიბლიოთეკაა "Design system library (Copy)".
- **Equipment Profile:** ერთი აღჭურვილობის გვერდი. ტაბები: Overview, Specifications, Upkeep, Telemetry, Dependence…
- **Widget / Manage Widgets / Min Size:**
  - Overview-ს ბარათები 12 სვეტის ბადეზე იწყობა.
  - Min Size-ის ფორმატია "boxes/rows box": 1 box = 3 სვეტი, 1 row = 213px.
  - Manage Widgets-ში თითო ვიჯეტის ჩართვა/გამორთვაა და Lottie პრევიუ.
- **Connected entities / Dependance:** აღჭურვილობასთან დაკავშირებული ობიექტები (Primary asset, Linked assets, Inventory, Crew, Person, Warehouse, Operator, Assigning, Tag).
- **BGL (Baugeräteliste):**
  - გერმანული სამშენებლო აღჭურვილობის კლასიფიკაცია, ვერსიებით 2020/2015/2010.
  - BGL Number-ის მიხედვით იტვირთება BGL Specifications. თითო ხაზს აქვს EDV-Kurzbezeichnung, Langtext და Standard.
- **LECTURA:** აღჭურვილობის ტექნიკური მონაცემების გარე ბაზა. Tech specs-ში "sync" ღილაკი აქვს (სანიმუშო).
- **UEID / TOID, Inventory No., Serial number, Number plate, IMEI, TAG ID:** აღჭურვილობის, ტრეკერისა და თეგის იდენტიფიკატორები. Inventory No. Add-ში სავალდებულოა.
- **Calculation type:** ფასის დათვლის წესი პროფილში. ტიპებია Working hours, Daily price და Combined; აქვს hour/daily price და "if less than / charge with" ველები.
- **Check-ins and charging:** ელ-აღჭურვილობის check-in/out (პროექტი ან საწყობი) და დამუხტვის ჟურნალი. Continue/Stop charging, Overview-ს ვიჯეტი.
- **Upkeep:** ტექნიკური ინსპექციები (Past/Next, Successfully/Failed) და Maintenance (Upcoming/History).
- **Telemetry / Dashcam:** ტრეკერის მონაცემები (სიჩქარე, ძრავი, საათები) და syniotec DASHCAM-ის ჩანაწერები.
- **KW:** Kalenderwoche, ISO კვირა. Operation hours by hour-ში კვირის ამრჩევი, წლებით დაჯგუფებული.
- **Cost center:** ბუღალტრული ერთეული, რომელზეც აღჭურვილობა ირიცხება. Add-ის Company ნაბიჯშია, არასავალდებულოა.
