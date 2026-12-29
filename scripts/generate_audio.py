"""Batch generate 48kHz 128kbps mono MP3 audio from public/data/*.json using 6 diverse VoxCPM2 studio anchors."""
import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
import time
import wave
from pathlib import Path

PROJ = Path("H:/Projects/onto-fse-english")
PUB_DIR = PROJ / "public"
DATA_DIR = PUB_DIR / "data"
ANCHOR_DIR = PROJ / "scripts" / "anchors"
MP3_DIR = PUB_DIR / "audio" / "mp3"
WORK_DIR = Path("H:/Temp/v6-audio")
CACHE_DIR = WORK_DIR / "cache"
STATE_FILE = PROJ / "scripts" / ".audio_build_cache.json"

MODEL_PATH = Path("G:/AI/VoxCPM/models/hf/hub/models--openbmb--VoxCPM2/snapshots/32279effe8c19989596f05d353d1447f51d9e915")
PEDALBOARD_PY = Path("S:/tools/pedalboard/.venv/Scripts/python.exe")
WHISPER_MODEL_DIR = Path("S:/tools/faster-whisper-small")
FFMPEG = "C:/Users/ashbe/AppData/Local/Microsoft/WinGet/Links/ffmpeg.exe"
RATE = 48000

DEDICATED_CLIPS: dict[str, tuple[str, str]] = {
    "mem_power_on": ("coach_f_us", "Power-on. Power-on."),
    "mem_on_schedule": ("coach_f_us", "On schedule. On schedule."),
    "ph_t03": ("coach_f_us", "Recipe. Receipt."),
    "ph_t04": ("coach_f_us", "Verify. Valve."),
    "ph_t05": ("coach_f_us", "Thread. Threshold."),
    "ph_t06": ("coach_f_us", "Pneumatic. Alignment."),
    "ph_t07": ("coach_f_us", "Fastener. Wrench."),
    "ph_t08": ("coach_f_us", "Colleague. College."),
    "ph_d_solenoid": ("coach_f_us", "Solenoid."),
    "ph_d_preventive": ("coach_f_us", "Preventive."),
    # Existing Picture Lab hotspots
    "pic_esd_strap": ("engineer_f_us", "E S D wrist strap."),
    "pic_optical_prism": ("coach_f_us", "Optical prism."),
    "pic_access_badge": ("coach_f_us", "Access badge."),
    # NEW 12 Picture Lab Scenes #4 (Cleanroom PPE) & #5 (Optics & Laser)
    "pic_bunny_suit": ("engineer_f_us", "Bunny suit."),
    "pic_hood_mask": ("engineer_f_us", "Cleanroom hood."),
    "pic_safety_goggles": ("engineer_f_us", "Safety goggles."),
    "pic_nitrile_gloves": ("engineer_f_us", "Nitrile gloves."),
    "pic_esd_boots": ("engineer_f_us", "E S D boots."),
    "pic_air_shower": ("engineer_f_us", "Air shower."),
    "pic_laser_source": ("mentor_f_calm", "Laser source."),
    "pic_beam_splitter": ("mentor_f_calm", "Beam splitter."),
    "pic_ccd_camera": ("mentor_f_calm", "C C D camera."),
    "pic_objective_lens": ("mentor_f_calm", "Objective lens."),
    "pic_wafer_chuck": ("mentor_f_calm", "Wafer chuck."),
    "pic_cal_wafer": ("mentor_f_calm", "Calibration wafer."),
    # NEW 10 American K-5 Phonics Magic-E & Heart Word clips + 6 Phase 1C/2 Phonics clips
    "ph_me_cap": ("coach_f_us", "Cap. Cape."),
    "ph_me_pin": ("coach_f_us", "Pin. Pine."),
    "ph_me_tap": ("coach_f_us", "Tap. Tape."),
    "ph_me_bit": ("coach_f_us", "Bit. Bite."),
    "ph_me_plan": ("coach_f_us", "Plan. Plane."),
    "ph_me_stat": ("coach_f_us", "Stat. State."),
    "ph_hw_through": ("coach_f_us", "Through."),
    "ph_hw_circuit": ("coach_f_us", "Circuit."),
    "ph_hw_gauge": ("coach_f_us", "Gauge."),
    "ph_hw_torque": ("coach_f_us", "Torque."),
    "ph_elk_check": ("coach_f_us", "Check."),
    "ph_elk_valve": ("coach_f_us", "Valve."),
    "ph_elk_clean": ("coach_f_us", "Clean."),
    "ph_elk_probe": ("coach_f_us", "Probe."),
    "ph_elk_align": ("coach_f_us", "Align."),
    "ph_me_calibrate": ("coach_f_us", "Calibrate."),
}

