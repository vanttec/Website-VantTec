# VantTEC · RoboBoat 2027 Boat Page — Build Spec

> **Status (Dec 2026):** this is the original spec. The site is not Next.js: it is Vite + React + React Router with `HashRouter`, in plain JavaScript.
> - URLs start with `/#/roboboat-2027`. Pages: `src/pages/roboboat2027/`. Components: `src/components/roboboat2027/`. Data: `src/content/roboboat2027/*.js`.
> - Ignore the file structure in §8, `router.replace` and `notFound()`.
> - The hero, the History section, the Timeline tab and the end of page 1 changed after this spec. For those, the code is right.
> - Visual rules: `DESIGN-GUIDE.md`, in this folder.

> **What this is:** the spec for turning the canvas blueprint into code. It covers pages, routes, layout, components, interactions and data.
> **Visual rules** (colors, type, spacing, states): see `DESIGN-GUIDE.md`. This file only repeats the tokens you need to start.
> **Canvas:** https://claude.ai/artifact/DM5jcXovhzh25qVEZtG4r9 → page "Boat page blueprint"
> **Stack:** Next.js (App Router) + Tailwind · **Theme:** C · Navy & Buoy Yellow · **Copy:** English

---

## 1. Pages and user flow

```
/roboboat-2027                                  ← Page 1 · RoboBoat 2027 overview
  ├─ Boat card / "Open boat page"  → /roboboat-2027/[boat]
  ├─ Area card (inside a boat section) → /roboboat-2027/[boat]?tab=subsystems&area=<area>
  └─ Member card → member.linkedin (new tab)

/roboboat-2027/[boat]?tab=…&area=…              ← Page 2 · Boat page (one per boat)
  tabs: overview (default) · subsystems · timeline · testing · documents
  subsystems → selector: mechanical (default) · electronics · vision · control
  ├─ "← RoboBoat 2027" → /roboboat-2027
  └─ "Next vehicle →"  → /roboboat-2027/[other boat]
```

- `[boat]` is a slug like `boat-1` or `boat-2`. Get the list from `content/boats.ts`.
- **The tab and selected area live in the URL** (`?tab=testing`, `?tab=subsystems&area=vision`). That way a judge can share or bookmark an exact view, and the back button works. Use `useSearchParams` + `router.replace` (no scroll jump).
- If the URL has no params, show `tab=overview` and `area=mechanical`. Invalid values fall back to the same defaults.
- There is **no separate subsystem page.** Areas are shown inside the Subsystems tab.

---

## 2. Global shell (both pages)

| Part | Spec |
|---|---|
| **Container** | `max-w-[1280px] mx-auto px-5 md:px-10 xl:px-0` |
| **Nav** | Reuse the main-site nav (glass pill: `bg-glass border border-white/20 rounded-full`): VantTEC · About · Projects · Awards · Research · Sponsors · Community · Contact us. "Projects" is active. |
| **Footer** | Reuse the main-site footer. The blueprint shows it as one box. Top margin `mt-32`. |
| **Section spacing** | `pt-32` (128px) between sections on desktop, `pt-18` (72px) on mobile |
| **Media placeholder** | Every gray box with a label is a `<MediaSlot label="…" ratio="…" />` until real media arrives (see §6) |

No breadcrumbs, no eyebrow labels and no helper text above sections. Section titles appear only where noted below.

---

## 3. Page 1 · `/roboboat-2027`

Sections in this order:

### 3.1 Title
- `h1` "RoboBoat 2027": Quicksand 700, 64/68, `pt-12`.

### 3.2 Hero
- **Box:** `mt-8 h-[600px] rounded-[24px] overflow-hidden relative`.
- **Background:** `MediaSlot` "Both boats on the water", full-bleed, with the scrim gradient from the guide.
- **Bottom-left overlay** (`left-14 right-14 bottom-13`, `gap-5`):
  - `h2` "Two boats, one autonomous mission.": Quicksand 700, 72/74, `max-w-[900px]`
  - A 1–2 line intro box, `max-w-[560px]`
- **Mobile:** height `auto` with `aspect-[4/5]`, title 40/44.

