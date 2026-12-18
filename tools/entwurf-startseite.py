import re,base64,sys
src,out,imgdir=sys.argv[1:4]
s=open(src).read()
def rep(old,new,count=1):
    global s
    assert s.count(old)>=1, ('MISSING',old[:80])
    s=s.replace(old,new,count)
def b64(f):return 'data:image/webp;base64,'+base64.b64encode(open(imgdir+f,'rb').read()).decode()

# Titel
rep('<title>BAUART NRW | Website-Entwurf</title>','<title>BAUART Projekte GmbH | Sanierung, WDVS &amp; Ausbau in Gummersbach</title><meta name="claude:search" content="Website-Entwurf der Startseite eines Bau- und Sanierungsbetriebs in warmem Beige und Grün mit Serifenschrift. Großes Raumfoto im Kopf, Zielgruppen-Einstiege, Vorher-Nachher-Fassade, Leistungskacheln, gestapelte Referenzkarten, Bewertungs-Karussell und Kontaktformular.">')

# Navigation
rep('<nav aria-label="Hauptnavigation"><a data-index="01" href="#d1-leistungen">Leistungen</a><a data-index="02" href="#d1-unternehmen">Über uns</a><a data-index="03" href="#d1-einblicke">Einblicke</a><a data-index="04" href="#d1-kontakt">Kontakt</a></nav>',
    '<nav aria-label="Hauptnavigation"><a data-index="01" href="#d1-zielgruppen">Immobilienwirtschaft</a><a data-index="02" href="#d1-leistungen">Leistungen</a><a data-index="03" href="#d1-einblicke">Referenzen</a><a data-index="04" href="#d1-unternehmen">Über uns</a><a data-index="05" href="#d1-kontakt">Kontakt</a></nav>')

# Hero
rep('<h1>Aus Räumen<br/>wird <em>Zuhause.</em></h1><p>Renovierung und Innenausbau in Gummersbach. Individuelle Gestaltung, fachgerechte Ausführung.</p>',
    '<h1 class="hero-long">Ihr Partner für Gebäudesanierung, <em>Fassaden und Ausbau.</em></h1><p>BAUART Projekte GmbH realisiert Wohnungs- und Kernsanierungen als Generalunternehmer sowie Fassaden- und Handwerksarbeiten für die Immobilienwirtschaft und Privatkunden. Von der Abstimmung bis zur Ausführung koordinieren wir die erforderlichen Gewerke und schaffen klare Abläufe.</p>')
rep('<a class="btn outline" href="#d1-leistungen">Leistungen ansehen<span aria-hidden="true">↗</span></a>','<a class="btn outline" href="#d1-leistungen">Leistungen entdecken<span aria-hidden="true">↗</span></a>')
rep('<p>Jeder Raum erzählt eine andere Geschichte.</p>','<p>Mehrere Gewerke, ein zentraler Ansprechpartner.</p>')

# Mittelteil: about..gallery ersetzen
a=s.index('<section class="section about" id="d1-unternehmen">')
g=s.index('<section class="section gallery stack-section" id="d1-einblicke">')
r=s.index('<section class="section review">')
about_old=s[a:s.index('</section>',a)+10]
gallery=s[g:r]

