// The one-time product: read by the home page, the cart, the checkout and the page after paying (skill/thanks/).
window.SKILL_PAGE = {
  // true: the checkout says the payment isn't connected, and the thank-you page shows a sample.
  preview: false,

  // 150 shekels including VAT, one time: Sagiv, Dec 29, 2026 ("lets start it at 150 I think it's fair").
  // The Cloud charges its own price (OCEDIT, cloud/app/billing/plans.py), so the two must match.
  price: 150,

  // false: the pages of the one-time product send nothing to PostHog or Meta (used for the test purchase).
  measure: false,

  // Not connected on purpose. For launch: 'https://coedit-cloud.fly.dev/api/v1'.
  apiUrl: 'https://coedit-cloud.fly.dev/api/v1',

  // The videos that slide on the home page, upright 9:16, in this order. note: what is written under the video, so nobody
  // takes a video made with the plugin for one made in the new COEDIT.
  // The first is Sagiv's choice (Dec 30, 2026).
  videos: [
    { src: '/assets/videos/edit-2.mp4', poster: '/assets/videos/edit-2.jpg', note: 'plugin' },
    { src: '/assets/new/podcast-live.mp4', poster: '/assets/new/podcast-live.jpg', note: 'editor' },
    { src: '/assets/new/clinic-static.mp4', poster: '/assets/new/clinic-static.jpg', note: 'editor' },
    { src: '/assets/new/couple-glow.mp4', poster: '/assets/new/couple-glow.jpg', note: 'editor' },
    { src: '/assets/new/pillow-soft.mp4', poster: '/assets/new/pillow-soft.jpg', note: 'editor' },
    { src: '/assets/videos/edit-7.mp4', poster: '/assets/videos/edit-7.jpg', note: 'plugin' },
    { src: '/assets/videos/edit-8.mp4', poster: '/assets/videos/edit-8.jpg', note: 'plugin' },
    { src: '/assets/videos/edit-3.mp4', poster: '/assets/videos/edit-3.jpg', note: 'plugin' },
    { src: '/assets/videos/edit-1.mp4', poster: '/assets/videos/edit-1.jpg', note: 'plugin' },
  ],
  notes: { plugin: 'נערך עם הפלאגין של COEDIT', editor: 'נערך בCOEDIT החדש' },

  // The welcome discount: an email for {percent}% off, for {hours} hours. The Cloud decides both for real
  // (COEDIT_WELCOME_PERCENT, COEDIT_WELCOME_HOURS), so they must match. on: false hides it.
  // formId: the pop-up built in Omnisend. '' = the same pop-up drawn by skill/welcome.js.
  welcome: { on: false, percent: 10, hours: 48, formId: '6b342116bf831a919fc56ea1' },

  // Read by tools/release-check.mjs. Each turns true only after it really happened.
  // words: Sagiv's yes to the texts. terms: Sagiv's yes to section 26 of the terms and section 15 of the privacy page.
  // refund: the one week in section 26 was checked by a lawyer against the 14 days of the Consumer Protection Law.
  // recording: the final recording is in (Sagiv's own footage, or the person can't be recognised).
  // product: the final zip passed on Windows. anthropic: cleared to sell a paid product that starts Claude Code.
  // emails: the purchase email is on. golive: Sagiv's yes to publish.
  approved: { words: false, terms: false, refund: false, recording: false, product: false, anthropic: false, emails: false, golive: false },
};
