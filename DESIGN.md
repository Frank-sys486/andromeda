---
name: Andromeda Royalty Cruise
description: A contemporary yacht house for Philippine island voyages.
colors:
  canvas: "#f7f9f8"
  surface: "#ffffff"
  surface-muted: "#edf2ef"
  surface-strong: "#dbe5df"
  text: "#203c38"
  muted: "#596f68"
  accent: "#1b5148"
  accent-deep: "#113f37"
  line: "#d2ddd7"
  success: "#236c4b"
  error: "#b13d42"
  warning: "#855b20"
  info: "#2c687d"
  tour-field: "#173f3b"
  tour-text: "#f2f7f4"
  tour-muted: "#c0d8cc"
  tour-accent: "#d0e6db"
  receipt-paper: "#FBF7EE"
  receipt-ink: "#14213d"
  receipt-muted: "#6b7488"
typography:
  display:
    fontFamily: "Bodoni Moda, Georgia, serif"
    fontSize: "clamp(3.2rem, 5.65vw, 6rem)"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Bodoni Moda, Georgia, serif"
    fontSize: "clamp(2.3rem, 4vw, 3.8rem)"
    fontWeight: 400
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Bodoni Moda, Georgia, serif"
    fontSize: "1.65rem"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "1rem"
    lineHeight: 1.65
  marketing-body:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "0.88rem"
    lineHeight: 1.9
  label:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "0.85rem"
    fontWeight: 500
    lineHeight: 1.65
  navigation:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "0.75rem"
    lineHeight: 1.65
  control:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.65
rounded:
  control: "4px"
  input: "10px"
  panel: "12px"
  viewer-overlay: "3px"
spacing:
  compact: "0.5rem"
  item: "1rem"
  panel: "1.4rem"
  column: "2rem"
  section: "7rem"
  gutter: "clamp(1.25rem, 5vw, 5.5rem)"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.canvas}"
    typography: "{typography.control}"
    rounded: "{rounded.control}"
    padding: "0.8rem 1.5rem"
  button-primary-hover:
    backgroundColor: "{colors.accent-deep}"
    textColor: "{colors.surface}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    typography: "{typography.control}"
    rounded: "{rounded.control}"
    padding: "0.8rem 1.5rem"
  button-danger:
    backgroundColor: "{colors.error}"
    textColor: "{colors.surface}"
    typography: "{typography.control}"
    rounded: "{rounded.control}"
    padding: "0.8rem 1.5rem"
  input:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.input}"
    padding: "0.75rem 0.9rem"
    width: "100%"
  panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.panel}"
    padding: "{spacing.panel}"
  navigation-tab:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    rounded: "{rounded.viewer-overlay}"
    padding: "0.55rem 0.8rem"
  navigation-tab-selected:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.surface}"
  voyage-listing:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    padding: "2rem 0"
  viewer-control:
    backgroundColor: "transparent"
    textColor: "#d5e4dd"
    height: "44px"
    width: "44px"
  receipt:
    backgroundColor: "{colors.receipt-paper}"
    textColor: "{colors.receipt-ink}"
    padding: "2rem 2.2rem 1.6rem"
---

# Design System: Andromeda Royalty Cruise

## Overview

**Creative North Star: "The Contemporary Yacht House"**

Andromeda presents Philippine island voyages with the composure of a yacht house: porcelain surfaces, marine green, high-contrast editorial serif type, clear controls, and generous photographic passages. The user's chosen character is standard, distinctive luxury with motion. Familiar navigation, visible reservation actions, explicit labels, and ordinary booking steps make the service easy to understand; the expressive welcome, changing image scales, and dark yacht showroom give it an identity of its own.

The system alternates spacious exploration with compact transactional work. Photography and the procedural 3D vessel carry the emotional weight. Thin rules, restrained corners, and green tonal layers organize the interface. Large display text is paired with smaller Manrope copy and controls. The signature movement opens the hero image like a horizon, then uses slight image drift, modest arrivals, and short state feedback.

