"""Batch generate normalized 64kbps mono MP3 audio from data/*.json using local VoxCPM2 Golden Anchors."""
import hashlib
import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path
import soundfile as sf

PROJ = Path("H:/Projects/onto-fse-english")
DATA_DIR = PROJ / "data"
ANCHOR_DIR = PROJ / "scripts" / "anchors"
MP3_DIR = PROJ / "audio" / "mp3"
CACHE_DIR = Path("H:/Temp/voxcpm-test/cache")
STATE_FILE = PROJ / "scripts" / ".audio_build_cache.json"

MP3_DIR.mkdir(parents=True, exist_ok=True)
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


def spoken_clean(text: str) -> str:
    """Normalize engineering abbreviations & numbers for natural American English TTS."""
    t = text.strip()
    repl = [
        (r"\bR&D\b", "R and D"),
        (r"\bLOTO\b", "lockout tagout"),
        (r"\bESD\b", "E S D"),
        (r"\bPLC\b", "P L C"),
        (r"\bDVM\b", "D V M"),
        (r"\bSOP\b", "S O P"),
        (r"\b2D\b", "2 D"),
        (r"\b3D\b", "3 D"),
        (r"\b0\.01\b", "zero point zero one"),
        (r"\b0\.5\b", "zero point five"),
        (r"\b0\.8\b", "zero point eight"),
        (r"\b0\.25\b", "zero point two five"),
        (r"\b99\.75\b", "ninety-nine point seven five"),
        (r"\b99\.7\b", "ninety-nine point seven"),
        (r"\b95\b", "ninety-five"),
        (r"\b99\b", "ninety-nine"),
    ]
    for pat, sub in repl:
        t = re.sub(pat, sub, t)
    return t


def fill_slots(text: str, slots: list) -> str:
    out = text
    for s in slots or []:
        out = out.replace("{{" + s["key"] + "}}", s["defaultVal"])
    return out


def collect_clips() -> list[tuple[str, str, str]]:
    """Return list of (audio_id, voice_key, spoken_text)."""
    clips: dict[str, tuple[str, str]] = {}

    # 1. Weeks
    for wf in sorted((DATA_DIR / "weeks").glob("*.json")):
        w = json.loads(wf.read_text(encoding="utf-8"))
        for o in w.get("ontoMap", []):
            clips[o["audioId"]] = ("teacher_f", spoken_clean(o["spokenEn"]))
        for v in w.get("vocab", []):
            # Single-word drill: say the word clearly twice with a crisp pause so zero-beginners hear it clearly!
            word = v["en"].strip()
            cap = word[0].upper() + word[1:]
            clips[v["audioWord"]] = ("teacher_f", f"{cap}. {cap}.")
            clips[v["audioEx"]] = ("teacher_f", spoken_clean(v["exampleEn"]))
        for f in w.get("frames", []):
            for ex in f.get("examples", []):
                clips[ex["audioId"]] = ("teacher_f", spoken_clean(ex["en"]))
        for r in w.get("rescuePhrases", []):
            clips[r["audioId"]] = ("teacher_f", spoken_clean(r["en"]))

    # 2. Interview (Male Interviewer asks questions, Female Teacher models Lv1/Lv2/Lv3 answers)
    for ivf in sorted((DATA_DIR / "interview").glob("*.json")):
        iv = json.loads(ivf.read_text(encoding="utf-8"))
        for q in iv.get("questions", []):
            clips[q["questionAudio"]] = ("interviewer_m", spoken_clean(q["questionEn"]))
            slots = q.get("customSlots", [])
            for lv in q.get("levels", []):
                filled = fill_slots(lv["en"], slots)
                clips[lv["audio"]] = ("teacher_f", spoken_clean(filled))

    # 3. SOP (Male Interviewer asks follow-ups, Female Teacher models answers)
    for sf_path in sorted((DATA_DIR / "sop").glob("*.json")):
        sd = json.loads(sf_path.read_text(encoding="utf-8"))
        for proc in sd.get("procedures", []):
            for fu in proc.get("followUps", []):
                clips[fu["qAudio"]] = ("interviewer_m", spoken_clean(fu["qEn"]))
                clips[fu["aAudio"]] = ("teacher_f", spoken_clean(fu["aEn"]))

    return [(aid, vkey, txt) for aid, (vkey, txt) in sorted(clips.items())]


def main():
    anchors = json.loads((ANCHOR_DIR / "anchors.json").read_text(encoding="utf-8"))
    cache = json.loads(STATE_FILE.read_text(encoding="utf-8")) if STATE_FILE.exists() else {}
    clips = collect_clips()

    todo = []
    for aid, vkey, txt in clips:
        h = hashlib.sha256(f"{vkey}|{anchors[vkey]['wav']}|{txt}".encode("utf-8")).hexdigest()[:16]
        mp3_path = MP3_DIR / f"{aid}.mp3"
        if mp3_path.exists() and cache.get(aid) == h and mp3_path.stat().st_size > 1000:
            continue
        todo.append((aid, vkey, txt, h))

    print(f"Total clips: {len(clips)} | To generate: {len(todo)}")
    if not todo:
        print("All audio clips up to date.")
        return

    from voxcpm import VoxCPM

    t0 = time.perf_counter()
    model = VoxCPM(
        voxcpm_model_path=str(MODEL_PATH),
        enable_denoiser=False,
        optimize=False,
        device="cuda",
    )
    print(f"Loaded VoxCPM2 in {time.perf_counter() - t0:.2f}s")
    sr = model.tts_model.sample_rate

    for idx, (aid, vkey, txt, h) in enumerate(todo, 1):
        anc = anchors[vkey]
        t1 = time.perf_counter()
        seed = (anc["seed"] + int(h[:6], 16) % 10000)
        wav = model.generate(
            text=txt,
            prompt_wav_path=anc["wav"],
            prompt_text=anc["transcript"].rstrip() + " ",
            reference_wav_path=anc["wav"],
            cfg_value=1.85,
            inference_timesteps=15,
            normalize=False,
            denoise=False,
            retry_badcase=True,
            seed=seed,
        )
        raw_wav = CACHE_DIR / f"{aid}_raw.wav"
        mp3_path = MP3_DIR / f"{aid}.mp3"
        sf.write(str(raw_wav), wav, sr)
        subprocess.run([
            FFMPEG, "-nostdin", "-hide_banner", "-loglevel", "error", "-y",
            "-i", str(raw_wav),
            "-af", "silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB,loudnorm=I=-16:TP=-1.5:LRA=11",
            "-ac", "1", "-ar", "24000", "-b:a", "64k",
            str(mp3_path),
        ], check=True)
        raw_wav.unlink(missing_ok=True)
        dur = len(wav) / sr
        kb = mp3_path.stat().st_size / 1024
        cache[aid] = h
        STATE_FILE.write_text(json.dumps(cache, indent=2) + "\n", encoding="utf-8")
        print(f"[{idx:02d}/{len(todo):02d}] {aid:22s} ({vkey:13s}) | {dur:5.2f}s | {kb:5.1f}KB | gen={time.perf_counter()-t1:.1f}s")

    total_kb = sum(p.stat().st_size for p in MP3_DIR.glob("*.mp3")) / 1024
    print(f"DONE: {len(clips)} MP3 clips total ({total_kb/1024:.2f} MB)")


if __name__ == "__main__":
    main()
