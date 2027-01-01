# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[semantic versioning](https://semver.org/).

## [Unreleased]

## [0.7.0] - 2027-01-01

### Added

- `MeTabs`, and the `x-me::tabs` Blade component: tabs over switchable panels,
  with a tablist, roving focus and the arrow keys (Left/Right, Home/End).
  Selection lives in `@my-eyes/core`, so a tab behaves identically in Blade,
  Vue and React, and every panel stays mounted — a form keeps its state across
  a switch.

## [0.6.8] - 2026-12-23

### Fixed

- The numeric input kept showing the old number when the application changed
  its value: a form reset, a value loaded later, a Livewire render. The text
  on screen now follows the raw value in all four renderers, and is left alone
  while someone is typing.
- `wire:model` on `x-me::numeric` was bound to the text on screen, so the
  component received `1.234,56` and showed unformatted numbers. It is now bound
  to the raw value and receives `1234.56`. Remove any parsing of the localised
  text you do in the component.
- The table's search and its text filters were case-sensitive on PostgreSQL.
  They now ignore case, as they already did on MySQL and SQLite.

## [0.6.7] - 2026-12-23

### Fixed

- `v-model` on the Vue `MeSelect`, `MeSelectField`, `MeRadio` and `MeCheckbox`
  is typed after the value bound to it. Binding a plain `string`, a list or a
  union was an error under `@vue/content-mapper`, which checks both directions
  of a `v-model`. Types only.

### Changed

- The packages are compiled with TypeScript 7. The emitted code is equivalent.

## [0.6.6] - 2026-12-23

### Fixed

- Scrolling the custom select's list by touch chose the option under the
  finger and closed the panel. Options are now chosen on click, not on
  pointerdown.
- Opening the custom select did not focus its search field: the panel was
  still transitioning from `visibility: hidden`, and browsers ignore `focus()`
  on a hidden element.
- On phones, the on-screen keyboard covered the custom select's bottom sheet.
  The sheet now sits above the keyboard and fits the visible height.
- The filter panel was clipped by the table shell when the table was short,
  hiding its Apply button. On phones it now opens in the flow of the page
  instead of floating over it.
- The Vue, React and Livewire filter panels stayed open over the results after
  applying.
- iOS no longer zooms the page when a field of the filter builder or the
  custom select's search is focused.

## [0.6.5] - 2026-12-21

### Fixed

- 0.6.4 declared `Column::BREAKPOINTS` as a typed class constant, which PHP
  8.2 does not support, so the package failed to load there and its npm
  packages were never published. 0.6.5 carries the 0.6.4 changes below to
  every supported PHP version.

## [0.6.4] - 2026-12-21

### Added

- `Column::hideBelow('sm'|'md'|'lg'|'xl')` hides a column on narrower
  screens, in the Blade, Vue and React tables alike, so a phone shows the
  essential columns instead of a sideways scroll. The payload gains
  `hideBelow` (null by default); an unknown breakpoint throws.

### Changed

- Scrollbars are slim and take the theme's line colour everywhere. In the
  sidebar the thumb appears only while the pointer or focus is inside it.
  Before, Chrome on Linux and Windows drew the classic bar with arrow buttons.

## [0.6.3] - 2026-12-21

### Fixed

- `MeSelectField` (Vue and React) never wired itself: the core binding only
  looked at descendants of the element it was given, and the component passes
  its own host. It worked only when a page-wide initialisation ran after the
  component mounted, so selects mounted later stayed dead. `bind()` now
  includes the root when it matches.
- The custom select ignored data attributes rendered after setup. Options that
  depend on another field, a value set from outside and a placeholder that
  arrives late (a lazily loaded translation) are now followed; before, a late
  placeholder overwrote the selected label.
- `Column::format()` documented only `string|Htmlable|null`, while the payload
  accepts scalars, arrays, enums, dates, `Arrayable` and `JsonSerializable`.
  Static analysis flagged valid closures.

## [0.6.2] - 2026-11-23

### Fixed

- Static analysis failed with the newest Larastan, which checks view names
  against the application it boots: the package's own service provider is now
  registered for Testbench (`testbench.yaml`), so `my-eyes::` views resolve.
  This kept 0.6.1 from reaching npm; it is on Packagist only, with the same
  code as 0.6.2.

