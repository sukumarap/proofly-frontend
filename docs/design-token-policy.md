# Design Token Policy (Product Workspace)

Use semantic theme tokens in product surfaces:
- `bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`

Do not introduce hardcoded dark template utilities in product workspace:
- `bg-slate-*`
- `text-white/*`
- `border-white/*`

Allowed exception:
- Marketing pages can use bespoke cinematic styling intentionally.

Validation:
- Run `npm run check:design-tokens` before merging UI-heavy changes.

Theme safety:
- New product UI must render with both `.dark` and default (light/system) themes.
- Use semantic tokens only (`bg-*`, `text-*`, `border-*` mapped to CSS variables).
- Do not couple component readability to a single fixed mode.

Theme control placement:
- Keep dashboard topbar focused on workflow actions.
- Put quick theme switching in account/user menu.
- Keep full theme preferences in Settings.
