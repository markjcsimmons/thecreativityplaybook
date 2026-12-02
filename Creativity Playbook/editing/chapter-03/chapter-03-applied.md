# Chapter 3: edits applied (2026-11-30)

Mark approved the Core items. They are in the manuscript, the EPUB and the designed PDF. Optional items (C3-05, C3-14, C3-18, C3-28, C3-29, C3-38) were not applied. Questions C3-39 to C3-41 are open, so those three passages read as before. Dave has not seen any of it.

## Where the text lives
- `design-sample/build-ch3/content3.py` is the text source: it reads the V2 comp dump (`v2/raw.txt`) and applies the edits.
- `design-sample/manuscript/chapter-03.md` and `chapter3-sample.epub` are built from it.
- `design-sample/The-Creativity-Playbook-Chapter-3.pdf` is 30 pages (the V2 chapter was 26), with `chapter3-design-sample-preview.png`.
- To rebuild, from `build-ch3`: `python3 build_epub3.py`, `python3 make_chrome3.py` (only if backgrounds change), `python3 pages3.py`, `node render3.cjs`, `python3 finish_pdf3.py`.

## Applied beyond the item list (please check)
1. **"told Business Playground" is now "told us"** for Socolof, Jagger and Ojanperä too, following the decision already taken for Chapter 1.
2. **Patagonia passage:** the whole shorts example is in the past tense, as C3-02 suggested.
3. **New notes** cite the new material: Patagonia Works, the two outsider studies, IFPI, Deezer, Fortune (Grimes) and the CHI 2025 paper.

## Layout changes (please check)
- The SENZ photo is gone and nothing replaces it.
- Footnotes are endnotes on two Notes pages (30 notes).
- The chapter summary has its own page; pages 5 and 20 have space left at the foot.
- The opener photo and mind map come from the 2010 InDesign files.
- The bug list is two columns; the restaurant grid is redrawn.
- The large pale quote marks on Dave's pages are not carried over.
- Page numbers run 1 to 30, as in the Chapter 2 sample.

## Still open
- **Footprint Chronicles (C3-02):** could not confirm when or whether the microsite closed (patagonia.com showed a maintenance page).
- **Sources** were checked at abstract, search-summary or Wikipedia level in most cases; see the brief.
- **Grimes note:** cites Fortune by publication and date only; the article was not opened.
- **Check just before print:** Deezer figures, the AI music settlements, the Live Nation case, the Menendez hearing (March 2027).
- **Board game:** "page 234" for the answers is the old page number and needs the new one. The questions and answers were not checked.
- **EPUB:** well-formed XML only, not run through epubcheck or tested on a device.
- **Opener photo:** sharpness not checked at print size.

## Voice pass (2026-12-01)
The new writing in this chapter was reworked to read less like AI; see `editing/voice-pass/voice-pass-log.md` for each change. The CSV and brief keep the first-draft wording as a record of what was approved.
