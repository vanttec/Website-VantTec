# VantTEC Boat Page — Design Guide (RoboBoat 2027)

> **Status (Dec 2026):** the visual rules apply. The setup in §12 does not: the site is Vite + React, not Next.js.
> - Tokens are in `src/index.css`, scoped to `.rb27`. The Tailwind names are in the shared `tailwind.config.js`. Don't paste §12 over them.
> - `<Section>`, `SectionNav` and `MediaGallery` were not built as shared components. Look in `src/components/roboboat2027/` first.

> **Read this before you build your section.** Five people build separately, and the result has to look like one page. If you can't build your section with what's here, don't improvise. Ask Danny and we'll add it here first.

**Theme:** C · Navy & Buoy Yellow · **Stack:** Next.js + Tailwind · **Copy language:** English
**Canvas (visual reference):** https://claude.ai/artifact/DM5jcXovhzh25qVEZtG4r9

---

## 0. The 10 rules (if you read nothing else)

1. **Use tokens only.** No hex codes, `px` values or font names inside components. Use Tailwind classes from the config below.
2. **Every section uses `<Section>`**: eyebrow, title, optional intro, then content. No custom headers.
3. **Numbers go in a `StatBlock`**, never buried in a paragraph.
4. **Yellow (`accent`) means "act here"**: primary button and active nav, like a cardinal buoy. Max **one** primary button per section.
5. **Sky blue (`data`) means "this is data"**: units, inline links, chart lines.
6. **Flat by default.** Cards are `surface` + 1px `border`. Use glass only over 3D, photos or video.
7. **Use only our own photos**, cropped to 16:9, 4:3 or 1:1. No stock photos, no filters.
8. **Missing content uses the Pending state**, never an empty box or lorem ipsum.
9. **Use only the three motion patterns** (enter, hover, expand). Don't add bounces, parallax or spinning.
10. **Design mobile on purpose** (390 px). Don't just stack the desktop layout.

---

## 1. Color tokens

Dark is the default theme (bright navy, the hero navy of vanttec.com lifted lighter). Light ("foam") sections set `data-theme="light"` on the `<section>`, and every token flips automatically. The tokens have the same names in both themes.

| Token | Dark (default) | Light · foam | Use |
|---|---|---|---|
| `bg` | `#1B3A63` | `#EEF2F8` | Page / section background |
| `surface` | `#23467A` | `#FFFFFF` | Cards, frames, table heads |
| `surface-raised` | `#2B528C` | `#E2E8F2` | Hover fill, nested blocks |
| `glass` | `rgb(184 205 233 / .12)` | `rgb(255 255 255 / .60)` | Only over 3D / photo / video, with `backdrop-blur-[16px]` |
| `border` | `#3A5F94` | `#CFD9E8` | Default 1px hairline |
| `border-strong` | `#6E8DBA` | `#94A6C2` | Hover border, secondary button |
| `text` | `#FFFFFF` | `#0F2240` | Titles, body, numbers |
| `text-2` | `#D2DDEE` | `#3E5677` | Intros, descriptions |
| `muted` | `#B3C3DC` | `#526887` | Captions, meta, labels |
| `accent` | `#FFD23F` | `#FFD23F` | Buoy yellow: CTA fill, active nav. **Same in both themes, always a fill** |
| `accent-ink` | `#1B3A63` | `#1B3A63` | Text and icons on an `accent` fill |
| `focus` | `#FFD23F` | `#1F5FA8` | Keyboard focus ring (yellow disappears on light) |
| `data` | `#8FD8FF` | `#1F5FA8` | Units, inline links, chart lines |
| `success` | `#8DEBB4` | `#11744A` | Passed / completed |
| `pending` | `#FFB27A` | `#9A4A0E` | Pending / in progress / unofficial (orange, so it never reads as the yellow CTA) |
| `error` | `#FFB0A8` | `#B4232B` | Failed test |

