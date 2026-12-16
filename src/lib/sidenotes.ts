// Copies each GFM footnote (as rendered by remark-gfm + remark-html) next to its first reference as a
// <span class="sidenote">, so CSS can float it into the margin at that line. The footnotes section stays
// in the HTML for narrow screens, where CSS shows it instead of the sidenotes.
export function sidenotes(html: string): string {
  const notes = new Map<string, string>();
  // shortcut: a footnote that itself contains a list would end at its inner </li>; fine for prose notes.
  for (const [, id, body] of html.matchAll(/<li id="user-content-fn-([^"]+)">([\s\S]*?)<\/li>/g)) {
    const text = body
      .replace(/\s*<a [^>]*data-footnote-backref[^>]*>[\s\S]*?<\/a>/g, "") // the ↩ links back to the text
      .trim()
      .replace(/^<p>|<\/p>$/g, "")
      .replace(/<\/p>\s*<p>/g, "<br>"); // sidenotes live inside a <p>, so paragraphs become line breaks
    notes.set(id, text);
  }

  return html.replace(
    /(<sup><a href="#user-content-fn-([^"]+)" id="user-content-fnref-\2"[^>]*>([^<]+)<\/a><\/sup>)/g,
    (ref, _whole, id, num) =>
      notes.has(id) ? `${ref}<span class="sidenote" role="note"><span class="sidenote__num">${num}</span> ${notes.get(id)}</span>` : ref,
  );
}