This is a source-derived record of the completed code, primarily `src/Home.jsx` and `src/styles.css`, with the interaction contracts in `src/App.jsx`, `src/SignIn.jsx`, `src/Booking.jsx`, `src/Reservations.jsx`, `src/Receipt.jsx`, `src/YachtViewer.jsx`, `src/useSiteEffects.js`, and `src/yacht.js`. The direction comment in `index.html` names the world; implementation values take precedence. No browser, rendered layout, runtime interaction, or asset availability was verified for this document. Reservations and sessions are browser-local demonstrations, as recorded in `PRODUCT.md`; luxury presentation must not imply a live booking, payment, or operational fleet service.

**Key Characteristics:**
- Porcelain and sea-glass surfaces with marine-green type, rules, and actions.
- Bodoni Moda display and titles; Manrope body, labels, and controls.
- Square photographic cuts and varied unframed voyage listings.
- A broad, dark 3D showroom with legible controls and a quiet vessel rail.
- Restrained image and entrance motion, with source-defined reduced-motion handling.
- Rounded, bordered transactional panels that remain denser than the marketing passages.

## Colors

The palette is cool porcelain and marine green, with sea-glass grays separating surfaces and functional status colors reserved for meaning. The frontmatter is normative; the names below explain application rather than introduce another palette.

### Primary

- **Marine Green** (`accent`): reservation actions, selected controls, links, feature icons, totals, and focus treatment. It is the main interactive color across marketing and forms.
- **Deep Marine Green** (`accent-deep`): primary hover, compact image badges, and selected details that need stronger contrast.
- **Showroom Green** (`tour-field`): the broad 3D section, loading field, and fallback. It belongs to the vessel presentation, rather than to every panel.

### Neutral

- **Porcelain Canvas** (`canvas`): the page and sign-in base, form interiors, and reversed button text.
- **Clear White** (`surface`): form panels, cards, dialogs, and dashboard surfaces.
- **Sea-Glass Wash** (`surface-muted`): quiet booking bands, footer, and secondary hover surfaces.
- **Sea-Glass Structure** (`surface-strong`): input boundaries, inactive progress tracks, subdued controls, and image placeholders.
- **Marine Ink** (`text`): primary copy on light fields.
- **Coastal Gray** (`muted`): supporting copy, metadata, hints, and secondary labels.
- **Fine Rule** (`line`): header boundaries, list divisions, panels, and feature rows.
- **Showroom Porcelain**, **Showroom Sea Glass**, and **Showroom Highlight** (`tour-text`, `tour-muted`, `tour-accent`): reversed text, supporting text, focus and model annotations within the dark viewer world. Viewer-local custom properties override the page's light defaults.
- **Receipt Paper**, **Receipt Ink**, and **Receipt Gray** (`receipt-paper`, `receipt-ink`, `receipt-muted`): the existing printable document sub-palette. It is confined to receipts and does not replace marine green on other screens.

Functional colors are **Service Green** (`success`), **Error Red** (`error`), **Availability Amber** (`warning`), and **Information Blue** (`info`). They distinguish availability, validation, notifications, and destructive actions. Status pills pair color with readable text; selection uses an outline or a filled state as well as color. Receipt status and cancellation additionally retain their existing print-document colors in CSS.

**The Marine Action Rule.** Use marine green for the principal action and selection vocabulary. Use semantic colors when the action or message carries a status; a destructive action remains red.

**The Showroom Field Rule.** A dark field frames the yacht and its controls. Preserve the viewer's local reversed palette instead of inheriting dark body text into it.

Selection highlighting uses the existing pale green background (`#c9dfd5`) with deep marine text. Search matches use a translucent marine fill and a slight corner, distinct from selected items.

## Typography

**Display Font:** Bodoni Moda, with Georgia and serif fallback.

**Body Font:** Manrope, with system-ui and sans-serif fallback.

**Label/Mono Font:** Manrope for interface labels; ui-monospace, Consolas, monospace for reservation references and voucher codes.

**Character:** Bodoni Moda's contrast and italic forms supply the formal yacht-house voice. Manrope keeps supporting information and multi-step forms straightforward. Headings use normal rather than bold weight, balanced wrapping, and tight tracking. The wordmark is a compact, tracked Manrope exception.

### Hierarchy

