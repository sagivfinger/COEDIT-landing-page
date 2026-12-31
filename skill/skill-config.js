// The one-time product: read by the home page, the cart, the checkout and the page after paying (skill/thanks/).
window.SKILL_PAGE = {
  // true: the checkout says the payment isn't connected, and the thank-you page shows a sample.
  preview: false,

  // 250 shekels including VAT, one time.
  // The Cloud charges its own price (OCEDIT, cloud/app/billing/plans.py), so the two must match.
  price: 250,

  // false: the cart says that the sale isn't open to everyone yet. Must match the Cloud (COEDIT_SKILL_SALES).
  open: false,

  // false: the pages of the one-time product send nothing to PostHog or Meta (used for the test purchase).
  measure: false,

  apiUrl: 'https://coedit-cloud.fly.dev/api/v1',

  // The videos that slide on the home page, upright 9:16, in this order. note: what is written under the video, so nobody
  // takes a video made with the plugin for one made in the new COEDIT.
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

  // The cart says that a reminder is sent to whoever leaves without buying, with a box to refuse it. Must match the Cloud
  // (COEDIT_SKILL_REMINDERS) and the two reminder flows in Omnisend: all on, or all off.
  reminders: false,
};
