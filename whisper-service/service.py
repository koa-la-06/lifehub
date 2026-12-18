"""Local-only transcription endpoint for Life Hub. Model files stay on this machine."""
from __future__ import annotations

import os
import tempfile
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from faster_whisper import WhisperModel
import uvicorn

MODEL_NAME = os.environ.get("WHISPER_MODEL", "small")
MODEL_DIR = Path(os.environ.get("WHISPER_CACHE_DIR", Path.home() / ".cache" / "life-hub" / "whisper"))
app = FastAPI(title="Life Hub Local Whisper", docs_url=None, redoc_url=None)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:4317", "http://localhost:4317"],
    allow_methods=["POST", "GET"],
    allow_headers=["content-type", "x-filename"],
)
model: WhisperModel | None = None

@app.on_event("startup")
def load_model() -> None:
    global model
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    model = WhisperModel(MODEL_NAME, device="cpu", compute_type="int8", download_root=str(MODEL_DIR))

@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ready" if model else "loading", "model": MODEL_NAME}

@app.post("/transcribe")
async def transcribe(request: Request) -> dict[str, str]:
    audio = await request.body()
    if not audio:
        raise HTTPException(status_code=400, detail="Audio body is empty")
    suffix = Path(request.headers.get("x-filename", "recording.webm")).suffix[:10] or ".webm"
    temporary: str | None = None
    try:
        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as handle:
            handle.write(audio)
            temporary = handle.name
        if model is None:
            raise HTTPException(status_code=503, detail="Model is still loading")
        segments, _info = model.transcribe(temporary, beam_size=3, vad_filter=True)
        text = " ".join(segment.text.strip() for segment in segments).strip()
        return {"text": text}
    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(status_code=422, detail=f"Unable to transcribe audio: {error}") from error
    finally:
        if temporary:
            Path(temporary).unlink(missing_ok=True)

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=int(os.environ.get("WHISPER_PORT", "8765")), log_level="warning")
