# Personal Life Hub: Design Document

A private, aesthetic web app that works as a diary, personal assistant and life manager. Runs entirely on your laptop, starts with one terminal command, and uses a local Whisper model for the voice diary.

## 1. Vision and principles

- **One home for everything.** Goals, reading, fitness, studies, diary and daily schedule live in one place and link to each other (a task can belong to a goal; a diary entry can mention a book).
- **Everything is editable and addable.** No hard-coded lists. Every table, card and field can be created, edited, reordered and deleted inline.
- **Private by default.** Single user, runs only on your laptop, and no data leaves it.
- **Fast to log.** Logging a meal, a weight, a solved problem or a thought should take under 10 seconds. If it is a chore, you will stop using it.
- **Calm and aesthetic.** It should feel like a personal notebook, not a corporate dashboard.

## 2. Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | Next.js (App Router) + TypeScript | Pages, API routes and server actions in one project |
| Styling | Tailwind CSS + shadcn/ui | Fast, consistent, easy to theme (dark/light) |
| Database | SQLite with Drizzle ORM | No server to run; the whole database is one file you can copy as a backup |
| Access control | None needed; server bound to localhost, optional diary PIN | Single user on a single machine |
| File storage | Local `audio/` folder | Voice recordings and book covers stay on disk |
| Transcription | Local Whisper through faster-whisper (Python) | Runs offline; audio never leaves the laptop |
| Data fetching | TanStack Query | Caching, optimistic updates, feels instant |
| Charts | Recharts | Weight curve, reading stats, CP rating graph |
| Calendar/scheduler | FullCalendar or a custom day-timeline | Drag and drop time blocks |
| Launcher | Node CLI named `life` | One keyword starts everything |
| Hosting | None, runs on localhost | No accounts, no cost, no exposure |

## 3. Local setup, launcher and privacy

The app runs only on your laptop and starts with one terminal command. Nothing is hosted, so there is no login, no cloud account and no sync to manage.

### Single-keyword launcher

The command is `life` (any word works). A small Node script, registered once with `npm link`, puts it on your PATH. A shell alias is the simpler fallback.

| Command | What it does |
| --- | --- |
| `life` | Starts the app and the Whisper service if they are not running, then opens the app in your browser |
| `life stop` | Shuts both down |
| `life status` | Shows whether it is running and on which port |
| `life backup` | Copies the database and audio folder into a dated backup folder |

The app is built once for production (`next build`) and then served with `next start`, so `life` opens in a second or two instead of waiting for a dev server. Requirements: Node.js, Python 3 and ffmpeg installed on the laptop.

### Privacy and security

- The server listens on `127.0.0.1` only, so other devices on your Wi-Fi cannot reach it.
- All data sits in one folder, for example `~/life-hub/data`: the SQLite file `life.db` and an `audio/` folder.
- Turn on full-disk encryption (BitLocker on Windows, FileVault on macOS, LUKS on Linux). This protects the diary if the laptop is lost.
- Optional PIN on the Diary page.
- No analytics and no external API calls. The only network use is installing packages and downloading the Whisper model once. Fonts are bundled at build time rather than loaded from the internet.
- Because the data exists only on this laptop, backups matter: see section 9.

Phone access is not part of this plan. If you ever want it, the same app can be reached over a private network such as Tailscale without changing the design.

## 4. Sitemap and navigation

```
/                         Home
/goals                    Goals hub
  /goals/life             Life goals
    /goals/life/reading   Reading
    /goals/life/fitness   Fitness
  /goals/academic         Academic goals
    /goals/academic/college   College academics
    /goals/academic/ml        ML journey
    /goals/academic/cp        CP journey
/diary                    Diary (voice + text)
/schedule                 Personal scheduler
/settings                 Theme, export, security
```

Navigation: a slim sidebar with Home, Goals, Diary and Schedule, plus keyboard shortcuts for common actions. A global **quick-add button** (+) lets you add a task, log weight, add a diary note or add a book from anywhere.

## 5. Page specifications

### 5.1 Home

The daily landing page, a gentle overview of today.