- **Display:** the frontmatter display role serves the two-line welcome. Keep the headline direct and the supporting destination sentence brief.
- **Headline:** section and onboard headings use the frontmatter headline role without duplicate descriptors or introductory paragraphs. Sign-in uses `2.8rem`, reduced to `2.5rem` on small screens.
- **Title:** voyage names and experience titles sit around the title size. The lead voyage expands to `clamp(2rem, 3.2vw, 3.2rem)`. Form panels step down to `1.6rem`; internal card titles are `1.2rem`. This is an optical hierarchy, not a uniform modular ratio.
- **Body:** the root is `1rem` with the frontmatter body line height. Hero copy is `0.91rem`, line height `1.85`, capped at `420px`. Onboard copy uses `0.88rem` and line height `1.9`; experience details use `0.8rem` and line height `1.85`. Supporting copy adds facts rather than restating headings.
- **Label:** form labels use the frontmatter label role and stay adjacent to their input. Hints and errors are smaller (`0.76rem` and `0.78rem`). Navigation starts from the navigation role; action tabs and buttons use weight `600`.
- **Reference:** codes and booking identifiers use a monospace stack for recognition. Currency totals and prominent rates use the serif face, while calculation rows retain the sans face.

**The Two Voices Rule.** Bodoni Moda carries invitations, place names, and titles. Manrope carries instructions and interaction. Keep the authored wordmark in Manrope and references in their existing monospace treatment.

Fonts are self-hosted in `public/fonts/` with `font-display: swap`. Bodoni Moda has normal (`400–600`) and italic (`400–500`) WOFF2 faces, each with Latin and Latin Extended subsets. Manrope normal (`400–700`) has both subsets. `index.html` preloads the two normal Latin faces. Source URLs are recorded in `public/fonts/README.md`; the unmodified font files are distributed with `bodoni-moda-OFL.txt` and `manrope-OFL.txt` under the SIL Open Font License. Preserve the license files and source record when changing font assets.

## Layout

The page uses a fluid shared gutter from the frontmatter, capped marketing sections (`1440px`), and a capped transactional main (`1380px`). The hero spans the available width and fills the viewport below the header using `calc(100svh - var(--header-height))`. A header ResizeObserver keeps the height variable current across font loading, navigation, and resizing; `100px` is the initial fallback. The root permits a minimum width of `320px`. Marketing sections have substantial vertical space; recurring panels and form grids use the smaller spacing steps. Anchor offsets account for the sticky header (`scroll-padding-top: 130px` plus section-specific scroll margins).

### Surface hierarchy

The landing page is public: visitors can navigate destinations, onboard content, and the 3D tour immediately. After sign-in, it is replaced by the customer booking workspace. Customer navigation provides Browse voyages, read-only My Bookings, and Yacht tour; administrator management stays separate.

1. **Sign-in on request:** a fixed full-screen two-column composition (`1.1fr 1fr`) pairs a full-height yacht photograph and gradient with an unboxed form. The photographic half has no promotional text; the form occupies the second column and stays capped at `460px`. Visible labels, an integrated password toggle, validation text, and the browser-local demo notice define the task. Continue browsing and Escape dismiss sign-in; focus stays within the dialog while open and returns to the triggering control without scrolling on close. Successful sign-in resumes the requested booking destination.
2. **Welcome:** a split grid (`1fr 1.05fr`) places large left-aligned display type beside a tall, uninterrupted photograph. Its minimum height fills the viewport below the measured header; the image stretches with its grid row. The section can grow on short screens to keep the content readable. The reservation action and direct 3D link sit together under short supporting copy. The four-column highlights strip is removed; destinations follow the hero directly.
3. **Voyages:** an editorial listing begins with one wide image-and-copy feature spanning both grid columns. The remaining voyages form two columns of smaller image-and-copy rows. Every whole listing is a button, separated by a fine bottom rule. Images have square cuts; there is no surrounding card shell on this marketing list. The first image is broad (`1.6` aspect ratio); the others start square.
4. **Yacht showroom:** a full-width green field contains a heading, the actual interactive model, then a vessel rail with name, capacity copy, and cabin action. The viewer is wide (`16/9`) and capped at `680px` high at desktop size. Keep this passage broad enough for the model and its overlays.
5. **Onboard:** one generous portrait image (`4/5`) faces a heading, paragraph, and three ruled service rows (`1.1fr 1fr`, `5rem` gap). Three unframed experience images follow. The middle experience starts lower (`3.5rem` top padding), creating a measured change of rhythm rather than an equal card wall.
6. **Reservation flow:** a public image-and-copy booking band leads to sign-in for visitors. Signed-in users enter the four-step workspace directly without marketing imagery. Voyage selection reveals native radio cards for departure and return dates; selecting a sailing reveals available cabins. Guest details, discounts/review, and receipt follow. The working grid pairs flexible content with a `340px` sticky summary (`1.8rem` gap). Review and receipt remove the aside. Form, cabin, add-on, and review groups normally use two columns; route cards auto-fill at a minimum of `230px`.
7. **Reservations and dashboard:** guest records use ruled, bordered rows with reference, voyage, amount, status, and actions. The dashboard uses four KPI columns, a two-part analysis grid, filters, then a horizontally scrollable table with a `1060px` minimum width. The browser-local storage scope stays explicit in visible copy.
8. **Receipt:** a centered document capped at `760px` contains brand, reference, status, guest/voyage details, charges, and actions. Print CSS shows only the print root, removes the receipt's shadow and clipping, and sets page margins to `12mm`.

