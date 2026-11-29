// ---------- Preview only (Sim, Nov 11): the Preview opens straight into My Team ----------
// Job 85: removed unreachable MOCK/TOOLS/INFO "coming next" placeholder loops — all 18 routes now have real V2.pages implementations.
if (window.__NP_PREVIEW) {
  // Sim's Q24 A (Nov 19): only an empty address lands on My Team; an unknown one shows the not-found page (shell.js), as on the real site
  // Nov 12 fix: team and box links pass through (they were swallowed here)
  if (!location.hash || location.hash === '#') { try { history.replaceState(null, '', location.pathname + location.search + '#team'); } catch (e) {} }
}