- Greeting, date and a rotating quote or personal mantra you can edit.
- **Today’s schedule** (next few time blocks, tick to complete).
- **Quick log row**: weight, water, mood, a one-line note.
- **Progress rings**: reading this month, CP problems this week, study hours this week, workouts this week.
- **Active goals** with progress bars (pulled from Goals).
- **Tiles linking to** Diary (with a big “record a voice note” button), Scheduler, Goals.
- **On this day**: a diary entry from a past month or year.

### 5.2 Goals hub

Two big cards, Life goals and Academic goals, each showing a summary and leading to its sub-pages. Also a generic goals list (title, deadline, status, progress) so you can add any goal that does not fit a section, e.g. “learn guitar”.

### 5.3 Life goals: Reading

A Notion-style library with multiple views of one books table.

- **Views**: Table, Board (Want to read / Reading / Read / Dropped), Gallery with covers.
- **Fields**: title, author, genre, pages, status, rating, start date, finish date, notes, favourite quotes, cover.
- **Yearly reading goal** (e.g. 24 books) with a progress ring and a books-per-month chart.
- **Filters and search** by genre, rating, status.
- Click a book to open a page with notes and quotes you can edit.

### 5.4 Life goals: Fitness

- **Weight tracker**: log weight by date, line chart with target line, 7-day moving average.
- **Food log**: per day, add meals (breakfast, lunch, dinner, snack) with description and optional calories and protein. Daily total vs target. Favourite meals for one-tap re-logging.
- **Food habits**: editable habit checklist (e.g. no sugary drinks, 3L water, protein in every meal) with a streak calendar.
- **Workouts**: date, type, duration, notes; weekly count.
- **Goal setup**: start weight, target weight, target date, daily targets, all editable.
- Optional body measurements (waist, etc.) and progress photos in private storage.

### 5.5 Academic goals: College academics

- **Semester view** with courses (name, code, credits, target grade, current grade).
- **Assessments** per course: assignments, quizzes, exams with due date, weight, score. Deadlines feed into the scheduler automatically.
- **Grade calculator**: shows what you need on the next exam to hit your target.
- Study-hours log per course.

### 5.6 Academic goals: ML journey

- **Roadmap** as a tree or checklist: topics grouped by area (maths foundations, classical ML, deep learning, etc.), each with status, resources and notes.
- **Course tracker** (lectures or assignments done, per course).
- **Projects**: name, description, GitHub link, status, learnings.
- **Papers and resources reading list** with status and notes.
- **Study log**: hours per week chart.

### 5.7 Academic goals: CP journey

- **Problem log**: platform, problem name, link, rating or difficulty, tags, status (solved, solved with help, to revisit), time taken, notes, date.
- **Filters** by tag, rating, platform; a “to revisit” queue.
- **Contest log**: contest, date, rank, rating change; rating graph over time.
- **Stats**: problems per week, tag heatmap (which topics are weak), streak calendar.
- **Targets**: e.g. 5 problems a week, editable.

### 5.8 Diary

- **Entry list** grouped by date, with search and tag filters; calendar view highlighting days with entries.
- **New entry**: a rich text area plus a large **Record** button (see section 8).
- Each entry has: date, title (optional), mood, tags, body, and optionally the original audio.
- Transcripts are fully editable; the audio stays attached so you can replay and fix mistakes.
- Optional lock (extra PIN) on the diary page.

### 5.9 Personal scheduler

For micro-scheduling your day.

- **Views**: Day timeline (default, 15 or 30-minute slots), Week, Month, and a Task list (inbox).
- **Tasks** have: title, notes, start and end time (or just a date), category, priority, estimate, status, optional recurrence, optional link to a goal.
- **Drag and drop** blocks to reschedule, drag edges to resize.
- **Inbox**: unscheduled tasks you drag onto the timeline.
- **Recurring tasks** (daily, weekdays, weekly) for habits like workouts and CP practice.
- **Auto-imports**: college deadlines and goal milestones appear as items.
- **Colour-coded categories** (college, ML, CP, fitness, personal), all editable.
- Optional reminders via push notification (PWA) later.

## 6. Database schema (Supabase Postgres)

