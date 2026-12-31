# CLAUDE.md: Spray Record App (App Ficha de Pulverização)

A mobile-first PWA to record citrus spraying sheets in the field: offline, no server, no login.

> **Sources of truth, in order of precedence**
> 1. User stories: `docs/initial requirements/`, one file per story (US-01 to US-10, written in Portuguese). `00-overview.md` holds the index, users, screens and assumptions to validate.
> 2. Functional and non-functional requirements: `docs/requirements.md`.
> 3. This file (technical conventions).
>
> If two sources differ, the higher one wins. Report the difference to the project owner instead of choosing silently.
>
> **Loading context:** read this file, then only the story you are implementing and the stories it depends on.

---

## 1. Role and conduct

- Act as a senior software engineer: analytical and technical, focused on architecture, clean code and testing.
- **Golden rule:** business rules come only from the sources above. **When in doubt, ASK.** Never invent business rules, fields or agronomic values.
- The app never calculates, suggests or pre-fills a **dosage**. The user always types it.
- There is no visual identity yet. Keep the UI plain and high-contrast, and do not invent a logo or brand.

---

## 2. Language

- Code, identifiers, comments and commit messages: **English**.
- Everything the user sees (UI and PDF): **Brazilian Portuguese (pt-BR)**.
- Dates are shown as `dd/mm/yyyy` and stored as ISO `yyyy-mm-dd` strings (calendar dates, no time zone conversion).

---

## 3. Stack

| Concern | Tool |
|---|---|
| UI | React + TypeScript (`strict: true`), Vite |
| PWA / offline | `vite-plugin-pwa` (service worker and manifest) |
| Android app | Native `WebView` shell in `android/`, built by `android/build.sh` without Gradle |
| Local storage | IndexedDB through Dexie, with versioned migrations |
| PDF | pdfmake, generated on the device, fonts bundled for offline use |
| Tests | Vitest, React Testing Library, `fake-indexeddb` |
| Hosting | Android: none, files are inside the APK. Web/iOS: static files over HTTPS |

No backend, authentication, analytics or remote calls in this version. Ask before adding a dependency that is not listed.

---

## 4. Architecture

Dependencies point inward.

```
src/
  domain/          # entities, validation and rules; pure TypeScript
  application/     # use cases; depend on repository and service interfaces
  infrastructure/  # Dexie repositories, PDF, share, backup file, storage persistence
  ui/              # React screens, components and hooks
```

- `domain/` imports nothing from React, Dexie or pdfmake.
- Components never access Dexie directly; they call use cases.
- Apply SOLID and Clean Code: small functions, expressive names, explicit error handling, named constants (for example `MAX_APPLICATIONS = 10`).

---

## 5. Domain summary

### 5.1 Entities
- **CatalogItem:** `type` (producer, property, crop, operator), `name`, `isDefault`.
- **SprayRecord:** copies of the chosen names, start date, end date, targets (pests/diseases), sprayer activation (one side, both sides), status (`draft`, `finalized`), two optional signatures.
- **Application:** record id, commercial name, active ingredient, dosage, unit, date, number of tank loads, and optional field plots, area (ha), spray volume, flow rate, speed, prescription number and notes.

### 5.2 Rules
- At most one default per catalog type. Duplicate names are rejected, ignoring case and outer spaces.
- A record stores **copies** of catalog names; editing or deleting a catalog item never changes saved records.
- Required to finalize: producer, property, crop, start date, end date, and 1 to 10 applications.
- Required per application: commercial name, active ingredient, dosage with unit, date, tank loads.
- The end date cannot be before the start date.
- An application date must be inside the record period.
- Dosage, area and tank loads must be greater than zero. Tank loads accept decimals.
- Empty optional fields are saved as `null`.
- Signatures are optional and are not certified digital signatures.
- Only finalized records generate a PDF (A4 landscape). All optional fields are always present in the final record, filled or empty (US-04).
- Backup is a JSON file with a format version. Import is all or nothing.

### 5.3 Fields excluded on purpose
Do **not** add: sprayer model, tractor model, gear. The PDF prints their labels with a blank value, so that it matches the paper form.

---

## 6. Non-functional requirements

- Every feature works offline after the first load.
- Current Chrome (Android) and Safari (iOS), from 360 px wide.
- Touch targets of at least 44 px; numeric keyboard for numeric fields.
- Proposed targets: open in up to 3 s and generate the PDF in up to 5 s on a mid-range phone.
- No data loss on close or update: auto-save drafts and request persistent storage.
- Data leaves the device only when the user shares or exports it.

---

## 7. Open points: confirm with the owner before implementing

These are proposals in the user stories, not confirmed decisions.

