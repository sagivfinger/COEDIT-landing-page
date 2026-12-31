// ═══════════════════════════════════════════════════════════════════════════════════════════
//  COEDIT site settings — the one file to edit for marketing text, the launch offer,
//  social proof and audience pages. Every page loads it (index.html, store.dc.html, info.dc.html).
//
//  ✏️ TODO marks a placeholder for the owner. The rule everywhere: an EMPTY value ('' / null / [])
//  hides whatever depends on it, so nothing unconfirmed ever appears on the live site.
//  Never put a number here that isn't real (user counts, prices, ratings).
// ═══════════════════════════════════════════════════════════════════════════════════════════
window.COEDIT_CONFIG = {

  // ── Hero: the Hebrew captions line (shown under the subheadline) ──────────────────────────
  // Approved options:  א 'כתוביות בעברית, מימין לשמאל, מתוזמנות מילה במילה'
  //                    ב 'עברית אמיתית: כתוביות מימין לשמאל, עם תזמון לכל מילה'
  //                    ג 'כל מילה בזמן שלה. כתוביות בעברית, מימין לשמאל'
  // Empty: no chip under the hero subtitle (owner, 2026-12-10: keep the landing page minimal).
  heroCaptionsLine: '',

  // ── Hero: social proof (replaces the old star rating) ─────────────────────────────────────
  socialProof: {
    // ✏️ TODO the real number of editors using COEDIT, e.g. 120. null = not shown.
    userCount: null,
    // Shown after the number: "120+ עורכים כבר עובדים עם COEDIT".
    userCountText: 'עורכים כבר עובדים עם COEDIT',
    // The real reviewers' photos (assets/reviews, the same people as the reviews strip).
    showReviewerFaces: true,
    // Shown next to the photos when there's no user count. Must stay true without a number.
    facesText: 'עורכי וידאו ממליצים על הפלאגין של COEDIT',
  },

  // ── The COFRAMES gift: each visitor's own 72 hours (site-offer.js) ───────────────────────
  // Every visitor gets their own deadline, 72 hours from their first visit or trial signup; the site,
  // the emails and the checkout all use it, and once it passes the offer disappears for that visitor.
  // {deadline} is replaced by that visitor's deadline ("16.11 בשעה 21:30"). text '' hides the offer on
  // the site; the one switch that ends it everywhere is COEDIT_COFRAMES_OFFER=0 in COEDIT Cloud.
  offer: {
    // The full sentence (hero, "למה COEDIT", COFRAMES section, pricing, FAQ).
    // Off with the new product (one payment, no gift): COFRAMES works only in Premiere Pro and After Effects.
    // The plugin site's texts: branch backup/plugin-site-2026-12-29 in coedit-extras.
    text: '',
    // The short form (cart line, small labels).
    short: 'מתנה',
    // The countdown bar at the top: "🎁 <bar> · נשארו לכם 71:59:12".
    // While text is '' the bar shows this line, with no gift and no countdown.
    bar: 'משלמים ₪250 פעם אחת, וCOEDIT שלכם לכל החיים',
    // The same on narrow screens (SiteNav falls back to 'COFRAMES במתנה' without it).
    barShort: '₪250 פעם אחת, לכל החיים',
    // false = the bar shows no countdown. true = each visitor's own COFRAMES countdown, as before.
    // to that one day. (A countdown that restarts must not sit beside the words "מחירי השקה".)
    clock: false,
    // The visitor's window, in hours (the Cloud's COEDIT_COFRAMES_OFFER_HOURS decides what is granted).
    personalHours: 72,
    // When a visitor's hours end, a new period of the same length starts for them, on their own clock
    // (the Cloud's COEDIT_COFRAMES_OFFER_REPEAT does the same at checkout). false = it ends once.
    repeat: true,
    // ✏️ TODO what COFRAMES is worth on its own, in shekels, e.g. 149 → "שווה ₪149". null = not shown.
    anchorPrice: null,
  },

  // ── FAQ: "למה לא להשתמש בכלים המובנים של פרימייר או בפלאגינים אחרים?" ──────────────────────
  // ✏️ TODO the draft answer is in index.html (faqData). Read it, then set true to show it on the site.
  faqDraftApproved: false,

  // ── The DaVinci Resolve page: getcoedit.com/resolve (resolve.dc.html) ──────────────────────
  // THE MAIN PAGE with its copy adapted to DaVinci Resolve: same sections, reviews, gallery, pricing
  // and trial popup. Built by tools/build-resolve.mjs (run it again after any change to index.html).
  // LAUNCHED 2026-12-12 (owner). While launched was false the page carried a "טיוטה" strip and the empty
  // slots below showed a marked ✏️ placeholder; the page's indexing is set in tools/build-resolve.mjs.
  resolve: {
    launched: true,                     // owner, 2026-12-12: on air
    // ✏️ The hero video: the new demo INSIDE DaVinci Resolve. A YouTube id, or an mp4 under assets/.
    heroVideo: { youtube: '2lXLFJN4fFc', src: '', poster: '' },
    // ✏️ System requirements (supported editions, versions, Windows/Mac), shown right under the hero's
    // button ('hero'), before anyone signs up. "short" is the one-liner in the trial popup.
    // Never say it works on the free edition unless that is confirmed for the launch version.
    // Windows only for now (2026-11-15 decision: launch Windows first, Mac later). The free edition is
    // The owner confirmed on 2026-11-16 that it works on the free edition too.
    requirements: { placement: 'hero',
      text: 'מחשב Windows 10 או 11 (64 ביט) וDaVinci Resolve 20 ומעלה, גם בגרסה החינמית. גרסת Mac תגיע בהמשך.',
      short: 'Windows · DaVinci Resolve 20 ומעלה' },
    // ✏️ FAQ answers that depend on the launch version (the others are in the page). "free" stays a
    // "free": confirmed by the owner on 2026-11-16.
    faq: { free: 'כן. COEDIT עובד גם בגרסה החינמית של DaVinci Resolve, וגם בStudio.',
      versions: 'DaVinci Resolve 20 ומעלה, בWindows 10 או 11. גרסת Mac תגיע בהמשך.',
      install: 'מורידים את קובץ ההתקנה מהמייל, פותחים אותו ומדביקים את המפתח בחלון שנפתח. שימו לב ❤️: בגלל שהפלאגין חדש, הוא עלול להקפיץ אזהרה של ווינדוס. זה תקין: לוחצים "מידע נוסף" ואז "הפעל בכל זאת".' },
    // The COFRAMES gift shows here as on the main page (note: COFRAMES works in Premiere Pro and
    // After Effects, not in DaVinci Resolve). false hides it on this page only.
    showCoframesGift: true,
  },

  // ── Subscription plans: monthly price in ₪ incl. VAT, minutes per month ────────────────────
  // ⚠ MUST MATCH the Cloud's plans (cloud/app/billing/plans.py PLANS). Yearly = 20% off, computed
  // by the pages. Read by the main page, the Resolve page, the store and the cart drawer.
  // was = the monthly price charged until this change; the home page shows it crossed out above the
  // new price with the percentage off. Remove 'was' to stop showing it.
  // after = the price once the launch is over. While it is set, the home page shows it crossed out
  // above the launch price with the percentage off, in place of 'was'. ⚠ Only true if the price
  // really becomes this after the launch. Remove 'after' to go back to showing 'was'.
  // No 'after' now: the crossed-out prices are the original ones, charged until 2026-12-26 (owner, 2026-12-27).
  // sellPlans false: the plugin's store sells no subscriptions. Running subscriptions, the account, downloads and minutes for people who already have the plugin stay.
  // In the Cloud the same is COEDIT_CHECKOUT_PLANS=0 (renewals have their own switch).
  sellPlans: false,
  plans: [
    { name: 'NOOB',   who: 'למי שרק מתחיל',              monthly: 80,  was: 99, captions: 30,  cuts: 90 },
    { name: 'PRO',    who: 'לעורכים שעובדים על זה כל יום', monthly: 160, was: 179, captions: 90,  cuts: 300, recommended: true },
    { name: 'HACKER', who: 'לאולפנים ועורכים בנפח גבוה',   monthly: 315, was: 349, captions: 500, cuts: 1000 },
  ],

  // ── The day the plan prices go up ────────────────────────────────────────────────────────
  // ONE moment for every visitor (Israel time), never per visitor and never restarting. Until then
  // the pages show the prices above and the coming price on each card, and the top bar counts to it. From that
  // moment every page shows the coming prices as the plan prices, with nothing crossed out.
  // ⚠ The Cloud's plans (cloud/app/billing/plans.py) must change at the same moment.
  // null = no planned rise.
  priceRise: {
    on: false,                          // ✏️ true once the day is chosen AND the Cloud changes at the same moment
    at: '2026-12-30T00:00:00+02:00',    // the first moment of the new prices
    until: '29.12 בחצות',               // how the last moment of the current prices is written
    from: '30.12',                      // how the first day of the new prices is written
    plans: { NOOB: 150, PRO: 250, HACKER: 430 },   // ✏️ the coming monthly prices
  },

  // ── Wording on the plan cards (home page, monthly view) ──────────────────────────────────
  // ✏️ The row that compares a plan with buying the same minutes as one-time packs. The amounts are
  // calculated: {save} = the packs' price less the plan's monthly price, {packs} = the packs' price.
  // '' hides a line.
  pricingText: {
    monthlySave:  '',   // off: the row is hidden. To show it again: 'חוסכים ₪{save} בחודש'
    monthlyPacks: 'בחבילות זה היה עולה ₪{packs}',
    // The plain line under the monthly price: "במקום ₪356 בחבילות". false hides it.
    monthlyInstead: false,
  },

  // ── Credit packs: [credits, price in ₪ incl. VAT], per category, smallest first ────────────
  // ⚠ MUST MATCH the Cloud's price list (cloud/app/billing/plans.py CREDIT_PACKS): the Cloud refuses
  // to fulfil an order whose pack or price isn't on its list. Change both together, never one.
  // The largest pack in each list gets the "הכי משתלם" badge.
  creditPacks: {
    cz:   [[30, 59], [100, 169], [250, 349]],   // כתוביות וזומים  (Cloud: cz30, cz100, cz250)
    cuts: [[60, 39], [200, 109], [500, 229]],   // חיתוכים          (Cloud: ed60, ed200, ed500)
  },

  // ── Audience pages: getcoedit.com/?for=<key> ──────────────────────────────────────────────
  // Each audience changes the hero, which feature comes first, the gallery and the recommended
  // plan. Any field left '' or [] falls back to the normal page.
  // ready: false → the audience is NOT live yet: ?for=<key> shows the normal page and its card
  // stays out of the "למי זה מתאים" section. Preview it anyway with ?for=<key>&preview=1.
  audiences: {
    podcast: {
      ready: false,
      card: { icon: '🎙️', title: 'פודקאסטים', text: '✏️ TODO משפט קצר: מה COEDIT עושה לפודקאסטרים' },
      h1: ['✏️ TODO כותרת לפודקאסט,', '✏️ TODO שורה שנייה (באדום)'],
      sub: '✏️ TODO תת כותרת לפודקאסטרים',
      heroVideo: '',              // ✏️ TODO YouTube video id (the part after watch?v=). '' = the normal video.
      featuresFirst: 'cuts',      // 'cuts' = Smart Cuts first, 'captions' = captions and zooms first
      gallery: [],                // ✏️ TODO which "סרטונים אמיתיים" videos to show, e.g. [1, 4, 6] (edit-1.mp4 …). [] = all
      recommendedPlan: 'PRO',     // 'NOOB' | 'PRO' | 'HACKER'
    },
    shorts: {
      ready: false,
      card: { icon: '📱', title: 'שורטס ורילס', text: '✏️ TODO משפט קצר: מה COEDIT עושה ליוצרי שורטס' },
      h1: ['✏️ TODO כותרת לשורטס,', '✏️ TODO שורה שנייה (באדום)'],
      sub: '✏️ TODO תת כותרת ליוצרי שורטס',
      heroVideo: '',
      featuresFirst: 'captions',
      gallery: [],
      recommendedPlan: 'PRO',
    },
    youtube: {
      ready: false,
      card: { icon: '▶️', title: 'יוטיוב', text: '✏️ TODO משפט קצר: מה COEDIT עושה ליוטיוברים' },
      h1: ['✏️ TODO כותרת ליוטיוב,', '✏️ TODO שורה שנייה (באדום)'],
      sub: '✏️ TODO תת כותרת ליוטיוברים',
      heroVideo: '',
      featuresFirst: 'cuts',
      gallery: [],
      recommendedPlan: 'PRO',
    },
  },

  // ── "למי זה מתאים" section (after "זו הדרך הישנה") ────────────────────────────────────────
  // It shows one card per audience with ready: true, and is hidden while none is ready.
  whoFor: {
    eyebrow: 'למי זה מתאים',
    title: 'COEDIT בנוי לסוג התוכן שלכם',
  },
};
// Once the day has come, the coming prices ARE the plan prices, on every page that reads this file.
(function () {
  var c = window.COEDIT_CONFIG, r = c && c.priceRise, t = r && Date.parse(r.at);
  if (!r || !r.on || !t || !r.plans) { if (c) c.priceRise = null; return; }
  // While a rise is planned, the top bar counts to that one moment for everyone (site-offer.js),
  // and once it has passed the gift and the bar are gone with the launch prices.
  if (Date.now() < t) { r.atMs = t; if (c.offer) { c.offer.until = t; c.offer.clock = true; } return; }
  if (c.offer) c.offer.ended = true;
  (c.plans || []).forEach(function (p) { if (r.plans[p.name]) { p.monthly = r.plans[p.name]; delete p.was; delete p.after; } });
  c.priceRise = null;
})();
