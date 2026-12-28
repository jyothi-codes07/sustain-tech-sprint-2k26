---
name: "GreenCampus Design System"
description: "A peaceful, nature-inspired, modern SaaS design system for campus sustainability action and intelligence."
---

## Overview

GreenCampus is an AI-assisted campus sustainability platform connecting students, faculty, administrators, and maintenance staff around a clear workflow: Notice → Report → Understand → Assign → Act → Verify → Improve. The interface feels calm, optimistic, and effortless—combining the clarity of a modern SaaS product with the warmth of a university community.

We use a **Minimalist & Modern Organic** design style: generous warm-ivory whitespace, crisp white content surfaces, subtle hairline borders, and soft ambient elevation. Color is used with restraint—forest green anchors primary actions and active navigation, sage green supports secondary surfaces, soft mint signals positive progress, muted golden yellow marks pending states, and muted coral highlights urgent warnings.

## Colors

The palette pairs deep **Forest Green** (`#004526` / `#1B5E3A`) with **Sage Green** (`#44664B`) and **Warm Ivory** (`#FAF9F4`) backgrounds, ensuring WCAG AA legibility with dark charcoal-green ink (`#1B1C19`). Semantic status colors (`mint-positive`, `amber-pending`, `coral-urgent`) communicate state only and are always paired with clear text labels and icons.

- **Primary (Forest Green):** Anchors primary CTAs ("Report an Issue", "Verify & Resolve"), active navigation items, and key brand moments.
- **Secondary (Sage Green):** Supports secondary badges, subtle tags, and calm analytical accents.
- **Surface Hierarchy:** Warm ivory (`#FAF9F4`) grounds the canvas, while pure white (`#FFFFFF`) lifts interactive cards and forms without heavy shadows.
- **Status Tokens:** Soft mint for resolved/positive impact, muted golden yellow for pending/in-review, and muted coral for urgent issues or rework required.

```yaml
colors:
  mint-positive: "#D8F3DC"
  on-mint-positive: "#0D3B22"
  amber-pending: "#F9EBC8"
  on-amber-pending: "#5C4300"
  coral-urgent: "#FADFD8"
  on-coral-urgent: "#8B2618"
  light:
    primary: "#004526"
    on-primary: "#FFFFFF"
    primary-container: "#1B5E3A"
    on-primary-container: "#92D5A8"
    secondary: "#44664B"
    on-secondary: "#FFFFFF"
    secondary-container: "#C5ECC9"
    on-secondary-container: "#15371F"
    tertiary: "#4E3800"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#6B4E00"
    on-tertiary-container: "#F6BE39"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FAF9F4"
    on-background: "#1B1C19"
    surface: "#FAF9F4"
    surface-dim: "#DBDAD5"
    surface-bright: "#FAF9F4"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F5F4EF"
    surface-container: "#EFEEE9"
    surface-container-high: "#E9E8E3"
    surface-container-highest: "#E3E3DE"
    on-surface: "#1B1C19"
    surface-variant: "#DCE5DB"
    on-surface-variant: "#404942"
    outline: "#707971"
    outline-variant: "#C0C9BF"
    inverse-surface: "#30312E"
    inverse-on-surface: "#F2F1EC"
    inverse-primary: "#92D5A8"
    shadow: "#000000"
    scrim: "#000000"
  dark:
    primary: "#92D5A8"
    on-primary: "#00391E"
    primary-container: "#1B5E3A"
    on-primary-container: "#92D5A8"
    secondary: "#AAD0AE"
    on-secondary: "#15371F"
    secondary-container: "#2C4E34"
    on-secondary-container: "#C5ECC9"
    tertiary: "#F6BE39"
    on-tertiary: "#402D00"
    tertiary-container: "#6B4E00"
    on-tertiary-container: "#F6BE39"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#121411"
    on-background: "#E3E3DE"
    surface: "#121411"
    surface-dim: "#121411"
    surface-bright: "#383A36"
    surface-container-lowest: "#0D0F0C"
    surface-container-low: "#1B1C19"
    surface-container: "#1F201D"
    surface-container-high: "#292A27"
    surface-container-highest: "#343532"
    on-surface: "#E3E3DE"
    surface-variant: "#404942"
    on-surface-variant: "#C0C9BF"
    outline: "#8A938A"
    outline-variant: "#404942"
    inverse-surface: "#E3E3DE"
    inverse-on-surface: "#30312E"
    inverse-primary: "#296A45"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

**Alata** brings friendly, geometric clarity to display titles and section headings. **Instrument Sans** handles all interface copy, form labels, and table data with crisp legibility at any size. **Red Hat Mono** formats report tracking IDs (`GC-2048`), timestamps, and numeric indicators with `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Alata"
    fontSize: 40px
    fontWeight: 400
    lineHeight: 48px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Alata"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Alata"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Alata"
    fontSize: 22px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "Alata"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop experiences use a **Fixed-Sidebar + Fluid Content Grid** (`max-w-7xl` content container, 240px left navigation sidebar, 24px–32px gutters). Mobile experiences (especially Student and Maintenance Staff flows) collapse into a single-column layout with a clean top header and sticky bottom navigation bar or clear back-navigation. All spacing follows a strict 4px/8px rhythm.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **Tonal Layering & Low-Contrast Outlines** rather than heavy drop shadows. The warm-ivory canvas (`surface`) holds crisp white cards (`surface-container-lowest`) framed by subtle 1px `outline-variant` borders. Interactive cards gain a gentle `0 4px 16px rgba(0, 69, 38, 0.06)` ambient lift on hover.

## Shapes

Corners are approachable and organic: 12px (`md`) for cards and form inputs, 16px (`lg`) for featured containers and modals, and full pill (`9999px`) for status chips, category pills, and primary action buttons where appropriate.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is calm, natural, and understated. Interactive controls respond within 120ms; panels and drawers ease in smoothly over 220ms. Nothing bounces, pulses unnecessarily, or animates layout geometry. Respect `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, encouraging, and practical—never preachy, guilt-inducing, or overly corporate. Examples: *"Every small action helps."*, *"Your report has reached the campus team."*, *"Great work! Evidence submitted for verification."*
- **Capitalisation:** Sentence case for headings, labels, and menu items; concise verb-first labels for actions (*"Report an Issue"*, *"Start Work"*, *"Submit Evidence"*, *"Verify & Resolve"*).
- **Terminology:** Always use *Report* (for submitted issues), *Task* (for maintenance work orders), *EcoSignal* (for AI assistance, always framed as a suggestion), and *Green Points* (for subtle community participation).
- **Formatting:** Use `tabular-nums` and `Red Hat Mono` for tracking IDs (`GC-2048`), dates, and sustainability metrics.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`

## Do's and Don'ts

- **Do** keep every screen focused on one clear primary action per role.
- **Do** pair every status color with an icon and text label (never color alone).
- **Do** present EcoSignal AI insights as helpful suggestions ("Suggested by EcoSignal • Admin decides"), never as automated authority.
- **Don't** use neon colors, heavy glassmorphism (`backdrop-blur`), excessive gradients, or decorative 3D illustrations.
- **Don't** expose administrative tools to Students or Maintenance Staff.
- **Don't** imply that resolving a single complaint automatically proves quantitative environmental savings.
