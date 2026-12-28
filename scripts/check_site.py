"""Automated quality gate for Semiconductor Equipment FSE Mobile Web Textbook v5.0."""
import json
import sys
from pathlib import Path

PROJ = Path("H:/Projects/onto-fse-english")
PUB = PROJ / "public"
DATA = PUB / "data"
MP3 = PUB / "audio" / "mp3"

errors = []
warnings = []
audio_refs = set()
declared_audio = set()


def need_audio(aid: str, ctx: str, check_declared: bool = False):
    audio_refs.add(aid)
    if check_declared and aid not in declared_audio:
        errors.append(f"ORPHAN AUDIO REF: {aid} in {ctx}")
    p = MP3 / f"{aid}.mp3"
    if not p.exists():
        errors.append(f"MISSING AUDIO: {aid}.mp3 (referenced in {ctx})")
    elif p.stat().st_size < 1500:
        errors.append(f"TINY/BROKEN AUDIO: {aid}.mp3 ({p.stat().st_size}B in {ctx})")


manifest = json.loads((DATA / "manifest.json").read_text(encoding="utf-8"))
assert manifest.get("version") == "5.1.0", f"unexpected version: {manifest.get('version')}"

# 1. Industry
ind = json.loads((PUB / manifest["modules"]["industry"]).read_text(encoding="utf-8"))
for d in ind["domains"]:
    declared_audio.add(d["audioId"])
    need_audio(d["audioId"], f"industry.{d['id']}")

# 2. All 12 Weeks
counts = {"vocab": 0, "frames": 0, "spoken": 0, "quiz": 0}
for wmeta in manifest["modules"]["weeks"]:
    w = json.loads((PUB / wmeta["file"]).read_text(encoding="utf-8"))
    counts["vocab"] += len(w["vocab"])
    counts["frames"] += len(w["frames"])
    counts["spoken"] += len(w["spoken"])
    counts["quiz"] += len(w["quickCheck"])
    for v in w["vocab"]:
        declared_audio.update([v["audioWord"], v["audioEx"]])
        need_audio(v["audioWord"], f"{w['id']}.{v['id']}.w")
        need_audio(v["audioEx"], f"{w['id']}.{v['id']}.e")
    for f in w["frames"]:
        for ex in f["examples"]:
            declared_audio.add(ex["audioId"])
            need_audio(ex["audioId"], f"{w['id']}.{f['id']}")
    for s in w["spoken"]:
        declared_audio.add(s["audioId"])
        need_audio(s["audioId"], f"{w['id']}.{s['id']}")
    for q in w["quickCheck"]:
        opts = q["options"]
        if len(opts) < 3 or len({o["text"].strip() for o in opts}) != len(opts):
            errors.append(f"{w['id']}.quiz.{q['id']} invalid options")

# 3. Extra 156 Vocab -> Total 300 Words!
vex = json.loads((PUB / manifest["modules"]["vocabExtra"]).read_text(encoding="utf-8"))
extra_words = vex["words"]
assert counts["vocab"] + len(extra_words) == 300, f"expected 300 total words, got {counts['vocab'] + len(extra_words)}"
for v in extra_words:
    declared_audio.update([v["audioWord"], v["audioEx"]])
    need_audio(v["audioWord"], f"vocabExtra.{v['id']}.w")
    need_audio(v["audioEx"], f"vocabExtra.{v['id']}.e")

# 4. Grammar 8 Visual Lessons
gr = json.loads((PUB / manifest["modules"]["grammar"]).read_text(encoding="utf-8"))
assert len(gr["lessons"]) == 8
for l in gr["lessons"]:
    for ex in l["examples"]:
        declared_audio.add(ex["audioId"])
        need_audio(ex["audioId"], f"grammar.{l['id']}")
    declared_audio.add(l["builder"]["audioId"])
    need_audio(l["builder"]["audioId"], f"grammar.{l['id']}.builder")

