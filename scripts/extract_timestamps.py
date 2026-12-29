"""Extract millisecond KTV word timestamps for all MP3s into public/data/timestamps.json using 4 parallel CPU workers."""
import argparse
import difflib
import json
import os
import re
import sys
import tempfile
import time
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

PROJ = Path("H:/Projects/onto-fse-english")
MP3_DIR = PROJ / "public" / "audio" / "mp3"
OUT_JSON = PROJ / "public" / "data" / "timestamps.json"
WORK_DIR = Path("H:/Temp/v6-audio")
CACHE_DIR = WORK_DIR / "cache"
WHISPER_MODEL_DIR = Path("S:/tools/faster-whisper-small")

_WORKER_MODEL = None


def setup_env():
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    for k in ("TEMP", "TMP", "TMPDIR", "XDG_CACHE_HOME", "PYTHONPYCACHEPREFIX"):
        os.environ[k] = str(CACHE_DIR)
    os.environ.update(
        HF_HUB_OFFLINE="1",
        TRANSFORMERS_OFFLINE="1",
        HF_HUB_DISABLE_TELEMETRY="1",
        TOKENIZERS_PARALLELISM="false",
        OMP_NUM_THREADS="2",
    )
    tempfile.tempdir = str(CACHE_DIR)
    sys.dont_write_bytecode = True


def _init_worker():
    global _WORKER_MODEL
    setup_env()
    from faster_whisper import WhisperModel

    _WORKER_MODEL = WhisperModel(
        str(WHISPER_MODEL_DIR),
        device="cpu",
        compute_type="int8",
        cpu_threads=2,
        local_files_only=True,
    )


def _clean_disp(tok: str) -> str:
    return tok.strip(" \t\r\n\"'“”‘’.,!?;:()[]")


def _norm_tok(tok: str) -> str:
    return re.sub(r"[^a-z0-9]", "", tok.lower())


def _align_monotonic(exp_text: str, got_words: list[tuple[str, float, float]], dur: float) -> list[list]:
    dur = max(0.05, float(dur))
    exp_raw = [_clean_disp(t) for t in exp_text.split()]
    exp_tokens = [t for t in exp_raw if t]

    if not got_words:
        if not exp_tokens:
            return [["...", 0.0, round(dur, 2)]]
        lo = min(0.04, dur * 0.1)
        hi = max(lo + 0.02, dur - min(0.04, dur * 0.1))
        step = (hi - lo) / len(exp_tokens)
        out = []
        for i, tok in enumerate(exp_tokens):
            s = round(lo + i * step, 2)
            e = round(lo + (i + 1) * step, 2)
            out.append([tok, s, max(s, e)])
        return out

    # Clean Whisper got_words
    cleaned_got: list[tuple[str, float, float]] = []
    prev = 0.0
    for w_txt, s, e in got_words:
        wt = _clean_disp(w_txt) or w_txt.strip()
        if not wt:
            continue
        s_c = max(prev, min(dur, float(s)))
        e_c = max(s_c, min(dur, float(e)))
        cleaned_got.append((wt, s_c, e_c))
        prev = e_c

    if not cleaned_got:
        return _align_monotonic(exp_text, [], dur)

    if exp_tokens:
        exp_norm = [_norm_tok(t) for t in exp_tokens]
        got_norm = [_norm_tok(w[0]) for w in cleaned_got]
        sm = difflib.SequenceMatcher(None, exp_norm, got_norm, autojunk=False)
        if sm.ratio() >= 0.65:
            aligned: list[tuple[str, float, float] | None] = [None] * len(exp_tokens)
            for tag, i1, i2, j1, j2 in sm.get_opcodes():
                if tag == "equal":
                    for k in range(i2 - i1):
                        aligned[i1 + k] = (exp_tokens[i1 + k], cleaned_got[j1 + k][1], cleaned_got[j1 + k][2])
                elif tag == "replace" and (j2 - j1) > 0:
                    span_s = cleaned_got[j1][1]
                    span_e = cleaned_got[j2 - 1][2]
                    cnt = i2 - i1
                    step = max(0.01, (span_e - span_s) / max(1, cnt))
                    for k in range(cnt):
                        s = span_s + k * step
                        e = span_e if k == cnt - 1 else (span_s + (k + 1) * step)
                        aligned[i1 + k] = (exp_tokens[i1 + k], s, max(s, e))

            # Fill any deleted (dropped) gaps monotonically between neighbors
            i = 0
            while i < len(aligned):
                if aligned[i] is not None:
                    i += 1
                    continue
                j = i
                while j < len(aligned) and aligned[j] is None:
                    j += 1
                left_end = aligned[i - 1][2] if i > 0 and aligned[i - 1] is not None else 0.0
                right_start = aligned[j][1] if j < len(aligned) and aligned[j] is not None else dur
                if right_start < left_end:
                    right_start = left_end
                cnt = j - i
                step = (right_start - left_end) / max(1, cnt)
                for k in range(cnt):
                    s = left_end + k * step
                    e = left_end + (k + 1) * step
                    aligned[i + k] = (exp_tokens[i + k], s, max(s, e))
                i = j
            raw_list = [x for x in aligned if x is not None]
        else:
            raw_list = cleaned_got
    else:
        raw_list = cleaned_got

    # Final strict monotonic rounding to 2 decimals
    d_round = round(dur, 2)
    final_words: list[list] = []
    prev_e = 0.0
    for wt, s, e in raw_list:
        sr = round(max(prev_e, min(d_round, s)), 2)
        er = round(max(sr, min(d_round, e)), 2)
        final_words.append([wt, sr, er])
        prev_e = er
    return final_words