NEW_22_IDS = [
    "pic_bunny_suit", "pic_hood_mask", "pic_safety_goggles",
    "pic_nitrile_gloves", "pic_esd_boots", "pic_air_shower",
    "pic_laser_source", "pic_beam_splitter", "pic_ccd_camera",
    "pic_objective_lens", "pic_wafer_chuck", "pic_cal_wafer",
    "ph_me_cap", "ph_me_pin", "ph_me_tap", "ph_me_bit", "ph_me_plan", "ph_me_stat",
    "ph_hw_through", "ph_hw_circuit", "ph_hw_gauge", "ph_hw_torque",
    "ph_elk_check", "ph_elk_valve", "ph_elk_clean", "ph_elk_probe", "ph_elk_align", "ph_me_calibrate",
]


def spoken_clean(text: str) -> str:
    """Normalize engineering abbreviations & numbers for crisp natural English TTS (never emit '...')."""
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
        (r"\bCCD\b", "C C D"),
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
    """Collect every (audio_id, voice_key, spoken_text) across 6 diverse speakers."""
    manifest = json.loads((DATA_DIR / "manifest.json").read_text(encoding="utf-8"))
    clips: dict[str, tuple[str, str]] = {}

    # 1. Industry Map -> mentor_f_calm (Claire)
    ind = json.loads((PUB_DIR / manifest["modules"]["industry"]).read_text(encoding="utf-8"))
    for dom in ind.get("domains", []):
        clips[dom["audioId"]] = ("mentor_f_calm", spoken_clean(dom["spokenEn"]))

    # 2. All 12 Weeks
    week_spoken_cast = ["engineer_f_us", "peer_m_casual", "lead_m_uk"]
    for wmeta in manifest["modules"]["weeks"]:
        if not wmeta.get("ready"):
            continue
        wk_num = int(wmeta.get("week", 1))
        w = json.loads((PUB_DIR / wmeta["file"]).read_text(encoding="utf-8"))
        ex_voice = "engineer_f_us" if wk_num % 2 == 1 else "coach_f_us"
        for v in w.get("vocab", []):
            word = spoken_clean(v["en"])
            cap = word[0].upper() + word[1:]
            clips[v["audioWord"]] = ("coach_f_us", f"{cap}. {cap}.")
            clips[v["audioEx"]] = (ex_voice, spoken_clean(v["exampleEn"]))
        for f_idx, f in enumerate(w.get("frames", [])):
            f_voice = week_spoken_cast[(wk_num - 1 + f_idx) % 3]
            for ex in f.get("examples", []):
                clips[ex["audioId"]] = (f_voice, spoken_clean(ex["en"]))
        for s_idx, s in enumerate(w.get("spoken", [])):
            s_voice = week_spoken_cast[(wk_num + s_idx) % 3]
            clips[s["audioId"]] = (s_voice, spoken_clean(s["en"]))

    # 3. Extra 156 Vocab Words (total 300 words)
    vex = json.loads((PUB_DIR / manifest["modules"]["vocabExtra"]).read_text(encoding="utf-8"))
    cat_ex_voice = {
        "fab": "engineer_f_us",
        "optics_mech": "mentor_f_calm",
        "office": "peer_m_casual",
        "meeting_email": "lead_m_uk",
        "daily_travel": "engineer_f_us",
        "verbs_interview": "coach_f_us",
    }
    for v in vex.get("words", []):
        word = spoken_clean(v["en"])
        cap = word[0].upper() + word[1:]
        clips[v["audioWord"]] = ("coach_f_us", f"{cap}. {cap}.")
        clips[v["audioEx"]] = (cat_ex_voice.get(v.get("cat", ""), "coach_f_us"), spoken_clean(v["exampleEn"]))

    # 4. Grammar 8 Visual Lessons -> coach_f_us (Emma)
    gr = json.loads((PUB_DIR / manifest["modules"]["grammar"]).read_text(encoding="utf-8"))
    for l in gr.get("lessons", []):
        for ex in l.get("examples", []):
            clips[ex["audioId"]] = ("coach_f_us", spoken_clean(ex["en"]))
        b = l.get("builder")
        if b and b.get("audioId"):
            clips[b["audioId"]] = ("coach_f_us", spoken_clean(" ".join(b["tokens"])))

    # 5. Office, Meetings & Daily Talk (24 spoken dialogues)
    off = json.loads((PUB_DIR / manifest["modules"]["office"]).read_text(encoding="utf-8"))
    sec_voice = {
        "office": "peer_m_casual",
        "meeting": "lead_m_uk",
        "daily": "engineer_f_us",
    }
    for sec in off.get("sections", []):
        sv = sec_voice.get(sec.get("id", ""), "peer_m_casual")
        for item in sec.get("items", []):
            clips[item["audioId"]] = (sv, spoken_clean(item["en"]))

    # 6. Interview 32 Qs
    iv = json.loads((PUB_DIR / manifest["modules"]["interview"]).read_text(encoding="utf-8"))
    for q_idx, q in enumerate(iv.get("questions", [])):
        q_voice = "manager_m_us" if q_idx % 2 == 0 else "lead_m_uk"
        clips[q["questionAudio"]] = (q_voice, spoken_clean(q["questionEn"]))
        slots = q.get("customSlots", [])
        for lv in q.get("levels", []):
            filled = fill_slots(lv["en"], slots)
            if lv["lv"] == 1:
                a_voice = "coach_f_us"
            elif lv["lv"] == 2:
                a_voice = "engineer_f_us"
            else:
                a_voice = "mentor_f_calm"
            clips[lv["audio"]] = (a_voice, spoken_clean(filled))

    # 7. SOP 6 Labs
    sd = json.loads((PUB_DIR / manifest["modules"]["sop"]).read_text(encoding="utf-8"))
    fu_counter = 0
    for proc in sd.get("procedures", []):
        for fu in proc.get("followUps", []):
            q_voice = "manager_m_us" if fu_counter % 2 == 0 else "lead_m_uk"
            a_voice = "coach_f_us" if fu_counter % 2 == 0 else "engineer_f_us"
            clips[fu["qAudio"]] = (q_voice, spoken_clean(fu["qEn"]))
            clips[fu["aAudio"]] = (a_voice, spoken_clean(fu["aEn"]))
            fu_counter += 1

    # 8. Dedicated Memory, Phonics & Picture Lab Clips
    for aid, (vkey, txt) in DEDICATED_CLIPS.items():
        clips[aid] = (vkey, txt)

    return [(aid, vkey, txt) for aid, (vkey, txt) in sorted(clips.items())]


