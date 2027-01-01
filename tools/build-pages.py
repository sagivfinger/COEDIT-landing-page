"""Writes index.html, cart/, checkout/ and cancel/index.html.
Run from anywhere: python tools/build-pages.py
The texts of the home page are here. The look: skill/shop.css and skill/home.css, the dark design of the plugin's site.
The logic: skill/shop.js (cart, payment, discount clock), skill/home.js (videos), skill/welcome.js (pop-up). Prices and
switches: skill/skill-config.js. Every buy button opens /cart/, and its button opens the payment page."""
import html, json, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parents[1]

# The questions, on the page and for Google.
FAQ = [
    ('זה מתאים גם למי שרק מתחיל לערוך?',
     'כן. בוחרים סרטון, כותבים לClaude מה רוצים ובודקים מה יצא.'),
    ('COEDIT חותך משהו בלי שאראה?',
     'לא. לפני הייצוא רואים כל חיתוך על ציר הזמן ואת הכתוביות על הסרטון, ואפשר לבקש מClaude להחזיר קטע. הסרטון המקורי לא משתנה.'),
    ('איך מוסיפים כתוביות בעברית לסרטון?',
     'פותחים את COEDIT ובוחרים סרטון. הוא מתמלל אותו במחשב שלכם ושם כתוביות בעברית לפי הקצב של הדיבור.'),
    ('זה עובד בעברית?',
     'כן. בניתי את COEDIT קודם כל לעברית, והכתוביות נכתבות מימין לשמאל.'),
    ('מה צריך כדי שזה יעבוד?',
     'מחשב Windows 10 או 11, או Mac עם macOS 13 ומעלה, Apple או Intel, עם 4GB פנויים בערך, ומנוי Claude בתשלום שכולל את Claude Code, כמו Pro או Max. החשבון החינמי של Claude לא מספיק. על Claude משלמים לAnthropic, בנפרד. בהתקנה יורדים בערך 1.8GB, פעם אחת, וזה יכול לקחת עד חצי שעה.'),
    ('מה זה אומר לכל החיים?',
     'משלמים פעם אחת וCOEDIT שקניתם נשאר שלכם. אין תאריך סיום ואין חיוב נוסף. עדכונים עתידיים לא כלולים. מנוי Claude הוא נפרד, וצריך אותו כל עוד עורכים עם COEDIT.'),
    ('יש מנוי שצריך לבטל?',
     'לא. על COEDIT משלמים פעם אחת.'),
    ('יש הגבלה על כמות הסרטונים?',
     'COEDIT לא סופר סרטונים או דקות. כל עריכה משתמשת בחלק ממנוי Claude שלכם, ואם הגעתם למגבלה שלו ממשיכים כשהיא מתאפסת.'),
    ('עובד באפל?',
     'כן, בMac עם macOS 13 ומעלה, Apple או Intel. הגרסה לMac חדשה ואולי תהיה בה תקלה. משהו לא עובד? כתבו לי ואטפל בזה.'),
    ('הסרטון שלי עולה לאינטרנט?',
     'הווידאו והסאונד נשארים במחשב שלכם. Claude מקבל את הטקסט של מה שנאמר, את מה שכתבתם לו ותמונות מהסרטון. הם עוברים לAnthropic דרך החשבון שלכם.'),
    ('איבדתי את הקישור או שהחלפתי מחשב. מה עושים?',
     'הקישור במייל הרכישה עובד גם במחשב החדש. לא מוצאים את המייל? כתבו לי מהכתובת שאיתה קניתם ואשלח אותו שוב.'),
]