aud='''<section class="section audiences" id="d1-zielgruppen"><div class="section-title" data-reveal=""><span class="kicker">01 / Für wen wir arbeiten</span><h2>Zwei Wege zu Ihrem Projekt.</h2></div><div class="aud-grid"><article class="aud" data-reveal=""><div class="about-pic"><img alt="" data-asset="dry" decoding="async"/></div><div class="about-copy"><span class="kicker">Für die Immobilienwirtschaft</span><h3>Sanierung und Modernisierung Ihrer Bestände.</h3><p>Wir unterstützen Hausverwaltungen, Wohnungsgenossenschaften und Wohnungsbaugesellschaften bei der Sanierung und Modernisierung ihrer Bestände. Mehrere Gewerke, ein zentraler Ansprechpartner.</p><a class="btn" href="#d1-kontakt">Lösungen für die Immobilienwirtschaft<span aria-hidden="true">↗</span></a></div></article><article class="aud" data-reveal=""><div class="about-pic"><img alt="" data-asset="room" decoding="async"/></div><div class="about-copy"><span class="kicker">Für Privatkunden</span><h3>Vom einzelnen Raum bis zur Modernisierung.</h3><p>Ob einzelne Räume, Fassaden oder umfassende Modernisierung – wir begleiten Ihr Vorhaben mit abgestimmten Handwerksleistungen.</p><a class="btn" href="#d1-leistungen">Leistungen für Privatkunden<span aria-hidden="true">↗</span></a></div></article></div></section>'''

facade='''<section class="section facade-feature" id="d1-fassade"><div class="facade-copy" data-reveal=""><span class="kicker">02 / Fassadenanstrich &amp; Fachwerk</span><h2>Neue Farbe. Neuer Charakter. <em>Ihre Fassade in besten Händen.</em></h2><p>Ob klassisches Einfamilienhaus oder charaktervolles Fachwerkhaus – wir bringen Ihre Fassade wieder zur Geltung. Mit fachgerechter Untergrundvorbereitung, abgestimmten Beschichtungssystemen und individueller Farbgestaltung verbinden wir Optik und Schutz.</p><div class="actions"><a class="btn" href="#d1-kontakt">Fassadenanstrich anfragen<span aria-hidden="true">↗</span></a><a class="text-link" href="#d1-leistungen">Fachwerkhäuser entdecken →</a></div></div><div class="ba" data-reveal=""><figure class="about-pic"><img alt="Fassade vor der Sanierung" data-asset="vorher" decoding="async"/><figcaption>Vorher</figcaption></figure><figure class="about-pic"><img alt="Fassade nach der Sanierung" data-asset="nachher" decoding="async"/><figcaption>Nachher</figcaption></figure></div></section>'''

# Leistungen: Grid neu, Kopf beibehalten
sv0=s.index('<section class="section services" id="d1-leistungen">')
sv1=s.index('</section>',sv0)+10
svc_items=[("Wohnungs- und Kernsanierung","room","Koordinierte Modernisierung, vom vereinbarten Rückbau bis zur Fertigstellung."),
("WDVS und Fassade","insul","Wärmedämmverbundsysteme, Fassadenputz und Fassadeninstandsetzung."),
("Innen- und Außenputz","plaster","Putz- und Spachtelarbeiten für Innenräume und Fassaden."),
("Malerarbeiten","paint","Anstriche und Beschichtungen für Wände, Decken und Fassaden."),
("Trockenbau","dry","Wand- und Deckensysteme."),
("Fliesen und Bäder","tile","Fliesenarbeiten und abgestimmte Badmodernisierung.")]
cards=''.join(f'<article class="svc" data-reveal=""><button aria-label="Details: {n}" class="service-open" data-service="{i}"><img alt="{n}" class="" data-asset="{k}" decoding="async"/><div class="svc-copy"><span class="index">{i+1:02d}</span><h3>{n}</h3><p>{d}</p><span class="arrow">↗</span></div></button></article>' for i,(n,k,d) in enumerate(svc_items))
services=f'<section class="section services" id="d1-leistungen"><div class="section-title" data-reveal=""><span class="kicker">03 / Unsere Leistungen</span><h2>Was wir für Sie tun.</h2><p>Von der Wohnungssanierung bis zur Fassade: einzelne Gewerke oder das gesamte Vorhaben.</p><div aria-hidden="true" class="service-meter"><span>01 / 06</span><div><i></i></div></div></div><div class="service-grid">{cards}</div><p class="more-services">Außerdem für Privatkunden: <a href="#d1-fassade">Fassadenanstrich</a> · <a href="#d1-fassade">Fachwerkhäuser</a> · Tapezieren · Bodenlegen · Wasserschadensanierung</p></section>'

