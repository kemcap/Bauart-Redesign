import re,base64,sys,os,json,html
import markdown
from PIL import Image
ORIG,OUT,CONTENT=sys.argv[1:4]
os.makedirs(OUT+'/img/blog',exist_ok=True);os.makedirs(OUT+'/css',exist_ok=True)
s=open(ORIG).read()
esc=html.escape

# 1) CSS verbatim
css=''.join(re.findall(r'<style>(.*?)</style>',s,re.S))
# 2) Assets as files
am=re.search(r'const assets=(\{.*?\}), services=',s,re.S)
assets=json.loads(am.group(1))
ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}
for k,v in assets.items():
    mt,data=re.match(r'data:([^;]+);base64,(.*)',v,re.S).groups()
    open(f'{OUT}/img/{k}.{ext[mt]}','wb').write(base64.b64decode(data))
    assets[k]=f'img/{k}.{ext[mt]}'
fl=re.search(r'<img alt="BAUART – Bauen auf moderne Art" class="footer-logo" height="382" src="(data:[^"]+)"',s).group(1)
mt,data=re.match(r'data:([^;]+);base64,(.*)',fl,re.S).groups()
open(f'{OUT}/img/footer-logo.{ext[mt]}','wb').write(base64.b64decode(data))
FOOTLOGO=f'img/footer-logo.{ext[mt]}'

NAV=[('Leistungen','index.html#d1-leistungen','leistung'),('Über uns','ueber-uns.html','ueber'),('Einblicke','index.html#d1-einblicke','einblicke'),('Ratgeber','blog.html','blog'),('Kontakt','kontakt.html','kontakt')]
def nav(cur):
    items=''.join(f'<a data-index="{i+1:02d}" href="{h}"{" aria-current=\"page\"" if k==cur else ""}>{n}</a>' for i,(n,h,k) in enumerate(NAV))
    return f'<div class="nav-rail"><header class="head"><a aria-label="Startseite" href="index.html"><img alt="BAUART" class="logo" src="{assets["logo"]}" decoding="async"/></a><button aria-expanded="false" class="menu"><span>Menü</span><span aria-hidden="true" class="menu-icon"><i></i><i></i></span></button><nav aria-label="Hauptnavigation">{items}</nav><a class="btn" href="kontakt.html">Projekt anfragen<span aria-hidden="true">↗</span></a></header></div>'

# closing screen (Kontakt + Footer) verbatim, Bild als Datei
cs0=s.index('<div class="closing-screen">');cs1=s.index('</footer>',cs0)+9+6  # incl </div>
closing=s[cs0:cs1].replace(fl,FOOTLOGO)
assert closing.endswith('</div>'),closing[-20:]
closing=closing.replace('href="https://www.bauart-nrw.de/datenschutzerklaerung/" rel="noopener" target="_blank"','href="datenschutz.html"')
closing=closing.replace('<span class="footer-demo">Website-Entwurf zur Abstimmung</span>','<span class="footer-demo"><a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a> · Website-Entwurf zur Abstimmung</span>')

