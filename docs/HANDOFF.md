# Handoff: where the work stands (2026-12-03)

Start here, then read `CLAUDE.md`, `docs/BRIEF.md` and the 2026-11-30 and 2026-12-01 entries in `docs/DECISIONS.md`.

## To start a new session

Paste this:

> Read docs/HANDOFF.md. Then draft the Chapter 8 edit brief. Don't apply anything until I approve it.

## Where things stand

- **Book:** revised edition of *The Business Playground*, now *The Creativity Playbook* (2027), by Dave Stewart and Mark Simmons.
- **Chapters 1 to 7:** edited, fact-checked in part (see below), voice-passed and rebuilt (manuscript, EPUB, designed PDF, preview). Not signed off: Dave has not approved the changed passages.
- **Not started:** Introduction (the freshness map mentions an AI introduction draft; find it before writing), front matter, Chapters 8 to 12, Conclusion, Index.
- **Site:** pushed to `main` and `phase-0-foundations` on 2026-12-03, with six pages brought into line with Chapters 6 and 7 and published (Brainstorming Games, Brainwriting Game, Techniques, the Chapter 7 page, Brain Flash, Creative Thinking Exercises).

## Rules that are easy to miss

- Revision recipe (Mark): every chapter gets dated fixes, AI where relevant and fresh content, ending **10 to 15% longer**. Funny risqué material stays.
- **Plain voice from the first draft:** contractions, no neat slogan closers, no ‘not X but Y’, no repeated study-then-snag shape. Mark and Dave do a final pass after all 12 chapters.
- Never invent quotes, statistics or Dave’s or Mark’s stories. Leave a marked gap instead.
- Book text is British English; site copy is US English.
- Work stops at a brief until Mark approves (“Yes, apply core”).
- **“Commit” means:** publish any `status: review` pages (`reviewedBy: Mark`), run the checks and `npm run lhci`, commit, push the branch and `main`.
- Checks: `npm run check && npm run typecheck && npm run build && npm run check -- --dist`.

## Where the files are

| What | Where | In git? |
|---|---|---|
| Edit briefs, CSVs, applied logs | `Creativity Playbook/editing/chapter-NN/` | Yes |
| Voice-pass log | `Creativity Playbook/editing/voice-pass/` | Yes |
| Fact check, Chapters 1-4 | `Creativity Playbook/editing/fact-check/` | Yes |
| Freshness map (what each chapter needs) | `Creativity Playbook/editing/freshness-map.md` | Yes |
| Audit items | `Creativity Playbook/editing-audit/editing-audit.csv` | Yes |
| Manuscripts, PDFs, EPUBs, build scripts | `Creativity Playbook/design-sample/` | **No** (only its README) |
| 2025 comp used as source | `Creativity Playbook/The Creativity Playbook - NEW FULL COMP (V2).pdf` | No |
| 2010 originals and artwork | `source/` | No |

**The book text and build scripts exist only on this Mac.** Git does not back them up. Copy `design-sample/` somewhere safe.

The public GitHub repository holds the editing notes, so anything committed under `editing/` or `docs/` is visible to anyone.

## How a chapter is done

1. **Brief.** Extract the chapter from the V2 comp (`pdftotext -raw`; Chapter 7 starts at PDF page 143). Some words come out run together, so split them before counting. Check facts (Crossref and OpenAlex work for studies; `design-sample/build-ch6/cr.py` does both). Write `editing/chapter-NN/chapter-NN-edit-brief.md` and `-edits.csv`, with Core and Optional tiers, an AI angle and the open questions.
2. **Apply, after approval.** Copy the pattern in `design-sample/build-ch6/` (`norm6.py`, `content6.py`, `items6.py`, `make_chrome6.py`, `pages6.py`, `flow.js`, `render6.cjs`, `finish_pdf6.py`, `build_epub6.py`). Its `flow.js` is the newest: it can split a paragraph before a highlighted quote.
3. **Record.** `chapter-NN-applied.md`, the CSV Decision column, `docs/DECISIONS.md`, then the checks.

Chapter 8, from the freshness map: light edit (three dead or redirected links, a renovated-house claim, possibly an update on the paperclip story, which needs verifying). Check Chapter 11 for left-brain wording when you reach it (audit A057).

## Rebuilding Chapters 1 to 6

Run from the build folder inside `design-sample/`.