def collect_priority_showcase_ids(all_clips: list[tuple[str, str, str]]) -> set[str]:
    """Select Priority Showcase IDs (~85-89 clips covering all 22 new clips + all 6 speakers)."""
    valid = {aid for aid, _, _ in all_clips}
    picks = set(NEW_22_IDS)
    for aid in valid:
        if aid.startswith("w01_"):
            picks.add(aid)
        elif aid.startswith("ind_"):
            picks.add(aid)
        elif aid.startswith(("int_q01_", "int_q02_", "int_q03_")):
            picks.add(aid)
        elif aid in ("sop_p01_q", "sop_p01_a", "sop_p02_q", "sop_p02_a", "sop_p03_q", "sop_p03_a", "sop_p04_q", "sop_p04_a"):
            picks.add(aid)
        elif aid in ("off_01", "off_02", "off_03", "off_04", "off_05", "off_06", "mtg_01", "mtg_02", "day_01", "day_02"):
            picks.add(aid)
    return picks & valid


def load_clean(waveform, rate: int = RATE, head_ms: int = 75, tail_ms: int = 115, fade_out_ms: int = 42, target_rms: float = 0.145) -> bytes:
    """Breath-preserving studio mastering: trim dead silence with breath padding, cosine fades, RMS norm, soft-knee tanh limiter."""
    import numpy as np

    if waveform.ndim != 1 or not np.isfinite(waveform).all() or rate != RATE:
        raise ValueError(f"Expected finite 48 kHz mono from VoxCPM2, got shape={waveform.shape} sr={rate}")
    window = round(rate * 0.01)
    padded = np.pad(waveform, (0, (-len(waveform)) % window))
    if not len(padded):
        raise ValueError("Empty VoxCPM waveform")
    rms = np.sqrt(np.mean(padded.reshape(-1, window) ** 2, axis=1))
    thresh = max(0.001, float(rms.max()) * 0.018)
    active = np.flatnonzero(rms >= thresh)
    if not len(active):
        raise ValueError("No narration detected")
    head_w = max(1, round(head_ms / 10))
    tail_w = max(1, round(tail_ms / 10))
    lo = max(0, (int(active[0]) - head_w) * window)
    hi = min(len(waveform), (int(active[-1]) + tail_w + 1) * window)
    y = waveform[lo:hi].copy()

    fi = min(round(rate * 0.018), len(y) // 4)
    fo = min(round(rate * (fade_out_ms / 1000.0)), len(y) // 4)
    if fi:
        y[:fi] *= 0.5 * (1.0 - np.cos(np.linspace(0, np.pi, fi)))
    if fo:
        y[-fo:] *= 0.5 * (1.0 + np.cos(np.linspace(0, np.pi, fo)))

    win2 = max(1, len(y) // window)
    seg_rms = np.sqrt(np.mean(y[: win2 * window].reshape(win2, window) ** 2, axis=1))
    voiced = seg_rms[seg_rms >= max(0.002, float(seg_rms.max()) * 0.12)]
    speech_rms = float(np.sqrt(np.mean(voiced ** 2))) if len(voiced) else float(np.sqrt(np.mean(y ** 2)))
    if speech_rms > 1e-5:
        gain = min(4.5, target_rms / speech_rms)
        y *= gain

    knee, ceil = 0.80, 0.91
    over = np.abs(y) > knee
    if np.any(over):
        sign = np.sign(y[over])
        y[over] = sign * (knee + (ceil - knee) * np.tanh((np.abs(y[over]) - knee) / (ceil - knee)))
    return np.round(np.clip(y, -0.95, 0.95) * 32767).astype("<i2").tobytes()


def write_wav(path: Path, pcm: bytes, rate: int = RATE):
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as stream:
        stream.setparams((1, 2, rate, 0, "NONE", "not compressed"))
        stream.writeframes(pcm)


ASR_WORKER_CODE = r'''
import json, os, re, sys, tempfile
from pathlib import Path

CACHE_DIR = Path(r"H:/Temp/v6-audio/cache")
MODEL_DIR = Path(r"S:/tools/faster-whisper-small")

NUM_MAP = {
    "0": "zero", "1": "one", "2": "two", "3": "three", "4": "four",
    "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine",
    "10": "ten", "11": "eleven", "12": "twelve", "13": "thirteen", "14": "fourteen",
    "15": "fifteen", "16": "sixteen", "17": "seventeen", "18": "eighteen", "19": "nineteen",
    "20": "twenty", "24": "twenty four", "30": "thirty",
    "40": "forty", "50": "fifty", "60": "sixty", "70": "seventy",
    "80": "eighty", "90": "ninety", "95": "ninety five", "99": "ninety nine",
}

def norm_collapsed(text: str) -> str:
    t = text.lower().replace("%", " percent ").replace("-", " ")
    t = re.sub(r"(\d)\.(\d)", r"\1 point \2", t)
    t = re.sub(r"(\d)\.(\d)", r"\1 point \2", t)
    t = re.sub(r"(\d)([a-z])", r"\1 \2", t)
    toks = re.findall(r"[a-z0-9']+", t)
    out = []
    for tok in toks:
        if tok in NUM_MAP:
            out.extend(NUM_MAP[tok].split())
        else:
            out.append(tok)
    return "".join(out)

def is_asr_match(expected: str, transcript: str) -> bool:
    exp_c = norm_collapsed(expected)
    got_c = norm_collapsed(transcript)
    if exp_c == got_c:
        return True
    # Allow single-word emission if expected is "Word. Word."
    sents = [s.strip() for s in re.split(r"[.!?]+", expected) if s.strip()]
    if len(sents) == 2 and norm_collapsed(sents[0]) == norm_collapsed(sents[1]):
        if got_c == norm_collapsed(sents[0]):
            return True
    return False

def main():
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    for k in ("TEMP", "TMP", "TMPDIR", "XDG_CACHE_HOME", "PYTHONPYCACHEPREFIX"):
        os.environ[k] = str(CACHE_DIR)
    os.environ.update(HF_HUB_OFFLINE="1", TRANSFORMERS_OFFLINE="1", HF_HUB_DISABLE_TELEMETRY="1", TOKENIZERS_PARALLELISM="false")
    tempfile.tempdir = str(CACHE_DIR)
    sys.dont_write_bytecode = True

    items = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    from faster_whisper import WhisperModel
    model = WhisperModel(str(MODEL_DIR), device="cpu", compute_type="int8", cpu_threads=8, local_files_only=True)
    res = {}
    for it in items:
        segs, _ = model.transcribe(str(it["path"]), language="en", beam_size=5, word_timestamps=False, vad_filter=False, condition_on_previous_text=False)
        tr = " ".join(s.text.strip() for s in segs).strip()
        res[it["id"]] = {
            "pass": is_asr_match(it["expected"], tr),
            "transcript": tr,
            "expected": it["expected"],
        }
    Path(sys.argv[2]).write_text(json.dumps(res, indent=2, ensure_ascii=False), encoding="utf-8")

if __name__ == "__main__":
    main()
'''


def batch_asr_verify(items: list[dict]) -> dict:
    """Verify generated MP3s with S:/tools/pedalboard/.venv faster-whisper-small."""
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    worker = CACHE_DIR / "_asr_verify_worker.py"
    worker.write_text(ASR_WORKER_CODE, encoding="utf-8")
    req = CACHE_DIR / "_asr_req.json"
    out = CACHE_DIR / "_asr_out.json"
    req.write_text(json.dumps(items, indent=2), encoding="utf-8")
    subprocess.run([str(PEDALBOARD_PY), str(worker), str(req), str(out)], check=True)
    return json.loads(out.read_text(encoding="utf-8"))


def synth_clip(model, sr: int, anc: dict, txt: str, seed: int, steps: int, cfg: float, aid: str) -> tuple[float, float, int]:
    last_err = None
    for k in range(4):
        cur_seed = seed + k * 997
        try:
            audio = model.generate(
                text=txt,
                prompt_wav_path=anc["wav"],
                prompt_text=anc["transcript"].rstrip() + " ",
                reference_wav_path=anc["wav"],
                cfg_value=cfg,
                inference_timesteps=steps,
                normalize=False,
                denoise=False,
                retry_badcase=True,
                seed=cur_seed,
            )
            pcm = load_clean(audio, sr)
            raw_wav = CACHE_DIR / f"{aid}_clean.wav"
            mp3_path = MP3_DIR / f"{aid}.mp3"
            write_wav(raw_wav, pcm, RATE)
            subprocess.run([
                FFMPEG, "-nostdin", "-hide_banner", "-loglevel", "error", "-y",
                "-i", str(raw_wav),
                "-ac", "1", "-ar", str(RATE), "-b:a", "128k",
                str(mp3_path),
            ], check=True)
            dur = (len(pcm) // 2) / RATE
            raw_wav.unlink(missing_ok=True)
            kb = mp3_path.stat().st_size / 1024.0
            return dur, kb, cur_seed
        except ValueError as exc:
            last_err = exc
    raise last_err


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--steps", type=int, default=22)
    parser.add_argument("--cfg", type=float, default=1.70)
    parser.add_argument("--prune", action="store_true")
    parser.add_argument("--only-ids", type=str, default="", help="Comma-separated list of audioIds to generate")
    parser.add_argument("--priority-showcase", action="store_true", help="Generate the Priority Showcase 6-voice clips")
    parser.add_argument("--upgrade-all", action="store_true", help="Generate all clips not yet at v6 48kHz 128kbps 6-voice")
    parser.add_argument("--force", action="store_true", help="Force regeneration even if v6 cache hash matches")
    parser.add_argument("--no-asr", action="store_true", help="Skip faster-whisper ASR verification gate")
    parser.add_argument("--max-retries", type=int, default=3)
    args = parser.parse_args()

    MP3_DIR.mkdir(parents=True, exist_ok=True)
    anchors = json.loads((ANCHOR_DIR / "anchors.json").read_text(encoding="utf-8"))
    cache = json.loads(STATE_FILE.read_text(encoding="utf-8")) if STATE_FILE.exists() else {}
    clips = collect_clips()
    valid_ids = {aid for aid, _, _ in clips}

    target_filter: set[str] | None = None
    if args.only_ids.strip():
        target_filter = {x.strip() for x in args.only_ids.split(",") if x.strip()}
        unknown = target_filter - valid_ids
        if unknown:
            print(f"[WARN] Unknown IDs ignored: {sorted(unknown)}", flush=True)
        target_filter &= valid_ids
    elif args.priority_showcase:
        target_filter = collect_priority_showcase_ids(clips)

    todo = []
    for aid, vkey, txt in clips:
        if target_filter is not None and aid not in target_filter:
            continue
        anc = anchors[vkey]
        h = hashlib.sha256(
            f"v6.0.0-48k-128k|{vkey}|{anc['wav']}|{anc['seed']}|{txt}".encode("utf-8")
        ).hexdigest()[:16]
        mp3_path = MP3_DIR / f"{aid}.mp3"
        if not args.force and mp3_path.exists() and cache.get(aid) == h and mp3_path.stat().st_size > 1500:
            continue
        todo.append((aid, vkey, txt, h))

    orphans = [p for p in MP3_DIR.glob("*.mp3") if p.stem not in valid_ids]
    scope_cnt = len(target_filter) if target_filter is not None else len(clips)
    print(
        f"Total clips: {len(clips)} | Scope: {scope_cnt} | To generate: {len(todo)} | Orphans: {len(orphans)}",
        flush=True,
    )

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

    from voxcpm import VoxCPM

    t0 = time.perf_counter()
    model = VoxCPM(
        voxcpm_model_path=str(MODEL_PATH),
        enable_denoiser=False,
        optimize=False,
        device="cuda",
    )
    sr = model.tts_model.sample_rate
    print(f"Loaded VoxCPM2 in {time.perf_counter() - t0:.2f}s (steps={args.steps}, cfg={args.cfg}, sr={sr})", flush=True)

    t_batch = time.perf_counter()
    generated: dict[str, dict] = {}
    for idx, (aid, vkey, txt, h) in enumerate(todo, 1):
        anc = anchors[vkey]
        t1 = time.perf_counter()
        seed = anc["seed"] + int(h[:6], 16) % 10000
        dur, kb, used_seed = synth_clip(model, sr, anc, txt, seed, args.steps, args.cfg, aid)
        generated[aid] = {"vkey": vkey, "txt": txt, "h": h, "seed": used_seed, "dur": dur, "kb": kb}
        if idx % 10 == 0 or idx <= 5 or idx == len(todo):
            elapsed = time.perf_counter() - t_batch
            eta = (elapsed / idx) * (len(todo) - idx)
            print(
                f"[{idx:03d}/{len(todo):03d}] {aid:22s} ({vkey:13s}) | {dur:4.2f}s | {kb:5.1f}KB | gen={time.perf_counter()-t1:.1f}s | ETA={eta/60:.1f}m",
                flush=True,
            )

    asr_passed: set[str] = set()
    if not args.no_asr:
        pending = list(generated.keys())
        for attempt in range(args.max_retries + 1):
            req_items = [
                {"id": aid, "path": str(MP3_DIR / f"{aid}.mp3"), "expected": generated[aid]["txt"]}
                for aid in pending
            ]
            asr_res = batch_asr_verify(req_items)
            failed = [aid for aid in pending if not asr_res[aid]["pass"]]
            passed_now = [aid for aid in pending if asr_res[aid]["pass"]]
            asr_passed.update(passed_now)
            for aid in passed_now:
                cache[aid] = generated[aid]["h"]
            STATE_FILE.write_text(json.dumps(cache, indent=2) + "\n", encoding="utf-8")
            print(
                f"[ASR Round {attempt}] Passed: {len(passed_now)}/{len(pending)} | Failed: {len(failed)}",
                flush=True,
            )
            if not failed or attempt == args.max_retries:
                for aid in failed:
                    print(
                        f"  [ASR WARN] {aid}: expected={generated[aid]['txt']!r} | got={asr_res[aid]['transcript']!r}",
                        flush=True,
                    )
                break
            # Retry failed clips with fresh seeds
            next_pending = []
            for r_idx, aid in enumerate(failed, 1):
                info = generated[aid]
                anc = anchors[info["vkey"]]
                new_seed = info["seed"] + (attempt + 1) * 7919 + r_idx * 131
                dur, kb, used_seed = synth_clip(model, sr, anc, info["txt"], new_seed, args.steps, args.cfg, aid)
                info["seed"] = used_seed
                info["dur"] = dur
                info["kb"] = kb
                next_pending.append(aid)
                print(
                    f"  [RETRY {attempt+1}] {aid} ({info['vkey']}) seed={used_seed} | got={asr_res[aid]['transcript']!r}",
                    flush=True,
                )
            pending = next_pending

    for aid, info in generated.items():
        if args.no_asr or aid in asr_passed:
            cache[aid] = info["h"]
    STATE_FILE.write_text(json.dumps(cache, indent=2) + "\n", encoding="utf-8")

    total_dur = sum(v["dur"] for v in generated.values())
    total_kb = sum(v["kb"] for v in generated.values())
    asr_rate = (len(asr_passed) / max(1, len(generated))) * 100.0 if not args.no_asr else 100.0
    print(
        f"DONE: {len(generated)} clips | {total_dur:.1f}s total audio | {total_kb:.1f}KB | ASR pass={len(asr_passed)}/{len(generated)} ({asr_rate:.1f}%) | wall={(time.perf_counter()-t_batch)/60:.2f}m",
        flush=True,
    )


if __name__ == "__main__":
    main()