SUBCSS=r'''
/* Unterseiten-Vorlagen: nur Bausteine und Werte aus der Startseite (Variante C) */
.design .hero.page-hero{height:auto;min-height:clamp(420px,62vh,640px);max-height:none;align-items:end;justify-content:flex-start;text-align:left;padding:150px 7% 6%}
.design .page-hero .hero-copy{max-width:900px;text-align:left;margin:0}
.c .page-hero h1{font-size:clamp(44px,6.4cqw,100px)}
.page-hero p{margin-inline:0!important}
.crumbs{font-size:11px;letter-spacing:.14em;text-transform:uppercase;margin-bottom:18px;color:#e9e3d6}
.crumbs a{text-decoration:underline;text-underline-offset:4px}
.c .serif{font-family:Georgia,serif;font-weight:400}
.steps{border-top:1px solid var(--line);counter-reset:s}
.step{display:grid;grid-template-columns:70px minmax(0,1fr) minmax(0,1.3fr);gap:24px;padding:26px 0;border-bottom:1px solid var(--line);align-items:start}
.step .index{padding-top:8px}
.step h3{font-family:Georgia,serif;font-weight:400;font-size:clamp(21px,2.3cqw,32px);line-height:1.12;letter-spacing:-.02em}
.step p{color:var(--muted);font-size:15px}
.prose{max-width:68ch}
.prose p,.prose li{color:var(--muted)}
.prose p+p{margin-top:14px}
.prose ol,.prose ul{padding-left:1.2em;margin:16px 0;display:grid;gap:8px}
.chips{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;margin-top:30px}
.chip{background:#faf7f1;padding:16px;border-top:6px solid var(--sw)}
.chip b{display:block;font-family:Georgia,serif;font-weight:400;font-size:22px}
.chip span{font-size:13px;color:var(--muted)}
.cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px 22px}
.card{display:block;text-decoration:none;color:inherit}
.card figure{margin:0;aspect-ratio:1.45;overflow:hidden}
.card img{transition:transform .45s ease}
.card:hover img{transform:scale(1.035)}
.card .svc-copy h3{font-family:Georgia,serif;font-weight:400;font-size:clamp(20px,1.9cqw,27px)}
.card time,.meta{font-size:12px;color:var(--muted);letter-spacing:.04em}
.filters{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:34px}
.filters button{border:1px solid var(--line);background:transparent;color:inherit;padding:10px 14px;font-size:13px;min-height:44px}
.filters button[aria-pressed=true]{background:#465b48;border-color:#465b48;color:#fff}
.article-wrap{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:7%;align-items:start}
.article{max-width:70ch}
.article h2{font-family:Georgia,serif;font-weight:400;font-size:clamp(28px,3cqw,44px);line-height:1.08;letter-spacing:-.03em;margin:52px 0 16px}
.article h3{font-family:Georgia,serif;font-weight:400;font-size:24px;margin:34px 0 10px}
.article p,.article li{color:#4a5248;font-size:17px;line-height:1.7}
.article p+p{margin-top:16px}
.article ul,.article ol{padding-left:1.2em;display:grid;gap:8px;margin:16px 0}
.article img{height:auto;margin:32px 0}
.article a{text-decoration:underline;text-underline-offset:4px}
.article table{border-collapse:collapse;width:100%;margin:24px 0;font-size:15px}
.article th,.article td{border-bottom:1px solid var(--line);padding:10px 8px;text-align:left;vertical-align:top}
.article .glance{background:#e6e0d5;padding:26px 30px;margin:30px 0}
.article .glance h2{margin-top:0;font-size:28px}
.aside{position:sticky;top:110px;display:grid;gap:22px}
.aside-box{background:#faf7f1;padding:24px}
.aside-box h3{font-family:Georgia,serif;font-weight:400;font-size:24px;margin-bottom:10px}
.aside-box p{font-size:14px;color:var(--muted)}
.aside-box .btn{margin-top:18px}
.tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
.tags span{border:1px solid var(--line);padding:5px 9px;font-size:12px}
.legal{max-width:78ch}
.legal h2{font-family:Georgia,serif;font-weight:400;font-size:clamp(24px,2.4cqw,34px);margin:44px 0 12px;letter-spacing:-.02em}
.legal h3,.legal h4{font-size:16px;margin:22px 0 6px}
.legal p,.legal li{color:#4a5248}
.legal p+p{margin-top:10px}
.notice{background:#fff2d4;color:#343b31;padding:16px 20px;font-size:14px;margin-bottom:30px;border-left:4px solid #465b48}
.contact-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}
.contact-cards>div{background:#faf7f1;padding:28px}
.contact-cards strong{display:block;font-family:Georgia,serif;font-weight:400;font-size:clamp(22px,2.2cqw,30px);margin:6px 0 10px}
.contact-cards a{text-decoration:underline;text-underline-offset:4px;font-size:14px}
.about-copy ul{padding-left:1.1em;color:var(--muted);display:grid;gap:6px;margin-top:16px}
.svc-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 5%;border-top:1px solid var(--line)}
.svc-list div{padding:22px 0;border-bottom:1px solid var(--line)}
.svc-list h3{font-family:Georgia,serif;font-weight:400;font-size:clamp(21px,2.2cqw,30px);margin:6px 0 8px}
.svc-list p{color:var(--muted);font-size:14px}
.tpl-list{display:grid;gap:0;border-top:1px solid var(--line)}
@container(max-width:850px){.step{grid-template-columns:44px minmax(0,1fr)}.step p{grid-column:2}.chips{grid-template-columns:repeat(3,minmax(0,1fr))}.cards{grid-template-columns:repeat(2,minmax(0,1fr))}.article-wrap{grid-template-columns:1fr}.aside{position:static}.contact-cards{grid-template-columns:1fr}}
@container(max-width:600px){.design .hero.page-hero{min-height:440px;padding:120px 6% 10%}.c .page-hero h1{font-size:42px}.chips{grid-template-columns:repeat(2,minmax(0,1fr))}.cards,.svc-list{grid-template-columns:1fr}.article p,.article li{font-size:16px}}
'''
open(OUT+'/css/site.css','w').write(css+SUBCSS)

