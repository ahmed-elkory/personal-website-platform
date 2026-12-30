---
name: Technical Editorial Portfolio
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#434655'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#747686'
  outline-variant: '#c4c5d7'
  surface-tint: '#2151da'
  primary: '#0037b0'
  on-primary: '#ffffff'
  primary-container: '#1d4ed8'
  on-primary-container: '#cad3ff'
  inverse-primary: '#b7c4ff'
  secondary: '#565e74'
  on-secondary: '#ffffff'
  secondary-container: '#dae2fd'
  on-secondary-container: '#5c647a'
  tertiary: '#004a66'
  on-tertiary: '#ffffff'
  tertiary-container: '#006387'
  on-tertiary-container: '#a3dcff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dce1ff'
  primary-fixed-dim: '#b7c4ff'
  on-primary-fixed: '#001551'
  on-primary-fixed-variant: '#0039b5'
  secondary-fixed: '#dae2fd'
  secondary-fixed-dim: '#bec6e0'
  on-secondary-fixed: '#131b2e'
  on-secondary-fixed-variant: '#3f465c'
  tertiary-fixed: '#c4e7ff'
  tertiary-fixed-dim: '#7bd0ff'
  on-tertiary-fixed: '#001e2c'
  on-tertiary-fixed-variant: '#004c69'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  display-hero:
    fontFamily: Hanken Grotesk
    fontSize: 56px
    fontWeight: '700'
    lineHeight: 64px
    letterSpacing: -0.03em
  display-hero-mobile:
    fontFamily: Hanken Grotesk
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Hanken Grotesk
    fontSize: 36px
    fontWeight: '600'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Hanken Grotesk
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Hanken Grotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Hanken Grotesk
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.005em
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 20px
  label-eyebrow:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.08em
  label-tech:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
  code-inline:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 20px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  space-2xs: 0.25rem
  space-xs: 0.5rem
  space-sm: 0.75rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
  space-2xl: 3rem
  space-3xl: 4.5rem
  space-4xl: 6rem
  container-max: 1120px
  gutter: 1.5rem
  margin-mobile: 1.25rem
  margin-desktop: 2rem
---

## Brand & Style

This design system establishes an authoritative, high-signal engineering portfolio for elite software and systems architects. Moving away from trend-chasing neon aesthetics, the visual language draws inspiration from precision systems engineering, modern technical documentation, and refined architectural editorial journals.

The emotional core is calm mastery, deliberate execution, and technical clarity. The interface steps back to place system topology, technical trade-offs, and measurable outcomes into focus. Visual noise, skeuomorphic gimmicks, and artificial meter graphics are eliminated in favor of clean 1px structural boundaries, generous white space, and balanced typographic hierarchy.

Key stylistic tenets:
- **Editorial Precision:** Strict structural grids, high typographic contrast, and restrained section rhythms.
- **Architectural Minimalism:** Uncluttered layouts, monospaced metadata points, and high-legibility system breakdowns.
- **Understated Command:** Deep navy ink paired with focused royal blue accents communicates durability, scale, and professionalism.

## Colors

The color palette shifts decisively away from high-vibrancy lime to an institutional, high-trust blue and slate spectrum:

- **Primary (`#1D4ED8`):** Deep royal blue utilized for key interactive elements, primary CTAs, active links, focused navigation states, and micro-accents.
- **Secondary (`#0F172A` / `#0B132B`):** Deep ink navy used for primary display headlines, prominent text, key structural badges, and foundational solid buttons.
- **Tertiary (`#38BDF8`):** Electric sky blue reserved strictly for fine technical highlights, network diagram routing, and subtle focal points within data visualizations.
- **Neutrals:**
  - Background: `#FFFFFF` (Base canvas), `#F8FAFC` (Secondary canvas/cards), and `#F1F5F9` (Nested panels and code containers).
  - Borders: `#E2E8F0` (Default card and container borders), `#CBD5E1` (Hover and interactive borders).
  - Typography: `#0F172A` (900/Headings), `#334155` (800/Body copy), `#64748B` (500/Muted metadata, secondary details), and `#94A3B8` (400/Captions & dividers).

Color applications must remain surgical: accent blue never floods massive cards, existing only as crisp interactive cues, inline highlight rules, and refined badge indicators.

## Typography

The type system blends structural geometric grotesque forms with precise monospaced accents:

- **Hanken Grotesk:** Drives all primary brand displays, titles, and section headers. Dense, muscular, and balanced, it establishes an unmistakable architectural presence without sacrificing legibility.
- **Inter:** Serves as the primary workhorse for deep technical narratives, case study breakdowns, and body descriptions. Set with generous line height for sustained technical reading.
- **JetBrains Mono:** Anchors technical eyebrows, metadata badges, timestamps, tags, and code representations.

