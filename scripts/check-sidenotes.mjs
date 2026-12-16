// Self-check for src/lib/sidenotes.ts against real remark output.
// Run: node --experimental-strip-types scripts/check-sidenotes.mjs
import assert from "node:assert/strict";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkHtml from "remark-html";
import { sidenotes } from "../src/lib/sidenotes.ts";

const md = `Violeta[^4](Eiza) and **[^1]** jeans. Again[^1].

[^1]: Uno *dos*. Sad!

    Second paragraph.

[^4]: Quien, por cierto.
`;
const html = String(await remark().use(remarkGfm).use(remarkHtml, { sanitize: false }).process(md));
const out = sidenotes(html);

// Labelled with the displayed number (reference order), not the footnote id.
assert.match(out, /fnref-4"[^>]*>1<\/a><\/sup><span class="sidenote" role="note"><span class="sidenote__num">1<\/span> Quien, por cierto\.<\/span>/);
// Works inside <strong>, keeps inline markup, joins paragraphs with <br>, drops the ↩ backref.
assert.match(out, /<strong><sup>.*?>2<\/a><\/sup><span class="sidenote" role="note"><span class="sidenote__num">2<\/span> Uno <em>dos<\/em>\. Sad!<br>Second paragraph\.<\/span><\/strong>/);
// A note referenced twice gets one sidenote; the footnotes section is kept for narrow screens.
assert.equal(out.match(/class="sidenote"/g).length, 2);
assert.match(out, /<section data-footnotes/);
console.log("sidenotes self-check ok");