# SEO, links from the old panel (?pack=) and Omnisend. Read by search engines, so written in full.
HOME_HEAD = '''<title>COEDIT: עריכת סרטונים עם Claude, כתוביות בעברית וחיתוך אוטומטי</title>
<meta name="description" content="COEDIT מוחק את השתיקות והטייקים הגרועים ושם כתוביות בעברית. הוא עובד עם Claude במחשב שלכם. ₪250 פעם אחת, לכל החיים.">
<link rel="canonical" href="https://getcoedit.com/">
<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48"><link rel="icon" type="image/png" sizes="96x96" href="/assets/favicon-96.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="COEDIT">
<meta property="og:locale" content="he_IL">
<meta property="og:url" content="https://getcoedit.com/">
<meta property="og:title" content="COEDIT: עריכת סרטונים עם Claude, כתוביות בעברית וחיתוך אוטומטי">
<meta property="og:description" content="COEDIT מוחק את השתיקות והטייקים הגרועים ושם כתוביות בעברית. ₪250 פעם אחת, לכל החיים.">
<meta property="og:image" content="https://getcoedit.com/assets/og/coedit-claude-og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="COEDIT, עריכת סרטונים עם Claude">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="COEDIT: עריכת סרטונים עם Claude, כתוביות בעברית וחיתוך אוטומטי">
<meta name="twitter:description" content="COEDIT מוחק את השתיקות והטייקים הגרועים ושם כתוביות בעברית. ₪250 פעם אחת, לכל החיים.">
<meta name="twitter:image" content="https://getcoedit.com/assets/og/coedit-claude-og.jpg">
<script>
// The COEDIT panel's "buy minutes" packs land here as ?pack=cz100&bucket=caption_zoom
// (the Cloud's pack code: cz… = Captions + Zooms, ed… = Smart Cuts + Cuts). Forward them to the
// store cart with that pack in its category. A link with only a bucket, or an old pack code
// (c50…c1000, before 2026-11-10), opens that category's packs. Anything else stays on this page.
// utm_* tags travel along, so analytics on the store page still sees the plugin as the source.
(function () { try {
  var q = new URLSearchParams(location.search), code = q.get('pack') || '', bucket = q.get('bucket') || '';
  var m = /^(cz|ed)(\\d+)$/.exec(code);
  if (!m && !code && !bucket) return;
  var cat = m ? (m[1] === 'ed' ? 'cuts' : 'cz') : (bucket === 'editing' ? 'cuts' : 'cz');
  var utm = new URLSearchParams();
  q.forEach(function (v, k) { if (/^utm_/.test(k)) utm.append(k, v); });
  var s = utm.toString();
  location.replace('store.dc.html' + (s ? '?' + s : '') + '#cart?' + (m ? 'pack=' + m[2] + '&' : '') + 'cat=' + cat);
} catch (e) {} })();
</script>
<!-- Omnisend: page tracking and signup forms (brand 6adb869716c3179619233e43). Same snippet on every page. -->
<script type="text/javascript">
        window.omnisend = window.omnisend || [];
        omnisend.push(["brandID", "6adb869716c3179619233e43"]);
        omnisend.push(["track", "$pageViewed"]);
        !function(){var e=document.createElement("script");
        e.type="text/javascript",e.async=!0,
        e.src="https://omnisnippet1.com/inshop/launcher-v2.js";
        var t=document.getElementsByTagName("script")[0];
        t.parentNode.insertBefore(e,t)}();
</script>
<style>
/* Omnisend has no Hebrew fonts, so its popups take the site's Assistant (loaded below). */
html body [class*="omnisend-form-"], html body [class*="omnisend-form-"] *, html body [class*="omnisend-form-"] input::placeholder { font-family: Assistant, Arial, sans-serif !important; }
html body [class*="omnisend-form-"] button { font-weight: 700 !important; }
</style>'''
GRAPH = '''{"@context":"https://schema.org","@graph":[{"@type":"Organization","@id":"https://getcoedit.com/#org","name":"COEDIT","url":"https://getcoedit.com/","logo":"https://getcoedit.com/assets/logo.png","sameAs":["https://www.instagram.com/coedit_plugin/"]},{"@type":"WebSite","@id":"https://getcoedit.com/#site","url":"https://getcoedit.com/","name":"COEDIT","inLanguage":"he","publisher":{"@id":"https://getcoedit.com/#org"}},{"@type":"SoftwareApplication","name":"COEDIT","url":"https://getcoedit.com/","applicationCategory":"MultimediaApplication","applicationSubCategory":"Video editing","operatingSystem":"Windows, macOS","inLanguage":"he","description":"COEDIT עורך סרטונים דרך Claude במחשב שלכם: חיתוך שתיקות וטייקים וכתוביות בעברית. צריך מנוי Claude בתשלום.","publisher":{"@id":"https://getcoedit.com/#org"},"offers":{"@type":"Offer","price":"250","priceCurrency":"ILS","url":"https://getcoedit.com/#pricing"}}]}'''

