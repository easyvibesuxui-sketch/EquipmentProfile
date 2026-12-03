# RAM — Charging Rules (Release Policy) და Daily booking job: სესიის შეჯამება

> ეს ფაილი იმ აგენტისთვისაა, რომელიც ამ სამუშაოს გააგრძელებს და ამ სესიის ჩატს ვერ ხედავს.
> სესია: "RAM and Charging Rules parameters". რეპოები: `easyvibesuxui-sketch/EquipmentProfile` და `easyvibesuxui-sketch/Syn-Design-System`. ორივეში ბრენჩია `claude/epic-cannon-j442n6`.

---

## 1. მიზანი: რას ვაკეთებდით და რატომ

- RAM-ის Administration-ში აიწყო ახალი გვერდი **Rules** (Workflows → Rules), სადაც ადმინი მართავს:
  - **Charging rules (Release policy)**: რამდენი ერიცხება კლიენტს აღების ან დაბრუნების დღისთვის, იმის მიხედვით, საათის რომელ დროს აიღო ან დააბრუნა ტექნიკა;
  - **Daily booking job**: ყოველდღიური ავტომატური ჯობი. დღეს დასრულებულ და ჯერ კიდევ In progress ბუქინგებს დასრულების თარიღს ხვალისკენ გადაწევს.
- საფუძველი იყო მფლობელის Figma ფრეიმები (RAM (Copy) ფაილი) და Syn დიზაინ სისტემა. ინტერფეისი უნდა იყოს **მფლობელის საკუთარი RAM/SAM UI-ის** სტილში და არა გამოგონილი.
- შედეგი:
  - React პროტოტიპი EquipmentProfile რეპოში;
  - გადახედვის არტიფაქტი, სადაც მფლობელი კომენტარებს ტოვებს;
  - იგივე ფლოუ Figma-ში.

## 2. რა გაკეთდა

### ეკრანები