**Contrast rules (all pairs pass AA):**
- `muted` text only on `bg` or `surface`. On `surface-raised`, use `text`.
- Yellow is **never text on light sections** (1.3:1). On dark, it can be text on `bg`/`surface`; everywhere else it is a **fill** with `accent-ink` on it.
- On light sections, a yellow button needs `accent-ink` text (7.9:1). The fill itself is low contrast against `bg`, so don't rely on it as an outline.
- Focus always uses `focus`, never `accent`.
- Status color never appears alone. It always comes with a label and an icon.

**Proportion per page:** ~50% `bg` · 14% `surface` · 20% light sections · 6% `data` · ≤4% `accent`. If yellow covers more than a button's worth of a screen, it stops meaning "act here".

---

## 2. Typography

Quicksand and Nunito are the main vanttec.com fonts. JetBrains Mono is the one addition, used for anything measured.

| Token | Desktop (size/line) | Mobile | Font · weight | Use |
|---|---|---|---|---|
| `display` | 96/92 | 48/50 | Quicksand 700, −2% | Page hero only |
| `h1` | 64/64 | 40/44 | Quicksand 700, −2% | Rare, page-level title |
| `h2` | 48/52 | 32/36 | Quicksand 700, −1% | **Section titles** |
| `h3` | 32/38 | 24/30 | Nunito 700, −1% | Sub-blocks |
| `h4` | 22/28 | 19/26 | Nunito 700 | Card titles |
| `body-lg` | 20/32 | 18/28 | Nunito 400 | Section intro (2 sentences max) |
| `body` | 17/28 | 16/26 | Nunito 400 | Everything you read |
| `small` | 15/24 | 14/22 | Nunito 400 | Card descriptions, results |
| `caption` | 13/20 | 13/20 | Nunito 600 | Figure captions, meta |
| `eyebrow` | 12/16 | 11/16 | Mono 500, +14%, CAPS | Section labels, with a yellow line before |
| `mono` | 14/22 | 13/20 | Mono 400 | Dates, units, file names, code |
| `stat` | 72/72 | 48/48 | Nunito 800, tabular-nums | Stat block numbers |

- Keep text lines 60–75 characters wide (`max-w-[720px]` for prose).
- Dates are always `8 Dec 2026` in mono.

---

## 3. Spacing (base 4)

Use Tailwind's scale, plus `18` = 72px. Never use in-between values.

| Semantic | Desktop | Mobile |
|---|---|---|
| Between sections | `py-32` (128) | `py-18` (72) |
| Section header → content | `gap-12` (48) | `gap-8` (32) |
| Between blocks | `gap-12` (48) | `gap-8` (32) |
| Card grid gap | `gap-6` (24) | `gap-4` (16) |
| Inside cards | `p-6` (24) | `p-5` (20) |
| Text stack (title → body) | `gap-3`/`gap-4` | `gap-2`/`gap-3` |
| Inline (icon, tag) | `gap-2` | `gap-2` |

## 4. Grid

| | Columns | Gutter | Margin | Max content |
|---|---|---|---|---|
| Desktop ≥1280 | 12 | 24 | 80 | **1280 px** |
| Tablet 768–1279 | 8 | 24 | 40 | — |
| Mobile <768 (design at 390) | 4 | 16 | 20 | — |

Common spans:

- **Prose / header:** 7 of 12
- **Cards, 3-up:** 4 of 12 → 2-up on tablet → 1-up on mobile, or a swipe row if there are 4+
- **Stats, 4-up:** 3 of 12 → 2×2 on tablet and mobile (never one column)
- **Media + caption:** 8 + 4 → caption goes below on tablet and mobile

Backgrounds, full-bleed media and 3D can go edge to edge. Text and cards always stay on the grid.

## 5. Surfaces

| Token | Value | Use |
|---|---|---|
| `rounded-sm` | 8px | Buttons, inputs, media inside cards |
| `rounded-md` | 16px | Cards, media, diagram frames |
| `rounded-lg` | 24px | Glass panels, lightbox |
| `rounded-full` | pill | Badges, tags, section nav |
| `shadow-float` | `0 12px 32px rgb(6 18 40 / .40)` | Only things that float: nav, lightbox, hovered card |