# Referenzen aus der Stapel-Galerie
gal=gallery
for old,new in [('03 / Einblicke','04 / Referenzen'),('Motive aus dem BAUART-Referenzpaket.','Projektbeispiele mit Leistungsumfang folgen nach Freigabe durch BAUART.'),
 ('Einblicke auswählen','Referenzen auswählen'),
 ('<strong>Raumgestaltung</strong>','<strong>Wohnungssanierung</strong>'),('<strong>Boden &amp; Oberfläche</strong>','<strong>Fassade / WDVS</strong>'),
 ('<strong>Wandgestaltung</strong>','<strong>Innenausbau</strong>'),('<strong>Wärmedämmung</strong>','<strong>Privatkunden</strong>'),
 ('Raumgestaltung – Bild ansehen','Wohnungssanierung – Referenz ansehen'),('Boden &amp; Oberfläche – Bild ansehen','Fassade / WDVS – Referenz ansehen'),
 ('Wandgestaltung – Bild ansehen','Innenausbau – Referenz ansehen'),('Wärmedämmung – Bild ansehen','Privatkunden – Referenz ansehen'),
 ('alt="Raumgestaltung"','alt="Wohnungssanierung"'),('alt="Boden &amp; Oberfläche"','alt="Fassade / WDVS"'),('alt="Wandgestaltung"','alt="Innenausbau"'),('alt="Wärmedämmung"','alt="Privatkunden"'),
 ('data-gallery="floor"','data-gallery="nachher"'),('data-asset="floor"','data-asset="nachher"'),('data-gallery="wall"','data-gallery="plaster"'),('data-asset="wall"','data-asset="plaster"')]:
    assert old in gal,old; gal=gal.replace(old,new)

# Über uns nach Briefing
ab=about_old
ab=ab.replace('02 / Über BAUART','06 / Über BAUART')
ab=re.sub(r'<h2>.*?</h2><p>.*?</p>','<h2>Handwerk und Koordination aus einer Hand.</h2><p>BAUART Projekte GmbH steht für handwerkliche Ausführung und koordinierte Sanierungsprojekte. Wir verbinden mehrere Gewerke und richten unsere Leistungen am jeweiligen Objekt und Bedarf aus.</p>',ab,count=1,flags=re.S)
ab=ab.replace('<div><b>09</b><span>Leistungsbereiche</span></div>','')
assert '06 / Über' in ab
review_end=s.index('<div class="closing-screen">')
review=s[r:review_end].replace('04 / Kundenstimmen','05 / Kundenstimmen')
s=s[:a]+aud+facade+services+gal+review+ab+s[review_end:]
# Lücke durch die Sektionsentfernung prüfen
assert s.count('id="d1-leistungen"')==1

# Kontakt
rep('<span class="kicker">05 / Kontakt</span><h2>Was haben Sie vor?</h2><p>Erzählen Sie uns von Ihrem Projekt.</p>',
    '<span class="kicker">07 / Kontakt</span><h2 class="closing-h2">Sie planen eine Sanierung oder suchen einen zuverlässigen Partner für Ihren Immobilienbestand?</h2><p>Sprechen Sie uns an.</p>')
