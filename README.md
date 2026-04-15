# The Honest Reels

The Honest Reels is a premium browser-based educational slot-style simulator built with React, TypeScript, Vite, Tailwind, Framer Motion, Zustand, Recharts, and Howler.

## Purpose

Educational Use Only. This simulator is for education and entertainment only. No real money is accepted, no prizes are awarded, no money enters, no money leaves, and no donations are solicited through this experience. Its purpose is to help players understand randomness, odds, volatility, and the psychological design of slot-style games.

## Scripts

- `npm run dev` starts the local Vite dev server.
- `npm run build` creates the production build in `dist`.
- `npm run preview` previews the production build locally.
- `npm run test` runs the Vitest suite.
- `npm run deploy` publishes `dist` using `gh-pages`.

## GitHub Pages

The project is configured for a GitHub Pages project repository with `base: '/TheHonestReels/'` in `vite.config.ts`. If your repository name is different, update that base path before deploying.

The included GitHub Actions workflow deploys the built site to GitHub Pages on pushes to `main`.

## Repository Init And Publish

- Initialize the repository locally with `git init` and keep the default branch on `main`.
- Create the remote GitHub repository named `TheHonestReels` under your account.
- Add the remote with `git remote add origin https://github.com/<your-user>/TheHonestReels.git`.
- Push the initial branch with `git push -u origin main`.
- In GitHub repository settings, enable Pages with GitHub Actions as the source.

If GitHub CLI is available and authenticated, a simple path is:

```bash
gh repo create TheHonestReels --public --source=. --remote=origin --push
```

## Editing Machine Data

- Symbol definitions, payout multipliers, appearance estimates, and RTP contribution labels live in `src/engine/config.ts`.
- Reel strips also live in `src/engine/config.ts`.
- Weighted visible symbol odds in the UI are computed from the reel strips, so changing strip composition automatically updates the transparency panel.
- Educational anatomy and myth/reality content live in `src/content/anatomy.ts` and `src/content/mythReality.ts`.
- Disclaimer copy lives in `src/content/disclaimer.ts`.

## Architecture Notes

- `src/engine` holds RNG, reels, payout logic, and stats aggregation.
- `src/state` contains the Zustand app store and session orchestration.
- `src/ui` contains cabinet components, panels, and modals.
- `src/utils/storage.ts` persists preferences and lifetime statistics to `localStorage`.
- Settings include a seeded-session input. Entering a positive whole-number seed resets the current session and replays a deterministic sequence from that seed.
- Batch simulation supports up to 100,000 spins from the UI while keeping only the latest bounded spin history for charts.

## Future Extensions

The v1 architecture is config-driven so additional machine profiles, preset import/export, sandbox tuning, editable payout profiles, and side-by-side comparisons can be added without replacing the engine.