- **Default card:** `bg-surface border border-border rounded-md`, no shadow.
- **Glass:** `bg-glass backdrop-blur-[16px] border border-white/20 rounded-lg`, only over moving or visual content.

## 6. Motion: exactly three patterns

One easing for everything: `cubic-bezier(.22,.8,.24,1)` (`ease-sea`).

| Pattern | Spec | Where |
|---|---|---|
| **Enter** | opacity 0→1, y 16→0, 520ms, stagger 70ms (eyebrow → title → content), once at 20% in view | Every section |
| **Hover / focus** | y −2px, border → `border-strong`, + `shadow-float`, 180ms. Images inside scale 1.03, clipped | Cards, gallery items |
| **Expand** | scale from the source rect, 320ms, backdrop fade 200ms | Diagram zoom, lightbox, "show more" |

With `prefers-reduced-motion`, everything becomes a 150ms fade. The 3D boat is the show, so the interface stays quiet.

## 7. Images

- **Ratios:** `aspect-video` (16:9: hero, video, test footage), `aspect-[4/3]` (cards, hardware, test photos), `aspect-square` (people).
- **Treatment:** `rounded-md`, `object-cover`, caption underneath. No tints, no filters, no stock photos.
- **Scrim:** only when text sits on a photo. Use `bg-gradient-to-t from-[#0F2240]/80 to-transparent` on the bottom 60%. This is the only gradient in the system.
- **Pending photo:** see §10.

## 8. Diagrams

Diagrams come from different tools (KiCad, CAD, draw.io). Don't restyle them; frame them all the same way with `DiagramFrame`:

1. Export SVG when possible, otherwise PNG at 2× (min 1600 px wide).
2. Use a white background, cropped to the drawing. No title inside the image.
3. Text in the drawing must be at least 12 px at frame width; if it isn't, the diagram needs Expand.
4. Add a source tag: `CIRCUIT`, `CAD`, `SOFTWARE` or `MECHANICAL`.
5. Add a legend only when colors in the drawing carry meaning.

## 9. Icons

- **Library:** `lucide-react`, stroke `1.75`, 20px inline and 24px standalone, `currentColor`.
- **The full set:** `Download`, `ExternalLink`, `Maximize2`, `Play`, `ArrowRight`, `X`, `ChevronLeft/Right`, `CircleCheck` (success), `Clock` (pending), `CircleX` (error), `Calendar`, `FileText` (TDR).
- No decorative icons. An icon either does something or shows a status. To add an icon, ask first so it gets added here.

---

## 10. Components

Every component has three states:
- **Default**
- **Hover / focus:** focus ring is `outline-2 outline-focus outline-offset-2`, visible on keyboard
- **Pending**

Touch targets are ≥ 44px.

### 10.1 Section (wrapper for every section)
```jsx
<Section id="vehicle" theme="dark|light|glass" eyebrow="02 — Vehicle"
         title="Built for the marina" intro="Optional, 2 sentences max.">
  {content}
</Section>
```
- **Structure:** `py-18 md:py-32` → container `max-w-[1280px] mx-auto px-5 md:px-10 xl:px-20` → header (`gap-4`, max 7 of 12 columns) → `gap-12` → content.
- **Eyebrow:** mono, caps, with a 24×2px `accent` (yellow) line before it. Number your eyebrow with your section's order (`03 — Electronics`).
- **Variants:**
  - `dark` (default)
  - `light`, which sets `data-theme="light"`. Alternate dark and light sections; never put two light sections in a row.
  - `glass`, only when the section sits over 3D or video.
- `id` is required so the Section nav can jump to it.

### 10.2 Card
- **Use for:** boards, sensors, events, competition tasks, people.
- **Base:** `bg-surface border border-border rounded-md p-5 md:p-6 flex flex-col gap-3`.
- **Variants:**
  - **No image:** tags row → `h4` → `small` description.
  - **With image:** `aspect-[4/3] rounded-sm` image at the top, inside the padding.
  - **With tags:** up to 3 `Badge`s at the top.
  - **Person:** 1:1 photo + name (`h4`) + role (mono `muted`). No bio.
