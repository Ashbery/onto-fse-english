"""Automated quality gate for Onto FSE Mobile Web Textbook (schema, audio refs, quiz integrity, card atomicity)."""
import json
import sys
from pathlib import Path

PROJ = Path("H:/Projects/onto-fse-english")
DATA = PROJ / "data"
MP3 = PROJ / "audio" / "mp3"

errors = []
warnings = []
audio_refs = set()

def need_audio(aid: str, ctx: str):
    audio_refs.add(aid)
    p = MP3 / f"{aid}.mp3"
    if not p.exists():
        errors.append(f"MISSING AUDIO: {aid}.mp3 (referenced in {ctx})")
    elif p.stat().st_size < 1500:
        errors.append(f"TINY/BROKEN AUDIO: {aid}.mp3 ({p.stat().st_size}B in {ctx})")

manifest = json.loads((DATA / "manifest.json").read_text(encoding="utf-8"))
assert manifest.get("version"), "manifest missing version"

# Check weeks
for wmeta in manifest["modules"]["weeks"]:
    if not wmeta.get("ready"):
        continue
    wf = PROJ / wmeta["file"]
    w = json.loads(wf.read_text(encoding="utf-8"))
    vocab = w.get("vocab", [])
    if len(vocab) > 12:
        warnings.append(f"{w['id']} has {len(vocab)} vocab items (>12 beginner ceiling)")
    for o in w.get("ontoMap", []):
        need_audio(o["audioId"], f"{w['id']}.ontoMap.{o['id']}")
    for v in vocab:
        need_audio(v["audioWord"], f"{w['id']}.vocab.{v['id']}.word")
        need_audio(v["audioEx"], f"{w['id']}.vocab.{v['id']}.ex")
    for f in w.get("frames", []):
        for i, ex in enumerate(f.get("examples", [])):
            need_audio(ex["audioId"], f"{w['id']}.frames.{f['id']}[{i}]")
    for r in w.get("rescuePhrases", []):
        need_audio(r["audioId"], f"{w['id']}.rescue.{r['id']}")
    for q in w.get("quickCheck", []):
        opts = q.get("options", [])
        if len(opts) < 3:
            errors.append(f"{w['id']}.quiz.{q['id']} has <3 options")
        texts = [o["text"].strip() for o in opts]
        if len(set(texts)) != len(texts):
            errors.append(f"{w['id']}.quiz.{q['id']} has duplicate option text")
        if not (0 <= q["correct"] < len(opts)):
            errors.append(f"{w['id']}.quiz.{q['id']} invalid correct index")
        for oi, o in enumerate(opts):
            if not o.get("explain", "").strip():
                errors.append(f"{w['id']}.quiz.{q['id']}[{oi}] missing explanation")

# Check interview
iv = json.loads((PROJ / manifest["modules"]["interview"]).read_text(encoding="utf-8"))
for q in iv.get("questions", []):
    need_audio(q["questionAudio"], f"interview.{q['id']}.q")
    if len(q.get("levels", [])) != 3:
        errors.append(f"interview.{q['id']} should have 3 levels (Lv1/Lv2/Lv3)")
    for lv in q["levels"]:
        need_audio(lv["audio"], f"interview.{q['id']}.lv{lv['lv']}")

# Check SOP
sop = json.loads((PROJ / manifest["modules"]["sop"]).read_text(encoding="utf-8"))
for proc in sop.get("procedures", []):
    if len(proc.get("boxes", [])) != 4:
        errors.append(f"sop.{proc['id']} must have 4 speed-read boxes")
    for fu in proc.get("followUps", []):
        need_audio(fu["qAudio"], f"sop.{proc['id']}.{fu['id']}.q")
        need_audio(fu["aAudio"], f"sop.{proc['id']}.{fu['id']}.a")

# Check flashcards
fc = json.loads((PROJ / manifest["modules"]["flashcards"]).read_text(encoding="utf-8"))
for c in fc.get("cards", []):
    if c.get("audio"):
        need_audio(c["audio"], f"flashcard.{c['id']}")
    if not c.get("front") or not c.get("back"):
        errors.append(f"flashcard.{c['id']} empty front/back")

# Check icons & PWA files
for req in ("index.html", "manifest.webmanifest", "sw.js", "css/app.css", "js/app.js", "js/srs.js", "js/icons.js",
            "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"):
    if not (PROJ / req).exists():
        errors.append(f"MISSING FILE: {req}")

print(f"Checked {len(audio_refs)} unique audio references.")
for w in warnings:
    print("WARN:", w)
for e in errors:
    print("ERR :", e)

if errors:
    print(f"FAILED with {len(errors)} error(s).")
    sys.exit(1)
print("ALL CHECKS PASSED!")
