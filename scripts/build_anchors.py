import os
import subprocess
from pathlib import Path
import numpy as np
import soundfile as sf

PROJ = Path("H:/Projects/onto-fse-english")
ANCHOR_DIR = PROJ / "scripts" / "anchors"
CACHE_DIR = Path("H:/Temp/voxcpm-test/cache")
ANCHOR_DIR.mkdir(parents=True, exist_ok=True)
CACHE_DIR.mkdir(parents=True, exist_ok=True)

for k in ("TEMP", "TMP", "TMPDIR", "TORCH_HOME", "TRITON_CACHE_DIR", "CUDA_CACHE_PATH", "PYTHONPYCACHEPREFIX"):
    os.environ[k] = str(CACHE_DIR)
os.environ.update(
    HF_HUB_OFFLINE="1",
    TRANSFORMERS_OFFLINE="1",
    MODELSCOPE_OFFLINE="1",
    HF_HUB_DISABLE_TELEMETRY="1",
    TOKENIZERS_PARALLELISM="false",
)

MODEL_PATH = Path("G:/AI/VoxCPM/models/hf/hub/models--openbmb--VoxCPM2/snapshots/32279effe8c19989596f05d353d1447f51d9e915")
FFMPEG = "C:/Users/ashbe/AppData/Local/Microsoft/WinGet/Links/ffmpeg.exe"

from voxcpm import VoxCPM

model = VoxCPM(
    voxcpm_model_path=str(MODEL_PATH),
    enable_denoiser=False,
    optimize=False,
    device="cuda",
)

ANCHORS = {
    "teacher_f": {
        "desc": "A warm, patient American woman, professional English teacher speaking clearly at a calm, steady pace with crisp articulation, quiet studio microphone",
        "text": "Welcome to your daily practice. Take a breath, listen carefully, and repeat each short phrase after me. You can build real confidence one clear step at a time.",
        "seed": 202601,
    },
    "interviewer_m": {
        "desc": "A calm, articulate American man, engineering hiring manager with a clear warm baritone voice, polite professional tone, steady pace, quiet studio microphone",
        "text": "Good afternoon. Thanks for joining today. I would like to learn about your equipment installation experience, how you troubleshoot technical issues, and how you follow safety procedures.",
        "seed": 202612,
    },
}

import json
meta = {}
for key, cfg in ANCHORS.items():
    wav = model.generate(
        text=f"({cfg['desc']}){cfg['text']}",
        cfg_value=1.9,
        inference_timesteps=20,
        normalize=False,
        denoise=False,
        retry_badcase=True,
        seed=cfg["seed"],
    )
    sr = model.tts_model.sample_rate
    raw_path = ANCHOR_DIR / f"{key}_raw.wav"
    clean_path = ANCHOR_DIR / f"{key}_48k.wav"
    sf.write(str(raw_path), wav, sr)
    # Trim dead silence at edges & normalize cleanly to -16 LUFS, 48kHz mono PCM16
    subprocess.run([
        FFMPEG, "-nostdin", "-hide_banner", "-loglevel", "error", "-y",
        "-i", str(raw_path),
        "-af", "silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,loudnorm=I=-16:TP=-1.5:LRA=11",
        "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le",
        str(clean_path),
    ], check=True)
    raw_path.unlink(missing_ok=True)
    y, sr2 = sf.read(str(clean_path), dtype="float32")
    dur = len(y) / sr2
    peak = float(np.max(np.abs(y)))
    meta[key] = {
        "wav": str(clean_path),
        "transcript": cfg["text"],
        "seed": cfg["seed"],
        "duration_s": round(dur, 2),
        "peak": round(peak, 3),
    }
    print(f"OK ANCHOR {key:14s} | dur={dur:5.2f}s | peak={peak:.3f} | {clean_path}")

(ANCHOR_DIR / "anchors.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("SAVED anchors.json")
