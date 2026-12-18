# Life Hub

A calm, private, local-first notebook for goals, reading, fitness, study, a diary, and your daily schedule. Built with Next.js, TypeScript, SQLite, and Drizzle. No accounts, analytics, or hosted services.

## Requirements

- Node.js 20.9 or later
- npm
- Optional for voice transcription: Python 3, ffmpeg, and the local faster-whisper service (see [whisper-service/README.md](whisper-service/README.md))

## First run

From this folder, install dependencies, create the CLI symlink, then run `life`. The launcher builds the production app the first time, starts it bound to `127.0.0.1:4317`, starts Whisper if its optional local environment exists, and opens your browser.

```sh
npm install
npm link
life
```

Useful commands: `life status`, `life stop`, and `life backup`. You can also use `npm run dev` for local development (also loopback-only).

## Local data

By default, the SQLite database and audio are stored in `~/life-hub/data` (`life.db`, `audio/`, and `backups/`), outside the source tree. Override with `LIFE_DATA_DIR`, `LIFE_DB_PATH`, or `LIFE_AUDIO_DIR`. Database journaling uses SQLite WAL mode. CSV export is available from Settings and individual lists.

## Privacy notes

The web server and transcription service bind to loopback. Diary PIN protection is optional and configurable in Settings. A PIN adds a privacy gate within the app, but it does not encrypt the database; use full-disk encryption and keep backups in a secure location. The source does not load remote fonts or call external APIs during normal use. Installing dependencies and downloading the Whisper model require internet access once.
