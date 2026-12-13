# Green Basket

A fake grocery store that teaches accessibility. Every component has an accessible and a deliberately inaccessible version, switched globally with `?mode=inaccessible`, plus a guide that explains each one.

- Spec and roadmap: `docs/specs/2026-11-17-green-basket-guide-requirements.md`. Record decisions in its "Guide interaction decisions" section.
- Design source: Figma file `PNX8c7BKlSViPo9EhTYZeV` (store screens, A11yFox guide shell, "🧭 Guide" page). New UI is designed in Figma first.
- Live: https://greenbasket.a11yfox.com (Vercel, auto-deploys from `main`).
- Backlog: GitHub issues in `patrickfox/greenbasket` (public). File and manage them with the ghissue skill.

## Rules

- **Ask before pushing `main`.** A push redeploys the live site. Local commits are fine.
- **Never write screen reader output** (what VoiceOver, NVDA, etc. announce). Leave those notes as "Not yet tested"; Patrick writes them from real testing.
- **Don't fix files under `inaccessible/`.** Their failures are deliberate. jsx-a11y is off there on purpose.
- The shell (dock, mode switch, guide panel) must be accessible in both modes.
- Accessible names: prefer `aria-label` over visually hidden text, and start the name with the visible label.
- Inaccessible mode must look pixel-identical to accessible mode.
- Guide content is plain Markdown in `src/content/guide/`, one file per topic, authored in VS Code with SlashMD. No MDX/JSX. Follow the spec's "Entry format" section.
- Code shown in the guide comes from source via `// guide:start <id>` … `// guide:end` markers, never pasted copies.

## Code layout

- `src/variants/<id>/{accessible,inaccessible}/` with `src/variants/registry.ts` (`useVariant`)
- `src/mode/ModeProvider` (URL > localStorage > default)
- `src/shell/` (`Dock`: the floating demo controls; the guide panel joins it in Phase 1)

## Commands

- `npm run dev`, `npm run build`
- `npm run lint`, `npm run typecheck`, `npm test` (Vitest), `npm run test:e2e` (Playwright + axe; accessible mode must have 0 violations)
