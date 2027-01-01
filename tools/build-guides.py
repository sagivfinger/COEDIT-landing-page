# Writes the three search pages (Hebrew captions in Premiere Pro, After Effects, DaVinci Resolve).
#   py -3 tools/build-guides.py        then commit the three folders.
# One template, three sets of words: change the words in PAGES, not the generated files.
import io, json, os, html
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PR = '<span class="lg">Pr</span>'; AE = '<span class="lg">Ae</span>'; DV = '<img class="lgi" src="/assets/davinci-resolve.png" alt="">'
# The new COEDIT works in its own window with Claude, not inside these programs. The pages keep their addresses
# (Google knows them) and say so plainly.
def words(app, he, bare):
    return dict(app=app, he=he, trial='/cart/', prices='/#pricing',
      title=f'כתוביות בעברית בלי לפתוח את {bare} | COEDIT',
      desc=f'מוסיפים כתוביות בעברית לסרטון לפני שפותחים את {app}: COEDIT עובד עם Claude במחשב שלכם, מתמלל את הסרטון ומוחק שתיקות וטייקים גרועים. ₪250 פעם אחת.',
      h1=f'כתוביות בעברית, בלי לפתוח את {bare}',
      lead=f'COEDIT מתמלל את הסרטון ושם עליו כתוביות בעברית, מימין לשמאל. הוא עובד עם Claude במחשב שלכם. רוצים להמשיך ב<bdi>{app}</bdi>? פותחים שם את הסרטון המוכן.',
      steps=[('פותחים את COEDIT','הוא נפתח בחלון משלו. קובץ הווידאו נשאר במחשב שלכם.'),
             ('בוחרים סרטון וכותבים מה רוצים','כותבים לClaude מה אתם רוצים. COEDIT מוחק את השתיקות והטייקים הגרועים ומכין את הכתוביות.'),
             ('בודקים ומייצאים','עוברים על הכתוביות, ואם יש מילה לא נכונה מבקשים מClaude לתקן. אחר כך מייצאים.')],
      faq=[('COEDIT באמת מתמלל עברית?','כן. בניתי את COEDIT קודם כל לעברית, והכתוביות נכתבות מימין לשמאל.'),
           ('אפשר לתקן מילה לפני שמייצאים?','כן. רואים את הכתוביות על הסרטון, מבקשים מClaude לתקן ואז מייצאים.'),
           (f'זה פלאגין ל{app}?',f'לא. COEDIT החדש נפתח בחלון משלו ולא צריך את {app}. מי שכבר יש לו את הפלאגין של COEDIT ממשיך לעבוד עם אותו מפתח.'),
           ('מה צריך כדי שזה יעבוד?','מחשב Windows או Mac ומנוי Claude בתשלום שכולל את Claude Code.')])
