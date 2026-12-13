# Semester 1 Study Hub

A personal study site for Year 1 Semester 1 of the IIE Bachelor of Computer and Information Sciences in Application Development (BCAD0701). It shows every word of the course in `content/`, hides the answers until you choose to reveal them, and adds practice tools, flashcards, mock exams, a schedule and progress tracking. It installs on a phone or laptop and works offline.

Everything is stored on your own device (in `localStorage`). There is no server and no account.

## Install and run

You need **Node.js 20.19 or newer** (22 LTS is fine; check with `node -v`).

```powershell
npm install
npm run dev
```

Open the address it prints (usually <http://localhost:5173>).

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server with live reload |
| `npm test` | Runs the unit tests (parser, subnetting, bases, logic, hash, flashcard scheduler, search, store) |
| `npm run build` | Type-checks and builds the static site into `dist/` |
| `npm run preview` | Serves the built `dist/` locally, to try the installable offline version |

## Install it on your phone or laptop

Open the deployed site, then choose **Add to Home Screen** (phone) or the install icon in the address bar (Chrome/Edge on a laptop). After the first load the whole site, including the lessons and tools, works without internet.

## Deploy to GitHub Pages

The workflow in `.github/workflows/deploy.yml` builds and publishes the site every time you push to the `main` branch.

One-time setup:

1. Create a GitHub repository and push this folder to its `main` branch.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Push to `main` (or run the workflow from the **Actions** tab). When it finishes, the site is at `https://<your-username>.github.io/<repository-name>/`.

The workflow sets Vite's `base` path from the repository name automatically (through the `BASE_PATH` variable), and the site uses hash routing (`#/…`), so no server configuration is needed.

## Updating the course content

The lessons are the Markdown files in `content/`:

| File | Module |
| --- | --- |
| `00-start-here.md` | Start here: schedule, how to work, sources |
| `01-maths-mapc5112.md` | Mathematical Principles for Computer Science |
| `02-java-prog5121.md` | Programming 1A (Java) |
| `03-networks-cone5111.md` | Computer Networks 1A |
| `04-info-systems-insy5111.md` | Information Systems 1A |

To update the course, export each tab of the course document as Markdown, give the files **the same names as above**, replace the ones in `content/`, then rebuild (`npm run dev` picks changes up immediately; push to `main` to redeploy). **No code changes are needed**: lessons, sections, answer blocks, exercises, mock exams, the schedule and flashcards are all derived by parsing the Markdown.

The parser relies on this structure:

- `# Title` for the module (its first word is the module code), then the introduction.
- `## Lesson title (week N)` for each lesson; `(weeks A–B)` for a range, `(12–13 Dec)` for week 0.
- `### Section` for sub-sections (the "On this page" list).
- `## Mock exam: 120 marks, 2 hours (week 8)` with `### Question N: topic (X marks)` and a final `### Memo`.
- A paragraph that is only bold, such as `**Answers**`, `**Model answers**`, `**Solutions**` or `**Solution for 3**`, starts a hidden answer block that runs to the next heading.
- The first numbered list after a heading containing "exercises", "practice questions" or "Drills" is the exercise list.

`npm test` checks the counts for the current files (lessons, answer blocks, mock marks). If you add or remove lessons on purpose, update the numbers in `src/test/parser.test.ts`.

## Your progress: backup, move and reset

Open **Settings**:

- **Export progress** downloads one JSON file with everything: lesson status, notes, exercise marks, mock attempts, flashcard history and custom cards, schedule ticks, checklists, study time and settings.
- **Import progress** loads such a file (after you confirm). Use it to move from laptop to phone, or to restore a backup. Export, reset and import restores everything exactly.
- **Reset all progress** clears it (you must confirm twice).

Export now and then as a backup: clearing your browser's site data also clears your progress.

## What is in the site

- **Dashboard**: countdowns, this week's plan, progress rings, study time against weekly targets, flashcards and mistakes due, a Continue button.
- **Modules and lessons**: full content, hidden answers, ✓/✗ on every exercise, notes, a study timer, print view with answers.
- **Mock exams** (Maths, Networks, Info Systems): reading and writing timers, self-marking against the memo, attempt history. The Java project has a tickable checklist instead.
- **Flashcards**: generated from the content, reviewed with a five-box Leitner schedule (1, 2, 4, 8, 16 days); edit, delete or add your own.
- **Schedule**: week-by-week grid with ticks, current week, trip dates and movable mock weeks.
- **Practice tools**: subnet calculator and drills, base converter and drills, truth tables and logic gates, regex tester, ports quiz, message hash checker.
- **Search** (press `/` or `Ctrl+K`): across every section; answers and memos are never shown in snippets.
- **Mistakes**: every exercise marked ✗, to reread each Sunday.

## iPad and Apple Pencil

- **Install it:** open the site in Safari, tap Share, then **Add to Home Screen**. Use that Home Screen icon as your main app. (On iPad, the icon and Safari keep separate saved data, so pick one and stay with it.)
- **Work it out:** in any lesson, every exercise has **✏️ Work it out**. It opens a lined, grid or plain page to write on with Apple Pencil, and **Show answer** for that question only. Pencil draws, your finger scrolls the page, pressure changes the line width, and there is an eraser, undo, redo, four colours and a page that grows as you write. Mock-exam questions have the same pad, and the subnetting and base drills have a scratch pad.
- **Where it is kept:** handwriting is saved on the device (in IndexedDB, not the 5 MB progress store). It is included in **Settings → Export progress** when "Include my handwriting" is ticked, but not in sync links.
- **Back up weekly:** Safari can clear a site's data if it is unused for a long time. The dashboard reminds you when your last backup is a week old.

## Project layout

```
content/            the course Markdown (never edited by the app)
src/lib/parser.ts   Markdown -> lessons, sections, answers, exercises, mocks, schedule
src/lib/cards.ts    automatic flashcard generation
src/lib/tools/      subnet, bases, logic, hash and ports logic (pure, unit-tested)
src/lib/store.ts    the versioned localStorage store ("s1hub.v1")
src/lib/ink.ts      handwriting storage and stroke maths (IndexedDB)
src/lib/answers.ts  finds the answer to one exercise inside an answer block
src/pages/          one file per page, tools in src/pages/tools/
src/test/           Vitest tests
```