SUBJS=r'''(()=>{const d=document.querySelector('.design'),rail=d.querySelector('.nav-rail'),nav=rail.querySelector('nav'),menu=rail.querySelector('.menu');
menu.onclick=()=>menu.setAttribute('aria-expanded',String(nav.classList.toggle('open')));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.focus()}});
document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!rail.contains(e.target)){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}});
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;let lastY=scrollY,up=0,down=0;
addEventListener('scroll',()=>{const y=scrollY,dl=y-lastY;lastY=y;if(y<20){up=down=0;rail.classList.remove('nav-away')}else if(dl>0){down+=dl;up=0;if(down>=8&&!rail.contains(document.activeElement)){rail.classList.add('nav-away');nav.classList.remove('open')}}else{up-=dl;down=0;if(up>=50)rail.classList.remove('nav-away')}},{passive:true});
if(!reduce){d.classList.add('motion-ready');const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('waiting');io.unobserve(e.target)}}),{threshold:.06});d.querySelectorAll('[data-reveal]').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight+10)el.classList.add('waiting');io.observe(el)})}
const f=d.querySelector('.closing-screen form');if(f)f.onsubmit=e=>{e.preventDefault();f.querySelector('.form-status').textContent='Demo: Eingaben vollständig. Es wurde nichts versendet.'};
const fl=d.querySelector('.filters');if(fl){const bs=[...fl.querySelectorAll('button')],cs=[...d.querySelectorAll('[data-cats]')];bs.forEach(b=>b.onclick=()=>{bs.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));const c=b.dataset.cat;cs.forEach(k=>k.hidden=!!c&&!k.dataset.cats.split('|').includes(c))})}
})();'''

def page(fname,cur,title,desc,hero_img,kicker_html,h1,lead,body,hero_alt=''):
    doc=f'''<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"/><meta content="width=device-width,initial-scale=1" name="viewport"/><meta content="noindex,nofollow,noarchive" name="robots"/><title>{esc(title)}</title><meta name="claude:search" content="Unterseiten-Vorlage einer Handwerker-Website in warmem Beige und Grün mit Serifenschrift: {esc(desc)}"/><meta name="description" content="{esc(desc)}"/><link rel="stylesheet" href="css/site.css"/></head><body><main class="stage"><article class="design c warm-flow" data-design="1">{nav(cur)}
<div class="hero hero-c page-hero"><div class="hero-image"><img alt="{esc(hero_alt)}" src="{hero_img}" decoding="async"/></div><div class="hero-copy"><div class="crumbs">{kicker_html}</div><h1>{h1}</h1>{f"<p>{lead}</p>" if lead else ""}</div></div>
{body}
{closing}</article></main><script>{SUBJS}</script></body></html>'''
    open(f'{OUT}/{fname}','w').write(doc)