fo=s.index('<form class="form" data-reveal="">');fe=s.index('</form>',fo)
opts=''.join(f'<option>{n}</option>' for n,_,_ in svc_items)+'<option>Fassadenanstrich</option><option>Fachwerkhaus</option><option>Sonstiges</option>'
form=f'<form class="form" data-reveal=""><label class="wide">Kundentyp<select id="f-typ" required=""><option value="">Bitte wählen</option><option>Immobilienwirtschaft</option><option>Privatkunde</option></select></label><label>Name / Firma<input id="f-name" autocomplete="off" placeholder="Ihr Name oder Ihre Firma" required=""/></label><label>E-Mail<input id="f-mail" autocomplete="off" placeholder="Ihre E-Mail" required="" type="email"/></label><label>Telefon (optional)<input id="f-tel" autocomplete="off" placeholder="Für Rückfragen" type="tel"/></label><label>Objektort<input id="f-ort" autocomplete="off" placeholder="z. B. Gummersbach" required=""/></label><label class="wide">Gewünschte Leistung<select id="f-leistung" required=""><option value="">Bitte wählen</option>{opts}</select></label><label class="wide">Projektbeschreibung<textarea id="f-text" placeholder="Worum geht es?" required="" rows="3"></textarea></label><button class="btn wide" type="submit">Projekt besprechen ↗</button><small class="wide">Lokaler Test · keine Datenübertragung</small><p aria-live="polite" class="form-status wide"></p><small class="customer-demo-note">Vorschau: Das Formular versendet keine Nachrichten.</small>'
s=s[:fo]+form+s[fe:]

# Dienste-Daten und Bilder
so=s.index('services=[');se=s.index(']];',so)+2
s=s[:so]+'services='+repr([list(x) for x in svc_items]).replace("'",'"')+s[se:]
rep('"water": "','"vorher": "'+b64('vorher.webp')+'", "nachher": "'+b64('nachher.webp')+'", "water": "')
rep("'Bild aus dem Referenzpaket; Projektzuordnung und Nutzungsrechte nicht abschließend geprüft.'","'Platz für eine Referenz: Titel, Objektart, Region (nur soweit freigegeben), Ausgangssituation, Leistungen, Ergebnis und 3–6 Fotos folgen von BAUART.'")
# Stack-Sprung: /3 entspricht 4 Karten, unverändert

css='''
/* Briefing-Ergänzungen in der Formensprache von Variante C */
.c .hero h1.hero-long{font-size:clamp(44px,6.2cqw,100px);max-width:16ch;margin-inline:auto}
.c .hero p{max-width:62ch;margin-inline:auto}
.audiences{background:#f3eee5}
.aud-grid{display:grid;grid-template-columns:1fr 1fr;gap:28px}
.aud{display:grid;gap:22px;align-content:start}
.aud .about-pic{aspect-ratio:1.35}
.aud h3{font-family:Georgia,serif;font-weight:400;font-size:clamp(26px,2.8cqw,42px);line-height:1.08;letter-spacing:-.03em}
.aud .btn{margin-top:26px}
.facade-feature{background:#465b48;color:#fff;--muted:#dce3d9;display:grid;grid-template-columns:.85fr 1.15fr;gap:6%;align-items:center}
.facade-feature h2 em{font-style:italic;color:#fff2d4}
.facade-feature p{color:#dce3d9;margin-top:18px;max-width:58ch}
.facade-feature .btn{background:#f3eee5;color:#343b31;border-color:#f3eee5}
.facade-feature .actions{margin-top:28px;align-items:center;gap:22px}
.text-link{font-weight:700;font-size:14px;text-decoration:underline;text-underline-offset:5px;color:#fff2d4}
.ba{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.ba figure{margin:0;position:relative;aspect-ratio:.9}
.ba figcaption{position:absolute;left:0;bottom:0;background:#f3eee5;color:#343b31;font-size:10px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;padding:10px 14px}
.more-services{margin-top:34px;font-size:14px;color:var(--muted)}
.more-services a{font-weight:700;text-decoration:underline;text-underline-offset:4px}
.closing-h2{font-size:clamp(30px,3.6cqw,54px)!important;max-width:20ch}
@container(max-width:850px){.facade-feature{grid-template-columns:1fr;gap:36px}.ba figure{aspect-ratio:1.1}}
@container(max-width:600px){.aud-grid{grid-template-columns:1fr;gap:44px}.c .hero h1.hero-long{font-size:40px}.ba{grid-template-columns:1fr}.ba figure{aspect-ratio:1.35}}
'''
i=s.rindex('</style>');s=s[:i]+css+s[i:]
open(out,'w').write(s)
print('ok',len(s))