### 3.3 Meet the fleet
- **Title:** `h2` "Meet the fleet" (48/52), then `gap-10`.
- **Grid:** `grid-cols-1 md:grid-cols-2 gap-6`.
- **`FleetCard`** (whole card is a link to `/roboboat-2027/[boat]`):
  - Base: `bg-surface border border-border rounded-md p-5 flex flex-col gap-4`, with the Hover pattern.
  - Inside: 4:3 photo (`rounded-sm`); a row with the name (Nunito 800, 30/36) and "View →" (`text-data font-extrabold`); a 1-line role.

### 3.4 Boat section (repeat for every boat)
- **Header row:** `h2` boat name on the left; secondary button "Open {boat} page →" on the right, which goes to the boat page.
- **Video:** `MediaSlot` "{boat} video", `aspect-[16/7] rounded-md`.
- **Area cards:** `grid-cols-2 xl:grid-cols-4 gap-6`, using `AreaCard variant="link"`. Each one goes to `?tab=subsystems&area=<area>` on that boat's page.
- Vertical gap between these blocks: `gap-8`.

### 3.5 Team
- **Header row:** `h2` "{N} members" on the left; two 48px round scroll buttons (chevron left/right, `aria-label`) on the right. The buttons scroll the strip by one viewport.
- **Team photo:** `MediaSlot` "Team photo", `aspect-[16/6]`.
- **`MemberStrip`:**
  - Layout: `flex gap-4 overflow-x-auto snap-x`.
  - `MemberCard` is 196px wide and links to `linkedin` with `target="_blank" rel="noopener"`. Inside: a 1:1 photo, the name (800) and the area (mono 11 caps `muted`).
  - Hide the scrollbar but keep it scrollable with touch, trackpad and the keyboard.

### 3.6 Sponsors
- **Grid:** `grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-4`. Logo cells are `aspect-[3/2] bg-surface rounded-[12px] p-6`, logos use `object-contain`. No heading text in the blueprint.

### 3.7 Footer (global)

---

## 4. Page 2 · `/roboboat-2027/[boat]`

### 4.1 Header (in this order)
1. **`BoatTabs`:**
   - Segmented pill: `inline-flex gap-1 p-1.5 rounded-full bg-glass border border-white/20`.
   - Each tab is a `button` at `min-h-11 px-5 rounded-full font-bold text-[15px]`.
   - Active tab: `bg-accent text-accent-ink`. Inactive tabs: `text-text-2`.
   - **Mobile:** the pill scrolls horizontally (`overflow-x-auto`) and never wraps.
2. **Back link:** "← RoboBoat 2027", mono 13, `text-data`, links to `/roboboat-2027`.
3. **`h1`:** boat name, Quicksand 700, 64/68.

Each tab panel starts `pt-10` below the header. **Only the active panel renders.**

### 4.2 Tab · Overview
- **Video:** `MediaSlot` "Boat video / 3D", `aspect-[16/7]`.
- **Stats:** 4 `StatBlock`s, `grid-cols-2 xl:grid-cols-4 gap-6`.
- **Description + specs:** grid `xl:grid-cols-[5fr_7fr] gap-6`. The left box is a short description; the right box is the `SpecList` (label/value rows).

### 4.3 Tab · Subsystems ⭐ (selector + detail)
**Selector:**
- `role="group" aria-label="Choose a subsystem"`, `grid-cols-2 xl:grid-cols-4 gap-6`.
- 4 × `AreaCard variant="select"` (a `button`, `aria-pressed`):
  - **Contents:** 4:3 image + area name (`h3`, 22/28 800). **No arrow, no summary text.**
  - **Default:** `bg-surface border-2 border-border rounded-md p-4 text-left`.
  - **Selected:** `border-2 border-accent` + `shadow-[0_0_0_4px_rgb(255_210_63/.18)]`.
  - **Hover:** the Hover pattern. **Focus:** `outline-focus`.
  - Clicking sets `?area=<area>`, and the detail below swaps in place without scrolling.

**Detail** (`pt-12 border-t border-border`, `mt-12`), built from `SubsystemDetail`:
1. **Title:** `h2` with the area name, then `mb-10`.
2. **Intro:** grid `xl:grid-cols-[7fr_5fr] gap-16 items-center`. Left: `MediaSlot` "{Area} video" (16:9). Right: area summary.
3. **3 × `FeatureRow`** (`pt-24`), alternating sides: odd rows are media 7fr + text 5fr, even rows are text 5fr + media 7fr.
   - **Media:** `Carousel` 16:10 with an "n / total" counter and prev/next round 44px buttons.
   - **Text:** feature title · body (what we built, why, which alternative we dropped, result) · `SpecList` of 2–4 key specs.
