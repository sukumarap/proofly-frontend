# 2026-05-02 — Theme Preferences + UI Stability Baseline

## What shipped
- Added photographer theme preferences with three modes: `system`, `dark`, `light`.
- Added quick theme switch in dashboard top bar.
- Added full theme controls in dashboard settings with optimistic save + rollback on failure.
- Added local-first theme bootstrapping with early script to avoid flash on load.
- Added server sync support for theme preference (`/v1/users/me` patch usage in frontend).
- Updated frontend tokens to CSS variable-based theming for dark/light compatibility.

## Stability and consistency
- Kept `/pricing` route behavior as canonical destination from landing nav.
- Preserved product token guard (`npm run check:design-tokens`) and updated policy notes for theme safety.

## Verification
- `npm run check:design-tokens` passes.
- `npm run build` passes.
- Added unit tests for theme utility behavior.