- **Hover:** the Hover pattern applies only if the card is a link. Static cards don't move.
- **Pending:**
  - Dashed `border-pending/60`, with the `pending-hatch` area where the image would go.
  - Label `[PHOTO PENDING]` in mono `pending`, plus what's missing.
  - Example: "Safety systems — kill switch [PHOTO PENDING]".
- **Example content:** Safe Passage · Emergency Response Sprint · Navigate the Marina · Delivery Run · Dynamic Response. Events: Open House · 9 Dec 2026 · Spacemakers · 19 Nov 2026.

### 10.3 StatBlock
```jsx
<StatBlock value="12.5" unit="kg" label="Payload" />
<StatBlock prefix=">" value="1.677" unit="m/s" label="Top speed" />
<StatBlock value="0.3" unit="s" label="Detection latency" unofficial />
```
- **Number:** `stat` (Nunito 800, tabular-nums). Unit and prefix in mono `data`. Label in `small` `text-2`.
- **Variants:**
  - **Solo**
  - **Row of 3–4:** 3 of 12 each → 2×2 on mobile
  - **`unofficial`:** adds a `Badge` (pending) saying `UNOFFICIAL` next to the label
- Never round or restyle numbers. Copy them exactly as the boat team sends them.

### 10.4 MediaGallery
- **Desktop:** grid, first item 8 of 12 and the rest 4 of 12, `aspect-[4/3]`.
- **Mobile:** horizontal swipe carousel, `snap-x`, one item at 85% width so the next one peeks.
- **Lightbox:** Expand pattern, `rounded-lg`, `shadow-float`, close with `X` and Esc, arrows to navigate, caption below.
- **Video:** 16:9 poster frame + centered `Play` in a 56px glass circle. Never autoplay with sound.
- **Pending:** keep the slot's real ratio and show the pending hatch.

### 10.5 List / Timeline item
- **Test log row:** `grid grid-cols-[140px_1fr_auto] gap-6 py-4 border-b border-border`
  - Left: date (mono `muted`)
  - Middle: name (`h4`-ish 18/700) + one-line result (`small` `text-2`)
  - Right: optional "Evidence →" link (`data`)
  - Example: `Presa 2.0 · 8 Dec 2026 · [one-line result]`
- **Timeline (history by year):**
  - Year in mono, plus vehicle, result and a `Download TDR` link button
  - On desktop, the year sits in the left column; on mobile it goes above
  - Example: `2024 · [vehicle] · [result] · Download TDR`
- **Optional result status:** a `CircleCheck`, `Clock` or `CircleX` icon plus a text label.
- **Mobile:** the 3 columns stack into date → name/result → link.

### 10.6 DiagramFrame
- **Header bar:** `FIG. 05 · TITLE` in mono caps + a source `Badge` (`CIRCUIT · KICAD`).
- **Body:** a white plate (`bg-white rounded-sm p-6`, inside 16px of the frame), image `object-contain`.
- **Footer:** caption (`caption` `text-2`, one sentence about what to look at) + optional legend chips + an `Expand` button (`Maximize2`).
- **Expand:** full-screen lightbox with pinch/scroll zoom.
- **Mobile:** tap opens Expand directly.
- **Pending:** the plate shows the hatch + `[DIAGRAM PENDING]` + what's missing.

### 10.7 Badge / Tag
- **Base:** `font-mono text-[11px] tracking-[.1em] uppercase px-2.5 py-1 rounded-full border`.
- **Variants:**
  - **Neutral:** `border-border text-text-2`
  - **Success:** `border-success text-success` + `CircleCheck` 12px
  - **Pending:** `border-pending text-pending` + `Clock` 12px
- **Use for:** year, category or status. Max 3 per card. Badges aren't buttons and are never clickable.

### 10.8 Button / Link
- **Primary:** `bg-accent text-accent-ink font-bold rounded-sm min-h-12 px-5 inline-flex items-center gap-2.5`. Max **one** per section. Example: **Download TDR** with the `Download` icon.
- **Secondary:** `border border-border-strong text-text` with the same size. Hover adds `bg-surface-raised`.
- **Link:** `text-data font-bold` + `ArrowRight` or `ExternalLink`. Hover underlines it.
- **Download:** add the file type and size in mono `muted` after the label, like `PDF · 4.2 MB`.
- **Focus:** a `focus` outline on all of them (yellow on dark, blue on light). Never `outline-none` without a replacement.