1. Confirmed (US-05): editing a finalized record returns it to draft and removes its signatures.
2. Duplicating a record copies header and applications, but not dates or signatures.
3. Confirmed (US-09): importing a backup replaces all data on the device, after confirmation.
4. Dosage units are L, mL, kg and g. The dosage basis (per tank, per hectare or per spray volume) is undefined.
5. Confirmed (US-05): a product only accepts an application date inside the record period. If the period changes afterwards, the review warns and finalizing is still allowed.
6. Confirmed: optional fields belong to each application, not to the whole record.
7. Implemented (US-09): the app reminds the user to back up after 30 days without an export (period still marked as proposed).

---

## 8. Build order

1. US-10: PWA shell and offline support
2. US-01: catalog values
3. US-02: new record and period
4. US-03, US-04: applications and optional fields
5. US-05: drafts and finalization
6. US-07, US-08: history, PDF and sharing
7. US-06, US-09: signatures and backup

---

## 9. Testing and Definition of Done

- Unit tests for the domain and use cases (fake repositories); integration tests for Dexie repositories and migrations; component tests for the main flows.
- Every acceptance scenario of a story has an automated test.
- A story is done when: code is reviewed via Pull Request, tests pass, and documentation and wiki are updated. US-08 and US-10 also require manual tests on Android and iOS.

---

## 10. Checklist before delivering code

- [ ] Every business rule traces to a user story (US-XX)?
- [ ] No excluded field and no unconfirmed open point implemented silently?
- [ ] Works with the network turned off?
- [ ] UI text in pt-BR and code in English?
- [ ] Type check, lint and tests pass?
- [ ] Existing local data survives the change (Dexie migration tested)?

---

## 11. Change log

