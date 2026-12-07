# TRUE1NEWS Design System

## Brand Identity

- **Brand**: TRUE1NEWS
- **Telugu Tagline**: నిజం కోసం, న్యాయం కోసం
- **English Tagline**: News. Truth. Justice.
- **Voice**: Authoritative, credible Telugu-first civic journalism and constitutional literacy.

## Color Palette

- **Primary Judicial Navy**: `#0f2544` (headers, navigation, primary actions, institutional anchors)
- **Editorial Crimson**: `#b91c1c` (breaking news ticker, live/breaking badges, category highlights)
- **Constitutional Gold/Amber**: `#b45309` / `amber-50`..`amber-900` (Indian Constitution, legal citations, review badges)
- **Surfaces**: `#f8fafc` background canvas, `#ffffff` elevated content cards, `#e2e8f0` subtle borders
- **Typography Ink**: `#0f172a` primary text, `#475569` secondary metadata

## Typography

- **Telugu Primary**: `Noto Sans Telugu` (`--font-noto-telugu`) via `next/font/google` (weights 400–800)
- **Latin Secondary**: `Inter` (`--font-inter`) via `next/font/google`
- **Prose Rules**: `.te-prose` applies `line-height: 1.85` and `overflow-wrap: anywhere` to prevent Telugu diacritic clipping and horizontal overflow on narrow mobile screens (`320px`).

## Responsive Breakpoints

Tested across `320px`, `375px`, `390px`, `430px`, `768px`, `1024px`, and `1440px+`:
- Mobile hamburger drawer (`< lg`) with quick-access Constitution, Legal Awareness, Videos, and Search
- Responsive 16:9 YouTube embeds (`aspect-video`) and 9:16 Shorts (`aspect-[9/16]`)
- Horizontal scroll-safe admin tables and responsive metric grids
