# Chapter 7: edits applied (2026-12-03)

Mark said “Yes, apply core plus C7-06”. C7-01 to C7-15 (the Core items and C7-06) are in the manuscript, the EPUB and the designed PDF. Optional items C7-16 to C7-19 are not applied.

## Where the text lives
- `design-sample/build-ch7/content7.py` is the text source. It reads the V2 comp dump (`v2/raw.txt`, PDF pp. 143-156, tidied by `norm7.py`) and takes the new wording straight from `chapter-07-edits.csv`.
- Outputs: `design-sample/manuscript/chapter-07.md`, `chapter7-sample.epub`, `The-Creativity-Playbook-Chapter-7.pdf` (16 pages) and `chapter7-design-sample-preview.png`.
- To rebuild, from `build-ch7`: `python3 build_epub7.py`, `python3 make_chrome7.py` (only if backgrounds change), `python3 pages7.py`, `node render7.cjs`, `python3 finish_pdf7.py`.

## Defaults used for the open questions
- **Hospital Club (C7-30):** footnote only. Dave’s words are unchanged. He has not seen the footnote.
- **Strulch emails (C7-31):** left in as they were.
- **Steve Ross, Google founders, Neil Young (C7-32):** unchanged.

## Length
About 3,953 words against about 3,398 in the V2 comp (footnotes in, board game text out): about +555 words, or 16 per cent. That is a little over the 10 to 15 per cent range because of C7-06.

## Differences from the written items
- **C7-04:** the note marker sits after ‘creative members club.’ rather than after the hypochondriacs sentence.
- **C7-06:** the Broadway paragraph comes before the ‘Leader of the Pack’ heading, so that heading now runs in the text, not at the top of a fixed layout.
- **Notes** are endnotes (14, one page), numbered by order of appearance, as in Chapters 5 and 6.

## Layout notes
- Two new pages: the chatbot section with its Try-it box (12) and the summary (13). The board art stays on a left-hand page, as in the comp.
- Short pages: 11, 12 and 13 have a lot of white space.
- The body text on pages 5 to 7 is set very slightly smaller (9.35 pt against 9.5 pt) so the Warchus interview fits without another page.
- Board art is the V2 comp’s. The 2010 `G1_ALTOGETHERNOW.tif` words the instructions a little differently and was not used.
- Opener photo: the 2010 original (`P6_seated.tif`, 1680 × 2200). Not checked at print size.
- EPUB: XML parses and all note links match. Not run through epubcheck or tried on a device.

## Still open
- C7-30 to C7-32, and Dave’s approval of the changes (including the footnote on his sidebar).
- **Before print:** read the Brucks and Levav paper (C7-11 rests on summaries) and the published Organization Science version of the Procter & Gamble study (C7-12 footnote cites it; the figures are from the April 2025 working paper). Recheck the Wikipedia figures.
- ‘See Chapter 12’ needs checking when Chapter 12 is edited.
- Site pages: six were brought into line and published on 2026-12-03: Brainstorming Games, Brainwriting Game, Techniques (brainwriting), the Chapter 7 page (team leader’s bad habits, C7-14), Brain Flash and Creative Thinking Exercises (the ‘creative side of the brain’ line Chapter 6 dropped, C6-14).