def fm(path):
    t=open(path).read();m=re.match(r'---\n(.*?)\n---\n(.*)',t,re.S);meta={}
    for line in m.group(1).splitlines():
        k,_,v=line.partition(': ');
        try: meta[k]=json.loads(v)
        except Exception: meta[k]=v.strip('"')
    return meta,m.group(2)
B=CONTENT+'/bilder/'
def localimg(url,w=1000,name=None):
    rel=url.split('/wp-content/uploads/')[1]
    src=B+rel
    if not os.path.exists(src):
        alt=re.sub(r'-\d+x\d+(\.\w+)$',r'\1',src)
        src=alt if os.path.exists(alt) else src
    im=Image.open(src).convert('RGB')
    if im.width>w: im=im.resize((w,round(im.height*w/im.width)))
    name=name or re.sub(r'[^a-z0-9-]','-',os.path.splitext(os.path.basename(rel))[0].lower())[:70]
    name=re.sub(r'[^a-z0-9-]','-',name.lower())
    out=f'img/blog/{name}.webp';im.save(f'{OUT}/{out}',quality=76);return out,im.size
MON=['Jan.','Feb.','März','Apr.','Mai','Juni','Juli','Aug.','Sep.','Okt.','Nov.','Dez.']
def dat(d): y,m,dd=d[:10].split('-');return f'{int(dd)}. {MON[int(m)-1]} {y}'

posts=[]
for f in sorted(os.listdir(CONTENT+'/beitraege')):
    meta,body=fm(CONTENT+'/beitraege/'+f)
    cats=meta.get('kategorien') or []
    cats=[c.strip() for x in cats for c in x.split(',')]
    posts.append((meta,body,cats))
posts.sort(key=lambda p:p[0]['datum'],reverse=True)

def card(meta,cats,href,img,i=None):
    lead=re.sub(r'^Lesezeit:.*?Stand: \w+ \d{4}\s*','',meta.get('auszug','')).replace('[…]','…')
    lead=lead[:150].rsplit(' ',1)[0]+' …' if len(lead)>150 else lead
    return f'<a class="card svc" data-reveal="" data-cats="{esc("|".join(cats))}" href="{href}"><figure><img alt="{esc(meta.get("beitragsbild_alt") or "")}" src="{img}" loading="lazy" decoding="async"/></figure><div class="svc-copy"><time datetime="{meta["datum"][:10]}">{dat(meta["datum"])} · {esc(", ".join(cats[:2]))}</time><h3>{esc(meta["titel"])}</h3><p>{esc(lead)}</p><span class="arrow">↗</span></div></a>'

EXAMPLE='spachtelarbeiten-q1-bis-q4-einfach-erklaert'
thumbs={}
for meta,body,cats in posts:
    thumbs[meta['slug']]=localimg(meta['beitragsbild'],800,meta['slug'][:60])[0]
def href(meta): return 'blog-artikel.html' if meta['slug']==EXAMPLE else 'blog-artikel.html#vorlage'

# ---------- Blog-Übersicht
allcats=[]
for _,_,c in posts:
    for x in c:
        if x.lower() not in [a.lower() for a in allcats] and x.lower()!='kosten kernsanierung': allcats.append(x)
filters='<div class="filters" role="group" aria-label="Themen filtern"><button type="button" aria-pressed="true" data-cat="">Alle Themen</button>'+''.join(f'<button type="button" aria-pressed="false" data-cat="{esc(c)}">{esc(c)}</button>' for c in allcats)+'</div>'
cards=''.join(card(m,c,href(m),thumbs[m['slug']]) for m,_,c in posts)
page('blog.html','blog','Ratgeber | BAUART','Blog-Übersicht mit Themenfilter und Beitragskarten.',assets['plaster'],'<a href="index.html">Startseite</a> / Ratgeber','Der BAUART <em>Ratgeber.</em>','Nützliche Infos rund um Renovierung, Sanierung, Kosten und Förderung.',
 f'<section class="section"><div class="section-title" data-reveal=""><span class="kicker">{len(posts)} Beiträge</span><h2>Alle Beiträge.</h2></div>{filters}<div class="cards">{cards}</div></section>')

