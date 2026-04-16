# VALION STRATEGY — Color Palette & Design Tokens

**Brand**: Roar Arena · Valentine Amba  
**Theme**: Black, Gold, White — Premium Nigerian Entertainment

---

## Core Tokens

| Token | Hex | Tailwind | Usage |
|-------|-----|----------|-------|
| `--primary` | `#000000` | `black` | Brand, buttons, nav, headers |
| `--accent-1` | `#FFD700` | `yellow-500` | Gold highlights, CTAs, active states |
| `--accent-2` | `#FFC107` | `yellow-400` | Amber secondary, hover states |
| `--danger` | `#D32F2F` | `red-600` | Errors, destructive actions |
| `--bg` | `#FFFFFF` | `white` | Page background |
| `--surface` | `#F7F7F7` | `gray-50` | Card backgrounds |
| `--text` | `#111111` | `gray-900` | Body text |
| `--muted` | `#555555` | `gray-500` | Secondary text, labels |
| `--border` | `#E5E7EB` | `gray-200` | Card borders, dividers |

---

## Extended Palette

| Color | Hex | Usage |
|-------|-----|-------|
| Gold Dark | `#B8860B` | Text on light backgrounds |
| Gold Light | `#FFF3CD` | Gold tint backgrounds |
| Success | `#22C55E` | `green-500` — Completed states |
| Warning | `#F59E0B` | `amber-500` — In-progress states |
| Info | `#3B82F6` | `blue-500` — Informational |
| Purple | `#7C3AED` | `violet-600` — Phase 5 accents |

---

## Phase Color Coding

| Phase | Status Color | Badge |
|-------|-------------|-------|
| Phase 0 | `green-500` | ✅ Complete |
| Phase 1 | `green-500` | ✅ Complete |
| Phase 2 | `green-500` | ✅ Complete |
| Phase 3 | `green-500` | ✅ Complete |
| Phase 4 | `yellow-500` | 🔄 In Progress |
| Phase 5 | `green-500` | ✅ Complete |

---

## Typography

| Element | Font | Weight | Size |
|---------|------|--------|------|
| Display | Inter / System Sans | 900 (Black) | 3xl–5xl |
| Heading | Inter / System Sans | 700 (Bold) | xl–3xl |
| Body | Inter / System Sans | 400 (Regular) | sm–base |
| Label | Inter / System Sans | 600 (Semibold) | xs–sm |
| Mono | JetBrains Mono / System Mono | 400 | xs–sm |

---

## Component Patterns

### Buttons
- **Primary**: `bg-black text-white hover:bg-gray-800`
- **Accent (CTA)**: `bg-yellow-500 text-black hover:bg-yellow-400`
- **Outline**: `border-2 border-gray-200 text-gray-700 hover:border-yellow-500`
- **Danger**: `bg-red-50 border-red-200 text-red-600 hover:bg-red-100`

### Cards
- **Elevated**: `bg-white rounded-2xl shadow-lg border border-gray-100`
- **Dark Hero**: `bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500`
- **Glass**: `bg-white/80 backdrop-blur border border-gray-100`

### Status Badges
- **Completed**: `bg-green-100 text-green-700`
- **In Progress**: `bg-yellow-100 text-yellow-700`
- **Draft**: `bg-gray-100 text-gray-600`
- **Blocked**: `bg-red-100 text-red-700`

### Sponsorship Levels
- **Platinum**: `bg-purple-100 text-purple-800`
- **Gold**: `bg-yellow-100 text-yellow-800`
- **Silver**: `bg-gray-100 text-gray-800`
- **Bronze**: `bg-orange-100 text-orange-800`

---

## Accessibility

- All text/background combinations meet WCAG AA (4.5:1 contrast ratio)
- Focus rings: `focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2`
- Interactive elements have `aria-label` attributes
- Color is never the sole indicator of state (icons + text used alongside)

---

## Dark Mode (Login/Register screens)

| Element | Value |
|---------|-------|
| Background | `#000000` |
| Surface | `#111827` (gray-900) |
| Border | `#1F2937` (gray-800) |
| Text | `#FFFFFF` |
| Muted | `#6B7280` (gray-500) |
| Accent | `#FFD700` (yellow-500) |
