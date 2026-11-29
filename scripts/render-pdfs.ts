/**
 * Builds the template bundle: the four printable templates in one PDF (BRIEF §11), made from the
 * finished HTML so it matches the pages. Run `npm run build` first, then `npm run pdfs`.
 *
 * The PDF is the sign-up gift, so it is written to email-files/ (not committed: the repository is
 * public) to be uploaded to the email service. It is not part of the site.
 */
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { BOXES } from '../src/lib/empathy-map';

const root = new URL('..', import.meta.url).pathname;
const dist = join(root, 'dist');
const out = join(root, 'email-files', 'creativity-playbook-templates.pdf');
const ORIGIN = 'http://bundle.local';
const TYPES: Record<string, string> = { '.html': 'text/html', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png' };

/** US Letter less half-inch margins, in CSS pixels. */
const PAGE = { width: 720, height: 940 };

const SHEETS = [
  { page: '/templates/brainstorming-template/', label: 'Brainstorming template', name: 'Brainstorm sheet', use: 'Run a brainstorm: the question, the ground rules, room for ideas and a shortlist.' },
  { page: '/templates/empathy-map/', label: null, name: 'Empathy map', use: 'Picture the person you are designing for before you solve their problem.' },
  { page: '/templates/mind-map-template/', label: 'A blank mind map sheet', name: 'Mind map', use: 'Put a topic in the middle and let the branches pull more out of it.' },
  { page: '/templates/product-launch-plan-template/', label: 'Product launch plan', name: 'Launch plan', use: 'Turn the idea you chose into a one-page plan.' },
];

const line = '<div style="height:30px;border-bottom:2px solid #000"></div>';
const box = (label: string, prompt: string) =>
  `<div style="border:2px solid #000;padding:10px;height:222px"><p style="margin:0;font-weight:700;font-size:20px">${label}</p><p style="margin:4px 0 0;font-size:12px;line-height:1.35">${prompt}</p></div>`;
/** The empathy map page is an on-screen tool with no blank sheet, so one is drawn here from its own boxes. */
const empathySheet = `<section style="border:4px solid #000;padding:20px">
  <p style="margin:0 0 8px;font-family:var(--font-display);font-size:30px;line-height:1;text-transform:uppercase">Empathy map</p>
  <p style="margin:0;font-weight:700">Who is this about?</p>${line}
  <p style="margin:12px 0 0;font-weight:700">The problem, seen from their side</p>${line}
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px">${BOXES.map((b) => box(b.label, b.prompt)).join('')}</div>
</section>`;

async function main() {
  if (!existsSync(join(dist, 'templates'))) throw new Error('Run `npm run build` first: dist/templates is missing.');
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: PAGE.width, height: PAGE.height } });
  // Serve the built site from disk, so nothing needs to be running.
  await page.route(`${ORIGIN}/**`, async (route) => {
    let file = join(dist, decodeURIComponent(new URL(route.request().url()).pathname));
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file)) return route.fulfill({ status: 404, body: '' });
    await route.fulfill({ contentType: TYPES[extname(file)] ?? 'application/octet-stream', body: readFileSync(file) });
  });

  const sheets: string[] = [];
  for (const s of SHEETS) {
    if (!s.label) {
      sheets.push(empathySheet);
      continue;
    }
    await page.goto(`${ORIGIN}${s.page}`);
    const html = await page.evaluate((label) => document.querySelector(`.print-sheet[aria-label="${label}"]`)?.outerHTML ?? '', s.label);
    if (!html) throw new Error(`${s.page}: no printable sheet labeled "${s.label}"`);
    sheets.push(html);
  }

  const cover = `<section>
    <p style="margin:0;font-size:15px;font-weight:700">The Creativity Playbook</p>
    <h1 style="margin:12px 0 24px;font-size:54px;line-height:1">Four templates for your next session</h1>
    <ol style="list-style:decimal;font-size:18px;line-height:1.5;padding-left:22px">${SHEETS.map((s) => `<li style="margin-bottom:14px"><strong>${s.name}.</strong> ${s.use}</li>`).join('')}</ol>
    <p style="margin-top:40px;font-size:14px">More free tools: thecreativityplaybook.com</p>
  </section>`;

  // Back on a template page for its stylesheets, then swap the content for the bundle.
  await page.goto(`${ORIGIN}${SHEETS[0]!.page}`);
  await page.emulateMedia({ media: 'print' });
  await page.evaluate(
    ({ parts, size }) => {
      document.documentElement.removeAttribute('data-theme');
      document.body.innerHTML = parts.map((p) => `<div class="bundle-page"><div class="bundle-fit">${p}</div></div>`).join('');
      const style = document.createElement('style');
      style.textContent = `html,body{margin:0;padding:0;background:#fff!important;color:#000!important}
        .bundle-page{break-after:page;overflow:hidden;height:${size.height}px;width:${size.width}px}
        .bundle-page:last-child{break-after:auto}
        .bundle-page .print-sheet{position:static;margin:0}`;
      document.head.append(style);
      // Shrink any sheet that is taller than the page, so each one stays on a single page.
      for (const fit of document.querySelectorAll<HTMLElement>('.bundle-fit')) {
        const height = fit.scrollHeight;
        if (height > size.height) (fit.style as unknown as { zoom: string }).zoom = String(size.height / height);
      }
    },
    { parts: [cover, ...sheets], size: PAGE },
  );
  await page.evaluate(() => document.fonts.ready);

  mkdirSync(join(root, 'email-files'), { recursive: true });
  await page.pdf({ path: out, format: 'Letter', printBackground: true, margin: { top: '0.5in', right: '0.5in', bottom: '0.5in', left: '0.5in' } });
  await browser.close();
  console.log(`pdfs: ${out} (${SHEETS.length} templates and a cover)`);
}

await main();
