# SAM Settings › Security: ავტორიზაციის მეთოდების ჩართვა/გამორთვა (SSO)

სესიის შეჯამება შემდეგი აგენტისთვის. თარიღი: 2026-11-26 – 2026-12-03.

## 1. მიზანი

SAM-ის ადმინისტრირებაში საჭირო იყო გვერდი, სადაც ადმინისტრატორი უბრალოდ რთავს ან თიშავს ორგანიზაციის
ავტორიზაციის მეთოდებს (SSO). მეთოდები ოთხია: Email and password, Corporate account (SSO), Google და Microsoft.

- **წყარო:** Figma-ს დრაფტი, რომელიც ფაილის Administration გვერდზეა (ბმულები ქვემოთ).
- **ინსპირაცია:** Zoho-ს GDPR Compliance გვერდის სქრინი, ილუსტრირებული ბარათებით.
- **ილუსტრაცია:** მფლობელის SVG (მონიტორი ფარითა და საკეტით), რომელიც ფონზე უნდა იდოს.
- **სამიზნე:** შედეგი ერთდროულად აპშიც უნდა იყოს და Figma-შიც, ერთნაირად.

## 2. რა გაკეთდა

### კოდი (რეპო `easyvibesuxui-sketch/EquipmentProfile`)

მერჯის შემდეგ რეპო მონორეპოა და ფაილები აქ დევს:

| ფაილი | რა არის |
|---|---|
| `apps/equipment-profile/src/settings/SettingsPage.tsx` | Settings გვერდი. მარცხნივ მეორადი მენიუა (Organization, User Management და Beta ბეჯი, Resources, Workflows, ქვემოთ Notification Center). მარჯვნივ Organization-ის ტაბებია (Company Details, Organizational units, Localization, Security). დიზაინი მხოლოდ Security-ს აქვს, დანარჩენი აჩვენებს "… is not designed yet". |
| `apps/equipment-profile/src/settings/SecurityTab.tsx` | ავტორიზაციის მეთოდების ტაბი: 4 ბარათი, თოგლები, წესი, გაფრთხილება და აიქონები (`MethodGlyph`). |
| `apps/equipment-profile/src/settings/Settings.css` | სტილები. მხოლოდ Syn ტოკენები (`--syn-*`). breakpoint-ები: 1199, 899 და 599px. |
| `apps/equipment-profile/src/assets/settings/login-security.svg` | მფლობელის ილუსტრაცია, უცვლელად. |
| `apps/equipment-profile/src/App.tsx` | `useSettingsOpen()` ჰუკი: `#settings` ჰეში ხსნის Settings-ს (`<AppShell module="Settings" current="settings">`). სხვა ჰეშზე ისევ Equipment Profile-ზე ბრუნდება. |
| `apps/equipment-profile/README.md` | სექცია "Settings › Security (sign-in methods)". |

**ეკრანი:** სათაურია "Log in options". მის ქვემოთ წერია მთვლელი "N of 4 methods on", ზედა მარჯვენა კუთხეში ილუსტრაციაა, ქვემოთ კი 2×2 ბადეში ბარათებია. თითო ბარათზე:

- სახელი და თოგლი ზედა მარჯვენა კუთხეში, Figma-ს "Slot2"-ის ადგილას;
- "How it works" მეთოდის აღწერით;
- "Status" ("On, shown on the sign-in page" ან "Off");
- 80px წრე მეთოდის აიქონით.

### Figma (ფაილი `Y9mIWBhREjY2aJotdjw3YQ`, "SAM (Design)")

- **დრაფტი (უცვლელი):** Administration გვერდი, ჩარჩო `17974:62558`
  https://www.figma.com/design/Y9mIWBhREjY2aJotdjw3YQ/SAM--Design-?node-id=17974-62558
