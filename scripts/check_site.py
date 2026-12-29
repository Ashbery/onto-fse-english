"""Automated quality gate for Semiconductor Equipment FSE Mobile Web Textbook v5.2."""
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

PROJ = Path("H:/Projects/onto-fse-english")
PUB = PROJ / "public"
DATA = PUB / "data"
MP3 = PUB / "audio" / "mp3"
SRC = PROJ / "src"

sys.path.insert(0, str(PROJ / "scripts"))
import generate_audio  # noqa: E402

errors = []
warnings = []
audio_refs = set()
declared_audio = set()
clip_text = {aid: txt for aid, _vkey, txt in generate_audio.collect_clips()}


def need_audio(aid: str, ctx: str, check_declared: bool = False):
    audio_refs.add(aid)
    if check_declared and aid not in declared_audio:
        errors.append(f"ORPHAN AUDIO REF: {aid} in {ctx}")
    p = MP3 / f"{aid}.mp3"
    if not p.exists():
        errors.append(f"MISSING AUDIO: {aid}.mp3 (referenced in {ctx})")
    elif p.stat().st_size < 1500:
        errors.append(f"TINY/BROKEN AUDIO: {aid}.mp3 ({p.stat().st_size}B in {ctx})")


def clip_sentences(aid: str) -> set[str]:
    txt = clip_text.get(aid, "")
    return {s.strip().lower() for s in re.split(r"[.!?]+", txt) if s.strip()}


manifest = json.loads((DATA / "manifest.json").read_text(encoding="utf-8"))
assert manifest.get("version") == "5.2.1", f"unexpected version: {manifest.get('version')}"

# 1. Industry
ind = json.loads((PUB / manifest["modules"]["industry"]).read_text(encoding="utf-8"))
for d in ind["domains"]:
    declared_audio.add(d["audioId"])
    need_audio(d["audioId"], f"industry.{d['id']}")

# 2. All 12 Weeks
counts = {"vocab": 0, "frames": 0, "spoken": 0, "quiz": 0}
pool_words = defaultdict(list)
quiz_correct_dist = Counter()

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
        norm = re.sub(r"[-_\s]+", "", v["en"].strip().lower())
        pool_words[norm].append((w["id"], v["id"], v["en"]))
        if not any(ch.isupper() for ch in v.get("syllables", "")):
            errors.append(f"MISSING STRESS UPPERCASE: {w['id']}.{v['id']} ({v['en']}): {v.get('syllables')!r}")
    for f in w["frames"]:
        for ex in f["examples"]:
            declared_audio.add(ex["audioId"])
            need_audio(ex["audioId"], f"{w['id']}.{f['id']}")
    for s in w["spoken"]:
        declared_audio.add(s["audioId"])
        need_audio(s["audioId"], f"{w['id']}.{s['id']}")
    week_correct = Counter()
    for q in w["quickCheck"]:
        opts = q["options"]
        cidx = q["correct"]
        if len(opts) < 3 or len({o["text"].strip() for o in opts}) != len(opts):
            errors.append(f"{w['id']}.quiz.{q['id']} invalid options")
        if not (0 <= cidx < len(opts)):
            errors.append(f"{w['id']}.quiz.{q['id']} out-of-range correct={cidx}")
        else:
            quiz_correct_dist[cidx] += 1
            week_correct[cidx] += 1
    if week_correct and max(week_correct.values()) > 2:
        errors.append(f"QUIZ BIAS IN WEEK {w['id']}: counts={dict(week_correct)} (max allowed is 2)")

for opt_idx in range(4):
    cnt = quiz_correct_dist[opt_idx]
    if not (10 <= cnt <= 14):
        errors.append(f"QUIZ GLOBAL BALANCE OUT OF RANGE: option {opt_idx} appears {cnt} times (expected 10..14)")

# 3. Extra 156 Vocab -> Total 300 Words!
vex = json.loads((PUB / manifest["modules"]["vocabExtra"]).read_text(encoding="utf-8"))
extra_words = vex["words"]
assert counts["vocab"] + len(extra_words) == 300, f"expected 300 total words, got {counts['vocab'] + len(extra_words)}"
for v in extra_words:
    declared_audio.update([v["audioWord"], v["audioEx"]])
    need_audio(v["audioWord"], f"vocabExtra.{v['id']}.w")
    need_audio(v["audioEx"], f"vocabExtra.{v['id']}.e")
    norm = re.sub(r"[-_\s]+", "", v["en"].strip().lower())
    pool_words[norm].append(("vocabExtra", v["id"], v["en"]))
    if not any(ch.isupper() for ch in v.get("syllables", "")):
        errors.append(f"MISSING STRESS UPPERCASE: vocabExtra.{v['id']} ({v['en']}): {v.get('syllables')!r}")

for norm, occ in sorted(pool_words.items()):
    if len(occ) > 1:
        errors.append(f"DUPLICATE VOCAB ({norm}): {occ}")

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

# 8. Cross-check Phonics, Memory, Flashcards, and InteractivePictureLab references
for aid in generate_audio.DEDICATED_CLIPS:
    declared_audio.add(aid)