PAGES = [
 dict(slug='hebrew-captions-premiere-pro', logo=PR, **words('Premiere Pro', 'בלי פרימייר', 'פרימייר')),
 dict(slug='hebrew-captions-after-effects', logo=AE, **words('After Effects', 'בלי אפטר אפקטס', 'אפטר אפקטס')),
 dict(slug='hebrew-captions-davinci-resolve', logo=DV, **words('DaVinci Resolve', "בלי דווינצ'י", "דווינצ'י")),
]
CSS = """:root{--bg:#121212;--card:#1a1a1a;--line:#2a2a2a;--red:#e2504a;--text:#ececec;--muted:#b4b4b4;--dim:#949494}
html,body{margin:0;background:var(--bg);color:var(--text);font-family:Assistant,'Segoe UI',Arial,sans-serif;-webkit-font-smoothing:antialiased}
*{box-sizing:border-box}a{color:#ff6b64}
main{max-width:760px;margin:0 auto;padding:36px 18px 70px;display:flex;flex-direction:column;gap:30px}
.top{display:flex;align-items:center;justify-content:space-between;gap:12px}.logo{height:26px;width:auto;display:block}
.top a.p{color:#ddd;font-weight:700;text-decoration:none;font-size:15px;padding:10px 4px}
.eye{font-size:14px;letter-spacing:.2em;color:#ee6a64;display:flex;align-items:center;gap:8px}
.lg{width:24px;height:24px;border-radius:5px;background:#00005b;border:1.5px solid #9999ff;color:#9999ff;font-size:14px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;letter-spacing:0}.lgi{width:24px;height:24px;border-radius:22%}
h1{margin:0;font-size:clamp(32px,6vw,52px);line-height:1.12}h2{margin:0 0 4px;font-size:clamp(24px,4vw,32px);line-height:1.2}
.lead{margin:0;font-size:19px;line-height:1.7;color:var(--muted)}
.btn{display:inline-block;background:linear-gradient(180deg,#e2504a,#c42e2a);color:#fff;font-weight:800;font-size:18px;text-decoration:none;padding:16px 34px;border-radius:9px;box-shadow:0 0 30px rgba(220,60,55,.4)}
.note{font-size:14px;color:var(--dim);margin:10px 0 0}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:6px 22px 22px}
.step{display:flex;gap:14px;align-items:flex-start;padding-top:18px}.num{flex:none;width:34px;height:34px;border-radius:50%;background:#2a1716;border:1px solid #8a2c28;color:#ff6b64;font-weight:800;display:flex;align-items:center;justify-content:center}
.step b{display:block;font-size:18px;color:#fff;line-height:34px}.step p{margin:2px 0 0;font-size:16px;line-height:1.75;color:var(--muted)}
ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:10px}li{font-size:17px;line-height:1.6;color:#ddd;padding-inline-start:26px;position:relative}li:before{content:"";position:absolute;inset-inline-start:0;top:.55em;width:10px;height:10px;border-radius:50%;background:var(--red)}
.q{border-top:1px solid var(--line);padding:16px 0}.q b{display:block;font-size:17px;color:#fff}.q p{margin:6px 0 0;font-size:16px;line-height:1.7;color:var(--muted)}
.more{display:flex;flex-wrap:wrap;gap:10px 22px;font-size:15px}.more a{padding:10px 0}
footer{border-top:1px solid #222;padding-top:22px;display:flex;flex-wrap:wrap;gap:6px 20px;font-size:14px}footer a{color:#999;padding:10px 0;text-decoration:none}"""
def page(p):
    others = [o for o in PAGES if o is not p]
    faq_ld = {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in p['faq']]}
    url = 'https://getcoedit.com/%s/' % p['slug']; e = html.escape
    return f"""<!doctype html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(p['title'])}</title>
<meta name="description" content="{e(p['desc'])}">
<link rel="canonical" href="{url}">
<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
<meta property="og:type" content="article"><meta property="og:site_name" content="COEDIT"><meta property="og:locale" content="he_IL">
<meta property="og:url" content="{url}"><meta property="og:title" content="{e(p['title'])}"><meta property="og:description" content="{e(p['desc'])}">
<meta property="og:image" content="https://getcoedit.com/assets/og/coedit-claude-og.jpg"><meta name="twitter:card" content="summary_large_image">
<!-- Generated by tools/build-guides.py: change the words there, not here. -->
<script type="application/ld+json">{json.dumps(faq_ld, ensure_ascii=False)}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Assistant:wght@400;600;700;800&display=swap" rel="stylesheet">
<style>
{CSS}
</style>
<link rel="stylesheet" href="/site-fonts.css">
</head>
<body>
<script src="/skill/skill-config.js"></script><script src="/skill/sale.js"></script>
<main>
  <div class="top"><a href="/" aria-label="COEDIT"><img class="logo" src="/assets/logo.png" alt="COEDIT"></a><a class="p" href="{p['prices']}">מחירים</a></div>
  <div style="display:flex;flex-direction:column;gap:16px">
    <span class="eye">{p['logo']}COEDIT עם <bdi>Claude</bdi></span>
    <h1>{e(p['h1'])}</h1>
    <p class="lead">{p['lead']}</p>
    <div><a class="btn" href="{p['trial']}">לרכישה עכשיו</a><p class="note"><s data-sale="was" style="display:block;width:fit-content"></s><b data-price>₪250</b> פעם אחת, כולל מע"מ.</p></div>
  </div>
  <section>
    <h2>איך מוסיפים כתוביות בעברית {e(p['he'])}</h2>
    <div class="card">
{''.join(f'      <div class="step"><span class="num">{i+1}</span><div><b>{e(t)}</b><p>{e(d)}</p></div></div>' + chr(10) for i,(t,d) in enumerate(p['steps']))}    </div>
  </section>
  <section>
    <h2>מה מקבלים</h2>
    <ul>
      <li>תמלול בעברית במחשב שלכם</li>
      <li>כתוביות מימין לשמאל, לפי הקצב של הדיבור</li>
      <li>סרטון מוכן להעלאה</li>
      <li>סרטון בלי השתיקות והטייקים הגרועים</li>
    </ul>
  </section>
  <section>
    <h2>שאלות נפוצות</h2>
{''.join(f'    <div class="q"><b>{e(q)}</b><p>{e(a)}</p></div>' + chr(10) for q,a in p['faq'])}  </section>
  <div><a class="btn" href="{p['trial']}">לרכישה עכשיו</a></div>
  <div class="more">{''.join(f'<a href="/{o["slug"]}/">{e(o["h1"])}</a>' for o in others)}<a href="/">לעמוד הראשי של COEDIT</a></div>
  <footer><a href="/terms/">תנאי שימוש</a><a href="/privacy/">מדיניות פרטיות</a><a href="/info.dc.html#contact">צור קשר</a></footer>
</main>
</body>
</html>
"""
for p in PAGES:
    d = os.path.join(ROOT, p['slug']); os.makedirs(d, exist_ok=True)
    io.open(os.path.join(d, 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(p)); print('wrote', p['slug'])