4. **`DiagramFrame`** (`pt-24`): white plate, height ~420 on desktop, expand to lightbox.

All 4 areas use **exactly the same layout**. Only the data changes.

### 4.4 Tab · Timeline
- **`Timeline`:** horizontal rail, 5–8 milestones.
- **Rail:** 2px `border` line behind the dots.
- **Milestone:**
  - Dot 16px, done = `accent`, upcoming = `border-strong`
  - Date (mono 12, `muted`)
  - Card (`aspect` free, min-h 88)
- **Mobile:** vertical list. The rail sits on the left and cards go on the right.

### 4.5 Tab · Testing
- **Filter chips:** All · Mechanical · Electronics · Vision · Control. These are buttons with `aria-pressed`, and the active one is `bg-accent text-accent-ink`. They filter the list client-side.
- **`TestRow`:** grid `xl:grid-cols-[140px_1fr_150px_130px] gap-5 py-4 border-t border-border`.
  - Date (mono)
  - Test name + 1-line result
  - `Badge` status (passed = success · failed = error · in progress = pending)
  - "Evidence →" link
  - **Mobile:** stack as date → name/result → badge + link.
- **Below the list:** 2 cards, "What went wrong" and "What we changed". These show the failure lessons and should be filled for every failed test.

### 4.6 Tab · Documents
- **Grid:** `grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6` of `DocCard`.
- **`DocCard`:** preview box (h 120) · title (800) · download icon (`text-data`) · `TYPE · SIZE` (mono 11 `muted`).
- **The whole card is the download link**, with the `download` attribute for files.
- **Default documents:** Technical Design Report, Spec sheet, CAD files, Team video.

### 4.7 Pager (all tabs)
- `flex justify-between pt-24`. Left: "BACK / ← RoboBoat 2027". Right: "NEXT VEHICLE / {next boat} →".
- Each side is a `rounded-md border border-border px-6 py-5 min-w-[260px]` link.

---

## 5. Components

| Component | Props | Notes |
|---|---|---|
| `MediaSlot` | `label, ratio, rounded?` | Placeholder until real media exists. Same box everywhere (§6). |
| `FleetCard` | `boat` | Link card |
| `AreaCard` | `area, image, variant: 'link' \| 'select', selected?, onSelect?, href?` | `link` = page 1, `select` = Subsystems tab |
| `BoatTabs` | `value, onChange` | ARIA tabs: `role="tablist"`/`tab`/`tabpanel`, ←/→ keys move between tabs |
| `StatBlock` | `value, unit?, prefix?, label, unofficial?` | From the guide |
| `SpecList` | `items: {label, value}[]` | Mono caps label, 600 value, row dividers |
| `SubsystemDetail` | `area: AreaContent` | Intro + features + diagram |
| `FeatureRow` | `feature, flip` | |
| `Carousel` | `images, ratio` | Counter + prev/next, swipe on mobile |
| `DiagramFrame` | `fig, title, source, src, caption` | From the guide |
| `Timeline` | `milestones` | Horizontal on desktop, vertical on mobile |
| `TestList` | `tests` | Includes the filter chips |
| `DocCard` | `doc` | |
| `MemberStrip` / `MemberCard` | `members` / `member` | |
| `LogoGrid` | `sponsors` | |
| `Pager` | `back, next` | |

---

## 6. Placeholders (until content arrives)