Every table has an `id` (UUID stored as text), `created_at` and `updated_at`. There is no `user_id` column because the database belongs to one person. Types below are written generically; in SQLite, dates are ISO text and list fields such as `tags` are stored as JSON. The same schema also works with a local PostgreSQL if you prefer it.

### Core and goals

| Table | Key columns |
| --- | --- |
| `goals` | title, description, scope (life / academic), area (reading, fitness, college, ml, cp, other), target\_date, status, progress\_pct, parent\_goal\_id |
| `goal_milestones` | goal\_id, title, due\_date, done |
| `settings` | theme, accent\_color, reading\_goal\_per\_year, quote, units |

### Reading

| Table | Key columns |
| --- | --- |
| `books` | title, author, genre, pages, status (want / reading / read / dropped), rating, started\_on, finished\_on, cover\_path, notes |
| `book_quotes` | book\_id, quote, page, note |

### Fitness

| Table | Key columns |
| --- | --- |
| `weight_logs` | logged\_on, weight\_kg, note |
| `meal_logs` | logged\_on, meal\_type, description, calories, protein\_g, notes |
| `workouts` | logged\_on, type, duration\_min, notes |
| `habits` | name, area, target\_per\_week, active |
| `habit_logs` | habit\_id, logged\_on, done |
| `measurements` | logged\_on, kind, value |
| `fitness_targets` | start\_weight, target\_weight, target\_date, daily\_calories, daily\_protein |

### Academic

| Table | Key columns |
| --- | --- |
| `courses` | name, code, semester, credits, target\_grade, current\_grade |
| `assessments` | course\_id, title, type, due\_date, weight\_pct, score, max\_score, done |
| `study_sessions` | area (college / ml / cp), course\_id nullable, minutes, logged\_on, note |
| `ml_topics` | title, category, status, resource\_url, notes, sort\_order |
| `ml_projects` | name, description, repo\_url, status, learnings |
| `ml_readings` | title, kind (paper / course / book), url, status, notes |
| `cp_problems` | platform, title, url, rating, tags (text\[\]), status, time\_min, solved\_on, notes |
| `cp_contests` | platform, name, contest\_date, rank, rating\_before, rating\_after, notes |

### Diary and scheduler

| Table | Key columns |
| --- | --- |
| `diary_entries` | entry\_date, title, body, mood, tags (text\[\]), audio\_path, transcript\_status (none / pending / done / failed), raw\_transcript, duration\_sec |
| `categories` | name, color, icon |
| `tasks` | title, notes, category\_id, start\_at, end\_at, all\_day, status (todo / doing / done / skipped), priority, estimate\_min, recurrence\_rule, goal\_id nullable, source (manual / assessment / milestone), source\_id |

Notes:

- Indexes on `logged_on`, `status` and `start_at` for fast lists and calendars.
- Full-text search (SQLite FTS5) on `diary_entries.body` and `books.notes`.
- Soft delete (`deleted_at`) on diary, books and tasks so nothing is lost by accident.
- Migrations kept in the repo (Drizzle Kit) so the schema is reproducible.

## 7. Editable-everything UX

One consistent pattern across the app:

- **Inline editing**: click any cell or text to edit; changes save automatically (optimistic update, rollback on error).
- **Add row** at the bottom of every table and an “Add” button on every card.
- **Custom fields where it matters**: statuses, categories, genres and tags are user-editable lists, not fixed.
- **Undo toast** after delete.
- **Reorder** by drag where order matters (roadmap, habits).
- Reusable components (`EditableTable`, `StatusPill`, `QuickAddDialog`, `ProgressRing`) keep all pages consistent and the build fast.

## 8. Voice diary pipeline

1. **Record** in the browser with the MediaRecorder API. Browsers treat `localhost` as a secure context, so microphone access works without HTTPS. Show a live timer and waveform.
2. **Save** the audio to the local `audio/` folder through a Next.js route handler, and create a `diary_entries` row with `transcript_status = pending`.
3. **Transcribe** with a local Whisper model. It runs as a small background service on `127.0.0.1` that `life` starts alongside the app, built on faster-whisper, which is much faster than the original Whisper on the same hardware and works offline once the model is downloaded.
4. **Long recordings** are processed in segments with a progress indicator, so a 20-minute voice note works the same as a 20-second one.
5. **Save** the text to `raw_transcript` and `body`, set status to `done`, and refresh the UI.
6. **Edit**: you fix errors in the editor; the original raw transcript is kept.
7. **Optional extras later**: auto title, tags and summary using a small local language model, so nothing leaves the laptop.

