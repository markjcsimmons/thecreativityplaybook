# Chapter 5: edits applied (2026-12-01)

Mark approved the Core items, with two answers: Lord Neidpath stays in the full version (C5-25), and the music-download line is cut (C5-15). They are in the manuscript, the EPUB and the designed PDF. **Held back:** C5-30 to C5-32, Dave's three footnotes (Pennine Cycles today, Flash, the 50 per cent indoor-air figure), until Dave approves them and someone confirms Pennine Cycles still builds frames. **Not applied:** the Optional items (C5-03, C5-17, C5-33 to C5-36). **Open:** C5-37 (trepanation anecdotes) and C5-38 (Dave's emails). Dave has not seen any of it.

## Where the text lives
- `design-sample/build-ch5/content5.py` is the text source: it reads the V2 comp dump (`v2/raw.txt`, PDF pp. 99-123) and applies the edits.
- `design-sample/manuscript/chapter-05.md` and `chapter5-sample.epub` are built from it.
- `design-sample/The-Creativity-Playbook-Chapter-5.pdf` is 28 pages (the V2 chapter was 24), with `chapter5-design-sample-preview.png`.
- To rebuild, from `build-ch5`: `python3 build_epub5.py`, `python3 make_chrome5.py` (only if backgrounds change), `python3 pages5.py`, `node render5.cjs`, `python3 finish_pdf5.py`.

## Length
The approved items add about 853 words by the brief's own count (core +924, less the held +71), about 13.6 per cent of 6,267, plus about 90 words of citations I added beyond the item list (see below). Adding the held footnotes would bring it to the 15 per cent in the brief.

## Applied beyond the item list (please check)
- **New notes for sources the items rely on:** Nielsen and colleagues 2013 (C5-01), Beaty and colleagues 2018 (C5-07), Fritz and colleagues 2009 (C5-13), and the 2010 Mozart meta-analysis (inside the rewritten Mozart note, C5-11). Authors, titles and journals were checked against Crossref.
- **Matthew Warchus now "told us"** instead of "told Business Playground", as in the earlier chapters (the 2026-11-22 decision).
- **Limb and Braun note:** "Allen A. Braun" corrected to "Allen R. Braun" (Crossref).
- **Amygdala pull quote:** the new text has no highlight in the brief, so I set only the last sentence ('When we're happy the amygdala is oh so quiet ... shhhh.') as the pull quote, as the comp did.
- **Notes are endnotes** on two Notes pages (32 notes, numbered by order of appearance), as in Chapters 3 and 4. C5-06 says 'footnote 10' because the Zhong note is now number 10; the number is written in by the script, so it stays right if notes move.
- **Cross-references are unchanged:** 'see page 102' and 'Answers to questions on p. 85' are the 2010 numbers. In this PDF the puzzles are on page 7 and the answers on page 26. Change them once the new edition's pagination is final.
- **Benzene diagram** is kept (cropped from the comp); its H labels are in the picture. The comp's blue heading bars are redrawn in HTML, not copied.

## Layout (please check)
- **Short pages:** page 9 holds only six lines (the end of the incubation section spills past the puzzle page and the lightning-bolt page); page 19 is about a third full (the end of the music section); page 21 has a gap above the orange character. The new section and exercise box share page 22.
- **Left and right pages:** from page 10 to page 22 the comp's pages sit on the opposite side to where they were (the art bleeds off the spine side). Pages 23 to 26 (summary, wheel, board text, answers) are back on their original sides.
- **Email pages:** the type size varies from page to page (8.7 to 9.4 pt) to fit the comp's frames. The large pale quote marks are not carried over.
- **The Wheel of Distraction** (page 24) is the comp's art as is, text included.
- **Opener photo** (the half-and-half portrait) comes from the 2010 InDesign file `P3_half face.tif` (1680 x 2200); sharpness not checked at print size.
- **EPUB:** well-formed XML only, not run through epubcheck or tested on a device.

## Still open
- **Sources:** as listed in `chapter-05-edit-brief.md`. Read in full: the abstracts for 11 studies. Search summaries only or Wikipedia only for the rest (Neidpath and Feilding on Wikipedia; Kekulé, Mafa, Kilgore, Pennine and the 2025 AI items from summaries). Not verified: Poincaré and Hadamard quotes, the Dutch study details and replication record, the Kounios right-hemisphere finding, the Warchus quote, Halvorson, the Washington Post piece, Huges's book title and McCartney's remark, 'similar to dreaming', Anderson's 'porthole' and 'big window' quotes, '98 students'.
- **Lord Neidpath and Amanda Feilding:** the claims about his 1996 operation, her 1970 trepanation, her charity and her death in 2025 rest on Wikipedia. Check them against a better source before print.
- **Dave** approves the held footnotes and any change to his emails (none made).
- **Site pages** that repeat the old Chapter 5 claims (`whole-brain-thinking.mdx`, `chapter-left-brain-meet-mr-right.mdx`) are published and need a separate update.

## Voice pass (2026-12-01)
The new writing in this chapter was reworked to read less like AI; see `editing/voice-pass/voice-pass-log.md` for each change. The CSV and brief keep the first-draft wording as a record of what was approved.
