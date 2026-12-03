# RAM · Roles & Permissions: Figma-ის ეკრანები Syn-ის სტილში

ეს შეჯამება განკუთვნილია აგენტისთვის, რომელიც ამ სამუშაოს გააგრძელებს. სესია ძირითადად Figma-ში მიმდინარეობდა. ამ რეპოში კოდი არ შეცვლილა, ერთადერთი ცვლილება ეს ფაილია.

---

## 1. მიზანი

- RAM-ის ადმინისტრაციაში **Roles & Permissions** გვერდი უნდა გადაკეთდეს:
  - ერთ ეკრანზე როლი × უფლება ცხრილი იქნება;
  - მეორეზე როლების სია, თითო როლის ჩასწორება დროვერში.
- მთავარი მოთხოვნა: ხეში **„+1 დონე"** უნდა ემატებოდეს. მაგალითად: მოდული → ფუნქცია → ქვეფუნქცია → მოქმედება.
- ეკრანები აუცილებლად **Syn დიზაინ სისტემის** კომპონენტებით, ცვლადებით და ტექსტის სტილებით უნდა აიწყოს.
  - მომხმარებელმა უარყო ხელით დახატული ეკრანები, რომლებიც Syn-ს არ იყენებდა და მის UI-ს არ ჰგავდა.
- გაკეთდა ERP-ების (SAP, Oracle, Dynamics და სხვ.) კვლევა, თუ როგორ აქვთ ეს გვერდი აწყობილი, და 12 ალტერნატიული ლეიაუთი.
  - ბოლოს მომხმარებელმა მხოლოდ **A**-ზე და **B**-ზე გააკეთა ფოკუსი.
  - A არის matrix, B არის როლების სია + დროვერი.

## 2. რა გაკეთდა

### Figma: ფაილი „RAM (Copy)", ფეიჯი „tests"
- fileKey: `9ae7MptHeaaaC1wdeq3jGo`
- page: `10704:15220`
- ბმული: https://www.figma.com/design/9ae7MptHeaaaC1wdeq3jGo/RAM--Copy-?node-id=10704-15220

| ფრეიმი | node | შიგთავსი |
|---|---|---|
| Local components · Roles & Permissions (Syn) | `10708:6605` | ლოკალური კომპონენტები (ქვემოთ) |
| A · Roles matrix (Syn) | `10708:6640` | ძველი A. მომხმარებელმა ხელით შეცვალა: Live map-ის მწკრივი, თეთრი header. **არ შეეხოთ**, შესადარებლადაა |
| B · Roles list (Syn) | `10708:7100` | ძველი B-სია |
| B · Edit role drawer (Syn) | `10708:7355` | ძველი B-დროვერი |
| **A · Roles matrix · RAM content (levels 2–3)** | `10741:8306` (y=1400) | **ახალი**: RAM-ის რეალური მოდულები, Live map-ის სტილი, Footer „Count" |
| **B · Roles list · RAM content** | `10743:9237` (x=2120, y=1400) | **ახალი**: ჩიპები RAM-ის მოდულებით, „N of 37 permissions" |
| **B · Edit role drawer · RAM content (levels 2–3)** | `10743:9626` (x=4240, y=1400) | **ახალი**: Dispatcher, „21 of 37 granted", სიმაღლე 1371 |

#### ლოკალური კომპონენტები (`10708:6605`)
- **Permission checkbox** (`10708:6621`), state: `Off` / `Full` / `Partial`. Syn-ის Checkbox-ზეა აგებული.
  - Off: ჩარჩო Silver Chalince;
  - Full: ფონი და ჩარჩო Mantis (მწვანე);
  - Partial: ფონი და ჩარჩო Eerie Black, შიგნით თეთრი ტირე 10×2.
- **Tree branch** (`10708:6631`), type: `Middle` / `Last` / `Pass` / `Empty`.
  - 24×40, წყვეტილი ვექტორები (dashPattern [3,3]), stroke Silver Chalince.
- **Coverage dot** (`10708:6639`), coverage: `Full` / `Partial` / `None`. 12px წერტილი B-ს ჩიპებისთვის.