### 10.9 SectionNav
- **Desktop:** sticky glass pill at the top (`bg-glass backdrop-blur-[16px] rounded-full`), one link per section, in order.
- **Active link:** `bg-accent text-accent-ink`, updated on scroll.
- **Mobile:** a compact sticky bar showing the current section name + a "Sections" button that opens a full list sheet.
- Judges must reach any section in **one click**. Every Section `id` needs to be registered in the nav.

### 10.10 LogoGrid (sponsors)
- **Layout:** `grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-6`. Every logo goes in the same `aspect-[3/2]` cell with `p-6` and `object-contain`.
- **Default monochrome** (white on dark, `#0F2240` on light) with `opacity-80`. Hover switches to full color.
- Tiers are allowed (bigger cells for top sponsors), but only uniform sizes within a tier.

---

## 11. Pending state (content the boat team hasn't sent yet)

A pending slot has to look **intentional**, not broken:

- It keeps the **real size and ratio** of the final content, so the layout won't jump later.
- **Hatch fill:** `.pending-hatch` (below), with a dashed `pending` border.
- **Label:** a mono, caps `[PHOTO PENDING]`, `[DIAGRAM PENDING]` or `[DATA PENDING]` + a `Clock` icon.
- **Plus what's missing,** in plain words: "Kill switch, mounted · from boat team".
- Never use lorem ipsum, fake numbers or a gray box.

---

## 12. Code: paste these in

### `app/globals.css`
```css
@import url('https://fonts.googleapis.com/css2?family=Quicksand:wght@600;700&family=Nunito:wght@400;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
/* or use next/font for the same three families */

:root {
  --color-bg:#1B3A63; --color-surface:#23467A; --color-surface-raised:#2B528C;
  --color-glass:rgb(184 205 233 / .12);
  --color-border:#3A5F94; --color-border-strong:#6E8DBA;
  --color-text:#FFFFFF; --color-text-2:#D2DDEE; --color-muted:#B3C3DC;
  --color-accent:#FFD23F; --color-accent-ink:#1B3A63; --color-focus:#FFD23F;
  --color-data:#8FD8FF;
  --color-success:#8DEBB4; --color-pending:#FFB27A; --color-error:#FFB0A8;
}
[data-theme="light"] {
  --color-bg:#EEF2F8; --color-surface:#FFFFFF; --color-surface-raised:#E2E8F2;
  --color-glass:rgb(255 255 255 / .60);
  --color-border:#CFD9E8; --color-border-strong:#94A6C2;
  --color-text:#0F2240; --color-text-2:#3E5677; --color-muted:#526887;
  --color-accent:#FFD23F; --color-accent-ink:#1B3A63; --color-focus:#1F5FA8;
  --color-data:#1F5FA8;
  --color-success:#11744A; --color-pending:#9A4A0E; --color-error:#B4232B;
}

/* pending slot hatch */
.pending-hatch {
  background: repeating-linear-gradient(135deg,
    color-mix(in srgb, var(--color-pending) 12%, transparent) 0 10px,
    transparent 10px 20px);
  border: 1px dashed color-mix(in srgb, var(--color-pending) 60%, transparent);
}

/* enter pattern (toggle .is-in with IntersectionObserver, threshold .2, once) */
.enter { opacity:0; transform:translateY(16px);
  transition: opacity 520ms cubic-bezier(.22,.8,.24,1), transform 520ms cubic-bezier(.22,.8,.24,1); }
.enter.is-in { opacity:1; transform:none; }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { transition-duration:150ms !important; animation:none !important; transform:none !important; }
}
```