FONTS = """<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" href="/assets/fonts/PloniBlack.otf" as="font" type="font/otf" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Assistant:wght@600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/skill/shop.css">"""
SCRIPTS = """<script src="/skill/skill-config.js"></script>
<script src="/site-attribution.js"></script>
<script src="/meta-pixel.js"></script>
<!-- PostHog (project CoEdit, US Cloud), only after cookie consent. -->
<script src="/site-analytics.js"></script>"""
LOGO = '<a class="logo" href="/" aria-label="COEDIT, לדף הבית"><img src="/assets/logo.png" alt="COEDIT" width="103" height="30"></a>'
SOUND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>'
TICK = '<svg class="cm-tick" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path pathLength="1" d="M4.5 12.5l5 5L19.5 7"/></svg>'
# Only while a visitor's own discount is running. Without one there is no line at the top.
BAR = '<div class="bar" id="bar" hidden><span data-bar></span> <span class="clock" data-clock role="timer"></span></div>'
SALE = '<script src="/skill/sale.js"></script>'  # the sale's line, first in <body>; the settings are in skill-config.js
OFF = '<div class="row off" data-off-row hidden><span>הנחה <bdi data-code></bdi><button class="offx" type="button" data-off-x aria-label="הסרת ההנחה">×</button></span><b data-off></b></div>'
LEFT = '<div class="left" data-left hidden><span>ההנחה שלכם נגמרת <b data-until></b></span><span class="clock" data-clock></span></div><p class="then" data-then hidden></p>'
GET = '<ul class="get">' + ''.join(f'<li><i aria-hidden="true">{i}</i>{x}</li>' for i, x in [('✂', 'מוחק שתיקות וטייקים גרועים'), ('Aa', 'שם כתוביות בעברית'), ('+', 'מוסיף זומים, גרפיקות וסאונדים'), ('✓', 'מייצא סרטון שמוכן להעלאה')]) + '</ul>'

# What people said about the plugin, word for word, as on the plugin's site. The page says it is about the plugin.
# (name, what they do, handle, words, stars out of 5 as on the plugin's site, photo)
REVIEWS = [
    ('תמר יחזקל אורון', 'צלמת', '@tamar.yeheskeloron', 'Smart Cuts חוסך לי המון זמן.', 5, 1),
    ('נטע דבח', 'צלמת', '@neta_photography', 'התוצאה יוצאת יותר טובה ממה שהייתי עורכת לבד.', 4.5, 2),
    ('Solair Motion', 'מושן דיזיינר', '@solair.motion', 'אפקטי הטקסט של COEDIT חוסכים לי המון זמן.', 5, 3),
    ('שקד רחימי', 'עורכת וידאו', '@_shaked_rahimi', 'הכתוביות המעוצבות נכנסות ישר לטיימליין והזומים מגיעים כבר עם סאונד.', 5, 4),
    ('שקד דיקשטיין', 'צלם ועורך', '@_shaked_dickstein', 'COEDIT הוריד ממני את כל העבודה השחורה, אז נשאר לי זמן לקחת עוד לקוחות.', 4.5, 5),
    ('נטי טוליינסונג', 'עורך וידאו', '@netity123', 'חיתוך השתיקות והטייקים של COEDIT עובד הרבה יותר טוב ממה שציפיתי.', 5, 6),
]
def review(r, copy):
    name, does, at, words, stars, n = r
    return f'''<li{' aria-hidden="true"' if copy else ''}><figure><div class="stars" role="img" aria-label="{stars} מתוך 5 כוכבים" style="--w:{stars * 20:g}%"></div><blockquote>{words}</blockquote><figcaption><i style="background-image:url(/assets/reviews/review-{n}-avatar.webp)"></i><span><b>{name}</b><em>{does}</em><bdi>{at}</bdi></span></figcaption></figure></li>'''