Eyebrow headers always use uppercase tracking (`letter-spacing: 0.08em`) in `label-eyebrow`, tinted with primary royal blue `#1D4ED8` or muted slate `#64748B`.

## Layout & Spacing

Layout structure centers around a contained 12-column grid bound to a maximum content width of `1120px`. The horizontal padding scales from `1.25rem` on mobile viewport sizes to `2rem` on desktop.

Spacing rhythm conforms to an 8px modular baseline:
- **Hero & Primary Section Blocks:** Spaced by `space-4xl` (96px) to maintain editorial breathing space and clarity.
- **Sub-blocks & Grouped Modules:** Spaced by `space-2xl` (48px).
- **Component Internals (Cards, Panels):** Spaced via `space-xl` (32px) for outer card bounds and `space-md` (16px) for item gaps.

Vertical flow relies on asymmetric 2-column breakdowns (such as 4-column metadata rail alongside an 8-column project breakdown) to present technical case studies cleanly without content fragmentation.

## Elevation & Depth

This design system avoids heavy drop shadows and plastic skeuomorphic effects. Elevation is expressed through tonal layering and razor-sharp 1px borders:

- **Base Layer (Surface Level 0):** Pure white `#FFFFFF` or pale canvas `#F8FAFC`.
- **Card & Container Layer (Surface Level 1):** Solid `#FFFFFF` enclosed in a crisp border (`1px solid #E2E8F0`).
- **Recessed Data Panes (Surface Level -1):** `#F1F5F9` background with an inset hairline border (`1px solid #E2E8F0`) for terminal outputs, architecture flowcharts, and code blocks.
- **Interactive Elevation:** Upon hover or focus, cards and containers avoid vertical lifting and instead transition border coloration (`#E2E8F0` to `#CBD5E1` or `#1D4ED8`) supported by a micro-subtle ambient tint: `0 4px 12px -2px rgba(15, 23, 42, 0.04)`.

## Shapes

The design uses a clean, architectural corner aesthetic (Level 1 - Soft):
- **Base Components (Inputs, Buttons, Badges):** `4px` (`0.25rem`) to `6px` radius.
- **Cards & Architectural Framing:** `8px` (`0.5rem`) outer border-radius, maintaining sharp, disciplined container edges.
- **System Diagram Frames:** `8px` with inner elements snapped to `4px` or hard `0px` boundaries to mimic technical schematics.
- **Pill-shaped elements:** Prohibited for primary containers and buttons; strictly reserved for small status indicators (such as `System: Online` dots).

## Components

### Header & Navigation
- **Top Bar:** Fixed/sticky minimal header with subtle background blur (`backdrop-filter: blur(8px)`) over `rgba(255, 255, 255, 0.85)` and a clean bottom border (`1px solid #E2E8F0`).
- **Brand Lockup:** Crisp `DEVPORTFOLIO` wordmark in `Hanken Grotesk` 700, deep navy `#0F172A`.
- **Navigation Links:** Horizontal inline links in `body-sm` (`#64748B`), transitioning to `#0F172A` with a micro bottom stroke on active state.
- **CTA:** Compact, high-contrast navy capsule or sharp pill button (`#0F172A` background, white text).

### Buttons
- **Primary CTA:** Deep royal blue `#1D4ED8` background, white text, 6px border radius, medium weight typography. Hover: `#1E40AF`. Focus: 2px offset ring in `#93C5FD`.
- **Secondary CTA:** Crisp white background, `#0F172A` label, 1px solid `#E2E8F0`. Hover: `#F8FAFC` background with `#CBD5E1` border.
- **Text / Link CTA:** `label-tech` or `body-md` in `#1D4ED8` paired with an inline SVG terminal arrow (`→` or `↗`), shifting 2px horizontally on hover.

### Technology Chips & Tags
- Flat `#F1F5F9` background, `#334155` text, hairline border `1px solid #E2E8F0`.
- Font family `JetBrains Mono`, 12px, padded with `4px 10px`. No loud saturated fills.

### Cards & Project Showcases
- **Container:** Pure `#FFFFFF` background, `1px solid #E2E8F0`, 8px corner radius, internal padding of 24px–32px.
- **Project Structure:** Side-by-side or stacked orientation. Left/Top displays structured schematic wireframes or screenshot viewports; Right/Bottom features the case-study narrative (Problem, Architectural Decisions, Measurable Metrics).
- **Engineering Highlights:** Section headers featuring a subtle left accent line: `2px solid #1D4ED8` with `padding-left: 12px` instead of decorative badges.

### Form Inputs
- **Text & Textarea Fields:** Background `#F8FAFC`, border `1px solid #E2E8F0`, text `#0F172A`, placeholder `#94A3B8`. 6px border radius. Focus shifts border to `#1D4ED8` with a subtle `0 0 0 3px rgba(29, 78, 216, 0.1)` glow.