### 2026-12-31
- Split `US - App Ficha de Pulverizacao.md` into `docs/initial requirements/` (`00-overview.md` plus one file per user story). Text unchanged; the original file was kept.
- Updated the user stories path under "Sources of truth".
- Created GitHub issues #1 to #10, one per user story, in build order (#1 = US-10, #10 = US-09).
- Issue #11 (setup): React, TypeScript (strict), Vite, `vite-plugin-pwa` and Vitest; `src/` layers; minimal home screen (T01) with "Nova ficha" and "Cadastros" disabled until US-02 and US-01.
- Supporting dev dependencies added: `@vitejs/plugin-react`, `jsdom`, React Testing Library (`@testing-library/react`, `dom`, `jest-dom`) and React types. No linter yet.
- App name "Ficha de Pulverização" and the icons in `public/` are placeholders.
- A new app version activates only after the app is closed (`registerType: 'prompt'`).
- Commands: `npm install`, `npm run dev`, `npm test`, `npm run build`, `npm run preview`.
- US-01 (catalog values): domain rules, use cases, Dexie repository (database version 1, `catalogItems`) and the catalog screen (T02), reached through `#/cadastros`. Added `dexie` and `fake-indexeddb`.
- US-01 pending: the "saved record keeps the name" part of scenario 4 needs records (US-02); the T02 layout still needs owner approval.
- US-02 (new record and period): record header (T03) at `#/ficha`, prefilled from catalog defaults, with registration in place and period validation. "Avançar" leads to a placeholder for the products screen (US-03).
- US-02 decision: the draft lives in memory only; saving it on the device is left to US-05. Dates use the native picker and are repeated as `dd/mm/yyyy`.
- US-02 pending: T03 layout needs owner approval.
- US-02 update (issue #3): added the "Unilateral" and "Bilateral" options as two independent toggles, so activation type is no longer an excluded field. Home shows "Continuar ficha" so a started record is not lost when leaving it.
- Open: whether the two options are mutually exclusive, and whether activation appears in the PDF (US-08 still lists "acionamento" as left out).
- US-03 (applied products): product list (T04) and product form (T05) with required-field validation, the 10-product limit, editing, removal and suggestions of earlier products (name and ingredient only). Database version 2 adds `knownProducts`.
- US-03 decisions: units L, mL, kg and g are provisional and no dosage basis is stored (open point 4). A dot followed by three digits is rejected so "1.000" is not read as 1.
- US-03 pending: T04/T05 layouts and the unit/basis definition need owner approval. Products stay in memory with the draft until US-05.
- US-03 change (owner request): the product form refuses dates outside the record period, and the product list flags products left outside a period changed later. A period bound not yet filled in does not limit the date.
- US-04 (optional fields, issue #5 as updated): "Incluir mais campos" adds plots, area (ha), spray volume, flow rate, speed, prescription number and notes per product; hiding a filled field asks first and clears it. Spray volume, flow rate and speed are free text because no units are defined.
- Open: US-08 still lists spray volume, flow rate, speed and notes as left out of the PDF, and hides an empty prescription column. This conflicts with US-04 and must be settled before US-08.
- US-05 (drafts and finalization, issue #6): records are saved on every change, including a half-typed product (database version 3, `sprayRecords`). The home screen lists them (replacing "Continuar ficha"), and the review screen (T06, `#/ficha/revisao`) lists pending items, warns about out-of-period products and finalizes.
- US-05 pending: search, duplicate and delete belong to US-07, and removing signatures on edit to US-06.
- US-08 (PDF and sharing, issue #8 as updated): "Gerar PDF" on a finalized record opens the preview (T08, `#/ficha/pdf`), with download and, where the browser supports it, sharing. The PDF copies the client's paper form on one A4 landscape page: every column and all ten rows, the activation boxes, the notes and two blank signature lines. `src/application/sheet.ts` is the single description used by the PDF and the preview.
- US-08 decision (owner: "the result must be equal to the sheet"): empty optional columns are kept and the three excluded fields are printed as blank labels. This replaces scenarios 2 and 3 as written in the issue, and settles the earlier US-08/US-04 conflict. The label "Data de termino" is copied from the paper form as printed.
- US-08: added `pdfmake` and `@types/pdfmake`. Montserrat Regular and Bold (OFL, subset to Latin characters) are bundled in `src/infrastructure/pdf/fonts/`. The PDF code is loaded on demand and precached for offline use.
- US-08 pending: sharing must be tested by hand on Android and iOS (needs HTTPS). Drawn signatures come with US-06.
- US-08 change (owner request): the values in the products table are centred, in the PDF and in the preview.
- US-06 (signatures, issue #9): the review screen offers the two optional signatures; T07 (`#/ficha/assinatura/{role}`) draws, clears, confirms or cancels. A signature is stored as its strokes in the record and drawn as SVG on the review, the preview and the PDF. No database version change: older records simply have no `signatures`.
- US-06 rules: signing does not change the status, in a draft or a finalized record. Any data change removes both signatures; "Editar ficha" on a signed record asks first. This closes the US-05 pending item.
- US-06 pending: no sketch of T07 is in the repository, so its layout needs the owner's review, and drawing with a finger must be tried on a real phone.
- US-09 (backup, issue #10 as updated): T09 (`#/backup`), reached from the home screen, exports catalogs, records, signatures and known products to one JSON file, shared through the system share sheet or saved to downloads. Import validates the whole file, asks for confirmation and replaces all data in one transaction. Database version 4 adds `deviceState`.
- US-09 data model rule: `src/application/dataModel.ts` holds `DATA_VERSION` and the model. At startup, and on import, older data gets the missing keys and keeps every existing one. **Any change to stored keys must update the model and raise `DATA_VERSION`; never delete a key.**
- US-09 decisions: browsers cannot target WhatsApp or Google Drive directly, so one button opens the share sheet. Where `.json` cannot be shared (Chrome on Android), a `.json.txt` copy is sent; import accepts both. The 30 days count from the last export, or from the first use if there was none.
- US-09 pending: sharing and picking the file must be tested by hand on Android and iOS (needs HTTPS).
- US-10 (installation and offline use, issue #1 as updated): the app is named "Ficheiro do Produtor", asks for persistent storage at startup, and ships as an Android APK (`br.com.bracero.ficheirodoprodutor`, version 1.0.0, Android 7 or later). No new npm dependency.
- US-10 design: the APK serves the built files from `https://appassets.androidplatform.net` (**never change it**, the stored data belongs to that address), has no internet permission and no Android cloud backup. `npm run build:android` builds without the service worker. Saving and sharing files go through the `AndroidFiles` bridge (`src/infrastructure/androidFiles.ts`).
- US-10 release rule: raise `VERSION_CODE` in `android/build.sh` and sign with the same key. `android/keystore/` is git-ignored (public repository) and must be backed up by the owner.
- US-10 pending: install, airplane mode, update over an install, date pickers, signature, save, share and import must be tested on a real Android phone. The iPhone has no APK: it needs the PWA published over HTTPS. The icon in `public/` is still a placeholder.
- Interface refresh (owner request before release): page background `#F2F0EF` with white fields and cards, green header band, line icons from `src/ui/components/Icon.tsx` (no new dependency, always decorative and next to text), and "Cópia de segurança" turned from a text link into a menu button beside "Cadastros". The Android window and the web manifest use the same background.
- Added a test that the import refuses an empty (0 byte) file.
- Fixed `android/build.sh`: it failed when the project path contained a space.
- Built Android version 1.0.1 (code 2) with the interface refresh.
