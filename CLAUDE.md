# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

French-language car dealership site: React 18, Vite and Tailwind 4, plain JSX without TypeScript. User-facing text is in French; code, comments and commit messages are in English.

## Commands

```sh
npm install
npm run dev        # http://localhost:5173/AutoConcession/
npm run build
npm run lint
npm run inventory  # regenerate src/data/inventory.json from vehicles.csv
npm run emails     # fill the email templates into email-templates/dist
```

There is no test suite. Check changes with lint, build and the running app.

Copy `env_exemple` to `.env` for the chatbot, map and contact form. The rest of the site works without it. The README still uses the old project name and URL (VoitureAI).

## Workflow

`dev` collects the work for the next release. `main` is the release branch and GitHub's default branch: every push to it deploys the site to GitHub Pages.

For each change:

1. Create an issue assigned to the user: `gh issue create --assignee @me`.
2. Branch from an up-to-date `origin/dev`: `<type>/<issue number>-<short-name>`, for example `feat/80-mobile-menu`.
3. Commit with a prefix (`feat:`, `fix:`, `chore:`...), push, and open the PR with `gh pr create --base dev`. Always pass `--base dev`, since `gh` targets `main` by default.
4. Put `Closes #<issue>` in the PR description, once per issue. When the PR is merged into `dev`, `.github/workflows/close-issues.yml` closes those issues; GitHub itself only does this for `main`.
5. After a merge into `dev`, `.github/workflows/delete-branch.yml` deletes the branch on GitHub; delete the local copy. Never delete `dev`, and leave GitHub's "Automatically delete head branches" setting off, since it would delete `dev` after a release.

Merge a PR, or open the release PR from `dev` to `main`, only when the user asks. Use merge commits, not squash, so that `dev` and `main` keep a shared history.

## Architecture

**Inventory is static.** There is no API for cars. `scripts/build-inventory.mjs` turns `src/data/vehicles.csv` into `src/data/inventory.json`, which is committed. Never edit the JSON by hand: change the CSV or the script, run `npm run inventory` and commit the result. The script copies only the columns the pages display, so dealer-only ones (`Invoice`, `BookValue`...) stay out of the public site. Pages get the data through `loadInventory()` in `src/utils/inventory.js`, which downloads it once per visit; every caller shares the same array, so copy it before sorting or shuffling.

**Model families.** `ModelFamily` groups the variants of a model (Civic Sedan and Civic Hatchback become Civic) and is what the filters compare. `Model` is the full name shown to users. The grouping comes from `MODEL_FAMILIES` and `VARIANT_SUFFIX` in the inventory script.

**Filters cross pages through localStorage.** `Filters.jsx` saves each filter under its field name, and the home page (`Accueil.jsx`) reads them to pick suggested cars. The model filter is stored as `name`, not `model`.

**The only backend is the chatbot**, a separate service called at `VITE_BACKEND_API_ROUTE` + `/api/chat`. It may be down or take about a minute to wake up, so the site must keep working without it. The contact form sends through EmailJS from the browser (`src/composants/SendEmail.js`).

**Email templates** live in `email-templates/`. `[[field]]` is filled from `company.json` by `npm run emails`; `{{field}}` is left for EmailJS. The output must be pasted into EmailJS by hand.

**The base path `/AutoConcession`** is set in both `vite.config.js` and the router `basename` in `App.jsx`; keep them in sync. The deploy copies `index.html` to `404.html` so that direct links to routes work on GitHub Pages.

**Car images** are external links that may be broken or unsafe. Render them with `CarImage`, or pass the URL through `getSafeExternalImageUrl`.