#### ცხრილის აწყობა (A და B-დროვერი)
- მწკრივების კონტეინერის სახელია „Rows · Syn cell, 2px Cultured lines". ვერტიკალური auto-layout-ია:
  - ფონი Cultured (#F1F1F1);
  - itemSpacing 2, ანუ მწკრივებს შორის 2px ნაცრისფერი ხაზი რჩება.
- **მოდულის მწკრივი** (`cell · Medium · <name>`): Medium, 48 სიმაღლე, სრულად თეთრი.
  - შეიცავს chevron-ს (Syn „chevron in dropdown": `Tap` = გახსნილი, `Default` = დახურული), Syn-ის „cell text"-ს Title 5-ით და checkbox უჯრებს.
- **ჩადგმული მწკრივი** (`cell · Small · <name>`): Small, 36 სიმაღლე. Indent + Tree branch(ები) + (chevron) + cell text.
- **„Live map"-ის სტილი**, ჩადგმულ ყველა მწკრივზე:
  - მწკრივის fill და `Permission` ფრეიმის fill ცარიელია, ამიტომ შეწევის ზონაში ნაცრისფერი ფონი ჩანს;
  - თეთრია მხოლოდ `cell text` (FILL სიგანით) და checkbox-ის უჯრები (fill = Syn White ცვლადი);
  - შედეგად თეთრი სახელიდან იწყება და რაც უფრო ღრმა დონეა, მით მეტი ნაცრისფერი რჩება მარცხნივ.
- A-ში 6 როლის სვეტია: Administrator, Dispatcher, Workshop technician, Accountant, Sales, Driver.
  - თითო უჯრა `cell · checkbox`-ია, padding 8/10.
- B-დროვერში ერთი როლია, ამიტომ ჩადგმულ მწკრივს ერთი checkbox აქვს მარჯვნივ (paddingRight 16).
  - Webhooks-ის მთვლელი („0 / 3") checkbox-ის უჯრაშია, რომ თეთრ ფონზე დარჩეს.
- A-ს ბოლოში დაემატა „Footer" Syn-ის Administration ლეიაუთის მიხედვით: Body S, Silver Chalince, „Count 6 roles · 37 permissions", bottomLeftRadius 12.

### Claude Design canvas: ადრეული ეტაპი, დროებითი
- დიზაინ-ქანვასი იყო 17 ბორდით: Main/A, B-Cards, B-Drawer, V1–V12 ვარიანტები და R1–R2 ERP-ების კვლევა.
- მისი ფაილები scratchpad-ში იყო (`…/scratchpad/ram-canvas/project/`). ეს დროებითი დირექტორიაა და შეიძლება უკვე წაშლილი იყოს.
- HTML არტიფაქტი: https://claude.ai/artifact/9ESqFbkDPhGYX9vNdWLDpo
- ამ ვარიანტებს მომხმარებელმა დაბალი ხარისხი მიანიჭა (Syn არ იყო გამოყენებული). საბოლოო ნამუშევარი Figma-შია.

## 3. გადაწყვეტილებები და მიზეზები

- **Syn-ის რეპოს (`vendor/syn-design-system`) და ბიბლიოთეკას ხელი არ ეხება.**
  - ასეა ჩაწერილი EquipmentProfile-ის CLAUDE.md-ში.
  - Syn-ის Checkbox-ს ნაწილობრივი (indeterminate) მდგომარეობა არ აქვს. ამიტომ „Permission checkbox" ლოკალურად შეიქმნა RAM-ის ფაილში.
  - ის შეიძლება მოგვიანებით Syn-ში გადავიდეს, მაგრამ მხოლოდ მფლობელის თანხმობით.
- **Syn-ის `cell`-ს checkbox-ის ტიპი არ აქვს.** checkbox უჯრები იგივე padding-ის (8/10) ჩვეულებრივი frame-ებია.
- **ზებრა (ნაცრისფერი/თეთრი ზოლები) მოიხსნა**, რადგან მომხმარებელმა თქვა, რომ კონტრასტი არ ჩანს. მის ნაცვლად Syn-ის ცხრილის პატერნია: თეთრი მწკრივები და 2px Cultured გამყოფი.
- **ჩექბოქსები:**
  - სრული: მწვანე (Mantis);
  - ნაწილობრივი: შავი ფონი, თეთრი ტირე;
  - მოუნიშნავი: Silver ჩარჩო. ეს „სილვერი ჩექბოქსზე" ასე ინტერპრეტირდა, მომხმარებელს არ უარუყვია.
- **დონე 2 და დონე 3:** წყვეტილი Silver ხაზები და მარჯვნივ შეწევა, მომხმარებლის მოთხოვნით. „Live map"-ის ნაცრისფერი ღარი მომხმარებელმა თვითონ გააკეთა A-ში, დანარჩენი დონეებიც მას მიყვება.
- **მშობლის checkbox შვილებიდან გამოითვლება:** ყველა on → Full, არცერთი → Off, სხვა შემთხვევაში Partial.
- **ძველი ფრეიმები არ წაშლილა.** ახალი ვერსიები ცალკე ასლებადაა y=1400-ზე, რომ შედარება შეიძლებოდეს.
- **მე-3 დონის RAM-ის მაგალითი:** Administration → **Webhooks** → Add / Edit / Delete. RAM-ში ეს სამი ცალკე უფლებაა (Add/Edit/Delete Webhook), აქ ერთ ჯგუფადაა გაერთიანებული.

## 4. ტექნიკური დეტალები

- **რეპოები:**
  - `easyvibesuxui-sketch/EquipmentProfile` (ეს რეპო). ბრენჩი `claude/wizardly-darwin-utb9sb`.
  - `easyvibesuxui-sketch/Syn-Design-System`, ლოკალურად `vendor/syn-design-system`. **არ შეცვალოთ** მფლობელის ნებართვის გარეშე.
- **ინსტრუმენტები:** Figma MCP (`use_figma`, Plugin API), skill-ები `figma-use` და `figma-generate-design`.
- **Syn-ის Figma ბიბლიოთეკა:** „Design system library (Copy)", fileKey `uNTCaDLpRs00HJFMOWXxP6`.
  - ადმინისტრაციის ზოგადი ლეიაუთის შაბლონი: page „Administration Page layout" `7966:17386`, frame „Settings templates" `7966:17387`.
  - ლეიაუთის შემადგენლობა: Top Navigation, Secondary Navigation 320px, Label Container (Second navigation Tab), Tabs Frame (Search input-Small + Secondary/„Smallest Button"), Table Header (Body XS 2), Footer (Count, Body S).
- **ბიბლიოთეკის ასეტების გასაღებები** (ესენი Figma-ს import key-ებია, საიდუმლო არ არის):
  - ცვლადები:
    - Silver Chalince `5a302991c78e31b7e187f0561ba36bbcadf29a48`
    - Mantis `3cc7a50668ef5611f178a12804ccdf6ed33ce705`
    - Eerie Black `4b540f600536ccd47357d6dd0d054d1094934c5a`
    - Cultured `eca1dc879c920a8c6c483958b1865d00a8cac2c0`
    - White `8302baa380ee4d41321cfd11b5677ac076a8009a`
  - კომპონენტები:
    - Checkbox 20 px `66feff022c4938b9483b567d8174ef8b120bb54a`
    - chevron `a7d7a557a69e9bc704acdff39365cef01cd87578`
    - cell `7956a125ff4cf5f4ae00598ff044c1811176ddc1`. „cell text"-ს cell-ის instance-ის შვილიდან იღებ: `getMainComponentAsync()`.
  - ტექსტის სტილები:
    - Title 4 `72db0bf6f5488aa6c3e91f8440a9bae382b31fb6`
    - Title 5 `bf75583287a2aeb53a79588b0a0f0adecdcd2896`
    - Body S 2 `e061e397d369742b48664c2dbf62888c90128a53`
    - Body XS 2 `e534cf788d8fa0b3f9e2a8663fedb9e60524f70a`
    - Text/Body S `e5e80accb3e45f2c5eb28ca75687846c63df64e7`
  - Syn-ის ლეიაუთის კომპონენტები:
    - Secondary Navigation `4e2421ac8e91cdce1031f670c7889d00cb66058f`
    - Second navigation Tab (Selected) `a282e01877a0ef587f654eb9409364cc24bc2a59`
    - Search input-Small `ef0248b43630d35a81b3b86e8c6a5333ae156c11`
    - Smallest Button `bbb872847cd41db28439fc5be34f636aba017ec3`
    - Icon Button Small `8eb9be4de9a4a13abea1a2a4632262a81328533c`
    - Top Navigation `a848970cffe62351656790d448550087c8209fbd`
- **ფონტები:** Favorit Expanded (სათაურები) და Montserrat (ტექსტი).
- **Figma-ში მუშაობისას გასათვალისწინებელი:**
  - `cell text` instance-ის ტექსტი პირდაპირ TEXT node-ზე იცვლება (id ბოლოვდება `;858:2079`-ით). `setProperties` ამ ტექსტს არ ცვლის.
  - instance-ის ვარიანტი იცვლება `setProperties({[key]: value})`-ით, სადაც key არის `componentProperties`-ის ის გასაღები, რომელიც `state`/`type`/`coverage`-ით იწყება.
  - `figma.createAutoLayout` ნაგულისხმევად თეთრ fill-ს ამატებს. საჭიროების შემთხვევაში `fills = []`.
  - ფრეიმის სიმაღლის ცვლილებისას Side bar ხელით უნდა გაიზარდოს (`resize`). A-ს ასლში ის 1342-ზეა.

### მონაცემების მოდელი (უფლებების ხე)
```
Module (დონე 1) → Feature/Action (დონე 2) → Sub-action (დონე 3) → …(+1)
leaf: on/off · parent: Full | Partial | Off (შვილებიდან)
```

RAM-ის რეალური უფლებები, მომხმარებლის სქრინიდან. სულ 37:

| მოდული | მოქმედებები | რაოდ. |
|---|---|---|
| Clients | View, Add, Edit, Delete | 4 |
| Contracts | View, Add, Edit, Delete | 4 |
| Personnel | Add, Edit, Delete | 3 |
| Sites | Add, Edit, Delete | 3 |
| Planner & Tasks | Add, Edit, Delete | 3 |
| Products | Add, Edit, Delete | 3 |
| Equipment | Add, Edit, Delete | 3 |
| Inventory | Add, Edit, Delete | 3 |
| Finance & Invoicing | სქრინზე ჩამოთვლილი არ ჩანს (ბეჯი 3/3) | 3 |
| App access | Handover, Tech Check, Iot Configurator, Login Ram Mobile, Equipment Management | 5 |
| Administration | Add / Edit / Delete Webhook (→ Webhooks ჯგუფი) | 3 |

ეკრანებზე გამოყენებული მონიშვნები **სადემონსტრაციოა**, RAM-იდან არ არის. როლის მიხედვით ჯამები: Admin 37, Dispatcher 21, Workshop technician 14, Accountant 8, Sales 8, Driver 5. სამივე ახალი ეკრანი ერთმანეთს ემთხვევა.

## 5. რა დარჩა და ცნობილი პრობლემები

- მომხმარებელს ჯერ არ შეუფასებია ახალი სამი ფრეიმი (`10741:8306`, `10743:9237`, `10743:9626`). შემდეგი ნაბიჯი მისი უკუკავშირის მიხედვით კორექციაა.
- **Finance & Invoicing:** მოქმედებების სახელები უცნობია, მოდული დახურულია. რეალური სია უნდა გაირკვეს.
- **მონიშვნები და როლების მომხმარებლების რაოდენობა** (მაგ. „18 users · 5%") გამოგონილია. საჭიროა RAM-ის რეალური მონაცემი (syniotec_RAM MCP ამ სესიის ბოლოს ავტორიზაციას ითხოვდა).
- **A-ს header** მომხმარებელმა თვითონ შეცვალა: თეთრი უჯრები, users ტექსტი დამალულია Driver-ის გარდა. ეს ისე დარჩა, Syn-ის Table Header-ის (Body XS 2) სტილზე ბოლომდე არ გადაყვანილა.
- **Footer A-ში ხელითაა აწყობილი**, Syn-ის ლეიაუთის მიხედვით. ბიბლიოთეკაში Footer კომპონენტი არ მოიძებნა.
- **Live map-ის მწკრივის მარჯვენა კიდეზე** ~2px ნაცრისფერი ჩანს: უჯრების ჯამი < მწკრივის სიგანე. ეს მომხმარებლის ორიგინალშიც ასეა.
- **V1–V12 ვარიანტები და canvas** მოძველებულია, Syn-ზე არ არის გადაყვანილი. მომხმარებელს ისინი აღარ უთხოვია.
- **„Permission checkbox" და „Tree branch"** შეიძლება Syn-ში გადავიდეს, მაგრამ მხოლოდ მფლობელის ცალსახა თანხმობით (იხ. CLAUDE.md).

## 6. ტერმინები და ბიზნეს-ლოგიკა

- **RAM**: syniotec-ის აღჭურვილობის გაქირავების და მართვის ERP. აქვს კლიენტები, კონტრაქტები, ბუკინგები, აღჭურვილობა, ინვენტარი, ინვოისები და მობილური აპი (Handover, Tech Check).
  - Administration-ში შედის: Company Details, Organizational Units, Localization, Users, Roles & Permissions, Rules, Template Builder, Webhooks, Automatic Jobs / Rules.
- **SAM**: Syn-ის ადმინისტრაციის ლეიაუთის შაბლონის ზედა ნავიგაციაში ბრენდად წერია (ალბათ syniotec-ის მეორე პროდუქტი). ზუსტი მნიშვნელობა ამ სესიაში არ დაზუსტებულა.
- **Syn**: syniotec-ის დიზაინ სისტემა (Figma ბიბლიოთეკა + რეპო). „Syn" და „Syn დიზაინ სისტემა" ერთი და იგივეა.
- **Charging Rules**: ამ სესიაში არ განხილულა.
- **Role**: უფლებების ნაკრები. ნიმუშად გამოყენებული როლები: Administrator, Dispatcher, Workshop technician, Accountant, Sales, Driver.
- **Permission**: მოდულის მოქმედება (View/Add/Edit/Delete ან App access-ის ფუნქცია).
- **ბიზნეს-წესი, რომელიც ეკრანზე წერია:** Add, Edit და Delete-ს View სჭირდება.
- **„+1 დონე"**: ხე ახალ დონეს იღებს ახალი კომპონენტის გარეშე, მხოლოდ შეწევით და Tree branch-ებით.
  - მაგალითები: Administration → Webhooks → Add; ადრეულ დრაფტში Equipment → Maps → Geofences → View.
- **Coverage (B-ში)**: ჩიპის წერტილი. Full = ყველა უფლება, Partial = ნაწილი, None = არცერთი (ჩიპს წყვეტილი Silver ჩარჩო აქვს).