# ---------- Blogartikel
meta,body,cats=[p for p in posts if p[0]['slug']==EXAMPLE][0]
body=re.sub(r'^\s*# .*\n','',body,count=1)
body=re.sub(r'^\*Lesezeit:.*\n','',body,count=1,flags=re.M)
def imgrep(m):
    p,_=localimg(m.group(2),1000);return f'![{m.group(1)}]({p})'
body=re.sub(r'!\[([^\]]*)\]\((https://www\.bauart-nrw\.de/[^)]+)\)',imgrep,body)
h=markdown.markdown(body,extensions=['tables'])
h=re.sub(r'<h2>\s*</h2>','',h)
h=re.sub(r'(<h2>Das Wichtigste auf einen Blick</h2>\s*<ul>.*?</ul>)',r'<div class="glance">\1</div>',h,count=1,flags=re.S)
h=h.replace('<img ','<img loading="lazy" ')
rel=[p for p in posts if p[0]['slug']!=EXAMPLE and set(p[2])&set(cats)][:3]
relcards=''.join(card(m,c,href(m),thumbs[m['slug']]) for m,_,c in rel)
lesezeit=re.search(r'Lesezeit: ca\. (\d+) Min',meta.get('auszug','')) 
tags=''.join(f'<span>{esc(t)}</span>' for t in meta.get('tags',[]))
art=f'''<section class="section" id="vorlage"><div class="article-wrap"><div class="article" data-reveal=""><p class="meta">{dat(meta["datum"])} · Lesezeit ca. {lesezeit.group(1) if lesezeit else "–"} Min. · {esc(", ".join(cats))}</p>{h}<div class="tags">{tags}</div></div><aside class="aside" data-reveal=""><div class="aside-box"><span class="kicker">Passende Leistung</span><h3>Malerarbeiten</h3><p>Beratung, Vorbereitung, Spachteln und Anstrich aus einer Hand.</p><a class="btn" href="leistung.html">Zur Leistung<span aria-hidden="true">↗</span></a></div><div class="aside-box"><span class="kicker">Fragen zum Thema?</span><h3>0 22 61 589 64 04</h3><p>info@bauart-nrw.de</p><a class="btn" href="kontakt.html">Projekt anfragen<span aria-hidden="true">↗</span></a></div></aside></div></section>
<section class="section services"><div class="section-title" data-reveal=""><span class="kicker">Weiterlesen</span><h2>Passende Beiträge.</h2></div><div class="cards">{relcards}</div></section>'''
page('blog-artikel.html','blog',meta['seo_title'],'Blogartikel mit Inhaltsbild, Infobox, Seitenleiste und passenden Beiträgen.',localimg('https://www.bauart-nrw.de/wp-content/uploads/2026/12/Spachtelarbeiten-im-Renovierungsraum.webp',1600,'artikel-hero')[0],f'<a href="index.html">Startseite</a> / <a href="blog.html">Ratgeber</a> / {esc(cats[0])}',esc(meta['titel']),'',art,meta.get('beitragsbild_alt',''))

