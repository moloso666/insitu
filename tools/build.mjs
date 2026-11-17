// Builds the single-file release: dist/insitu.html = index.html with ag-psd
// embedded as inert text. It is only run (turned into a script) when someone
// exports a PSD, so opening the page stays fast. No dependencies: `node tools/build.mjs`.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');
const lib = readFileSync(new URL('vendor/ag-psd.js', root), 'utf8');
// Inside a <script> element only "</script" and "<!--" can end or confuse it.
if (/<\/script|<!--/i.test(lib)) throw new Error('ag-psd contains a sequence that would break inlining');

const marker = '</body>';
if (!html.includes(marker)) throw new Error('index.html has no </body>');
const block = `<script type="text/plain" id="ag-psd-src">\n${lib}\n</script>\n`;
const out = html.replace(marker, block + marker);

mkdirSync(new URL('dist/', root), { recursive: true });
writeFileSync(new URL('dist/insitu.html', root), out);
console.log(`dist/insitu.html  ${(out.length / 1024).toFixed(0)} KB`);
