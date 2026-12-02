# Chapter 4: edits applied (2026-11-30)

Mark approved the Core items. They are in the manuscript, the EPUB and the designed PDF. Optional items were not applied. Questions C4-35 (Hofmann quotation) and C4-36 (GHOST) are open. Dave has not seen any of it.

## Where the text lives
- `design-sample/build-ch4/content4.py` is the text source: it reads the V2 comp dump (`v2/raw.txt`) and applies the edits.
- `design-sample/manuscript/chapter-04.md` and `chapter4-sample.epub` are built from it.
- `design-sample/The-Creativity-Playbook-Chapter-4.pdf` is 19 pages (the V2 chapter was 16), with `chapter4-design-sample-preview.png`.
- To rebuild, from `build-ch4`: `python3 build_epub4.py`, `python3 make_chrome4.py` (only if backgrounds change), `python3 pages4.py`, `node render4.cjs`, `python3 finish_pdf4.py`.

## Applied beyond the item list (please check)
- New notes cite the new material: Nvidia, the New York Times letter, INRIX (replacing old footnote 4), SCAG, the New York figures, Asia Business Daily (replacing the dead Seoul link), Harvard Business Review, Mazda and the 2018 perspective study.

## Layout (please check)
- Footnotes are endnotes on one Notes page (15 notes).
- Pages 9 and 14 are mostly blank: page 9 before Dave's story, page 14 holding only the Try-it box.
- Dave's story starts on a left-hand page (page 10).
- The cherry trees and fish are the comp's own art; the opener photo and GHOST diagram come from the 2010 files.
- The large pale quote marks on Dave's pages are not carried over.

## Still open
- **Sources** were mostly checked from search summaries or Wikipedia; see the brief.
- **Note wording not checked against the originals:** the Nvidia release title, the New York Times letter, the Mazda release and the New York figures.
- **Check just before print:** the New York congestion pricing appeal.
- **Board art:** still says 'How can we …?'; the new section recommends 'might'.
- **EPUB:** well-formed XML only, not run through epubcheck or tested on a device.

## Voice pass (2026-12-01)
The new writing in this chapter was reworked to read less like AI; see `editing/voice-pass/voice-pass-log.md` for each change. The CSV and brief keep the first-draft wording as a record of what was approved.