def nav(links):
    return f'<nav class="top" aria-label="ראשי"><div class="wrap nw">{LOGO}<div class="nl">{links}</div></div></nav>'
def footer(cls=''):
    return f'''<footer{cls}><div class="wrap fw">{LOGO}<div><a href="/terms/">תנאי שימוש</a><a href="/privacy/">מדיניות פרטיות</a><a href="/info.dc.html#contact">צור קשר</a><a href="/cancel/">ביטול עסקה</a></div>
<div class="all"><span>מדריכים:</span><a href="/hebrew-captions-premiere-pro/">כתוביות בעברית בלי פרימייר</a><a href="/hebrew-captions-after-effects/">כתוביות בעברית בלי אפטר אפקטס</a><a href="/hebrew-captions-davinci-resolve/">כתוביות בעברית בלי דווינצ'י</a></div></div></footer>'''

def page(title, body, links, first='', top=''):
    return f'''<!doctype html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#121212">
<meta name="robots" content="noindex">
<title>{title} | COEDIT</title>
<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
<!-- Written by tools/build-pages.py; change it there. -->
{first}{FONTS}
{SCRIPTS}
<script src="/site-motion.js" data-reveal="off"></script>
</head>
<body>
{top}{BAR}
{nav(links)}
<main class="page">
{body}
</main>
{footer()}
<script src="/skill/shop.js"></script>
</body>
</html>
'''

# The cart is the second page, and its button opens the payment page. The email's button lands here with ?code=…: the
# code is kept for the cart and leaves the address before the statistics load.
CODE = '''<script>
try { var q = new URLSearchParams(location.search), c = q.get('code'); if (c) { sessionStorage.setItem('coedit-link-code', c); q.delete('code'); q = q.toString(); history.replaceState(null, '', location.pathname + (q ? '?' + q : '')); } } catch (e) {}
</script>
'''
cart = f'''<h1>הסל שלכם</h1>
<p class="soon" data-soon hidden>המכירה עוד לא נפתחה לכולם. אם דף התשלום לא נפתח לכם, לא חויבתם.</p>
<div class="two">
  <section class="card rec" aria-label="מה קונים">
    <div class="row"><span class="nm" dir="ltr">COEDIT</span><span class="pr"><s data-sale="was"></s><i data-sale="off" style="font-style:normal"></i><b class="big" data-price>₪250</b></span></div>
    <p class="sub">תשלום אחד, לכל החיים</p>
    <div class="hr"></div>
    {GET}
    <p class="need">צריך מנוי Claude בתשלום</p>
    <p class="need">הגרסה לMac חדשה ואולי תהיה בה תקלה. משהו לא עובד? כתבו לי ואטפל בזה: <a class="ltr" style="text-decoration:underline" href="mailto:coedit@getcoedit.com">coedit@getcoedit.com</a></p>
  </section>
  <form id="pay" class="card" novalidate>
    {OFF}
    <div class="row"><span>סה״כ <span class="sub">כולל מע״מ</span></span><b class="big" data-total>₪250</b></div>
    {LEFT}
    <div class="hr"></div>
    <label class="f" for="pay-email">מייל <span>לשם נשלחים ההורדה והחשבונית</span></label>
    <input class="ltr" id="pay-email" name="email" type="email" autocomplete="email" inputmode="email" spellcheck="false" placeholder="you@example.com">
    <div class="nr" data-reminder hidden><span>אם לא תסיימו לקנות, נשלח לכם תזכורות והצעה במייל.</span> <label><input name="noremind" type="checkbox">בלי תזכורת</label></div>
    <label class="f" for="pay-name">שם לחשבונית <span>(לא חובה)</span></label>
    <input id="pay-name" name="name" type="text" autocomplete="name" maxlength="80">
    <button class="lk" type="button" id="cp-open">יש לכם קוד הנחה?</button>
    <div id="cp" class="cp" hidden><input class="ltr" name="coupon" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="32" aria-label="קוד הנחה"><button type="button" id="cp-go">הפעלה</button></div>
    <label class="tm"><input name="terms" type="checkbox"><span>קראתי ואני מסכים/ה ל<a href="/terms/#he-26" target="_blank">תנאי הרכישה</a>, ל<a href="/terms/" target="_blank">תנאי השימוש</a> ול<a href="/privacy/" target="_blank">מדיניות הפרטיות</a></span></label>
    <p class="msg" role="status"></p>
    <button class="go full" id="pay-go" type="submit">לתשלום מאובטח · ₪250</button>
    <p class="note">משלמים בדף המאובטח של Invoice4U. פרטי הכרטיס לא מגיעים אלינו. חשבונית מס קבלה נשלחת במייל.</p>
  </form>
</div>'''
cancel = '''<div style="max-width:560px;margin:0 auto">
  <h1>ביטול עסקה</h1>
  <section class="card">
    <p>רוצים לבטל קנייה של COEDIT? כתבו מהמייל שאיתו קניתם, עם השם ותאריך הקנייה.</p>
    <a class="go full" href="mailto:coedit@getcoedit.com?subject=%D7%91%D7%99%D7%98%D7%95%D7%9C%20%D7%A2%D7%A1%D7%A7%D7%94">לשליחת הודעת ביטול</a>
    <p class="need">הכפתור לא פותח מייל? הכתובת היא <a class="ltr" style="text-decoration:underline" href="mailto:coedit@getcoedit.com">coedit@getcoedit.com</a></p>
  </section>
  <p class="note" style="margin-top:18px">יש לכם מנוי של הפלאגין? אפשר לבטל אותו לבד ב<a href="/store.dc.html#login">חשבון שלכם</a>, עם המפתח. תנאי הביטול נמצאים ב<a href="/terms/#he-26">תנאי השימוש</a>.</p>
</div>'''

