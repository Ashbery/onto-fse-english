"""Batch generate normalized 64kbps mono MP3 audio from v5.2 public/data/*.json using local VoxCPM2 Golden Anchors."""
import argparse
import hashlib
import json
import os
import re
import subprocess
import time
from pathlib import Path

PROJ = Path("H:/Projects/onto-fse-english")
PUB_DIR = PROJ / "public"
DATA_DIR = PUB_DIR / "data"
ANCHOR_DIR = PROJ / "scripts" / "anchors"
MP3_DIR = PUB_DIR / "audio" / "mp3"
CACHE_DIR = Path("H:/Temp/voxcpm-test/cache")
STATE_FILE = PROJ / "scripts" / ".audio_build_cache.json"

MODEL_PATH = Path("G:/AI/VoxCPM/models/hf/hub/models--openbmb--VoxCPM2/snapshots/32279effe8c19989596f05d353d1447f51d9e915")
FFMPEG = "C:/Users/ashbe/AppData/Local/Microsoft/WinGet/Links/ffmpeg.exe"

DEDICATED_CLIPS: dict[str, tuple[str, str]] = {
    "mem_power_on": ("teacher_f", "Power-on. Power-on."),
    "mem_on_schedule": ("teacher_f", "On schedule. On schedule."),
    "ph_t03": ("teacher_f", "Recipe. Receipt."),
    "ph_t04": ("teacher_f", "Verify. Valve."),
    "ph_t05": ("teacher_f", "Thread. Threshold."),
    "ph_t06": ("teacher_f", "Pneumatic. Alignment."),
    "ph_t07": ("teacher_f", "Fastener. Wrench."),
    "ph_t08": ("teacher_f", "Colleague. College."),
    "ph_d_solenoid": ("teacher_f", "Solenoid."),
    "ph_d_preventive": ("teacher_f", "Preventive."),
    "pic_esd_strap": ("teacher_f", "E S D wrist strap."),
    "pic_optical_prism": ("teacher_f", "Optical prism."),
    "pic_access_badge": ("teacher_f", "Access badge."),
}


def spoken_clean(text: str) -> str:
    """Normalize engineering abbreviations & numbers for crisp American English TTS (never emit '...')."""
    t = text.strip().replace("...", ", ").replace("—", ", ")
    repl = [
        (r"\bR&D\b", "R and D"),
        (r"\bLOTO\b", "lockout tagout"),
        (r"\bESD\b", "E S D"),
        (r"\bPLC\b", "P L C"),
        (r"\bDVM\b", "D V M"),
        (r"\bDMM\b", "D M M"),
        (r"\bSOPs\b", "S O Ps"),
        (r"\bSOP\b", "S O P"),
        (r"\bFSE\b", "F S E"),
        (r"\bMTBA\b", "M T B A"),
        (r"\bCDA\b", "C D A"),
        (r"\bAOI\b", "A O I"),
        (r"\bOCD\b", "O C D"),
        (r"\bPCB\b", "P C B"),
        (r"\bUSB-C\b", "U S B C"),
        (r"\bWi-Fi\b", "Wi Fi"),
        (r"\bIT\b", "I T"),
        (r"\bPM\b", "P M"),
        (r"\bID\b", "I D"),
        (r"\bP/N\b", "part number"),
        (r"\bAC\b", "A C"),
        (r"\bDC\b", "D C"),
        (r"\b2D\b", "2 D"),
        (r"\b3D\b", "3 D"),
        (r"\b24V\b", "twenty-four volts"),
        (r"\b23\.5V\b", "twenty-three point five volts"),
        (r"\b24\.5V\b", "twenty-four point five volts"),
        (r"\b0V\b", "zero volts"),
        (r"\b0\.01\b", "zero point zero one"),
        (r"\b0\.5\b", "zero point five"),
        (r"\b0\.6\b", "zero point six"),
        (r"\b0\.8\b", "zero point eight"),
        (r"\b0\.25\b", "zero point two five"),
        (r"\b99\.75\b", "ninety-nine point seven five"),
        (r"\b99\.7\b", "ninety-nine point seven"),
        (r"\b95\b", "ninety-five"),
        (r"\b99\b", "ninety-nine"),
        (r"\bMPa\b", "megapascals"),
        (r"N·m", "newton-meters"),
    ]
    for pat, sub in repl:
        t = re.sub(pat, sub, t)
    return re.sub(r"\s+", " ", t).strip()