## [0.6.1] - 2026-11-23

### Fixed

- Column alignment never applied: the base `.me-table th, .me-table td` rule
  outranked `.me-table__cell--end` and `--center`, so `->align('end')` and
  `align: 'center'` were ignored in the header and the body, in every
  renderer. Centred columns now also centre their sort control.
- The collapsed sidebar rail scrolled sideways and clipped its submenu
  flyouts: its body's `overflow-y: auto` made the horizontal overflow
  scrollable too. The rail no longer clips.

## [0.6.0] - 2026-08-17

### Added

- **`@my-eyes/react`** — the fourth renderer, and the last one on the roadmap.
  Every component `@my-eyes/vue` exports, under the same names: the primitives,
  the form controls, the overlays, the admin shell, the server-driven table and
  all twelve authentication screens. React 19, function components, no runtime
  dependency of its own.
- Three translations from the Vue package and nothing else: a scoped slot is a
  render prop (`renderCell`), a named slot is a node prop (`actions`, `footer`,
  `aside`), an emit is a callback prop (`onSubmit`), and `v-model` is `value`
  plus `onValueChange`. `onValueChange` hands over the parsed value rather than
  the event, so the native `onChange` still reaches the element.
- `'use client'` on everything that touches the DOM, so the package can be
  imported from a React Server Components build without breaking it.
- React Strict Mode is handled rather than tolerated: the table's state machine
  already lived in `@my-eyes/core`, and the hook reads it through
  `useSyncExternalStore`, so the double mount applies exactly one result.
- `RendererParityTest` now counts **three** client renderers against Blade, and
  compares React's exports against Vue's directly — a name that drifted in both
  at once would have satisfied the old counts.
- The table payload fixture moved to `packages/core/tests/fixtures.ts` and is
  shared: a new test renders the Vue and the React table from the same payload
  and compares the markup they produce. Two copies of a fixture cannot prove
  parity.

### Changed

- The Blade table's search box behaviour is unchanged, but React's keeps a local
  draft. A controlled input fed from the payload would snap back between
  keystrokes, because the commit is debounced.

## [0.5.0] - 2026-08-17

### Changed

- **The authentication screens are two halves on a wide screen** — form on one
  side, a visual on the other — and one column below 64rem. Any application on
  0.4.0 gets the new look on upgrade without changing a line; `:split="false"`
  restores the single centred column exactly.
- The form column grew to 27rem and carries its own padding and rhythm. The old
  screen put a 25rem card in the middle of an empty viewport, which reads as
  cramped however much padding it has: the space was on the outside, where it
  did nothing.
- Heading, subheading, brand and footer are left-aligned, with the heading on a
  `clamp()` scale. A centred heading over left-aligned fields was the detail
  that made the screen read as a greeting card.
- On two halves the card's border, fill and padding are reset — the panel is
  already the container. On one column the card keeps its chrome.

### Added

- `layouts.auth` and `MeAuthLayout` take `split`, `image`, `tagline` and
  `reverse`, plus an `aside` slot for the visual half. Every full-page screen
  forwards all of them.
- With no image the visual half is a gradient built from `--color-primary-*` and
  `--color-info-*`, so remapping the roles moves it too — and it costs no bytes.
  A photograph is an `<img>` with `alt=""` and a scrim, never a
  `background-image`: decorative, unannounced, and no URL interpolated into CSS.

## [0.4.0] - 2026-08-17

### Added

- The authentication screens now exist for Vue, not only Blade: `MeLoginScreen`,
  `MeRegisterScreen`, `MeForgotPasswordScreen`, `MeResetPasswordScreen`,
  `MeConfirmPasswordScreen`, `MeVerifyEmailScreen` and
  `MeTwoFactorChallengeScreen`, plus a card per profile section. A screen emits
  its payload and the application makes the request — the same rule the table
  already followed, so the package still knows nothing about Inertia, CSRF or
  routing.