### `tailwind.config.js` (v3)
```js
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  theme: {
    screens: { md: '768px', xl: '1280px' },
    extend: {
      colors: {
        bg: 'var(--color-bg)', surface: 'var(--color-surface)',
        'surface-raised': 'var(--color-surface-raised)', glass: 'var(--color-glass)',
        border: 'var(--color-border)', 'border-strong': 'var(--color-border-strong)',
        text: 'var(--color-text)', 'text-2': 'var(--color-text-2)', muted: 'var(--color-muted)',
        accent: 'var(--color-accent)', 'accent-ink': 'var(--color-accent-ink)', focus: 'var(--color-focus)',
        data: 'var(--color-data)', success: 'var(--color-success)',
        pending: 'var(--color-pending)', error: 'var(--color-error)',
      },
      fontFamily: {
        display: ['Quicksand', 'Nunito', 'system-ui', 'sans-serif'],
        sans: ['Nunito', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'Menlo', 'monospace'],
      },
      fontSize: {
        display: ['96px', { lineHeight: '92px', letterSpacing: '-0.02em', fontWeight: '700' }],
        h1: ['64px', { lineHeight: '64px', letterSpacing: '-0.02em', fontWeight: '700' }],
        h2: ['48px', { lineHeight: '52px', letterSpacing: '-0.01em', fontWeight: '700' }],
        h3: ['32px', { lineHeight: '38px', letterSpacing: '-0.01em', fontWeight: '700' }],
        h4: ['22px', { lineHeight: '28px', fontWeight: '700' }],
        'body-lg': ['20px', '32px'], body: ['17px', '28px'], small: ['15px', '24px'],
        caption: ['13px', { lineHeight: '20px', fontWeight: '600' }],
        eyebrow: ['12px', { lineHeight: '16px', letterSpacing: '0.14em', fontWeight: '500' }],
        stat: ['72px', { lineHeight: '72px', letterSpacing: '-0.03em', fontWeight: '800' }],
        // mobile sizes: use the m- prefix below the md breakpoint
        'm-display': ['48px', '50px'], 'm-h1': ['40px', '44px'], 'm-h2': ['32px', '36px'],
        'm-h3': ['24px', '30px'], 'm-h4': ['19px', '26px'], 'm-body-lg': ['18px', '28px'],
        'm-body': ['16px', '26px'], 'm-small': ['14px', '22px'], 'm-stat': ['48px', '48px'],
      },
      spacing: { 18: '72px' },
      maxWidth: { content: '1280px', prose: '720px' },
      borderRadius: { sm: '8px', md: '16px', lg: '24px' },
      boxShadow: { float: '0 12px 32px rgb(6 18 40 / .40)' },
      transitionTimingFunction: { sea: 'cubic-bezier(.22,.8,.24,1)' },
      transitionDuration: { hover: '180ms', expand: '320ms', enter: '520ms' },
    },
  },
};
```
**Type usage:** `className="font-display text-m-h2 md:text-h2"`.

**Hex limitation:** opacity modifiers (`bg-accent/50`) don't work with hex vars. Use the `glass` token or `color-mix` instead.

---

## 13. Before you open a PR: checklist

- [ ] Wrapped in `<Section>` with `id`, eyebrow, `h2` title
- [ ] No hex, `px` or font names in my component, only tokens
- [ ] Every number is in a `StatBlock`
- [ ] At most 1 primary (yellow) button
- [ ] Glass only over 3D / photo / video
- [ ] Images are our own and use 16:9, 4:3 or 1:1, each with a caption
- [ ] Missing content uses the Pending state with a label + what's missing
- [ ] Only enter / hover / expand motion, and it respects reduced motion
- [ ] Checked at 390 px: the mobile layout is designed, not just stacked
- [ ] Tab through it: the `focus` ring is visible everywhere (including light sections), targets ≥ 44px
- [ ] Section is registered in the SectionNav
- [ ] Copy is in English, and dates use the `8 Dec 2026` format

## 14. Don'ts

- Stock-template looks: giant centered hero + three icon cards + "Learn more"
- New variants of a component that already exists (ask first)
- Stock photos, decorative icons, gradients "because it looks nice"
- Numbers hidden in paragraphs
- Two light sections in a row, or yellow used as a background color
- Yellow text on a light section
- Restyling technical diagrams (frame them, don't redraw them)
