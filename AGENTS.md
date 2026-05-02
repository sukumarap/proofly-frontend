# Proofly Frontend — UX Rules

This file extends root `../AGENTS.md` for web UI work.

## Product priorities
- Photographer workflow clarity is the primary objective.
- Account preferences (theme, profile) belong in Settings/user menu.
- Topbar remains task-oriented, not preference-oriented.

## Design quality gates
- Use semantic tokens only for product routes.
- Maintain 4 UI states per screen: loading, populated, empty+CTA, recoverable error.
- Keep client-facing gallery free of photographer billing prompts.

## Before merge
- Run `npm run check:design-tokens`.
- Run `npm run build`.
- Verify key routes in light and dark mode: dashboard, projects, project detail, gallery, auth.