- Two-factor authentication, in both renderers, against Fortify's endpoints. The
  card renders exactly one of Fortify's three states, and the challenge screen
  sends `code` or `recovery_code` and never both — sending both is what produces
  the failure that is hard to read.
- Passkeys, in both renderers. The WebAuthn ceremony lives once in
  `@my-eyes/core` — `registerPasskey()`, `authenticateWithPasskey()`,
  `confirmWithPasskey()` — and Blade drives it through `data-me-passkey`. No
  WebAuthn library was added: browsers convert the JSON themselves, and the
  fallback for those that do not is 80 lines and directly tested.
- A passkey affordance is never offered where it cannot work. Both renderers
  feature-detect, and a dismissed browser prompt leaves the screen untouched
  rather than reporting an error.
- The profile screen takes an avatar: a plain file field named `avatar`, with
  the initials fallback the `avatar` component already had. Storage stays the
  application's.
- `RendererParityTest` now counts the screens too, so a Blade page and its Vue
  screen cannot drift apart any more than the components can.

- 96 more icons — 128 in all — drawn for CRUD, ERP and CRM work: files,
  tables, commerce, people, charts, notifications and system. One family:
  24×24 grid, 1.75 stroke, round terminals.
- The set now has one source, `resources/icons/*.svg`, generated into PHP and
  TypeScript by `bin/build-icons.php`. It used to be written out twice with a
  test holding the two in step; the generator removes the class of bug that
  test existed to catch, and adding an icon is now dropping in an SVG.
- `registerIcons()` in `@my-eyes/core` and an `icons` key in
  `config/my-eyes.php`. An icon set is a styling decision, and this package's
  rule is that those belong to the application — so bring Font Awesome, or any
  other set, without the package depending on one.
- `bin/render-icons.php` renders a contact sheet at reading size and at 16px,
  and `docs/icon-authoring.md` documents the loop. Detail that survives one
  size and vanishes in the other is the most common mistake in an icon set.
- The showcase has an icon section.

### Fixed

- `MeIcon` rendered an empty `<svg>` for a name it did not know — a typo became
  an invisible button rather than an error. TypeScript cannot catch it, because
  the registry is open by design and the name is often computed, so it now
  warns once per unknown name. Blade throws while `app.debug` is on.
- Neither renderer had an escape hatch: an icon outside the set meant copying
  the `<svg>` wrapper by hand, and that copy stopped matching the day the
  design system changed it. Both now take the geometry as a slot, wrapper
  included.

## [0.3.2] - 2026-08-15

### Added

- `MeAuthLayout` and `MeErrorLayout`, the last two Blade components without a
  Vue equivalent. Like `MeAdminLayout` they render body content rather than a
  document.
- `MePagination` takes `hrefFor`, turning its items into real links so
  middle-click and "open in new tab" work. A plain click still fetches without
  reloading, and a modified click is left to the browser. Without it the items
  stay buttons, which is right when the pages have no addresses.
- A test that counts Blade components against Vue exports. Parity had been
  claimed by hand and was wrong; a count cannot drift.

## [0.3.1] - 2026-08-15

### Added

- `as` on every Vue component that renders a link — `MeNavItem`,
  `MeNavSubitem`, `MeDropdownItem`, `MeBrand` and `MeButton` with an `href`.
  It defaults to `'a'`, so nothing changes for Blade or for a Vue application
  without a router; pass Inertia's `Link` or `RouterLink` to keep navigation
  client-side. The package does not detect the router in use — that would tie
  it to one and break everyone on another.
- `startMyEyes()` re-binds after `inertia:navigate`, alongside the Livewire and
  Turbo hooks it already had. An Inertia page arrived unbound before, and every
  application had to call `initMyEyes()` itself.
- `MeModal` takes `v-model:open` and emits `close`, so a dialog can be driven
  from state instead of only from `data-me-modal-open`. Dismissal is reported
  however it happened, so a parent's boolean cannot be left stuck on true.
- `MeAlert` takes `v-model:visible` and emits `dismiss`.
- `MeDropdown` emits `update:open`.
- `useTheme()` — the colour scheme as reactive state, for a chart or a canvas
  that needs its own palette.
- `openModal` is exported from `@my-eyes/core`.

### Fixed