### Responsive behavior

- **At `max-width: 1250px`:** header content wraps; the section navigation becomes a centered full-width row with a top rule. Hero type and spacing tighten, voyage rows narrow, dashboard KPIs become two columns, dashboard analysis stacks, and user name/role text disappears. A separate `960px` rule also sets those dashboard changes.
- **At `max-width: 960px`:** the hero remains two columns and retains its viewport-based minimum height. Section vertical spacing becomes `5rem`. Voyages use one list column, with the lead voyage still split in half. The onboard pair remains two columns with a taller (`3/5`) photograph. The sidebar summary is hidden in the workspace; a fixed bottom action bar shows the total and next action. Guest reservation rows become two columns with full-width actions.
- **At `max-width: 680px`:** the gutter resolves to `1.25rem`. The header keeps its wordmark, shrinks the tab labels to accessible named icons, and retains section navigation. The hero stacks text and an image with a `240px` minimum that grows into the remaining space; its type is `clamp(3rem, 10.5vw, 4.8rem)`. Section padding becomes `4rem`; headings and copy tighten. The lead voyage stacks, while subsequent voyages retain a `95px` image beside copy. Onboard and experiences become one column and remove the middle-image stagger. Booking-band imagery shortens, form grids stack, and receipt padding tightens. Sign-in hides the photographic half and centers its form. Credits become one column.
- **Small viewer:** at the same `680px` breakpoint the viewer becomes `4/5`; controls move from a vertical right rail to a horizontal bottom rail. Controls remain `42 × 44px`, and the hint moves above them. The model separately adjusts camera field of view when its measured width is below `600px`.

These are implemented breakpoints and source-derived layout intentions, not assertions that every viewport was rendered or manually checked.

## Elevation & Depth

The exploration pages are predominantly flat. Depth comes from alternating pale and dark fields, image crops, fine borders, and readable text over photographic gradients. Form panels use white against porcelain, rather than floating shadows. Shadows are reserved for the sticky header after scrolling and temporary or document surfaces: dialog, loader, and receipt.

### Shadow Vocabulary

- **Document / overlay:** `0 18px 50px rgba(19,54,46,.12)` is the shared shadow for receipts, modal dialogs, and the receipt loader.
- **Scrolled header:** `0 6px 25px rgba(19,54,46,.05)` separates sticky navigation gently from content.
- **Input focus:** a marine-tinted ring (`0 0 0 3px rgba(27,81,72,.15)`) reinforces a focused form field. Search uses the corresponding `4px` ring. Invalid inputs use the error-tinted equivalent.

**The Quiet Surface Rule.** Keep marketing image passages flat and transactional panels bordered. Reserve the shared ambient shadow for the existing document and overlay roles.

The photo overlays are directional gradients that support white captions. The sign-in image is darkened from top to bottom; the hero retains a lower-edge fade; the onboard caption fades into a deeper bottom gradient. These are readable image treatments, not a general gradient background style. Dialog and loader backdrops darken and blur the page (`4px` and `6px` blur); they communicate a temporary layer.