BUY = '<a class="go" href="/cart/" data-cart="{0}">לרכישה עכשיו</a>'
def heads(ns): return ''.join(f'<i style="background-image:url(/assets/reviews/review-{n}-avatar.webp)"></i>' for n in ns)
home = f'''<header class="hero" id="top"><div class="ghost" aria-hidden="true">COEDIT</div><div class="in">
  <div class="tx">
    <a class="faces" href="#reviews"><span aria-hidden="true">{heads((1, 2, 3))}</span><span>עורכים ממליצים על הפלאגין של COEDIT</span></a>
    <h1>לClaude יש עורך וידאו חדש</h1>
    <p class="what">חומר גלם נכנס, סרטון ערוך יוצא. בלי שתיקות, בלי טייקים גרועים ועם כתוביות בעברית.</p>
    <div class="cta" id="hero-cta">{BUY.format('hero')}</div>
    <p class="req">צריך מחשב Windows או Mac ומנוי Claude בתשלום.</p>
  </div>
  <!-- The demo is a 1:15 film inside the CoEdit window, with clients who agreed to the site only (never ads, emails or social previews): a picture and one play button, no sections. The film loads only after the tap. -->
  <div class="stage" id="demo"><video id="demo-v" playsinline preload="none" poster="/assets/new/demo.jpg" data-src="/assets/new/demo.mp4" data-small="/assets/new/demo-small.mp4" aria-label="הדגמה של COEDIT, מחומר גלם ועד סרטון מוכן"></video><button class="demo-play" id="demo-go" type="button" aria-label="הפעלת סרטון ההדגמה"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.1v13.8a.9.9 0 0 0 1.4.75l10.4-6.9a.9.9 0 0 0 0-1.5L9.4 4.35A.9.9 0 0 0 8 5.1z" fill="currentColor"/></svg></button></div>
</div></header>

<section id="reviews" aria-labelledby="rev-h">
  <div class="hd"><h2 id="rev-h">מה עורכים אומרים <em>על הפלאגין של COEDIT</em></h2></div>
  <div class="mq"><ul>{''.join(review(r, k) for k in range(4) for r in REVIEWS)}</ul></div>
  <div class="write"><a href="mailto:coedit@getcoedit.com?subject=%D7%91%D7%99%D7%A7%D7%95%D7%A8%D7%AA%20%D7%A2%D7%9C%20COEDIT">עבדתם עם COEDIT? כתבו ביקורת</a></div>
</section>

<!-- The videos and what is written under each: skill-config.js videos. -->
<section class="s" id="gallery"><div class="wrap">
  <div class="hd"><h2>סרטונים <em>שנערכו עם COEDIT</em></h2></div>
  <div class="car" id="car" role="group" aria-roledescription="קרוסלה" aria-label="סרטונים שנערכו עם COEDIT"></div>
  <p class="cap" id="car-cap" aria-live="polite"></p>
  <div class="dots"><button type="button" id="car-next" aria-label="הסרטון הבא">›</button><div id="car-dots"></div><button type="button" id="car-prev" aria-label="הסרטון הקודם">‹</button></div>
</div></section>

<!-- A client (the couples reel, its last 14.76 s), clear only on the site, never in ads. -->
<section class="s" id="before-after" style="padding-top:0"><div class="wrap">
  <div class="hd"><h2>אותו סרטון, <em>לפני ואחרי</em></h2></div>
  <!-- One film holds both versions next to each other (720 wide each: the edit, then the original), so they can't drift apart. home.js draws them on the canvas, split at the handle. Without scripts the edit alone plays. -->
  <div class="ba" id="ba" style="--x:50%"><video id="ba-v" muted loop playsinline preload="none" data-src="/assets/new/before-after.mp4" data-from="7.16" poster="/assets/new/before-after.jpg" aria-label="אותו סרטון, לפני ואחרי"></video><canvas width="720" height="1280" aria-hidden="true"></canvas>
    <span class="tag was">לפני</span><span class="tag now">אחרי</span>
    <div class="cut" aria-hidden="true"><i><svg viewBox="0 0 24 24"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/></svg></i></div>
    <input type="range" id="ba-r" min="0" max="100" value="50" step="1" dir="ltr" aria-label="גוררים כדי לראות לפני ואחרי" aria-valuetext="חצי לפני, חצי אחרי">
    <button class="snd" type="button" data-sound="ba-v">{SOUND}<span>הפעלת סאונד</span></button></div>
</div></section>

<section class="s" id="pricing"><div class="wrap">
  <div class="hd"><h2>משלמים פעם אחת. COEDIT שלכם <span>לכל החיים</span></h2><p>בלי מנוי לCOEDIT.</p></div>
  <div class="card rec price">
    <h3 class="nm" dir="ltr">COEDIT</h3>
    <div class="amt"><s data-sale="was"></s><b data-total>₪250</b><i data-sale="pct" style="font-style:normal"></i><s data-price data-was hidden>₪250</s><span>תשלום אחד</span></div>
    {LEFT}
    <a class="go full" href="/cart/" data-cart="pricing">לרכישת COEDIT</a>
    {GET}
  </div>
  <div class="sure"><span><i>{TICK}</i>הקישור להורדה ומדריך ההתקנה נשלחים במייל</span></div>
  <p class="note under">המחיר כולל מע"מ · <a href="/terms/#he-26">תנאי השימוש</a></p>
</div></section>

<section class="s" id="how"><div class="wrap">
  <div class="hd"><h2>איך זה עובד</h2></div>
  <ol class="st"><li><h3>פותחים את COEDIT</h3><p>בוחרים את הסרטון שצילמתם וכותבים לClaude מה אתם רוצים.</p></li><li><h3>בודקים מה יצא</h3><p>רואים מה נחתך ומה נכתב, ואם משהו לא מתאים כותבים לClaude והוא מתקן.</p></li><li><h3>מייצאים</h3><p>הסרטון נשמר במחשב שלכם ואפשר להעלות אותו.</p></li></ol>
  <div class="cta mid">{BUY.format('steps')}</div>
</div></section>

<section class="s" id="faq"><div class="wrap"><div class="hd" style="margin-bottom:30px"><h2>שאלות נפוצות</h2></div>
  <div class="faq">{''.join(f'<details{" open" if not i else ""}><summary>{html.escape(q, False)}</summary><p>{html.escape(a, False)}</p></details>' for i, (q, a) in enumerate(FAQ))}</div>
</div></section>'''