def fill_slots(text: str, slots: list) -> str:
    out = text
    for s in slots or []:
        out = out.replace("{{" + s["key"] + "}}", s["defaultVal"])
    return out


def collect_clips() -> list[tuple[str, str, str]]:
    """Collect every (audio_id, voice_key, spoken_text) referenced by manifest.json v5.2."""
    manifest = json.loads((DATA_DIR / "manifest.json").read_text(encoding="utf-8"))
    clips: dict[str, tuple[str, str]] = {}

    # 1. Industry Map
    ind = json.loads((PUB_DIR / manifest["modules"]["industry"]).read_text(encoding="utf-8"))
    for dom in ind.get("domains", []):
        clips[dom["audioId"]] = ("teacher_f", spoken_clean(dom["spokenEn"]))

    # 2. All 12 Weeks
    for wmeta in manifest["modules"]["weeks"]:
        if not wmeta.get("ready"):
            continue
        w = json.loads((PUB_DIR / wmeta["file"]).read_text(encoding="utf-8"))
        for v in w.get("vocab", []):
            word = spoken_clean(v["en"])
            cap = word[0].upper() + word[1:]
            clips[v["audioWord"]] = ("teacher_f", f"{cap}. {cap}.")
            clips[v["audioEx"]] = ("teacher_f", spoken_clean(v["exampleEn"]))
        for f in w.get("frames", []):
            for ex in f.get("examples", []):
                clips[ex["audioId"]] = ("teacher_f", spoken_clean(ex["en"]))
        for s in w.get("spoken", []):
            clips[s["audioId"]] = ("teacher_f", spoken_clean(s["en"]))

    # 3. Extra 156 Vocab Words (total 300 words!)
    vex = json.loads((PUB_DIR / manifest["modules"]["vocabExtra"]).read_text(encoding="utf-8"))
    for v in vex.get("words", []):
        word = spoken_clean(v["en"])
        cap = word[0].upper() + word[1:]
        clips[v["audioWord"]] = ("teacher_f", f"{cap}. {cap}.")
        clips[v["audioEx"]] = ("teacher_f", spoken_clean(v["exampleEn"]))

    # 4. Grammar 8 Visual Lessons (examples + interactive builder answers)
    gr = json.loads((PUB_DIR / manifest["modules"]["grammar"]).read_text(encoding="utf-8"))
    for l in gr.get("lessons", []):
        for ex in l.get("examples", []):
            clips[ex["audioId"]] = ("teacher_f", spoken_clean(ex["en"]))
        b = l.get("builder")
        if b and b.get("audioId"):
            clips[b["audioId"]] = ("teacher_f", spoken_clean(" ".join(b["tokens"])))

    # 5. Office, Meetings & Daily Talk (24 spoken dialogues)
    off = json.loads((PUB_DIR / manifest["modules"]["office"]).read_text(encoding="utf-8"))
    for sec in off.get("sections", []):
        for item in sec.get("items", []):
            clips[item["audioId"]] = ("teacher_f", spoken_clean(item["en"]))

    # 6. Interview 32 Qs
    iv = json.loads((PUB_DIR / manifest["modules"]["interview"]).read_text(encoding="utf-8"))
    for q in iv.get("questions", []):
        clips[q["questionAudio"]] = ("interviewer_m", spoken_clean(q["questionEn"]))
        slots = q.get("customSlots", [])
        for lv in q.get("levels", []):
            filled = fill_slots(lv["en"], slots)
            clips[lv["audio"]] = ("teacher_f", spoken_clean(filled))

    # 7. SOP 6 Labs
    sd = json.loads((PUB_DIR / manifest["modules"]["sop"]).read_text(encoding="utf-8"))
    for proc in sd.get("procedures", []):
        for fu in proc.get("followUps", []):
            clips[fu["qAudio"]] = ("interviewer_m", spoken_clean(fu["qEn"]))
            clips[fu["aAudio"]] = ("teacher_f", spoken_clean(fu["aEn"]))

    # 8. Dedicated Memory Antonyms & Phonics Contrast/Drill Clips
    for aid, (vkey, txt) in DEDICATED_CLIPS.items():
        clips[aid] = (vkey, txt)

    return [(aid, vkey, txt) for aid, (vkey, txt) in sorted(clips.items())]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--steps", type=int, default=10)
    parser.add_argument("--prune", action="store_true")
    args = parser.parse_args()

    MP3_DIR.mkdir(parents=True, exist_ok=True)
    anchors = json.loads((ANCHOR_DIR / "anchors.json").read_text(encoding="utf-8"))
    cache = json.loads(STATE_FILE.read_text(encoding="utf-8")) if STATE_FILE.exists() else {}
    clips = collect_clips()
    valid_ids = {aid for aid, _, _ in clips}

    todo = []
    for aid, vkey, txt in clips:
        h = hashlib.sha256(f"{vkey}|{anchors[vkey]['wav']}|{txt}".encode("utf-8")).hexdigest()[:16]
        mp3_path = MP3_DIR / f"{aid}.mp3"
        if mp3_path.exists() and cache.get(aid) == h and mp3_path.stat().st_size > 1500:
            continue
        todo.append((aid, vkey, txt, h))

    orphans = [p for p in MP3_DIR.glob("*.mp3") if p.stem not in valid_ids]
    print(f"Total clips: {len(clips)} | Cached OK: {len(clips) - len(todo)} | To generate: {len(todo)} | Orphans: {len(orphans)}", flush=True)

    if args.prune and orphans:
        for p in orphans:
            p.unlink(missing_ok=True)
            cache.pop(p.stem, None)
        STATE_FILE.write_text(json.dumps(cache, indent=2) + "\n", encoding="utf-8")
        print(f"Pruned {len(orphans)} orphaned MP3s.", flush=True)

    if args.dry_run or not todo:
        return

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

    import soundfile as sf
    from voxcpm import VoxCPM

    t0 = time.perf_counter()
    model = VoxCPM(
        voxcpm_model_path=str(MODEL_PATH),
        enable_denoiser=False,
        optimize=False,
        device="cuda",
    )
    print(f"Loaded VoxCPM2 in {time.perf_counter() - t0:.2f}s (steps={args.steps})", flush=True)
    sr = model.tts_model.sample_rate
    t_batch = time.perf_counter()

    for idx, (aid, vkey, txt, h) in enumerate(todo, 1):
        anc = anchors[vkey]
        t1 = time.perf_counter()
        seed = anc["seed"] + int(h[:6], 16) % 10000
        wav = model.generate(
            text=txt,
            prompt_wav_path=anc["wav"],
            prompt_text=anc["transcript"].rstrip() + " ",
            reference_wav_path=anc["wav"],
            cfg_value=1.85,
            inference_timesteps=args.steps,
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
        if idx % 15 == 0 or idx <= 5 or idx == len(todo):
            elapsed = time.perf_counter() - t_batch
            eta = (elapsed / idx) * (len(todo) - idx)
            print(f"[{idx:03d}/{len(todo):03d}] {aid:22s} ({vkey:13s}) | {dur:4.1f}s | {kb:5.1f}KB | gen={time.perf_counter()-t1:.1f}s | ETA={eta/60:.1f}m", flush=True)

    total_kb = sum(p.stat().st_size for p in MP3_DIR.glob("*.mp3")) / 1024
    print(f"DONE: {len(clips)} MP3 clips total ({total_kb/1024:.2f} MB) in {(time.perf_counter()-t_batch)/60:.1f} min", flush=True)


if __name__ == "__main__":
    main()