ph = json.loads((PUB / manifest["modules"]["phonics"]).read_text(encoding="utf-8"))
for t in ph["traps"]:
    need_audio(t["audio"], f"phonics.trap.{t['id']}", check_declared=True)
    spoken_low = clip_text.get(t["audio"], "").lower()
    # Extract expected English target words from trap pair (ignore labels like 'V', 'W', 'TH', 'vs')
    expected_words = [
        w.lower() for w in re.findall(r"[A-Za-z-]+", t["pair"])
        if len(w) >= 3 and w.lower() != "vs"
    ]
    for ew in expected_words:
        if ew not in spoken_low:
            errors.append(f"PHONICS TRAP AUDIO MISMATCH: {t['id']} pair={t['pair']!r} missing {ew!r} in {t['audio']}={clip_text.get(t['audio'])!r}")

for sd in ph["syllableDrills"]:
    need_audio(sd["audio"], f"phonics.drill.{sd['en']}", check_declared=True)
    target_en = generate_audio.spoken_clean(sd["en"]).lower()
    if target_en not in clip_sentences(sd["audio"]):
        errors.append(f"PHONICS DRILL AUDIO MISMATCH: {sd['en']!r} -> {sd['audio']}={clip_text.get(sd['audio'])!r}")

mem = json.loads((PUB / manifest["modules"]["memory"]).read_text(encoding="utf-8"))
for a in mem["antonyms"]:
    need_audio(a["audioA"], f"memory.ant.{a['a']}", check_declared=True)
    need_audio(a["audioB"], f"memory.ant.{a['b']}", check_declared=True)
    if a["audioA"] == a["audioB"]:
        errors.append(f"MEMORY ANTONYM SHARED AUDIO: {a['a']} & {a['b']} both use {a['audioA']}")
    if generate_audio.spoken_clean(a["a"]).lower() not in clip_sentences(a["audioA"]):
        errors.append(f"MEMORY ANTONYM A MISMATCH: {a['a']!r} -> {a['audioA']}={clip_text.get(a['audioA'])!r}")
    if generate_audio.spoken_clean(a["b"]).lower() not in clip_sentences(a["audioB"]):
        errors.append(f"MEMORY ANTONYM B MISMATCH: {a['b']!r} -> {a['audioB']}={clip_text.get(a['audioB'])!r}")

fc = json.loads((PUB / manifest["modules"]["flashcards"]).read_text(encoding="utf-8"))
for c in fc["cards"]:
    if c.get("audio"):
        need_audio(c["audio"], f"flashcard.{c['id']}", check_declared=True)

pic_lab_path = SRC / "components" / "visuals" / "InteractivePictureLab.tsx"
if pic_lab_path.exists():
    pic_lab_txt = pic_lab_path.read_text(encoding="utf-8")
    spot_matches = list(
        re.finditer(
            r"\{\s*key:\s*'([^']+)'[^}]*?en:\s*'([^']+)'[^}]*?syl:\s*'([^']+)'[^}]*?audio:\s*'([^']+)'",
            pic_lab_txt,
        )
    )
    assert len(spot_matches) == 18, f"expected 18 Picture Lab hotspots, got {len(spot_matches)}"
    for m in spot_matches:
        skey, en, syl, aid = m.group(1), m.group(2), m.group(3), m.group(4)
        need_audio(aid, f"InteractivePictureLab.{skey}({en})", check_declared=True)
        if not re.search(r"[A-Z]", syl):
            errors.append(f"PICTURE LAB MISSING STRESS UPPERCASE: spot={skey!r} ({en}) syl={syl!r}")
        sents = clip_sentences(aid)
        en_clean = generate_audio.spoken_clean(en).lower()
        if en_clean not in sents:
            errors.append(f"PICTURE LAB FULL-PHRASE AUDIO MISMATCH: spot={skey!r} en={en!r} (clean={en_clean!r}) -> {aid}={clip_text.get(aid)!r}")

# 9. Check Roadmap shortTitle CJK length guard (<= 11 chars so 360px phones NEVER wrap awkwardly!)
rm = json.loads((PUB / manifest["modules"]["roadmap"]).read_text(encoding="utf-8"))
for phs in rm["phases"]:
    for wk in phs["weeks"]:
        if len(wk.get("shortTitle", "")) > 11:
            errors.append(f"WEEK SHORT TITLE TOO LONG ({len(wk['shortTitle'])}): {wk['shortTitle']}")

# 10. Banned hype/slop strings & stale MTBA guard across public/data/**/*.json
BANNED_STRINGS = [
    "救命版",
    "100% 聽懂",
    "快 3 倍",
    "清爽十倍",
    "自然像老外",
    "Mock Procedure",
    "輕點偷看",
    "面試攻略",
    "平均警報間隔時間",
]
for jpath in sorted(DATA.rglob("*.json")):
    raw = jpath.read_text(encoding="utf-8")
    for bad in BANNED_STRINGS:
        if bad in raw:
            errors.append(f"BANNED STRING {bad!r} in {jpath.relative_to(PROJ)}")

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
    f"v5.2 Audit: 300 vocab ({counts['vocab']}+{len(extra_words)}) | 8 visual grammar | "
    f"{off_items} office/meeting/daily + {len(off['emails'])} email templates | "
    f"{len(ph['alphabet'])} phonics A-Z + {len(ph['syllableDrills'])} syllable drills | "
    f"{len(mem['roots'])} roots + {len(mem['antonyms'])} antonyms | "
    f"32 interview Qs | 6 SOPs | 72 flashcards | {len(audio_refs)} unique audio clips | "
    f"quiz dist={dict(sorted(quiz_correct_dist.items()))}"
)
for w in warnings:
    print("WARN:", w)
for e in errors:
    print("ERR :", e)

if errors:
    sys.exit(1)
print("ALL CHECKS PASSED!")
