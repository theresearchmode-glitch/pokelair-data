// ---------- Get the App: NastyPlot on your Home Screen (Sim, Nov 29: "we arent launching as an app store app, we need to have
// instruction for people on how to save the website from browser and add it to their homescreen ... along with an app that looks good
// for that"). The public site only (nastyplot.org): inside Claude there is nothing to add. The manifest, icons and head tags are Kip 173
// (build.mjs); the steps are Kip 173's draft, each from the browser maker's own help page, read Sun Nov 29 2026 (Samsung's steps could
// not be checked on Samsung's own page, so Android shows Chrome's and a plain line for other browsers). Design: HH (design authority).
// One idea: the real NastyPlot icon (brand kit, as is) sitting on a home screen, and the steps printed as the site's numbered receipt
// rows with each button name exactly as the browser shows it. The device you're on opens first.
V2.INS_DEV = [
  {id: 'iphone', t: 'iPhone', how: 'Safari', steps: [['Open', 'Safari', 'and go to nastyplot.org.'], ['Tap', 'Share', '(the square with an arrow pointing up).'],
    ['Scroll down and tap', 'Add to Home Screen', ''], ['Turn on', 'Open as Web App', ''], ['Tap', 'Add', '']],
    src: [['Apple Support', 'https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios']]},
  {id: 'ipad', t: 'iPad', how: 'Safari', steps: [['Open', 'Safari', 'and go to nastyplot.org.'], ['Tap', 'Share', '(the square with an arrow pointing up).'],
    ['Tap', 'View More', 'then', 'Add to Home Screen'], ['Turn on', 'Open as Web App', ''], ['Tap', 'Add', '']],
    src: [['Apple Support', 'https://support.apple.com/guide/ipad/open-as-web-app-ipad8f1f7a29/ipados']]},
  {id: 'android', t: 'Android', how: 'Chrome', steps: [['Open', 'Chrome', 'and go to nastyplot.org.'], ['Tap', 'More', '(the three dots, right of the address bar).'],
    ['Tap', 'Install and create shortcut', '(older Chrome: Add to Home screen).'], ['Tap', 'Install', '']],
    other: 'Another browser? Look in its menu for Add to Home screen or Install.',
    src: [['Google Chrome Help', 'https://support.google.com/chrome/answer/9658361?hl=en&co=GENIE.Platform%3DAndroid']]},
  {id: 'computer', t: 'Computer', how: 'Chrome or Edge', steps: [['Open', 'Chrome', 'or', 'Microsoft Edge', 'and go to nastyplot.org.'],
    ['Click', 'Install', 'in the address bar.'], ['Click', 'Install', 'again in the box that opens.']],
    alt: [['Chrome', ['', 'More', '›', 'Cast, save, and share', '›', 'Install page as app…']], ['Edge', ['', 'Settings and more', '›', 'More tools', '›', 'Apps', '›', 'Install this site as an app']],
      ['Safari on a Mac', ['', 'File', '›', 'Add to Dock', 'then', 'Add']]],
    src: [['Google Chrome Help', 'https://support.google.com/chrome/answer/9658361?hl=en&co=GENIE.Platform%3DDesktop'], ['Microsoft Support', 'https://support.microsoft.com/en-us/edge/install-manage-or-uninstall-apps-in-microsoft-edge'], ['Apple Support', 'https://support.apple.com/en-us/104996']]}];
V2.insUi = V2.insUi || {dev: null};
V2.insGuess = () => { const u = navigator.userAgent || '', touchMac = /Macintosh/.test(u) && navigator.maxTouchPoints > 1;
  return /iPad/.test(u) || touchMac ? 'ipad' : /iPhone|iPod/.test(u) ? 'iphone' : /Android/.test(u) ? 'android' : 'computer'; };
V2.insTags = names => names.map(n => `<b class="ins-btn">${V2.esc(n)}</b>`).join(' › ');
V2.insSteps = d => { const E = V2.esc;
  /* a step: plain words with the browser's button names as kit tags, in the order the browser shows them */
  const step = parts => parts.map((p, i) => i % 2 ? `<b class="ins-btn">${E(p)}</b>` : E(p)).join(' ').replace(/\s+([.,)])/g, '$1');
  return `<ol class="ins-steps">${d.steps.map(s => `<li><p>${step(s)}</p></li>`).join('')}</ol>${d.alt ? `<div class="ins-altbox"><p class="ins-altk">No Install button? Use the menu</p><dl class="ins-alt">${d.alt.map(([k, s]) => `<div><dt>${E(k)}</dt><dd>${step(s)}</dd></div>`).join('')}</dl></div>` : ''}${d.other ? `<p class="ins-other">${E(d.other)}</p>` : ''}
    <p class="ins-src">Steps from ${d.src.map(([n, u]) => `<a href="${E(u)}" target="_blank" rel="noopener noreferrer">${E(n)}</a>`).join(', ')}, checked Nov 29, 2026. Button names can change with browser updates.</p>`; };
if (window.__NP_PUBLIC) V2.pages.install = {place: '', draw() { const E = V2.esc, U = V2.insUi; if (!U.dev) U.dev = V2.insGuess();
  const d = V2.INS_DEV.find(x => x.id === U.dev) || V2.INS_DEV[0], on = navigator.standalone === true || !!(window.matchMedia && matchMedia('(display-mode: standalone)').matches);
  const tile = `<figure class="ins-home" aria-hidden="true"><div class="ins-grid">${'<i></i>'.repeat(3)}<span class="ins-app"><img src="/apple-touch-icon.png" alt="" width="180" height="180"><b>NastyPlot</b></span>${'<i></i>'.repeat(4)}</div></figure>`;
  return `<div class="ra gsp infp ins"><header class="k-head ins-head"><div><p class="k-kicker np-eyebrow">GET THE APP · NO APP STORE NEEDED</p><h1 class="k-h1 u">NastyPlot, <em class="ins-em">one tap away.</em></h1>
    <p class="k-lead">Add it to your Home Screen and it opens full screen, like an app. Free, no download, nothing to sign up for.</p>${on ? '<p class="ins-on">You’re already using the app version. Nice.</p>' : ''}</div>${tile}</header>
    ${V2.kPlan(V2.kStep(1, 'Pick your device.', `we picked ${d.t} for you`, V2.slide('insdev', V2.INS_DEV.map(x => [x.id, x.t]), d.id, 'Your device'))
      + V2.kStep(2, 'Follow the steps.', `${d.t} · ${d.how}`, `<div data-insbody>${V2.insSteps(d)}</div>`)
      + V2.kStep(3, 'Bring your team.', 'on iPhone and iPad', `<p class="ins-team">The Home Screen app keeps its own teams, separate from Safari. To bring one over:</p><ol class="ins-steps"><li><p>In Safari: ${V2.insTags(['My Team', 'More…', 'Copy for Showdown'])}</p></li><li><p>In the app: ${V2.insTags(['My Team', 'More…', 'Import'])} and paste it.</p></li></ol>`))}</div>`; }};
document.addEventListener('v2slide', e => { if (e.detail.key !== 'insdev') return; V2.insUi.dev = e.detail.value; V2.redraw(); });