## Shapes

Photographic marketing frames remain square-cornered. Primary and secondary buttons use the restrained control corner in frontmatter. Form inputs have a softer input corner; cards and operational panels share the panel corner. The viewer's dark overlays use the smaller overlay corner, and its individual buttons are almost square (`2px`). The existing receipt has a distinct small paper corner (`6px`).

Fine borders organize cards, rows, fields, navigation state, and section divisions. Circles are functional: progress steps, avatars, count badges, success marks, and model hotspots. The icon language is the existing inline SVG symbol set with thin rounded strokes (`1.5`), not Unicode ornament. The small star-like brand mark is also an SVG. Maintain clear silhouettes and accessible names when controls display only an icon.

**The Frame by Function Rule.** Use unframed image-and-copy compositions for exploration and bordered rounded panels for selection and data entry. A voyage can have both expressions: the editorial marketing listing and the selectable booking card.

## Components

**Copy:** Use one direct heading per section. Remove repeated intros, promotional captions, and instructions already conveyed by controls. Keep voyage facts, prices, persistent form labels, eligibility rules, actionable errors, destructive-action consequences, check-in requirements, and demo/storage notices.

### Buttons

Buttons are conventional, clear, and restrained. The normative primary, ghost, danger, and compact corner treatments are in frontmatter. The base primary uses a marine border matching its fill; hover deepens both, changing text to white. Ghost buttons have transparent backgrounds and a sea-glass border, with a pale hover fill and marine text. Danger buttons use error red and the existing deeper red hover. Small buttons reduce padding to `0.45rem 0.95rem` with `0.82rem` text.

Button state changes use a `200ms` transition. The global focus-visible outline is a solid marine `2px` line offset by `5px`; focus is retained independently of hover. Disabled buttons use opacity `0.45`, a not-allowed cursor, and no transform or shadow. Text links have a bottom rule, `44px` minimum height, and a short arrow movement on hover (`5px`, `320ms`, shared easing).

### Navigation

The sticky header combines the SVG mark, two-line Manrope wordmark, section links, application tabs, and session controls. Section links receive a marine bottom rule for hover or active state; selected application tabs receive a marine fill and white type. State transitions use the quick timing (`160ms`). Guest and administrator tabs remain role-specific. Marketing links disappear in application-only views.

On small screens the text inside application tabs hides while their existing `aria-label` remains. Main tab targets are at least `42 × 44px` there. Header compression follows the Layout breakpoints; it does not replace navigation with an invented menu. Session name and role can hide at intermediate sizes, and the avatar hides on small screens, while sign-out remains reachable.

### Inputs / Fields

Inputs use porcelain fill, a sea-glass boundary, the input corner, and clear external labels. Focus turns the border marine and adds the tinted ring. Invalid fields turn the border and ring red and retain associated inline error text. Error slots reserve height so validation does not rely on color alone. Field errors are polite live regions; source associates them with inputs and marks invalid values. Disabled select controls use opacity `0.55` and a not-allowed cursor.

The select arrow is formed by two small CSS gradients. Search has a distinct white, near-square field with a leading SVG, integrated clear button, and wider focus ring. Clearing search returns focus to the input; Escape clears an active query. The passenger stepper uses two `44px` buttons attached to a centered field. Checkboxes use the marine accent, with a full-row selected treatment for add-ons.

Sign-in fields include leading icons and a `50px` minimum height. The password toggle is `44 × 44px` with an explicit show/hide label. Initial focus goes to the name field; rejection focuses the invalid field and briefly shakes the form (`350ms`). Preserve the visible sample-data notice.

### Chips / Status

The removable voucher chip uses a green-tinted fill, green border, restrained corner, and a red remove action. Reservation status pills use compact green or red treatments with explicit text. Availability uses text plus success, warning, error, or muted color. Duration and cabin-tier badges sit on images in deep marine green; selected flags pair a green field with a check icon. These are functional labels, not a decorative badge system for every heading.

### Cards / Containers