- **საბოლოო ეკრანები** "+ Create New" გვერდზეა (`5151:37150`), x≈19040:
  - `17997:12537` "Settings / Security – Sign-in methods" (ნაგულისხმევი: ჩართულია Email and password და Google)
  - `18002:12891` "… – All on"
  - `18002:13042` "… – Last method warning" (ჩართულია მხოლოდ Email and password, ზემოთ ჩანს Warning შეტყობინება)

### სარევიუო გვერდი

- **Artifact:** https://claude.ai/artifact/NfFBKn4NTQeVsveNMew5zj (Version 6, პრივატული).
- **რა არის:** აპის single-file build. `window.__SAM_START="settings"` სკრიპტით პირდაპირ Settings-ზე იხსნება.
- **კომენტარები:** მფლობელის 4-ვე კომენტარი გასწორდა და დაიხურა.
- **შეზღუდვა:** ეს ასლი მონორეპოს მერჯამდე აწყობილი build-ია.

### PR

- [easyvibesuxui-sketch/EquipmentProfile#1](https://github.com/easyvibesuxui-sketch/EquipmentProfile/pull/1)
- მიმართულება: `claude/great-wright-8n3z9d` → `claude/ecstatic-bardeen-mshtwj` (ეს რეპოს default ბრენჩია, `main` არ არის).
- 2026-12-03-ს ბაზა მონორეპოდ გადაკეთდა და PR კონფლიქტში აღმოჩნდა. ბაზა ჩემს ბრენჩში დავმერჯე, ასე რომ Settings ახლა `apps/equipment-profile/`-შია.

## 3. გადაწყვეტილებები და მიზეზები

1. **დრაფტის ველები შეიცვალა.** დრაფტში იყო Email, Password და Two Factor. გვერდი მხოლოდ რთავს და თიშავს მეთოდებს, ამიტომ ეს ველები ჩანაცვლდა ორით: "How it works" და "Status".
2. **ბოლო მეთოდი ყოველთვის ჩართული რჩება**, რომ ორგანიზაციაში ყველას არ ჩაეკეტოს შესვლა. მფლობელმა ეს წესი დაადასტურა ("წესი დატოვე").
   - ბოლო მეთოდის თოგლი disabled არ არის: მუქი და ჩართული ჩანს, დაჭერისას არ იცვლება.
   - ბარათზე წერია: "At least one sign-in method has to stay on."
   - გამორთვის მცდელობისას ბარათების ზემოთ ჩნდება Syn `Notification` (tone `warning`). მას X ხურავს, ან თავისით ქრება, როცა სხვა მეთოდი ჩაირთვება.
3. **თოგლი:** Syn `Switch size={20}` ("Small toggle"), `indicator`-ის გარეშე. მფლობელს არ მოეწონა შიგნით "On" და ✓ და დიდი ზომა.
4. **აიქონები თემატურია** (მფლობელის კომენტარი), შილდის ნაცვლად:
   - Email and password: კონვერტი პაროლის წერტილებით;
   - Corporate account: ოფისის შენობა;
   - Google და Microsoft: ფერადი ლოგოები თეთრ წრეზე.

   ყველა აიქონი გამორთულ მდგომარეობაში ნაცრისფერია. ჩართულ მდგომარეობაში ხაზოვანი აიქონები Misty Rose წრეზეა.
5. **სივრცე:** სათაურის ხაზის ქვემოთ დაემატა +24px (მფლობელის კომენტარი).
6. **ილუსტრაცია:** ბარათებს უკან ის თითქმის აღარ ჩანდა, ამიტომ სათაურის ზონის ზედა მარჯვენა კუთხეში გადავიდა.
   - ზომა 170×158, ფერი Misty Rose.
   - ხატავს `MaskIcon` (ფერი `currentColor`-იდან მოდის), SVG ფაილი უცვლელია.
   - ტელეფონზე დამალულია.
7. **დრაფტის შეცდომა გასწორდა:** "Recourses" ახლა არის "Resources".
8. **Syn არ შეცვლილა** (ეს `CLAUDE.md`-ის წესია). ყველაფერი აპშია აწყობილი.
9. **Figma-ს აიქონები (მეორადი მენიუ, შილდი, Beta) ვერ ჩამოიტვირთა,** რადგან სესიის ქსელი `figma.com`-ს ბლოკავდა. ამიტომ მენიუში Syn-ის აიქონებია (`admin`, `person`, `inventory`, `list`, `settings`), Beta ბეჯი კი ტექსტით და CSS-ით არის აწყობილი.

## 4. ტექნიკური დეტალები

### რეპო და გარემო

- **რეპო:** `easyvibesuxui-sketch/EquipmentProfile`
- **სამუშაო ბრენჩი:** `claude/great-wright-8n3z9d`. ბოლო commit-ი: მერჯი, რომელიც ამ ფაილთან ერთად დაიფუშა.
- **default ბრენჩი:** `claude/ecstatic-bardeen-mshtwj`
- **სტეკი:** React 18.3, TypeScript 5.6, Vite 5.4, npm workspaces.
  - `apps/equipment-profile` = `@sam/equipment-profile`
  - `apps/add-equipment`
  - `packages/sam-shared` = `@sam/shared`: AppShell, `MaskIcon` და სხვა
- **დიზაინ-სისტემა:** Syn, submodule-ი `vendor/syn-design-system`-ში, იმპორტი `@syn/design-system`.
  - გამოყენებული კომპონენტები: `Switch`, `Notification`, `Icon`.
- **ბრძანებები (root-იდან):**
  - `npm install`
  - `npm run typecheck`
  - `npm run build`
  - `npm run dev -w @sam/equipment-profile` (გვერდი იხსნება `#settings`-ზე)

### მონაცემები

ჯერჯერობით API არ არის:

- **ფორმატი:** `localStorage["sam.settings.loginMethods"]`, მაგ.
  `{"password":true,"corporate":false,"google":false,"microsoft":false}`
- **ნაგულისხმევი:** ჩართულია მხოლოდ `password`.
- **დაცვა:** თუ შენახულ მონაცემში ყველა გამორთულია, ჩაიტვირთება ნაგულისხმევი.
- **ტიპები:** `LoginMethodId = 'password' | 'corporate' | 'google' | 'microsoft'`
- **მეთოდების სია:** `loginMethods` (`id`, `name`, `how`), ექსპორტირებულია `SecurityTab.tsx`-დან.

### ხელმისაწვდომობა

- თოგლები `role="switch"`-ია, label-ით "<მეთოდი> sign-in".
- ცვლილებას `role="status"` (aria-live) აცხადებს.
- ბოლო მეთოდის შენიშვნა თოგლს `aria-describedby`-ით უკავშირდება.
- ტაბები მუშაობს ←/→ ისრებით.

### Figma ბიბლიოთეკა "Design system library"

| რა | key |
|---|---|
| Small toggle (`State=Default on/off`) | `403dac92a778fe3ea1a7761f29763367ca7d905a` |
| Default size toggle | `e80545356be6be220893bb1742cfb4c03194b415` |
| Notification - High Contrast - Inline (`State=Warning`) | `bb205f498b06a1696268ec5944acc1e78d83fba7` |
| ცვლადი Light/Misty Rose | `24715c26a0728f70317b6b1f24acf63175d77d11` |
| ცვლადი Grey/Cultured | `eca1dc879c920a8c6c483958b1865d00a8cac2c0` |
| ცვლადი Disabled/Gray X | `98e0ea380da94246c5e990264d0788db58d8d116` |

### მნიშვნელოვანი წესები

- Syn-ის რეპოს (`vendor/syn-design-system`) შეცვლა, დაქომითება, PR-ის გახსნა და submodule-ის pointer-ის გადაწევა მფლობელის ცალსახა თანხმობის გარეშე აკრძალულია (`CLAUDE.md`).
- PR-ის merge მხოლოდ მფლობელის გადასაწყვეტია.

## 5. დარჩენილი სამუშაო და ცნობილი პრობლემები

- **PR #1 ელოდება მფლობელის review-ს და merge-ს.** ამ რეპოში CI არ არის.
- **API არ არის.** მონაცემები ბრაუზერის localStorage-შია. საჭიროა backend-ი ორგანიზაციის პარამეტრებისთვის: წაკითხვა და ჩაწერა, "მინიმუმ ერთი ჩართული" წესის სერვერზე დაცვით, და ცვლილების აუდიტით.
- **Corporate account (SSO) კონფიგურაცია** (SAML/OIDC: IdP URL, სერტიფიკატი, დომენები) არ არის აწყობილი. გვერდი მხოლოდ რთავს და თიშავს მეთოდს.
- **დანარჩენი Settings სექციები და ტაბები** ("not designed yet") ჯერ დიზაინს ელოდება.
- **Figma:** ბარათები სამივე საბოლოო ჩარჩოში ჩვეულებრივი frame-ებია და "Witget With Slot" ინსტანსი აღარ არის. ეს მაშინ მოხდა, როცა თოგლი Slot2-ში ჩაემატა.
- **Figma, ცვლადები:** ახალი bound paint-ები ხშირად თეთრ fallback-ს აჩვენებდა, ამიტომ ფერის რეალური მნიშვნელობით ხელახლა მივაბი. ახალი ბარათების დამატებისას ეს გაითვალისწინე.
- **სარევიუო Artifact** მერჯამდე აწყობილი ასლია. ახალი ვერსიისთვის აწყობა ხდება ასე: root-იდან `npm run build:single`, შემდეგ `apps/equipment-profile` single build-ის HTML-ში ჩაემატება `<script>window.__SAM_START="settings"</script>`.
- **Google და Microsoft ლოგოები** ხელით არის დახატული SVG-ებით. სასურველია ოფიციალური ბრენდის ფაილებით ჩანაცვლება.

## 6. ტერმინები და ბიზნეს-ლოგიკა

- **SAM:** syniotec-ის ტექნიკისა და ფლოტის მართვის ვებ-აპი, ქართულ რეპოში ვიზუალურად აგებული Syn დიზაინ-სისტემაზე.
  - გვერდითი მენიუ: Planner, Rentals, Clients, Warehouses, Equipments, Products, Invoicing, Reports და Settings.
  - ზედა ზოლი: მოდულის სახელი, Create, შეტყობინებები, პროფილი.
- **Syn:** მფლობელის დიზაინ-სისტემა: React კომპონენტები და `--syn-*` ტოკენები. Figma-ში მისი ბიბლიოთეკის სახელია "Design system library".
- **Equipment Profile:** ტექნიკის პროფილის ეკრანი. ტაბები: Overview, Telemetry, Specifications, Upkeep და სხვა.
  - Overview-ს აქვს ვიჯეტები და Edit Mode.
  - Check ins / Charging ვიჯეტი აჩვენებს check in-ს პროექტში ან საწყობში და დატენვის მდგომარეობას.
- **Add Equipment:** ახალი ტექნიკის დამატების ნაბიჯ-ნაბიჯ ფორმა, მონორეპოს მეორე აპი.
- **SSO / sign-in methods:** ორგანიზაციის დონეზე დაშვებული შესვლის გზები. ის, რაც გამორთულია, აღარ ჩანს SAM-ის შესვლის გვერდზე.
- **RAM და Charging Rules:** ამ სესიაში არ განხილულა. სესიაში ჩანდა `syniotec_RAM` კონექტორი (booking, contracts, equipment, invoices), მაგრამ ამ სამუშაოში არ გამოყენებულა. მათი მნიშვნელობა სხვა წყაროდან დააზუსტე.