1. **Rules – general layout** (`#administration` / `#administration-rules`):
   - ზემოთ გვერდის ლეიბლია "Rules", მის ქვეშ Cultured (#F1F1F1) ფონზე ორი ბლოკი.
   - **Daily booking job ქარდი**: Syn `Card`, სათაური "Daily booking job". ჰედერში მწვანე on/off Switch-ია და მის გვერდით "Enabled"/"Disabled". ტექსტი ერთი წინადადებაა: *"Every day, bookings that are still In progress on their end date are extended by one day."* ფონზე დეკორატიული აიქონია "daily-schedule": კალენდარი სიით და საათი კუთხეში (მფლობელის არჩეული ვარიანტი A).
   - **სიის ქარდი**:
     - ტულბარი: ძებნა "Search" და პირველადი ღილაკი "+ Rule".
     - ცხრილის სვეტები: Rule | Condition | Day charged | Status | Creator | Creation date | "...". მაგალითად Condition = `Later than 16:00 · 12:00 · 08:00`, Day charged = `0% · 50% · 100%`.
     - ფუტერში "Count N".
     - თითო რიგის "..." მენიუ: Edit, Disable (stop-in-circle) ან Activate (check-in-circle), Delete.
2. **ცარიელი მდგომარეობა** (`#administration-rules-empty`): აიქონი `empty-state` და ტექსტი "List is empty". თუ ძებნამ არაფერი იპოვა: "No rules match “…”".
3. **Create / Edit Rule დრავერი** (Syn Drawer, აპის `PanelDrawer`-ით):
   - **Type**: Pick up / Return (ChoiceSwitch).
   - მუქი (muted) ახსნა.
   - **სამი ოფშენი**. თითოეულში დრო (TextField, საათის აიქონის გარეშე) და "Day charged" პროცენტი (TextField `suffix="%"`, ნაგულისხმევად 0 / 50 / 100).
   - **Status** სვიჩი. ნაგულისხმევად Enabled, Return-ზეც.
   - ფუტერი: Discard და Create/Update. ღილაკი გამორთულია, სანამ ფორმა ვალიდური და შეცვლილი არ არის.
   - ვალიდაცია: დრო 00:00–23:59; რიგი "Later than option N" / "Earlier than option N"; პროცენტი 0–100.

### ფაილები (EquipmentProfile)

| ფაილი | რა არის |
|---|---|
| `src/data/rules.ts` | ტიპები (`ChargingType`, `RuleType`, `RuleKind`, `Tier`, `ChargingRule`), `ruleTypes` (name/option/condition/hint), `TIER_COUNT=3`, `defaultPercents=[0,50,100]`, `inOrder`, `parseTime`, `dailyJob`, `sampleRules` (15 რიგი, მე-11 გამორთულია), `currentAdmin` |
| `src/admin/RulesPage.tsx` | გვერდი: `DailyJobCard`, ტულბარი, ცხრილი, ძებნა, toggle/remove/save |
| `src/admin/RuleDrawer.tsx` | Create/Edit დრავერი. Daily-ის ტოტი კოდში ჯერ კიდევ დგას, მაგრამ UI-დან არ იხსნება |
| `src/admin/AdministrationPage.tsx` | Administration-ის მეორადი ნავიგაცია: ჯგუფები, `#administration-<id>` ბმულები, მიმაგრებული "Automatic Jobs / Rules" |
| `src/admin/Admin.css` | ლეიაუთი, ცხრილის სვეტების სიგანეები (11/25/15/13/15/11% და 88px; min-width 1000px), `.ep-tiers` გრიდი (200px + 120px), ჯობის ქარდი (`--syn-action-toggle` → `--syn-status-success`) |
| `src/shared/CardArt.tsx` | ქარდის ფონის აიქონები (ჯერ მხოლოდ `daily-schedule`), რომლებიც Syn Card-ის `art`-ს გადაეცემა |
| `src/shared/ActionMenu.tsx` | "..." მენიუ. ტულთიპი იმალება, როცა მენიუ ღიაა (`tooltip={open ? false : undefined}`) |
| `src/layout/AppShell.tsx/.css` | `brand`, `admin` (RAM ვორდმარკი, Create-ის გარეშე, ბურგერი, Title 1 მოდულის სახელი), `mainClassName`; Settings-ის id = `administration` |
| `src/App.tsx` | `ProfileApp` და `App`. `readRoute()` კითხულობს `#administration-…` ჰეშს |
| `CLAUDE.md` | Syn-თან მუშაობის წესები და "Design rules (owner's)" → "Card background icon" |
| `README.md` | Administration Rules სექცია და ქარდის ფონის აიქონის წესი |

### Syn (Syn-Design-System, ბრენჩი `claude/epic-cannon-j442n6`)

- `260cc9b`: Tooltip ნაგულისხმევად **ქვემოთ** იხსნება. სხვა მხარეს მხოლოდ მაშინ, როცა ქვემოთ ადგილი არ არის.
- `a83195f`: merge `claude/ecstatic-bardeen-…`-იდან. შედეგები:
  - tooltip/IconButton ქვემოთ;
  - Segmented-ის track და thumb;
  - Map-ში ორივე მხარის გაერთიანება;
  - atomic-layers-ში ColorDot და MapEmptyState.
- `ca241e5`: `Card`-ს დაემატა `art?: IconName | ReactNode` პარამეტრი, CSS კლასებით `.syn-card--art` და `.syn-card__art`, და წესი ჩაიწერა `docs/components.md`-ში.
- EquipmentProfile-ის სუბმოდულის (`vendor/syn-design-system`) პოინტერი `ca241e5`-ზეა.

### Figma

- ფაილი RAM (Copy), key `9ae7MptHeaaaC1wdeq3jGo`, Administration გვერდი (`7478:75213`), სექცია `10772:17346`: https://www.figma.com/design/9ae7MptHeaaaC1wdeq3jGo/RAM--Copy-?node-id=10772-17346
- ფრეიმები:
  - Rules – general layout: `10772:17347`. ჯობის ქარდი `10772:17726`, ფონის აიქონი `10795:17436`.
  - Create Rule – Pick up: `10772:18135`.
  - Create Rule – Return: `10772:18275` (Status Enabled).
- საათის აიქონები დამალულია. "Edit Daily Booking Job" ფრეიმი წაშლილია.
- Figma-ს Syn ბიბლიოთეკის Card კომპონენტს `art` ვარიანტი **არ** აქვს და არც შეცვლილა.

### გადახედვა

- არტიფაქტი "RAM Charging Rules": https://claude.ai/artifact/5VnjY9sDbfPTkuB48U3phe (ბოლო ვერსია 17).
- აწყობა: `npm run build:single` → `dist-single/index.html`. HTML-ში ემატება სკრიპტი, რომელიც ჰეშის არქონისას `#administration`-ს სვამს, და `<title>RAM Charging Rules</title>`.

### ბოლო commit-ები (EquipmentProfile)

- `4402194`: ქარდის ფონის აიქონის წესი ყველგან (Syn Card `art`, პოინტერი, CLAUDE.md, README).
- `43a4773`: აიქონი A, მფლობელის წესით განთავსებული.
- `ad9045f`: შუალედური ვარიანტი (repeat arrow), რომელიც მერე A-მ ჩაანაცვლა.

## 3. გადაწყვეტილებები და მიზეზები

- **Enable → Activate**: ისე, როგორც SAM Notification Center-შია. Disable = stop-in-circle, Activate = check-in-circle.
- **Daily booking job სიიდან ზემოთ, ქარდში გადავიდა**: ორგანიზაციაზე ერთია, ამიტომ რიგი არ უნდა იყოს. ადგილი აიღო general layout-ის ზედა ქარდმა (Design system library (Copy), `uNTCaDLpRs00HJFMOWXxP6`, node `7966:19001`).
- **ჯობის ქარდი მინიმალურია**: მფლობელის კომენტარების მიხედვით ქარდზე არ არის:
  - საათი;
  - "..." მენიუ;
  - "Runs daily at" ტაილი;
  - რთული ახსნა.

  რჩება მხოლოდ ჩართვა/გამორთვა (მწვანე Switch) და ერთი მარტივი წინადადება. გაშვების დრო (23:00) მონაცემებშია, UI-ში არ ჩანს.
- **ფონის აიქონი**: მფლობელს კალენდარი არ მოეწონა ("not relevant"). ინსპირაციიდან აირჩია ვარიანტი A: კალენდარი, სია და საათი.
- **ფონის აიქონის განთავსების წესი** (მფლობელის, "დაიმახსოვრე"):
  - ცენტრში, ჰორიზონტალურად და ვერტიკალურად;
  - ~64px 80px ქარდში;
  - Cultured #F1F1F1;
  - მთლიანი (არასდროს მოჭრილი), არ ტრიალებს;
  - კონტენტი მის ზემოთაა, ეკრანის წამკითხველი გამოტოვებს (`aria-hidden`).

  ეს წესი Syn Card-ის `art`-შია ჩაშენებული და ხელით არასდროს ისმება. მფლობელმა აირჩია: Syn-იც და პროექტის CLAUDE.md-იც.
- **სამი ოფშენი თითო წესზე**: მფლობელის ფორმულირებით, "X დრომდე → 0%, Y დრომდე → 50%, Z დრომდე → 100%", და იგივე აღებაზე.
- **საათის აიქონები არსად**: არც დრავერში, არც Figma-ში.
- **ტულთიპი ქვემოთ**: მფლობელის წესი, Syn-შია. ActionMenu ღია მენიუსას ტულთიპს მალავს, რომ Edit არ დაიფაროს.
- **"+ Rule" პირდაპირ charging დრავერს ხსნის**: SAM-ის "Choose alert type" პოპაპის ნაბიჯი აღარ საჭიროა, რადგან Daily job ქარდში გადავიდა.

## 4. ტექნიკური დეტალები

- **სტეკი**: React 18 + TypeScript + Vite. Syn არის git სუბმოდული `vendor/syn-design-system`, ალიასით `@syn/design-system`.
- **Syn კომპონენტები**: Drawer, TextField (`suffix`, `iconStart`, `hideLabel`, `error`, `onClear`), Switch, Button, IconButton (ჩაშენებული ტულთიპი), Card (`title`, `actions`, `art`), ColorDot, Icon, Dialog, Segmented, EmptyState.
- **აპის საერთო ნაწილები**: `ActionMenu`, `ChoiceSwitch`, `PanelDrawer`, `dotted()` (თარიღი dd.mm.yyyy).
- **Syn ტოკენები**:

  | ტოკენი | მნიშვნელობა |
  |---|---|
  | `--syn-status-success` | Mantis #71c562 |
  | `--syn-surface-muted` | Cultured #F1F1F1 |
  | `--syn-action-toggle` | Dark Sienna, ნაგულისხმევი სვიჩი |
  | `--syn-text-disabled` | გამორთული ტექსტი |
  | shadow-default | `1px 3px 6px rgba(21,21,21,.08)` |

- **მონაცემების სტრუქტურა** (mock, სანამ API არ არსებობს):
  ```ts
  interface Tier { time: string /* "HH:MM" */; percent: number }
  interface ChargingRule {
    id: string; type: 'pickup' | 'return' | 'daily';
    time: string;   // მხოლოდ daily: გაშვების დრო, მაგ. "23:00"
    tiers: Tier[];  // charging: ზუსტად 3; daily: []
    enabled: boolean; creator: string; created: string /* ISO */;
  }
  ```
  - `inOrder(type, earlier, later)`: Return-ის დროები იზრდება (X < Y < Z), Pick-up-ის კლებულობს (X > Y > Z).
  - `parseTime` იღებს "9", "930", "0930", "9:30" და აბრუნებს "09:30" ან null-ს.
- **როუტინგი**: ჰეშით. `#administration`, `#administration-<section>`, `#administration-rules-empty`.
- **ბრძანებები**:
  - `npm ci`: საჭიროა, თუ node_modules არ არის;
  - `npm run build`;
  - `npm run build:single`: ერთფაილიანი გადახედვისთვის.
  - გადახედვის ფაილი სკრეჩპადში იწყობა და არტიფაქტად ქვეყნდება იმავე URL-ზე.
- **მნიშვნელოვანი წესები** (CLAUDE.md და მფლობელი):
  - **Syn**-ში არაფერი იცვლება, არ კომიტდება და არ იპუშება მფლობელის აშკარა თანხმობის გარეშე. ეს ეხება PR-ს, merge-ს და სუბმოდულის პოინტერის გადაწევასაც. Syn-ის `main`-ს არასდროს ვეხებით.
  - Syn-ში ჩასამატებელი რამე ჯერ აპში შენდება (`src/shared/` ან scoped CSS) და ეუბნები, რომ შეიძლება Syn-ში გადავიდეს.
  - პუში მხოლოდ `claude/epic-cannon-j442n6`-ზე. PR მხოლოდ თხოვნით.
  - კომიტში მოდელის ID არ იწერება.
  - არტიფაქტის კომენტარებზე პასუხი თრედშივე იწერება. რეზოლვი მხოლოდ თხოვნით. სესიაში კი ერთი მოკლე ხაზი.
- **Figma MCP**: `use_figma` / `get_screenshot` / `get_metadata`. მფლობელის ინსტანსები კლონირდება: Timepicker input, Default size toggle, Buttons large, Text indicator names, Ation Button. SVG ემატება `createNodeFromSvg`-ით.
  - ცნობილი პრობლემა: ასეტების ჩამოტვირთვა პროქსის 403-ით იბლოკება. გამოსავალია base64 სკრინშოტები და Syn-ის აიქონები.
- **RAM MCP** (`syniotec_RAM`): ბუქინგის სტატუსების სანახავად გამოიყენებოდა. შეიძლება ხელახალი ავტორიზაცია დასჭირდეს.

## 5. რა დარჩა და ცნობილი პრობლემები

- **ღია შეთავაზებები** (მფლობელს არ უთქვამს "კი", თვითონ არ გააკეთო):
  - დრავერის Status სვიჩებიც მწვანე გახდეს, როგორც ჯობის ქარდზე;
  - სად უნდა შეიცვალოს ჯობის გაშვების დრო (ახლა UI-ში არსად);
  - `CardArt`-ის აიქონი Syn-ის აიქონების ნაკრებში გადავიდეს.
- Figma-ს Syn ბიბლიოთეკის Card-ს `art` ვარიანტი არ აქვს (კოდშია, Figma-ში არა).
- `RuleDrawer`-ში Daily-ის ტოტი მკვდარი კოდია. თუ დრო ქარდიდან არ იცვლება, შეიძლება წაიშალოს.
- მონაცემები mock-ია, API და პერსისტენცია არ არის. Daily job-ის ბექენდ ლოგიკა არ არის დაწერილი, მხოლოდ UI.
- Syn-ის ბრენჩი `claude/epic-cannon-j442n6` `main`-ში არ არის შერწყმული. ეს მფლობელის გადაწყვეტილებაა.
- ახალი კომენტარის მოსვლისას:
  1. წაიკითხე თრედი;
  2. შეცვალე აპი და, თანმიმდევრულობისთვის, Figma ფრეიმებიც;
  3. გაუშვი `npm run build:single`, ჩასვი ჰეშის სკრიპტი და სათაური;
  4. გააკეთე commit და push;
  5. ხელახლა გამოაქვეყნე არტიფაქტი;
  6. უპასუხე თრედში.

## 6. ტერმინები და ბიზნეს-ლოგიკა

- **RAM**: syniotec-ის Rental/Asset Management პროდუქტი (ტექნიკის გაქირავება, ბუქინგები, კონტრაქტები). აქ მისი Administration-ია.
- **SAM**: syniotec-ის მეორე პროდუქტი. მისი UI (Notification Center, "Choose alert type" პოპაპი, ვიჯეტ-ქარდები) ინსპირაციის წყაროა.
- **Syn**: მფლობელის დიზაინ სისტემა. React კომპონენტები და ტოკენები, პლუს Figma ბიბლიოთეკა.
- **Charging Rules / Release Policy**: წესი, რომელიც განსაზღვრავს, აღების ან დაბრუნების დღის რა წილი ერიცხება კლიენტს.
  - **Return** ("Earlier than"): თუ ტექნიკა დაბრუნდა X-მდე, დაბრუნების დღე 0%-ით ერიცხება; Y-მდე 50%; Z-მდე 100% (X < Y < Z). მოქმედებს ყველაზე ადრეული შესაბამისი დრო.
  - **Pick-up** ("Later than"): თუ აიღეს X-ის შემდეგ, აღების დღე 0%-ით ერიცხება; Y-ის შემდეგ 50%; Z-ის შემდეგ 100% (X > Y > Z). მოქმედებს ყველაზე გვიანი შესაბამისი დრო.
- **Daily booking job**: ყოველდღე (23:00) ბუქინგს, რომლის დასრულების თარიღი დღესაა და სტატუსი **In progress** (პლანერში მწვანე), დასრულების თარიღი ხვალზე გადაეწევა: დღეს არ დაბრუნდა, ქირა ერთი დღით გრძელდება. **Completed, Planned და Reserved** ბუქინგებს არ ეხება. ორგანიზაციაზე ერთია და მხოლოდ ირთვება/გამოირთვება.
- **RAM ბუქინგის სტატუსები**: Planned, Reserved, In progress (ongoing, მწვანე), Completed.
- **Cultured**: #F1F1F1, Syn-ის `--syn-surface-muted`. **Mantis**: #71c562, `--syn-status-success`.
- **General layout / Settings template**: Administration-ის გვერდის შაბლონი: გვერდის ლეიბლი (ან ტაბები), ზემოთ შემაჯამებელი ქარდი, ქვემოთ სიის ქარდი, ყველაფერი Cultured ფონზე.
