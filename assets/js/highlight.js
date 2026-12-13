/* Minimal Java syntax highlighter. Returns an array of HTML strings, one per line. */
(function (D) {
  "use strict";
  const KEYWORDS = new Set(("abstract assert boolean break byte case catch char class const continue default do double else enum " +
    "extends final finally float for goto if implements import instanceof int interface long native new package private " +
    "protected public return short static strictfp super switch synchronized this throw throws transient try void volatile " +
    "while var record true false null").split(" "));
  const TOKEN = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])+')|(\b\d[\d_]*(?:\.\d+)?[lLfFdD]?\b)|(@\w+)|([A-Za-z_$][\w$]*)|(\s+)|([\s\S])/g;

  function span(cls, text) {
    // Split multi-line tokens so every line stays self-contained HTML.
    return text.split("\n").map(function (part) { return part ? '<span class="tk-' + cls + '">' + D.esc(part) + "</span>" : ""; }).join("\n");
  }

  D.highlightJava = function (src) {
    let out = "";
    let m;
    TOKEN.lastIndex = 0;
    while ((m = TOKEN.exec(src))) {
      const [tok, comment, str, num, ann, word] = m;
      if (comment) out += span("com", tok);
      else if (str) out += span("str", tok);
      else if (num) out += span("num", tok);
      else if (ann) out += span("ann", tok);
      else if (word) {
        if (KEYWORDS.has(word)) out += span("kw", word);
        else if (/^[A-Z]/.test(word)) out += span("type", word);
        else if (src[TOKEN.lastIndex] === "(") out += span("fn", word);
        else out += D.esc(word);
      } else out += D.esc(tok);
    }
    return out.split("\n");
  };
})(window.DSA);
