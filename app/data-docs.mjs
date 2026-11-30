// The "meta/perf" document the page reads, built one way everywhere (code review C-I2, Nov 17): the daily data job stores all of
// out/perf.json there (ratings-snapshot.mjs), so the build's Preview data, the behaviour tests, the live-site suite and the word
// check all pass the same shape. Before, the tests passed only {adj, updated}, so every rating fell back to the built-in Nov 1 path.
/* Nov 29 (Sim's code review #1): an in-game list that isn't from Pokémon Champions Battle Data (the old op.gg one) never ships */
const noOldIngame = p => p && p.ingame && p.ingame.via !== 'cbd' ? (({ingame, ...rest}) => rest)(p) : p;
export const perfDoc = (L, perf) => L && L.adj ? Object.assign({adj: L.adj}, noOldIngame(perf) || {}, {updated: String(L.updated || '').slice(0, 10)}) : null;