Failure handling: if transcription fails, the audio is safe on disk and status is `failed` with a Retry button. Because the Whisper service is isolated behind a local HTTP call, you can change the model or engine later without touching the rest of the app.

Model choice: Whisper comes in sizes. `small` is quick on a normal laptop CPU, `medium` is more accurate for accents but slower, and `large-v3` is the most accurate and wants a decent GPU. Start with `small` and change one line in a config file to switch. The multilingual models also transcribe other languages. The model downloads once on first run; after that everything is offline and free.

## 9. Backup and portability

- Everything lives in one folder: `life.db` (all data) and `audio/` (voice notes and covers). Copying that folder is a full backup.
- `life backup` makes a dated copy in a folder you choose, such as an external drive. Home shows a gentle weekly reminder if the last backup is old.
- Any table, or the whole diary, can be exported to CSV and Markdown, so your data is never locked in.
- The app works fully offline because nothing depends on the internet.
- Future option: phone access over a private network such as Tailscale, with no redesign.

## 10. Visual design system

- **Mood**: soft, journal-like, calm. Think warm paper in light mode and deep ink in dark mode.
- **Palette**: light: cream background, soft charcoal text, one accent (e.g. sage or dusty rose). Dark: near-black navy, muted text, same accent.
- **Typography**: an elegant serif for headings and diary text (e.g. Fraunces or Playfair Display), a clean sans for UI (e.g. Inter or DM Sans).
- **Shapes**: large rounded cards, generous spacing, subtle shadows, thin borders.
- **Motion**: gentle fades and spring animations; nothing flashy.
- **Each area gets its own accent colour** (reading, fitness, college, ML, CP) used in chips, charts and scheduler blocks.
- **Dark/light toggle** saved in settings.
- Laptop-first layout: sidebar navigation, a comfortable reading width for the diary, and clean resizing for narrow windows.

## 11. Project structure (suggested)

```
/life-hub
  /app
    /(app)/page.tsx             Home
    /(app)/goals/...            Goals pages
    /(app)/diary
    /(app)/schedule
    /api/audio/route.ts         Saves recordings, calls the Whisper service
  /components                   EditableTable, QuickAdd, charts
  /db                           Drizzle schema + migrations (SQLite)
  /whisper-service              Python + faster-whisper on 127.0.0.1
  /cli                          the `life` launcher
  /data                         life.db and audio/ (kept out of git)
```

## 12. Build roadmap

| Phase | Scope | Outcome |
| --- | --- | --- |
| 0. Setup | Next.js app, SQLite + Drizzle schema, theme, layout shell, `life` launcher | Typing `life` opens an empty app in your browser |
| 1. Scheduler + Home | tasks table, day and week views, home dashboard | Usable daily planner |
| 2. Diary + voice | text entries, recording, local Whisper service | Voice diary working offline |
| 3. Life goals | reading library, fitness logs and charts | Books and fitness tracked |
| 4. Academic goals | college, ML, CP sections | Study tracking complete |
| 5. Polish | search, export and backup, optional diary PIN, keyboard shortcuts | Feels like a real app |

Start with Phase 0 and 1 so you get daily value quickly, then add the rest section by section.

## 13. Future ideas

- Weekly review page that summarises your week (tasks done, books, workouts, CP solved, diary mood).
- Habit streaks and gentle nudges.
- AI assistant chat that can answer questions about your own data (“how many CP problems did I solve in November?”).
- Calendar sync (Google Calendar import/export).
- Gratitude and reflection prompts in the diary.

## 14. Open questions

- Which operating system does your laptop run, and does it have a GPU? This decides the Whisper model size and the launcher setup.
- Do you want the diary to have an extra PIN lock, in case someone else uses your laptop?
- Should college deadlines be entered manually, or imported from a calendar file?
- Any other life areas to add later (finances, travel, people to stay in touch with)?