| Ch | Text source | Commands |
|---|---|---|
| 1 | `build/content.py` | `python3 build_epub.py`, zip, `python3 pages_v2.py`, `node render.cjs`, then from `design-sample`: `python3 build/finish_pdf.py` |
| 2 | `build-ch2/content2.py` | `python3 build_epub2.py`, zip, `python3 pages2.py`, `node render2.cjs`, then from `design-sample`: `python3 build-ch2/finish_pdf2.py` |
| 3-5 | `build-chN/contentN.py` | `python3 build_epubN.py`, `python3 pagesN.py`, `node renderN.cjs`, `python3 finish_pdfN.py` |
| 6 | `build-ch6/content6.py` and `items6.py` | same as 3-5 |

Zip step for Chapters 1 and 2, from the build folder’s `epub/` (change the number):

```bash
rm -f ../../chapter1-sample.epub && zip -X0 -q ../../chapter1-sample.epub mimetype && zip -Xr9 -q ../../chapter1-sample.epub META-INF OEBPS
```

Traps:
- **Do not run `build/content_edit.py`.** It regenerates `content.py` from the 2010-era backup and would wipe the round-2 edits and the voice pass.
- `pages_v2.py` (Ch 1) and `pages2.py` (Ch 2) find paragraphs by their opening words. Change an opening and the lookup must change too.
- Chapter 5’s render always reports leftover `e_nick` and `e_dave2` chains (unused) and one overflow on page 10 (accepted). Chapter 1’s overflow script flags the opener heading.

Chapter 7 (added 2026-12-03): from `build-ch7`, `python3 build_epub7.py`, `python3 pages7.py`, `node render7.cjs`, `python3 finish_pdf7.py`. Its `content7.py` reads the new wording straight from the edits CSV, which is the simplest pattern to copy next.

## Open items

**Waiting on Dave**
- Ch 1: C1-31 to C1-33, C1-42, and the earlier Kaya, Villaraigosa and mind-map changes. The board’s `.ai` art still needs ‘Dead phone day’ (C1-34).
- Ch 3: C3-39 (First Artists Bank), C3-40 (Sponsorbility).
- Ch 4: C4-36 (GHOST story).
- Ch 5: footnotes C5-30 to C5-32 are written but held until Dave approves and Pennine Cycles is confirmed still trading; C5-38 (the email stories).
- Ch 6: C6-32, four questions not yet sent: did Butterfli, the Cindy Gomez phone game and Street Dancing go anywhere; is he still a Coco de Mer partner; did Sophie Muller edit the ‘Blood in My Eyes’ footage?

- Ch 7: C7-30 (Hospital Club tense; he has not seen the footnote), C7-31 (reprinting the Strulch email).

**Waiting on Mark**
- Ch 7: C7-32 (Steve Ross, Google founders, Neil Young); optional C7-16 to C7-19.
- Ch 3: C3-41 (Sam Fox footnote). Ch 4: C4-35 (Hofmann quotation). Ch 5: C5-37 (trepanation anecdotes).
- Ch 6: C6-30 (Being There: retold, or ask permission for the extract), C6-31 (psychedelics section), C6-33 (Pringles and NASA stories). Defaults are applied for all three.
- Optional items in Chapters 3 to 6 are not applied.
- Fact check of Chapters 1 to 4: 8 doubtful and 13 unverified items are open. D01 is one of our own sentences (the premortem ‘about 30 percent’ in Chapter 1) and has a proposed fix. D02 is the Kate Moss claim.
- Places where a real anecdote from Dave or Mark would help most: the AI passages listed in the voice-pass log.

**Before print**
- Ch 7: read the Brucks and Levav paper and the published version of the Procter & Gamble AI study; recheck the Wikipedia figures; check ‘see Chapter 12’.
- Page cross-references (for example ‘see page 102’, ‘P. 85’, ‘page 234’) still point to old pages.
- Recheck dated facts: Deezer figures, the AI music settlements, the Live Nation case, the Menendez hearing (March 2027).
- Opener photos are possibly soft at print size; EPUBs not run through epubcheck or tested on a device; font licences not checked (including Arial Narrow in Chapter 6).
- Chapters 5 and 6 have short pages and some pages on the opposite side from the comp (see their applied logs).
- Print edition: planned, **not to be started** until sizing is confirmed.