- **`MediaSlot`:** `bg-surface-raised rounded-md flex items-center justify-center text-text-2 text-sm` with the real aspect ratio, showing its label ("Hull / CAD", "Boards / wiring", "Detections", "Path / states", "Milestone"…).
- **Missing text or data:** use the Pending state from the guide (`[DATA PENDING]` + what's missing). Never lorem ipsum.
- The labels in the blueprint are the **default labels** for each slot. Keep them in the data file so missing media still makes sense.

| Area | Card image label |
|---|---|
| Mechanical | Hull / CAD |
| Electronics | Boards / wiring |
| Vision | Detections |
| Control | Path / states |

---

## 7. Data (fill these, don't hard-code in components)

```ts
// content/types.ts
export type AreaId = 'mechanical' | 'electronics' | 'vision' | 'control';
export type TabId = 'overview' | 'subsystems' | 'timeline' | 'testing' | 'documents';

export interface Media { src?: string; alt: string; label: string } // label = placeholder text
export interface Stat { value: string; unit?: string; prefix?: string; label: string; unofficial?: boolean }
export interface Spec { label: string; value: string }

export interface Feature { title: string; body: string; specs: Spec[]; images: Media[] }
export interface AreaContent {
  id: AreaId; name: string; cardImage: Media; video: Media; summary: string;
  features: Feature[];            // exactly 3 in the layout
  diagram?: { fig: string; title: string; source: 'CIRCUIT'|'CAD'|'SOFTWARE'|'MECHANICAL'; src?: string; caption: string };
}
export interface Milestone { date: string; title: string; done: boolean }
export interface Test {
  date: string; name: string; result: string; area: AreaId;
  status: 'passed' | 'failed' | 'in-progress'; evidence?: string;
}
export interface Doc { title: string; type: string; size: string; href?: string; preview?: Media }

export interface Boat {
  slug: string; name: string; role: string; photo: Media; video: Media;
  stats: Stat[]; description: string; specs: Spec[];
  areas: Record<AreaId, AreaContent>;
  timeline: Milestone[]; tests: Test[];
  lessons: { wentWrong: string; changed: string };
  docs: Doc[];
}
export interface Member { name: string; area: string; photo: Media; linkedin: string }
export interface Sponsor { name: string; logo: Media; href?: string }
```

**Files:** `content/boats.ts` (Boat[]) · `content/team.ts` (Member[]) · `content/sponsors.ts` (Sponsor[]).

**Known values** (from the brief):
- Payload `12.5 kg`
- Top speed `> 1.677 m/s`
- Detection latency `0.3 s` (unofficial)

Confirm which boat each value belongs to before publishing.

---

## 8. Suggested file structure

```
app/roboboat-2027/page.tsx              ← Page 1
app/roboboat-2027/[boat]/page.tsx       ← Page 2 (server: load boat; generateStaticParams from boats.ts)
app/roboboat-2027/[boat]/BoatView.tsx   ← 'use client': tabs + area state from searchParams
components/boat/…                       ← components from §5
content/…                               ← data from §7
```

`notFound()` if the slug doesn't exist.

---

## 9. Theme C tokens (minimum to start)

```css
:root{
  --color-bg:#1B3A63; --color-surface:#23467A; --color-surface-raised:#2B528C;
  --color-glass:rgb(184 205 233 / .12); --color-border:#3A5F94; --color-border-strong:#6E8DBA;
  --color-text:#FFFFFF; --color-text-2:#D2DDEE; --color-muted:#B3C3DC;
  --color-accent:#FFD23F; --color-accent-ink:#1B3A63; --color-focus:#FFD23F;
  --color-data:#8FD8FF; --color-success:#8DEBB4; --color-pending:#FFB27A; --color-error:#FFB0A8;
}
```

- **Fonts:** Quicksand 600/700 (titles), Nunito 400–800 (everything else), JetBrains Mono 400/500 (dates, labels, units).
- **Radii:** 8 / 16 / 24 / full.
- **Easing:** `cubic-bezier(.22,.8,.24,1)`. Hover 180ms; tab and area swaps 200ms fade only.
- **Light sections and the Tailwind config:** see the Theme C guide.

---

## 10. Done checklist

**Page 1**
- [ ] Order: title → hero → fleet → boat sections → team strip → sponsors → footer. No tasks section, no breadcrumbs, no eyebrows.

**Boat page**
- [ ] The 5 tabs show **one panel at a time**, and the state is in the URL.
- [ ] Subsystems: 4 selector cards with no arrows and no summary. The selected card has a yellow border + glow. The detail swaps below, with the same layout for all 4 areas.
- [ ] Testing filter works. Every failed test has evidence and a lesson.
- [ ] Back link and Next vehicle work, for both boats.

**Team**
- [ ] Strip scrolls with the buttons, touch and the keyboard.
- [ ] Every member opens LinkedIn in a new tab.

**Quality**
- [ ] Keyboard: tabs use arrow keys, cards and chips are real buttons, focus ring is always visible.
- [ ] 390px: tabs pill scrolls, grids collapse (2-col area cards, stacked test rows, vertical timeline).
- [ ] Every `MediaSlot` keeps its ratio, so nothing jumps when real media loads.