# ---------- Leistungsseite (Malerarbeiten)
lm,lb=fm(CONTENT+'/seiten/anstrich-malerarbeiten.md')
steps=re.findall(r'#### (\d\d) - (.+?)\n\n(.*?)(?=\n####|\n!\[)',lb,re.S)
steps_html=''.join(f'<div class="step" data-reveal=""><span class="index">{i+1:02d}</span><h3>{esc(t)}</h3><div class="prose">{markdown.markdown(x.strip())}</div></div>' for i,(n,t,x) in enumerate(steps))
fw=re.search(r'## Das gilt es bei der Farbwahl zu beachten\n\n(.*?)\n#### Farbwirkung',lb,re.S).group(1)
fw=fw.replace('**','')
fwh=markdown.markdown(fw)
wk=re.search(r'## Farbem mit großer Wirkung\n\n\*\*(.*?)\*\*\n\n(.*?)\n\nEs ist jedoch(.*?)\n\n\[',lb,re.S)
intro_w,chips_raw,outro=wk.groups()
chips_raw=chips_raw.replace(' Grau:','\n\n**Grau**:')
SW={'Rot':'#b6402f','Orange':'#d9822b','Gelb':'#e3c34f','Grün':'#5f8a5a','Blau':'#2f5d8a','Lila':'#7a5a92','Pink':'#d98aa6','Schwarz':'#222','Weiß':'#f4f2ec','Grau':'#8d918b'}
chips=''.join(f'<div class="chip" style="--sw:{SW[n]}"><b>{n}</b><span>{esc(v.strip())}</span></div>' for n,v in re.findall(r'\*\*(\w+)\*\*: ([^\n]+)',chips_raw))
relsvc=[('Tapezierarbeiten','paper','Wandgestaltung für Wohn- und Geschäftsräume.'),('Innen- &amp; Außenputz','plaster','Glatte und strukturierte Oberflächen.'),('Fassadengestaltung','facade','Schutz und Gestaltung für Ihre Fassade.')]
relsvc_html=''.join(f'<article class="svc" data-reveal=""><a class="service-open" href="leistung.html"><img alt="" src="{assets[k]}" decoding="async" loading="lazy"/><div class="svc-copy"><span class="index">{i+1:02d}</span><h3>{n}</h3><p>{d}</p><span class="arrow">↗</span></div></a></article>' for i,(n,k,d) in enumerate(relsvc))
malerposts=[p for p in posts if {'Malerarbeiten','Maler'}&set(p[2])][:3]
mcards=''.join(card(m,c,href(m),thumbs[m['slug']]) for m,_,c in malerposts)
leist=f'''<div class="intro-c"><span>LEISTUNGEN · MALERARBEITEN</span><p>Mit einer neuen Farbgebung können Sie einen Raum völlig verändern.</p></div>
<section class="section"><div class="section-title" data-reveal=""><span class="kicker">01 / So wird's gemacht</span><h2>Der perfekte Anstrich.</h2></div><div class="steps">{steps_html}</div></section>
<section class="section about"><div class="about-pic" data-reveal=""><img alt="Malerarbeiten" src="{assets['paint']}" decoding="async" loading="lazy"/></div><div class="about-copy" data-reveal=""><span class="kicker">02 / Farbwahl</span><h2>Das gilt es bei der Farbwahl zu beachten.</h2><div class="prose">{fwh}</div><a class="btn" href="kontakt.html">Farbberatung anfragen<span aria-hidden="true">↗</span></a></div></section>
<section class="section"><div class="section-title" data-reveal=""><span class="kicker">03 / Farbwirkung</span><h2>Farben mit großer Wirkung.</h2><p>{esc(intro_w)}</p></div><div class="chips" data-reveal="">{chips}</div><p class="prose" style="margin-top:26px;color:var(--muted)">Es ist jedoch{esc(outro)}</p><p style="margin-top:18px"><a class="review-link" href="https://www.brillux.de/farbtoene-muster/farbtoene/" rel="noopener" target="_blank">Farben bei Brillux erkunden ↗</a></p></section>
<section class="section services"><div class="section-title" data-reveal=""><span class="kicker">04 / Weitere Leistungen</span><h2>Das könnte Sie auch interessieren.</h2></div><div class="service-grid three">{relsvc_html}</div></section>
<section class="section"><div class="section-title" data-reveal=""><span class="kicker">05 / Ratgeber</span><h2>Wissen rund ums Streichen.</h2></div><div class="cards">{mcards}</div></section>'''
page('leistung.html','leistung',lm['seo_title']+' | BAUART',lm['seo_description'],assets['paint'],'<a href="index.html">Startseite</a> / <a href="index.html#d1-leistungen">Leistungen</a> / Malerarbeiten','Anstrich&shy;arbeiten.','Professioneller Anstrich für Ihre Räume: von der Farbberatung über die Vorbereitung bis zur Endkontrolle.',leist,'Malerarbeiten')

