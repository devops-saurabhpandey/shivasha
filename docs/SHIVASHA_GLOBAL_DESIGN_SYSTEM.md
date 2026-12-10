# Shivasha Global Design System (SGDS)

**Version:** 1.0.0-foundation  
**Status:** Foundation specification  
**Scope:** All Shivasha websites, web applications, mobile applications and internal enterprise tools.

## 1. Purpose

SGDS is the shared visual and interaction language for every Shivasha product. Product teams may compose different layouts for their workflows, but brand tokens, component behavior, accessibility rules and interaction states must remain consistent.

This foundation is documentation and token data only. It does not claim that a shared component package has already been integrated into every application.

## 2. Brand direction

- Primary identity: confident, calm, trustworthy and globally legible.
- Primary color: Shivasha Navy `#102A43`.
- Accent: Shivasha Gold `#D4A84F`; use sparingly for emphasis, not for long text.
- Default canvas: `#F4F7FA`.
- Default content surfaces: `#FFFFFF`.
- Dark mode must be a separately defined semantic theme; do not simply invert colors.
- Product-specific colors may be added only through semantic tokens and must not redefine core brand tokens.

## 3. Color tokens

| Token | Value | Usage |
|---|---|---|
| brand.navy.900 | #102A43 | Primary brand, dark navigation |
| brand.navy.800 | #243B53 | Hover/secondary dark |
| brand.gold.500 | #D4A84F | Brand accent |
| neutral.0 | #FFFFFF | Surface |
| neutral.50 | #F4F7FA | App canvas |
| neutral.100 | #E9EFF5 | Subtle surface |
| neutral.300 | #CBD5E1 | Borders |
| neutral.600 | #526579 | Secondary text |
| neutral.900 | #172B4D | Main text |
| semantic.success | #16865B | Success |
| semantic.warning | #A65F00 | Warning |
| semantic.danger | #C0392B | Error/destructive |
| semantic.info | #2463A6 | Information |

Never communicate status by color alone. Pair status colors with text and/or icons. Validate contrast for every foreground/background pairing before release.

## 4. Typography

- Preferred UI font stack: `Inter, "Noto Sans", "Noto Sans Devanagari", system-ui, sans-serif`.
- Use system fallbacks; do not make network font downloads a runtime requirement.
- Body default: 16px / 1.5 line height.
- Compact data tables may use 14px / 1.4, never below 12px for essential content.
- Use a consistent type scale: 12, 14, 16, 18, 20, 24, 30, 36, 48px.
- Weights: 400 regular, 500 medium, 600 semibold, 700 bold.
- Hindi and other scripts must be tested for correct glyph shaping, line height and wrapping.

## 5. Spacing, sizing and shape

Use a 4px base spacing scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64px.

- Control heights: compact 32px, default 40px, comfortable 48px.
- Minimum touch target: 44x44px where practical.
- Corner radius: 6px small, 10px default, 16px large, 999px pill.
- Use subtle elevation; reserve strong shadows for overlays and floating surfaces.
- Layout must not depend on fixed desktop widths.

## 6. Responsive breakpoints

| Name | Width |
|---|---:|
| xs | 0–479px |
| sm | 480–767px |
| md | 768–1023px |
| lg | 1024–1439px |
| xl | 1440px and above |

Design mobile-first. Data-heavy enterprise screens may use horizontal scrolling or responsive column prioritization, but must not clip critical actions or values.

## 7. Interaction standards

Every interactive component must define:
- default, hover, focus-visible, active, disabled and loading states where applicable;
- clear labels and helpful validation messages;
- keyboard operation and visible focus;
- confirmation for destructive or irreversible actions;
- empty, loading, success and error states for data workflows;
- reduced-motion behavior.

Use consistent verbs: Create, Save, Edit, Cancel, Delete, Retry, Search and Filter. Avoid ambiguous icon-only actions unless an accessible name is provided.

## 8. Accessibility baseline

Target WCAG 2.2 AA:
- text contrast at least 4.5:1 for normal text and 3:1 for large text;
- meaningful keyboard order and visible focus;
- semantic headings, landmarks, labels and table headers;
- accessible names for controls and status announcements;
- no information conveyed by color alone;
- support browser zoom and reflow;
- respect `prefers-reduced-motion`.

Accessibility testing is a release gate, not an optional visual polish step.

## 9. Shared component contract

The future shared library should provide, at minimum:
1. Button and IconButton
2. TextField, TextArea, Select, Checkbox, Radio and Switch
3. Card, Badge, Alert and Tooltip
4. Dialog, Drawer, Popover and Toast
5. Tabs, Breadcrumbs, Pagination and Navigation
6. DataTable, EmptyState, Skeleton and LoadingState
7. Avatar, Menu and Command/Search interface

Components must consume semantic tokens, expose accessible names, and avoid hard-coded product-specific colors.

## 10. Product-level profiles

- Global/marketing: editorial layouts, clear calls to action and accessible content.
- Cloud/control plane: information-dense dashboards, system status and safe operational actions.
- ERP/CRM/HRMS: efficient forms, filters, tables, bulk actions and audit context.
- Banking/financial: conservative visual hierarchy, explicit confirmation and transaction status.
- AI products: clear prompt/input states, progress, citations/provenance where applicable and user control.
- Education: readable content, progress feedback and learner-friendly navigation.

Profiles may change layout density and composition, not the shared semantic meaning of tokens or controls.

## 11. Governance

- This specification and `design-system/tokens.json` are the initial source of truth.
- Changes require a documented rationale, accessibility impact and migration note.
- Breaking token changes require a version increment and a migration guide.
- Do not copy divergent token sets into individual applications.
- Keep design assets and build tooling in Shivasha-controlled repositories/infrastructure. No paid external runtime dependency is required by this specification.

## 12. Delivery sequence

1. Foundation tokens and typography — this change.
2. CSS variable export and a small framework-neutral token package — initial CSS token export added.
3. Accessible shared primitives and component documentation — initial React primitives and usage guide added.
4. Storybook-like local component showcase or equivalent self-hosted preview.
5. Pilot integration in one Shivasha application.
6. Regression, accessibility and mobile QA before wider rollout.

## 13. Acceptance checklist

- [x] Brand, color, typography, spacing, breakpoints and interaction foundations documented.
- [x] Machine-readable token source added.
- [x] CSS token export added; automated token validation remains pending.
- [x] Initial React component library implemented (Button, TextField, Card, Badge, Alert, DataTable).
- [ ] First application pilot completed and verified.