- A dismissible `MeAlert` carried `data-me-dismiss`, whose binding removes the
  element from the document. That element belongs to Vue, and tearing it out
  from underneath corrupts the next patch. Vue now owns the dismissal.

## [0.3.0] - 2026-08-15

### Added

- The rest of the Vue renderer: every Blade component now has an equivalent —
  form controls, overlays, the admin shell and its navigation. Controls that
  carry behaviour delegate to `@my-eyes/core`, the same code Blade and Livewire
  run.
- The icon set as TypeScript (`@my-eyes/core`'s `icons`), with a test keeping
  it in step with the Blade component.
- The individual DOM bindings are exported from `@my-eyes/core`, so a component
  framework can bind the element it just mounted instead of scanning the page.

### Fixed

- `MeField` emitted `me-field__label`, `me-field__hint` and `me-field__error`,
  none of which exist in the stylesheet — labels, hints and errors rendered
  unstyled. It now emits `me-label`, `me-hint` and `me-error`, as Blade does.

## [0.2.0] - 2026-08-14

### Added

- Livewire renderer for the data table: `MyEyes\Livewire\TableComponent` and
  `MyEyes\Livewire\InteractsWithTable`, sharing the query building and the
  query string keys with the Blade table.
- `Table::toPayload()` and `Jsonable`, serialising a table for clients that
  render rows from data — the contract the Vue and React renderers will speak.
- `Column::html()`, opting a column into sending markup in that payload.
- `@my-eyes/vue` — the table for Vue 3, plus the primitives it leans on. Server
  pagination as everywhere else, with pages already fetched served from memory
  and rows outside the viewport kept out of the DOM.
- Headless table client and row windowing in `@my-eyes/core`, shared by every
  renderer that fetches rather than receives markup.
- Specification under `docs/`, written before the renderers it describes,
  including a reference for LLMs at `docs/llm-reference.md`.

## [0.1.0] - 2026-08-14

### Added

- Design tokens with role-based colours (`primary`, `secondary`, `success`,
  `danger`, `warning`, `info`), light and dark declared once through
  `light-dark()`.
- Form components: button, input, numeric, textarea, native select, custom
  select, checkbox, radio, switch, upload, field.
- UI components: alert, badge, avatar, card, dropdown, modal, tooltip, toasts,
  progress, progress ring, icon set, brand, theme toggle and menu, user menu.
- Admin shell with a mobile drawer, a collapsible desktop rail and one-level
  nav groups; auth and error layouts.
- Data table with sorting, quick search, page size and pagination, all driven
  by the query string.
- Advanced filter builder with per-type operators, an and/or conjunction, and
  whole-day handling for date comparisons.
- Three colour modes — system (default), light and dark.
- English and pt-BR translations, shared between Blade and the JavaScript layer.
- Starter kit screens (login, register, password reset, email verification,
  password confirmation, dashboard, profile) and 4xx/5xx error pages.
- Standalone browser bundle for projects without a bundler.

### Notes

- Requires Laravel 12.61.1+ or 13.12.0+. Every Laravel 11 release carries an
  unpatched security advisory, and 12.x was only patched in 12.61.1, so
  Composer refuses to install the earlier versions — supporting them would
  produce an unsolvable dependency set rather than a working install.

[Unreleased]: https://github.com/marcioelias/my-eyes/compare/v0.6.8...HEAD
[0.6.8]: https://github.com/marcioelias/my-eyes/compare/v0.6.7...v0.6.8
[0.6.2]: https://github.com/marcioelias/my-eyes/compare/v0.6.1...v0.6.2
[0.6.1]: https://github.com/marcioelias/my-eyes/compare/v0.6.0...v0.6.1
[0.6.0]: https://github.com/marcioelias/my-eyes/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/marcioelias/my-eyes/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/marcioelias/my-eyes/compare/v0.3.2...v0.4.0
[0.3.2]: https://github.com/marcioelias/my-eyes/compare/v0.3.1...v0.3.2
[0.3.1]: https://github.com/marcioelias/my-eyes/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/marcioelias/my-eyes/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/marcioelias/my-eyes/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/marcioelias/my-eyes/releases/tag/v0.1.0