# ---------- Über uns
um,ub=fm(CONTENT+'/seiten/ueber-uns.md')
para=re.findall(r'^Im Bereich .*|^Bei \*\*.*|^Wir sind auch .*|^Wenn Sie Ihren .*|^Eine wichtige .*|^Bei der \*\*.*|^Unsere Dienstleistungen im .*|^Schließlich .*',ub,re.M)
def svcname(p): m=re.search(r'\*\*(.+?)\*\*',p);return m.group(1)
svclist=''.join(f'<div data-reveal=""><span class="index">{i+1:02d}</span><h3>{esc(svcname(p).strip())}</h3><p>{markdown.markdown(p)[3:-4].replace("<strong>","").replace("</strong>","")}</p></div>' for i,p in enumerate(para))
intro=re.search(r'## Unser Handwerksbetrieb\n\n(.*?)\n\n!\[',ub,re.S).group(1)
bold=re.search(r'\*\*Unser Handwerksbetrieb bietet(.*?)\*\*',ub,re.S).group(1)
bold=re.sub(r'\[(.*?)\]\(.*?\)',r'<a href="blog.html">\1</a>',bold)
ueber=f'''<div class="intro-c"><span>BAUEN AUF MODERNE ART</span><p>Wir sind Profis, durch und durch.</p></div>
<section class="section about" id="d1-unternehmen"><div class="about-pic" data-reveal=""><img alt="" src="{assets['room']}" decoding="async"/></div><div class="about-copy" data-reveal=""><span class="kicker">01 / Erfahren und professionell</span><h2>Unser Handwerks&shy;betrieb.</h2><div class="prose">{markdown.markdown(intro)}</div><div class="facts"><div><b>2019</b><span>Gegründet</span></div></div><a class="btn" href="kontakt.html">Vorhaben besprechen<span aria-hidden="true">↗</span></a></div></section>
<section class="section"><div class="section-title" data-reveal=""><span class="kicker">02 / Was wir tun</span><h2>Eine breite Palette an Leistungen.</h2><p>Unser Handwerksbetrieb bietet{bold}</p></div><div class="svc-list">{svclist}</div></section>'''
page('ueber-uns.html','ueber','Über uns | BAUART',um['seo_description'],assets['wall'],'<a href="index.html">Startseite</a> / Über uns','Wer ist <em>BauArt?</em>','Seit 2019 begleiten wir Renovierungs- und Innenausbauprojekte in Gummersbach und Umgebung.',ueber)

# ---------- Kontakt
kontakt=f'''<section class="section"><div class="section-title" data-reveal=""><span class="kicker">01 / So erreichen Sie uns</span><h2>Wir sind für Sie da.</h2></div><div class="contact-cards" data-reveal=""><div><span class="kicker">Sprechen Sie mit uns</span><strong>0 22 61 589 64 04</strong><a href="tel:+4922615896404">Anrufen</a></div><div><span class="kicker">Schreiben Sie uns</span><strong>info@bauart-nrw.de</strong><a href="mailto:info@bauart-nrw.de">E-Mail schreiben</a></div><div><span class="kicker">Besuchen Sie unser Büro</span><strong>Gummersbacher Straße 78, 51645 Gummersbach</strong><a href="https://goo.gl/maps/PD6Fuzrqd9rdxp6MA" rel="noopener" target="_blank">Route planen ↗</a></div></div></section>'''
page('kontakt.html','kontakt','Kontakt | BAUART','Kontaktseite mit Kontaktwegen und Anfrageformular.',assets['floor'],'<a href="index.html">Startseite</a> / Kontakt','Kontaktieren Sie <em>uns.</em>','Erzählen Sie uns von Ihrem Projekt. Wir melden uns bei Ihnen.',kontakt)