Operational cards use white, a fine rule, the panel corner, and the frontmatter panel padding. On small screens padding contracts to `1.1rem`. Selectable route and cabin cards have cropped `170px` photographs; image hover scales to `1.07` over `1s` with `cubic-bezier(.2,.7,.2,1)`. Selected cards add a marine `2px` outline offset `2px` and a selected indicator. Cabin hover also rises `2px`; unavailable cabins keep their source-disabled treatment and opacity `0.45`.

Add-on rows place an icon, descriptive text, price, and native checkbox together. Selection changes both border and fill. Dashboard KPI cards use the same bounded surface vocabulary, with a larger icon well and serif number. Empty states use a dashed boundary and a readable explanatory message. Do not style the editorial destination list as one of these transactional cards.

### Voyage Listings

The marketing listing's entire image-and-copy row is interactive and carries a descriptive booking label. The featured first route has a broad image and larger name; later routes are compact. Region, duration, description, starting price, and booking cue stay in that order. Hover and keyboard focus slightly enlarge the image (`1.045`, `900ms`, shared easing); the arrow shifts right on hover. Maintain the bottom rule and open white space.

### Interactive Yacht / Vessel Rail

The vessel is modeled procedurally in `src/yacht.js`; it is not a raster substitute or downloaded model. Three.js and controls load when the viewer approaches the viewport (`400px` root margin), with loading and WebGL failure states. The dark field locally reverses typography and outline colors. Canvas focus uses a `3px` pale outline inside its boundary; toolbar focus uses a white outline with an inset offset. Toolbar buttons are `44px` square at desktop size with a sea-green hover/pressed fill.

The existing controls support zoom, auto-rotate, label visibility, reset, and fullscreen. The focusable canvas also accepts arrows to orbit, plus/minus to zoom, and `0` or Home to reset. Dragging pauses auto-rotate and dismisses the hint. Preserve named hotspot annotations, pointer/touch behavior, keyboard support, lazy loading, and fallback copy. The vessel rail below the model is a light horizontal accompaniment, not another card or toolbar.

### Reservation Progress / Summary / Dashboard

Four circular step markers sit above a single horizontal progress rail. Current steps have marine outlines, completed steps have marine fills and checkmarks, and only completed eligible steps are backward navigation. The progressbar announces the current step through its accessible value; the visible caption is omitted to avoid repeating the step labels. Working panels enter with a modest upward fade (`450ms`, CSS `ease`). The desktop summary stays below the measured header. Review includes Edit voyage and Edit guest actions. On smaller screens, a fixed action bar shows the current total, guest count, Back, and the named next step; it uses two rows on phones. The workspace reserves scrolling space below the form so the bar does not cover the last field.

Customer reservation rows provide read-only receipt access. Cancellation and deletion remain administrator actions. Administrator KPIs and charts use the same marine palette and semantic availability colors; the wide data table scrolls inside its own boundary. Confirmation dialogs preserve explicit action text, keyboard focus containment, Escape, and focus restoration. These surfaces manage the existing device-local records; visual language must not suggest remote inventory synchronization or payment confirmation.

### Receipt / Feedback

The receipt preserves its warm paper and ink sub-palette, serif brand, monospace reference, two-column details, ruled cost breakdown, and cancellation stamp. The success mark scales into place (`400ms`, shared easing); the receipt reveals from its top edge (`1.2s`, `cubic-bezier(.25,.8,.3,1)`). Print actions remain outside the paper surface. Receipt print styles are a document treatment, not a separate luxury brand.

Toasts use white bordered surfaces, a semantic circular icon, title, message, dismiss button, and timer. They arrive from the right (`350ms`, shared easing), and errors use alert semantics. The receipt loader shows one current progress message with rotating compass rings; these are local UI progress indications, not evidence of a server transaction.

### Motion / Reduced Motion

The shared easing is `cubic-bezier(.16,1,.3,1)`. The quick (`160ms`) and standard (`320ms`) custom properties drive state feedback; the stylesheet also declares a slow (`700ms`) property, while the long entrance rules currently use explicit durations.