def _process_chunk(chunk: list[tuple[str, str, str]]) -> dict[str, dict]:
    global _WORKER_MODEL
    out: dict[str, dict] = {}
    for aid, mp3_path, exp_text in chunk:
        segments, info = _WORKER_MODEL.transcribe(
            mp3_path,
            language="en",
            beam_size=5,
            word_timestamps=True,
            vad_filter=False,
            condition_on_previous_text=False,
        )
        got = []
        for seg in segments:
            if seg.words:
                for w in seg.words:
                    got.append((w.word.strip(), float(w.start), float(w.end)))
        dur = float(info.duration)
        words = _align_monotonic(exp_text, got, dur)
        out[aid] = {"d": round(dur, 2), "w": words}
    return out


def main():
    setup_env()
    parser = argparse.ArgumentParser()
    parser.add_argument("--workers", type=int, default=4)
    parser.add_argument("--out", type=str, default=str(OUT_JSON))
    args = parser.parse_args()

    sys.path.insert(0, str(PROJ / "scripts"))
    import generate_audio  # noqa: E402

    all_clips = generate_audio.collect_clips()
    voices_map: dict[str, str] = {}
    text_map: dict[str, str] = {}
    for aid, vkey, txt in all_clips:
        voices_map[aid] = vkey
        text_map[aid] = txt

    mp3_files = sorted(MP3_DIR.glob("*.mp3"))
    tasks = [(p.stem, str(p), text_map.get(p.stem, "")) for p in mp3_files]
    for p in mp3_files:
        if p.stem not in voices_map:
            voices_map[p.stem] = "coach_f_us"

    t0 = time.perf_counter()
    workers = max(1, args.workers)
    chunks = [tasks[i::workers] for i in range(workers) if tasks[i::workers]]
    print(
        f"Extracting KTV timestamps for {len(tasks)} MP3s across {len(chunks)} workers (CPU int8, 2 threads/worker)...",
        flush=True,
    )

    clips_out: dict[str, dict] = {}
    with ProcessPoolExecutor(max_workers=len(chunks), initializer=_init_worker) as ex:
        for part in ex.map(_process_chunk, chunks):
            clips_out.update(part)

    sorted_clips = {k: clips_out[k] for k in sorted(clips_out)}
    sorted_voices = {k: voices_map[k] for k in sorted(voices_map)}
    payload = {
        "version": 1,
        "voices": sorted_voices,
        "clips": sorted_clips,
    }
    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    wall_s = time.perf_counter() - t0
    kb = out_path.stat().st_size / 1024.0
    cov = (len(sorted_clips) / max(1, len(mp3_files))) * 100.0
    print(
        f"DONE: {len(sorted_clips)}/{len(mp3_files)} MP3s ({cov:.1f}% coverage) -> {out_path} ({kb:.1f} KB) in {wall_s:.1f}s ({wall_s/60:.2f} min)",
        flush=True,
    )


if __name__ == "__main__":
    main()
