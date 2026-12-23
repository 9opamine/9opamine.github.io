'use strict';
// What the page tells our server besides the account itself.
const Wire = {
  // the lessons go through our own server (see askText in core.js)
  on: false,
  // The way of a guest, for the numbers of the school: has seen the page, opened the first lesson, begun it, got its results,
  // come to the way in. One word goes out, each of them once from a page; who it is nobody asks
  told: new Set(),
  seen(what) { if (PREVIEW || this.told.has(what)) return; this.told.add(what); Acc.ask('seen', { what }); }
};
// whoever has only passed by is not a visitor
if (!PREVIEW) setTimeout(() => { if (!inside()) Wire.seen('visit'); }, 1500);