# 5. Office & Daily Communication
off = json.loads((PUB / manifest["modules"]["office"]).read_text(encoding="utf-8"))
off_items = sum(len(s["items"]) for s in off["sections"])
for s in off["sections"]:
    for it in s["items"]:
        declared_audio.add(it["audioId"])
        need_audio(it["audioId"], f"office.{it['id']}")

# 6. Interview 32 Qs
iv = json.loads((PUB / manifest["modules"]["interview"]).read_text(encoding="utf-8"))
assert len(iv["questions"]) == 32
for q in iv["questions"]:
    declared_audio.add(q["questionAudio"])
    need_audio(q["questionAudio"], f"interview.{q['id']}.q")
    for lv in q["levels"]:
        declared_audio.add(lv["audio"])
        need_audio(lv["audio"], f"interview.{q['id']}.lv{lv['lv']}")

# 7. SOP 6 Labs
sop = json.loads((PUB / manifest["modules"]["sop"]).read_text(encoding="utf-8"))
assert len(sop["procedures"]) == 6
for proc in sop["procedures"]:
    for fu in proc["followUps"]:
        declared_audio.update([fu["qAudio"], fu["aAudio"]])
        need_audio(fu["qAudio"], f"sop.{proc['id']}.{fu['id']}.q")
        need_audio(fu["aAudio"], f"sop.{proc['id']}.{fu['id']}.a")

# 8. Cross-check Phonics, Memory, Flashcards references
ph = json.loads((PUB / manifest["modules"]["phonics"]).read_text(encoding="utf-8"))
for t in ph["traps"]:
    need_audio(t["audio"], f"phonics.trap.{t['id']}", check_declared=True)
for sd in ph["syllableDrills"]:
    need_audio(sd["audio"], f"phonics.drill.{sd['en']}", check_declared=True)

mem = json.loads((PUB / manifest["modules"]["memory"]).read_text(encoding="utf-8"))
for a in mem["antonyms"]:
    need_audio(a["audioA"], f"memory.ant.{a['a']}", check_declared=True)
    need_audio(a["audioB"], f"memory.ant.{a['b']}", check_declared=True)

fc = json.loads((PUB / manifest["modules"]["flashcards"]).read_text(encoding="utf-8"))
for c in fc["cards"]:
    if c.get("audio"):
        need_audio(c["audio"], f"flashcard.{c['id']}", check_declared=True)

# 9. Check Roadmap shortTitle CJK length guard (<= 11 chars so 360px phones NEVER wrap awkwardly!)
rm = json.loads((PUB / manifest["modules"]["roadmap"]).read_text(encoding="utf-8"))
for phs in rm["phases"]:
    for wk in phs["weeks"]:
        if len(wk.get("shortTitle", "")) > 11:
            errors.append(f"WEEK SHORT TITLE TOO LONG ({len(wk['shortTitle'])}): {wk['shortTitle']}")

for req in (
    "index.html", "package.json", "vite.config.ts", "DESIGN.md", "README.md",
    "public/manifest.webmanifest", "public/sw.js",
    "public/images/pic_tools.webp", "public/images/pic_machine.webp",
    "public/images/pic_office.webp", "public/images/pic_fab.webp",
    "public/icons/icon-192.png", "public/icons/icon-512.png", "public/icons/apple-touch-icon.png",
):
    if not (PROJ / req).exists():
        errors.append(f"MISSING FILE: {req}")

print(
    f"v5.0 Audit: 300 vocab ({counts['vocab']}+{len(extra_words)}) | 8 visual grammar | "
    f"{off_items} office/meeting/daily + {len(off['emails'])} email templates | "
    f"{len(ph['alphabet'])} phonics A-Z + {len(ph['syllableDrills'])} syllable drills | "
    f"{len(mem['roots'])} roots + {len(mem['antonyms'])} antonyms | "
    f"32 interview Qs | 6 SOPs | 72 flashcards | {len(audio_refs)} unique audio clips"
)
for w in warnings:
    print("WARN:", w)
for e in errors:
    print("ERR :", e)

if errors:
    sys.exit(1)
print("ALL CHECKS PASSED!")
