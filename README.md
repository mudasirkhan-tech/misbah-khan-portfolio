# Misbah Khan Portfolio

Dark, animated portfolio for **Misbah Uddin Khan** (AI Student, Software Developer, Prompt Engineer, CEO of Wolfex Group of Companies). Theme: gold, black and red.

Stack: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Motion, Zod. Contact form saves to Firebase Firestore (default) or SQL Server (see `.env.example`).

## Honest status

This package was built in an environment with **no npm access**, so these were **NOT run**: `npm install`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, Lighthouse, real phones, Vercel deploy.
What was checked: the intro (dust, wolf, CEO line, name, red eyes, dots flying into the photo, hero), the hero and the About / Skills / Services / Work / Journey sections were rendered in headless Chromium (desktop and mobile frames, all stages, no console errors, no horizontal overflow). Your first `npm run build` is the first real test.

## Run (Windows, VS Code)

```
npm install
npm run dev        # http://localhost:3000
npm run build      # must finish with exit code 0 before you deploy
```

If you extract this ZIP over an older folder, delete old leftovers first (`node_modules`, `.next`, old `src`) or extract into a fresh folder, otherwise stale files cause TypeScript errors.

## Deploy (GitHub + Vercel)

1. `git init`, commit, push to a new GitHub repo.
2. Import the repo in Vercel; framework is detected automatically.
3. Add the environment variables from `.env.example` (for the contact form) in Vercel settings.

## Where to edit

| What | File |
| --- | --- |
| Name, tagline, About, Vision, Journey text, Contact text | `src/config/site.ts` |
| WhatsApp, LinkedIn, Instagram, Facebook, TikTok, email | `src/config/social-links.ts` |
| The 12 projects (names, descriptions, URLs) | `src/data/client-sites.ts` |
| Skills groups and logos | `src/data/skill-groups.ts`, `src/components/skills/skills.tsx` |
| Services | `src/data/services.ts` |
| Journey milestones | `src/data/journey.ts` |
| Intro timing | `TIMELINE` in `src/components/hero/hero.tsx` |
| Resume | `public/resume/Misbah-Khan-Resume.pdf` |

## Things you should do

- **Wolf image:** `public/images/wolf/wolf-white.webp` (937x1189, white wolf on transparent). If you replace it, keep the same shape/aspect or adjust the two `left` values (36.3% / 63.7%) in `hero.tsx` and `top` (44.1%) of `.mb-eye` in `globals.css` so the red eyes sit on the eyes.
- **Project previews:** the 12 project cards show placeholder thumbnails. Add screenshots and set `preview` in `src/data/client-sites.ts`.
- **Verify project descriptions:** the profile says descriptions, contributions and technologies must be checked, and some projects were collaborations. Edit before publishing.
- **Naming:** the profile uses "Wolfex Group of Companies". If the real spelling is "Wolfix", change it in `site.ts` and the resume.
- **GitHub link:** none was provided, so none is shown. Add one in `social-links.ts` if wanted.
- Intro is shown once per session; footer has "Replay intro" (`/home?intro=1`).