# Ploni pulls a comma or a full stop under a final letter: a little room between them keeps it readable.
home = re.sub(r'<h([123])\b.*?</h\1>', lambda m: re.sub('([םןךףץ])([,.])', '\\1<span style="margin-inline-start:.09em">\\2</span>', m[0]), home, flags=re.S)
ld = lambda d: '<script type="application/ld+json">' + d + '</script>'
faq_ld = json.dumps({'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
    {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in FAQ]}, ensure_ascii=False, separators=(',', ':'))
index = f'''<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#121212">
<!-- Written by tools/build-pages.py; change it there. -->
{HOME_HEAD}
{ld(faq_ld)}
{ld(GRAPH)}
{FONTS}
<link rel="stylesheet" href="/skill/home.css">
<script src="/site-config.js"></script>
{SCRIPTS}
<script src="/site-motion.js" data-reveal="off"></script>
</head>
<body>
{SALE}
{BAR}
{nav(f'''<a href="#pricing">מחירים</a><a class="buy" href="/cart/" data-cart="nav">לרכישה</a>''')}
<main>
{home}
</main>
{footer(' class="home"')}
<div class="sticky" id="sticky"><div><b data-total>₪250</b> <s data-sale="was"></s><span>פעם אחת, לכל החיים</span></div><a class="go" href="/cart/" data-cart="sticky">לרכישה עכשיו</a></div>
<script src="/skill/shop.js"></script>
<script src="/skill/home.js"></script>
<script src="/skill/welcome.js"></script>
</body>
</html>
'''
# The old address of the payment form (older links, the browser's back button).
checkout = '''<!doctype html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width, initial-scale=1"><title>הסל שלכם | COEDIT</title>
<!-- Written by tools/build-pages.py; change it there. -->
<script>location.replace('/cart/' + location.search);</script></head><body style="background:#121212"><p><a style="color:#fff" href="/cart/">לסל</a></p></body></html>
'''
back = '<a href="/">חזרה לאתר</a>'
# The contact page keeps its old address: links from the store, the emails and Google point to it. Its #terms and #privacy forward.
contact = '''<script>if (/^#(terms|privacy)$/.test(location.hash)) location.replace('/' + location.hash.slice(1) + '/');</script>
<div id="contact" style="max-width:560px;margin:0 auto">
  <h1>צור קשר</h1>
  <section class="card">
    <p>יש שאלה על COEDIT? כתבו לי במייל. קניתם ומשהו לא עובד? כתבו מהמייל שאיתו קניתם ושלחו גם צילום מסך.</p>
    <a class="go full" href="mailto:coedit@getcoedit.com">לכתיבת מייל</a>
    <p class="need">הכתובת היא <a class="ltr" style="text-decoration:underline" href="mailto:coedit@getcoedit.com">coedit@getcoedit.com</a></p>
  </section>
  <p class="note" style="margin-top:18px">מחפשים איך מתקינים? <a href="/install/claude/">המדריך כאן</a>. לא מוצאים את המפתח של הפלאגין? כתבו מהמייל שאיתו קניתם.</p>
</div>'''
info = page('צור קשר', contact, back).replace('<meta name="robots" content="noindex">\n', '<meta name="description" content="צרו קשר עם COEDIT, עריכת סרטונים עם Claude: חיתוך שתיקות וטייקים וכתוביות בעברית.">\n<link rel="canonical" href="https://getcoedit.com/info.dc.html">\n<meta property="og:title" content="צור קשר · COEDIT"><meta property="og:image" content="https://getcoedit.com/assets/og/coedit-claude-og.jpg">\n')
(ROOT / 'info.dc.html').write_text(info, encoding='utf-8', newline='\n')
for name, text in (('.', index), ('cancel', page('ביטול עסקה', cancel, back)), ('cart', page('הסל שלכם', cart, back, CODE, SALE + '\n')), ('checkout', checkout)):
    (ROOT / name).mkdir(exist_ok=True)
    (ROOT / name / 'index.html').write_text(text, encoding='utf-8', newline='\n')
