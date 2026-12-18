# Offline voice transcription

Voice recordings are saved locally in `~/life-hub/data/audio`. This optional service runs `faster-whisper` on `127.0.0.1:8765`; audio is sent only to that loopback service and never to a hosted API.

## Linux CPU setup

Requirements: Python 3, a working C/C++ toolchain if wheels are unavailable, and ffmpeg on `PATH` (for example, `sudo apt install ffmpeg`). From the project folder:

1. Create an isolated environment: `python3 -m venv whisper-service/.venv`
2. Install dependencies: `whisper-service/.venv/bin/pip install -r whisper-service/requirements.txt`
3. Run `life`. The first service start downloads the selected model once (default: `small`) to `~/.cache/life-hub/whisper`; following runs work offline.

To use a different multilingual model, set `WHISPER_MODEL` before starting `life` (for example, `base`, `small`, or `medium`). The service binds to loopback only. Recordings remain safe on disk if transcription is unavailable; their status is saved as failed.