- **Welcome:** type rises `20px` over `800ms`; supporting copy and actions rise `10px` over `700ms`, delayed `130ms`. The image opens from a bottom inset of `16%` over `1100ms`.
- **Scroll / arrival:** the hero translates by `12%` of page scroll while near the first viewport and retains a `1.12` crop. Section arrivals rise `16px` over `650ms`, with `60ms` index staggers. The onboard image instead opens from a `5%` bottom inset. Content remains visible before reveal classes arrive. The observer triggers at threshold `0.12` with a `-60px` lower margin and reveals each element once.
- **Photographs:** voyage and experience hover crops use `900ms`; the onboard image uses `1000ms` and a smaller scale (`1.035`). These are slight crop changes rather than image displacement.
- **Viewer:** orbit damping is `0.07`; auto-rotate starts at speed `0.7`. Reset interpolates for `1.1s` with cubic ease-in-out; zoom approaches its goal with interpolation factor `0.14`. The render loop skips hidden or off-screen work.
- **Reduced motion:** CSS switches smooth scrolling to auto, removes animations, reduces transition durations to `1ms`, and removes hero transforms. The site-effects hook skips the hero drift and directly marks reveals ready. Main navigation checks the preference before requesting smooth scrolling. The viewer starts with auto-rotate off and reduces its wave amplitude to `0.3` of normal.

The current reduced-motion behavior is partial: the viewer retains water, flag, radar, damped controls, and reset motion; some booking-step code explicitly requests smooth scrolling. Record this as an implementation limit, not a guarantee that all motion stops or a rule for future surfaces to copy. Preference values are read when the relevant effects mount; live preference-change handling is not established by this source.

### Image Provenance / Credits

Existing photographs are referenced by filename in `src/domain.js` and loaded remotely through Wikimedia Commons `Special:FilePath` URLs. The hero and sign-in share `Four Seasons I Yacht.jpg`, with `Yacht Lady Moura in Monaco.jpg` as another background layer. The onboard vessel uses the Lady Moura image. Experience imagery uses `Festos Palace 5416.jpg`, `Taransay Dining room.jpg`, and the Coron twin-lagoon image. Route and cabin imagery are likewise the existing Commons file records, not new generated assets. `Photo` requests explicit widths, lazy-loads with async decoding, and removes a failed image so its existing placeholder surface remains.

The footer builds a deduplicated credit list from all photo, route, and cabin records. Each credit links to its Commons file page; the visible disclosure identifies Commons and Creative Commons licensing. That is the provenance implementation, not a per-file legal audit: individual authors, exact license variants, and live availability were not verified in this source-only pass. Preserve the filename-to-file-page connection and check the relevant file page before replacing or redistributing imagery. Photographs of named third-party yachts are visual references in this demo; they do not establish ownership of an actual Andromeda vessel. The 3D yacht is the code-created model.

## Do's and Don'ts

### Do:

- **Do** pair Bodoni Moda invitations and titles with Manrope instructions and controls.
- **Do** use the marine action palette and the viewer's own reversed colors in their established contexts.
- **Do** preserve square photographic cuts, changing image scale, and fine rules in exploration surfaces.
- **Do** use bordered rounded panels for reservation choices, forms, and device-local records.
- **Do** retain visible field labels, error text, selected outlines, keyboard focus, and readable status words.
- **Do** keep the actual procedural yacht, its controls, vessel rail, loading state, and fallback prominent.
- **Do** carry the existing responsive stacking and reduced-motion handling into related surfaces, while treating the documented motion gaps as limits.
- **Do** preserve the browser-local demo wording, image credit links, font licenses, and asset source records.

### Don't:

- **Don't** turn the unframed marketing voyage listings into the selectable card layout used inside booking.
- **Don't** apply the ambient document shadow to every marketing row or panel.
- **Don't** replace the existing SVG controls with glyph icons or remove accessible names when labels hide.
- **Don't** spread receipt paper/ink styling or viewer-dark styling across unrelated light surfaces.
- **Don't** use a status color without the associated label, icon, outline, or error message.
- **Don't** claim the browser-local reservation demo is a live booking, payment, or inventory service.
- **Don't** treat tiny tracked section descriptors, unused route color pairs, or one-off legacy colors as new global design tokens.
- **Don't** claim source inspection proves rendered fidelity, runtime behavior, per-image license compliance, or complete elimination of motion.