# ---------- Impressum
km,kb=fm(CONTENT+'/seiten/kontakt.md')
imp=kb[kb.index('## Impressum'):kb.index('## Schreiben Sie uns doch!')]
imp=imp.replace('## Impressum/ Kontaktdaten:\n','')
imp=re.sub(r'\[Datenschutzerklärung\]\(/datenschutzerklaerung/\)','[Datenschutzerklärung](datenschutz.html)',imp)
imph=markdown.markdown(imp)
page('impressum.html','','Impressum | BAUART','Rechtstext-Vorlage für das Impressum.',assets['paper'],'<a href="index.html">Startseite</a> / Impressum','Impressum.','',
 f'<section class="section"><div class="legal"><p class="notice">Text unverändert von der bisherigen Website übernommen. Vor dem Livegang rechtlich prüfen lassen, z.&nbsp;B. Hinweis zur EU-Streitschlichtung, Webdesign- und Bildnachweise.</p>{imph}</div></section>')
# ---------- Datenschutz
dm,db=fm(CONTENT+'/seiten/datenschutzerklaerung.md')
dtxt=db[db.index('## Datenschutzerklärung')+len('## Datenschutzerklärung'):db.index('## Schreiben Sie uns doch!')]
dh=markdown.markdown(dtxt)
page('datenschutz.html','','Datenschutz | BAUART','Rechtstext-Vorlage für die Datenschutzerklärung.',assets['paper'],'<a href="index.html">Startseite</a> / Datenschutz','Datenschutz&shy;erklärung.','',
 f'<section class="section"><div class="legal"><p class="notice">Nur zur Ansicht der Vorlage: Dieser Text beschreibt die alte WordPress-Website und muss für die neue Website neu erstellt werden.</p>{dh}</div></section>')

# ---------- Startseite: Original, nur Navigation verlinkt
st=s
st=st.replace('<nav aria-label="Hauptnavigation"><a data-index="01" href="#d1-leistungen">Leistungen</a><a data-index="02" href="#d1-unternehmen">Über uns</a><a data-index="03" href="#d1-einblicke">Einblicke</a><a data-index="04" href="#d1-kontakt">Kontakt</a></nav>',
 '<nav aria-label="Hauptnavigation"><a data-index="01" href="#d1-leistungen">Leistungen</a><a data-index="02" href="ueber-uns.html">Über uns</a><a data-index="03" href="#d1-einblicke">Einblicke</a><a data-index="04" href="blog.html">Ratgeber</a><a data-index="05" href="kontakt.html">Kontakt</a></nav>')
assert 'blog.html' in st
st=st.replace('href="https://www.bauart-nrw.de/datenschutzerklaerung/" rel="noopener" target="_blank"','href="datenschutz.html"')
st=st.replace('<span class="footer-demo">Website-Entwurf zur Abstimmung</span>','<span class="footer-demo"><a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a> · Website-Entwurf zur Abstimmung</span>')
# Malerarbeiten-Kachel öffnet die Leistungsseiten-Vorlage
st=st.replace("document.querySelectorAll('[data-service]').forEach(b=>b.onclick=()=>{","document.querySelectorAll('[data-service]').forEach(b=>b.onclick=()=>{if(b.dataset.service==='0'){location.href='leistung.html';return}",1)
st=st.replace("<title>BAUART NRW | Website-Entwurf</title>",'<title>BAUART NRW | Website-Entwurf</title><meta name="claude:search" content="Website-Entwurf eines Bau- und Renovierungsbetriebs in warmem Beige und Grün mit Serifenschrift, mit Unterseiten-Vorlagen für Leistung, Ratgeber, Artikel, Über uns, Kontakt und Rechtstexte.">')
open(OUT+'/index.html','w').write(st)
print('ok',len(posts))
