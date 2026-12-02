# Chapter 6: edits applied (2026-12-01)

Mark said “Yes, apply core” for the Chapter 6 brief. The 17 Core items (C6-01 to C6-17) are in the manuscript, the EPUB and the designed PDF. The optional items (C6-18 to C6-20) are not applied. Mark did not answer the four questions in the brief, so I used its defaults (below).

## Where the text lives
- `design-sample/build-ch6/content6.py` is the text source: it reads the V2 comp dump (`v2/raw.txt`, PDF pp. 123-142, tidied by `norm6.py`) and applies the edits. New text comes from the brief (`items6.py`, a copy of the item list).
- `design-sample/manuscript/chapter-06.md` and `chapter6-sample.epub` are built from it.
- `design-sample/The-Creativity-Playbook-Chapter-6.pdf` is 22 pages (the V2 chapter was 19 pages plus the board page and a blank page), with `chapter6-design-sample-preview.png`. Live text, fonts embedded, tagged, bookmarks, page labels.
- To rebuild, from `build-ch6`: `python3 build_epub6.py`, `python3 make_chrome6.py` (only if backgrounds change), `python3 pages6.py`, `node render6.cjs`, `python3 finish_pdf6.py`. The Chapter 6 copy of `flow.js` now splits a paragraph before a highlighted pull quote when the whole quote will not fit, so Chapter 5’s layout is not affected.

## Defaults used for the open questions
- **Being There (C6-30):** retold in our words (C6-01). The extract from Kosinski’s novel is gone. If you would rather ask Grove/Atlantic for permission, the extract’s page can be put back.
- **Psychedelics section (C6-31):** kept, with the recent evidence in C6-07.
- **Dave (C6-32):** nothing sent. His sidebars (the Dylan day, the photo method, the mind map, Pasta Talk) are unchanged apart from the footnote C6-08 and one spelling fix (below). Still to ask: whether Butterfli, the Cindy Gomez phone game and Street Dancing went anywhere, whether he is still a Coco de Mer partner, and whether Sophie Muller edited the ‘Blood in My Eyes’ footage.
- **Pringles and NASA (C6-33):** hedged as drafted (C6-09, C6-10).

## Length
By a direct recount of the built text (body, sidebars and notes; the board game text left out), the chapter is about 5,585 words against about 4,864 in the V2 comp, so about +721 words (14.8 per cent). The brief’s item-by-item estimate was +702 (14.6 per cent). About 140 of the comp’s words are run together in the PDF text (for example ‘sittinginhisstudio…’), which is why a plain word count of the comp reads low; I split them.

## What changed, item by item
All 17 core items are as written in the brief and the CSV. Details that differ from the written text:
- **C6-01 (Being There):** the retold scene is in two paragraphs. The first sits under the heading, as before. The second is set in the green box on the next page, where the extract was, in larger type to fill it. Old notes 8 and 9 merge into one note.
- **C6-10 (NASA):** the sentence says ‘(footnote 13)’ because the Thompson note is now number 13. The note marker stays where the old one was, after ‘wire’.
- **C6-02:** *saper vedere* is in italics, and the Leonardo sentence keeps the yellow pull-quote highlight.
- **C6-09:** the highlight stays on the leaf sentence (now lower-case ‘thinking about the similarities…’). ‘Not on sale in any shop near you.’ is kept at the end.
- **C6-15, C6-16:** the section and box sit on their own page before the summary, which now has a page to itself.
- **Beyond the item list (small):** ‘Chauncy Gardiner’ is ‘Chauncey Gardiner’ in Dave’s Pasta Talk box. In Dave’s Coco de Mer story and the other sidebars I only split run-together words and did not touch his wording. Notes are endnotes (17, on one page), numbered by order of appearance, as in Chapter 5.

## Layout notes
- **One new text page** (page 7) takes the overflow of the sketch section, then the Collaging heading and paragraph. The AI section and the Try-it box take another new page (18), and the summary has its own page (19). With the two extra pages, pages 8 to 17 (V2 129-138) sit on the opposite side from the comp; the board art (20) and board text (21) are back on their original sides.
- **Short pages:** page 10 (the list and the ‘choice of seven’ paragraph) is about half full above the orange character. Page 15 (Metaphorically speaking) is mostly the blue character, with one paragraph. Page 16 (the green box) is two-thirds empty. Page 19 (summary) is a third full.
- **Headings:** ‘Collaging’ on page 7 is a small in-flow heading, not the large fixed one on the comp. The others (Petri dish, It’s like a simile, Metaphorically speaking, Move one space forward) keep the comp’s big rotated headings.
- **Type:** Dave’s sidebars are set in Arial Narrow at 10.6 pt, which is close to the comp’s condensed face; the rest follows Chapter 5.
- **Mind map (page 11):** the picture is the comp’s image; its alt text is general (‘a colourful hand-drawn mind map…’).
- **Board (page 20):** the comp’s art as it is; the alt text lists the 36 pictures (including the pistol and the bikini, which the website’s version leaves out) and the printed rules.
- **Pull-quote marks:** the big pale quote marks on Dave’s sidebar pages are not carried over (same as earlier chapters).
- **Not checked:** the opener photo (`P5_ideas.tif`, 1680 × 2200) at print size; the EPUB through epubcheck or on a device; Arial Narrow’s embedding licence.

## Checks (2026-12-01)
`npm run check && npm run typecheck && npm run build && npm run check -- --dist` passes (93 pages in the keyword map, 79 content files, 0 errors and 0 warnings; 79 pages built, two fewer than before because the two Chapter 5 site pages are now `status: review`). `npm run lhci` not run.

## Still open
- C6-30 to C6-33 (the four questions above), and the optional items C6-18 to C6-20.
- Dave’s approval of the Chapter 6 footnote C6-08 and the four questions to him.
- Site pages: the Analogical Thinking page still tells the NASA and Pringles stories as fact, and Visualization Techniques still repeats the unsourced ‘no sketching’ claim. Both are published. A separate session (started 2026-12-01) is bringing them into line with the hedged book text and setting both to `status: review`; its result is not in this log yet. If you change C6-33 (for example to the Velcro swap), the pages need another pass.
- Facts not verified (see the brief): Ken Robinson’s Mahler story; the Leonardo motto beyond a secondary source; John Kao’s *Jamming*; the Guardian date; the Monty Python cast and quotations; the leaf story and the NASA yo-yo story.
- Older open items: Chapter 3 C3-39 to C3-41; Chapter 4 C4-35 and C4-36; the doubtful and unverified fact-check items; Dave’s approval for changed passages in Chapters 1-5, including Chapter 5’s held footnotes C5-30 to C5-32.

## Voice pass (2026-12-01)
The new writing in this chapter was reworked to read less like AI; see `editing/voice-pass/voice-pass-log.md` for each change. The CSV and brief keep the first-draft wording as a record of what was approved.
