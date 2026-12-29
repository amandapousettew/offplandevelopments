#!/usr/bin/env python3
"""Build readable, multilingual public pages from the shared project catalogue."""
import json
from datetime import date
from html import escape
from pathlib import Path
from urllib.parse import urlencode, urlsplit

from search_content import COPY, PROJECT_COPY, TRAVEL

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "docs"
BASE = "https://amandapousettew.github.io/offplandevelopments/"
PREFIX = urlsplit(BASE).path
CONFIG = json.loads((ROOT / "app/public-site.json").read_text())
PRESENTATION=json.loads((ROOT / "app/project-presentation.json").read_text())
WEBSITE_COPY = json.loads((ROOT / "app/website-copy.json").read_text())
PROJECTS = json.loads((ROOT / "app/project-data.json").read_text())
UNITS = json.loads((ROOT / "app/project-units.json").read_text())
SWEDISH = json.loads((ROOT / "app/sv.json").read_text())
BY_SLUG = {project["slug"]: project for project in PROJECTS}
LANGUAGES = {"en": "English", "sv": "Svenska", "nl": "Nederlands", "es":"Español", "fr":"Français", "pt":"Português"}
MESSAGES = {l: json.loads((ROOT / f"app/{l}.json").read_text()) if l != "en" else {} for l in LANGUAGES}
def tr(l, text):
    return MESSAGES[l].get(text,text)
PROJECT_PREFIXES = CONFIG["projectPrefixes"]
MONTHS_NOVEMBER = {"en": "November", "sv": "november", "nl": "november", "es":"noviembre", "fr":"novembre", "pt":"novembro"}
AGENT_PROJECTS = ["noa-villajoyosa", "polop-villas", "sierra-verde-finestrat", "nascente-living-consolacao-peniche", "poente-living-consolacao-peniche"]
URLS = [BASE] + [BASE + l + "/" for l in LANGUAGES if l != "en"]


def path_to(path=""):
    return PREFIX + path


def catalogue_url(lang, *, anchor="", **params):
    root = lang + "/" if lang != "en" else ""
    if lang == "en":
        params["lang"] = lang
    query = "?" + urlencode(params) if params else ""
    return path_to(root + query + ("#" + anchor if anchor else ""))


def project_path(project, lang):
    slug = project["slug"]
    prefix = PROJECT_PREFIXES[lang]
    return f"{prefix}{slug}/"


def contact_for(lang):
    return CONFIG["team"]["amanda" if lang == "sv" else "potros"]


def link(url, text, class_name=""):
    css = f' class="{class_name}"' if class_name else ""
    return f'<a href="{escape(url, quote=True)}"{css}>{escape(text)}</a>'


def whatsapp(lang):
    person = contact_for(lang)
    label = COPY[lang]["labels"]["whatsapp"]
    url = "https://wa.me/" + person["number"][1:]
    return (f'<a class="whatsapp floating-whatsapp" href="{url}" aria-label="{escape(label, quote=True)}" '
            f'target="_blank" rel="noopener noreferrer"><img src="{path_to("whatsapp.svg")}" '
            'width="20" height="20" alt=""><span>WhatsApp</span></a>')

def contacts(lang):
    primary = contact_for(lang)
    team = [primary] + [person for person in CONFIG["team"].values() if person != primary]
    rows = ''.join(
        f'<div><strong>{escape(" · ".join(person["languages"]))}</strong><br>'
        f'{link("tel:" + person["number"], person["display"])}</div>'
        for person in team
    )
    return f'<div class="contacts">{rows}</div>'


def page(path, lang, title, description, body, alternates, project=None):
    labels = COPY[lang]["labels"]
    url = BASE + path
    browser_title = title + " | OffplanDevelopments"
    hreflang = ""
    if len(alternates) > 1:
        hreflang = "".join(
            f'<link rel="alternate" hreflang="{code}" href="{BASE + alternate}">'
            for code, alternate in alternates.items()
        ) + f'<link rel="alternate" hreflang="x-default" href="{BASE + alternates["en"]}">'
    schema = {
        "@context": "https://schema.org", "@type": "WebPage", "name": title, "url": url,
        "inLanguage": lang, "description": description,
        "publisher": {"@type": "Organization", "name": "OffplanDevelopments", "url": BASE},
    }
    if project:
        schema["about"] = {"@type": "Place", "name": project["name"],
                           "address": {"@type": "PostalAddress", "addressLocality": project["town"], "addressCountry": "PT" if project["country"] == "Portugal" else "ES"}}
    schema_text = json.dumps(schema, ensure_ascii=False).replace("<", "\\u003c")
    nav = link(path_to(CONFIG["developers"][lang]), tr(lang,"For developers")) + "".join(link(path_to(CONFIG[group][lang]), labels[label])
                  for group, label in (("guides", "guide"), ("agents", "agents"), ("investments", "investments")))
    languages = "".join(
        f'<a href="{path_to(alternate)}" lang="{code}" hreflang="{code}"'
        + (' aria-current="page"' if code == lang else '') + f'>{LANGUAGES[code]}</a>'
        for code, alternate in alternates.items()
    )
    html = f"""<!doctype html>
<html lang="{lang}">
<head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>{escape(browser_title)}</title>
 <meta name="description" content="{escape(description, quote=True)}">
 <link rel="canonical" href="{url}">
 {hreflang}
 <meta property="og:title" content="{escape(browser_title, quote=True)}">
 <meta property="og:description" content="{escape(description, quote=True)}">
 <meta property="og:url" content="{url}">
 <meta property="og:type" content="website">
 <link rel="icon" href="{path_to("favicon.svg")}">
 <link rel="stylesheet" href="{path_to("property-guides.css")}">
 <script type="application/ld+json">{schema_text}</script>
 <script type="module" src="{path_to("enquiry-form.mjs")}"></script>
 <script type="module" src="{path_to("project-gallery.mjs")}"></script>
</head>
<body>
 <header class="site-header">
  <div class="shell header-row">
   <a href="{catalogue_url(lang)}"><img src="{path_to("offplandevelopments-logo.svg")}" width="206" height="57" alt="OffplanDevelopments"></a>
   <nav>{nav}</nav>
  </div>
 </header>
 <main class="shell">
  <nav class="language-switch" aria-label="Language">{languages}</nav>
  {body}
 </main>
 <footer class="site-footer">
  <div class="shell">
   <h2>{escape(labels["contact"])}</h2>
   {contacts(lang)}
   <p>{link(catalogue_url(lang, wishlist="1"), tr(lang,"Find my home"), "button")}</p>
   <p>{link(catalogue_url(lang), "OffplanDevelopments")}</p>
  </div>
 </footer>
 {whatsapp(lang)}
</body>
</html>
"""
    target = OUTPUT / path / "index.html"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text("\n".join(line.rstrip() for line in html.splitlines()) + "\n", encoding="utf-8")
    URLS.append(url)


def money(amount, lang):
    precision = ".0f" if amount == int(amount) else ".2f"
    value = format(amount, "," + precision)
    if lang == "nl":
        return "€ " + value.translate(str.maketrans(",.", ".,"))
    if lang == "sv":
        return value.translate(str.maketrans(",.", " ,")) + " €"
    return "€" + value


def project_text(project, lang):
    edited = PROJECT_COPY.get(project["slug"], {}).get(lang, {})
    fields = ("description", "bedrooms", "area", "completion", "tax", "source", "payment", "note", "tenure")
    localized = {key: tr(lang,project[key]) for key in fields}
    for key,value in PRESENTATION.get(project["code"],{}).items():localized[key]=value[lang]
    return {**project, **edited, **localized, "title": project["name"]+" | "+tr(lang,project["type"])+" · "+project["town"]}


def shown_price(project, lang):
    labels = COPY[lang]["labels"]
    if project["price"] is None:
        return labels["on_request"]
    if project["vatBasis"] in ("gross", "advertised"):
        amount = project["price"]
    elif project["vatBasis"] == "net" and project["vatRate"] is not None:
        from decimal import Decimal, ROUND_HALF_UP
        amount = float((Decimal(str(project["price"])) * (1 + Decimal(str(project["vatRate"])))).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))
    else:
        return labels["on_request"]
    return labels["from"] + " " + money(amount, lang) + " · " + tr(lang, "Advertised price" if project["vatBasis"] == "advertised" else "Incl. VAT")


def date_label(value, lang):
    reviewed = date.fromisoformat(value)
    months={
      "en":["January","February","March","April","May","June","July","August","September","October","November","December"],
      "sv":["januari","februari","mars","april","maj","juni","juli","augusti","september","oktober","november","december"],
      "nl":["januari","februari","maart","april","mei","juni","juli","augustus","september","oktober","november","december"],
      "es":["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"],
      "fr":["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"],
      "pt":["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"]}
    return f"{reviewed.day} {months[lang][reviewed.month-1]} {reviewed.year}"


def section(title, body, identifier=""):
    attr = f' id="{identifier}"' if identifier else ""
    return f'<section{attr}><h2>{escape(title)}</h2>{body}</section>'


def paragraph(text, class_name=""):
    attr = f' class="{class_name}"' if class_name else ""
    return f'<p{attr}>{escape(text)}</p>'


def facts(values):
    return '<dl>' + "".join(f'<dt>{escape(label)}</dt><dd>{escape(value)}</dd>' for label, value in values) + '</dl>'


def project_cards(projects, lang):
    labels = COPY[lang]["labels"]
    types = COPY[lang]["types"]
    cards = []
    for project in projects:
        text = project_text(project, lang)
        page_url = path_to(project_path(project, lang))
        compact_facts = [(labels["type"], types.get(project["type"], project["type"])), (labels["price"], shown_price(project, lang))]
        if lang == "en" or "title" in text:
            compact_facts.append((labels["completion"], text["completion"]))
        compact_facts += [
            (labels["status"], labels["status_value"]),
            (labels["reviewed"], date_label(project["reviewed"], lang)),
        ]
        cards.append(
            f'<article class="project-card"><a href="{page_url}"><img loading="lazy" '
            f'src="{path_to("project-images/" + project["image"] + ".webp")}" alt="{escape(project["name"])}"></a>'
            f'<div class="card-content"><p class="meta">{escape(project["town"])}</p>'
            f'<h3>{link(page_url, project["name"])}</h3>{facts(compact_facts)}</div></article>'
        )
    return '<div class="card-grid">' + "".join(cards) + '</div>'


def field(label, name, input_type="text", required=False, autocomplete="", max_length=150, min_length=None, pattern=None):
    req = " required" if required else ""
    req += (f' minlength="{min_length}"' if min_length else "") + (f' pattern="{escape(pattern,quote=True)}"' if pattern else "")
    complete = f' autocomplete="{autocomplete}"' if autocomplete else ""
    return (f'<label>{escape(label)}<input name="{name}" type="{input_type}" maxlength="{max_length}"'
            f'{complete}{req}></label>')


def enquiry_form(lang, *, agent=False, developer=False, project=None):
    words = COPY[lang]["form"]
    recipient = CONFIG["enquiryRecipient"]
    investment = project is not None and project["category"] != "Residential development"
    kind = "Developer introduction" if developer else "Agency partner" if agent else "Investment project enquiry" if investment else "Buyer project enquiry"
    subject = "OffplanDevelopments — " + kind
    if project:
        subject += " — " + project["name"]
    agent_fields = field(tr(lang,"Company") if developer else words["agency"], "agency", required=True, autocomplete="organization", max_length=200) if agent or developer else ""
    c=WEBSITE_COPY[lang]
    registration=""
    if agent:
        registration='<fieldset class="wide-field"><legend>'+escape(c['registerBuyer'])+'</legend>'+field(c['buyerName'],'buyer_name',required=True)+field(c['nationality'],'buyer_nationality',required=True,max_length=100)+field(c['phoneDigits'],'buyer_phone_digits',required=True,max_length=5,min_length=5,pattern='[0-9]{5}')+field(c['emailCharacters'],'buyer_email_characters',required=True,max_length=5,min_length=5)+paragraph(c['registrationNote'],'meta')+'</fieldset>'
    target_lang = LANGUAGES[lang]
    intake = ""
    if agent or project is None:
        intake = (field(words["area"], "area", required=agent) + field(words["budget"], "budget", required=agent)
                  + field(words["type"], "property_type", required=agent) + field(words["timing"], "timing", required=agent))
    relationship = ""
    if not agent and not investment:
        choices = ''.join(f'<option value="{key}">{escape(words[translation])}</option>'
                          for key, translation in (("existing agent", "yes"), ("request agent introduction", "intro"), ("exploring", "unsure")))
        relationship = (f'<label class="wide-field">{escape(words["agent"])}<select name="agent_status">'
                        f'<option value="">{escape(words["choose"])}</option>{choices}</select></label>')
    context = (f'<input type="hidden" name="project" value="{escape(project["name"], quote=True)}">' if project else "")
    unit_options = ""
    if project:
        homes = [unit for unit in UNITS if unit["project"] == project["code"]]
        if homes:
            choices = ''.join(f'<label class="unit-choice"><input type="checkbox" name="homes" value="{unit["id"]}" data-reference="{unit["reference"]}">{escape(tr(lang, unit["name"]))} · {money(unit["price"],lang)}</label>' for unit in homes)
            unit_options = f'<fieldset class="wide-field"><legend>{escape(tr(lang,"Which home interests you?"))}</legend>{choices}</fieldset>'
    return f"""<form class="enquiry-form" method="post" action="https://formsubmit.co/{recipient}" data-enquiry-form>
 <input type="hidden" name="_subject" value="{escape(subject, quote=True)}">
 <input type="hidden" name="_template" value="table">
 <input type="hidden" name="kind" value="{kind}">
 <input type="hidden" name="language" value="{target_lang}">
 {context}
 <div data-fields class="form-fields">
  {field(words["name"], "name", required=True, autocomplete="name")}
  {field(words["email"], "email", "email", required=True, autocomplete="email", max_length=254)}
  {agent_fields}
  {registration}
  {field(words["phone"], "phone", "tel", autocomplete="tel", max_length=40)}
  {intake}
  {relationship}
  {unit_options}
  <label class="wide-field">{escape(words["message"])}<textarea name="message" rows="4" maxlength="2000"></textarea></label>
  <div class="wide-field">
   {paragraph(words["privacy"], "meta")}
   <p class="error" data-error role="alert" hidden>{escape(words["error"])}</p>
   <button class="button" type="submit">{escape(words["send"])}</button>
  </div>
 </div>
 <p class="confirmation" data-sent role="status" tabindex="-1" hidden>{escape(words["success"])}</p>
</form>"""


def travel_section(project, lang):
    info = TRAVEL.get(project["slug"])
    labels = COPY[lang]["labels"]
    if not info or lang not in info["text"]:
        return section(labels["town"], paragraph(project["town"]) +
                       link(project["locationUrl"], labels["location"]))

    def route(origin, destination, mode):
        return "https://www.google.com/maps/dir/?" + urlencode({
            "api": 1, "origin": origin, "destination": destination, "travelmode": mode,
        })

    airport = info.get("airport", "Alicante–Elche Miguel Hernández Airport")
    routes = [
        (project["locationUrl"], labels["location"]),
        (route(info["site"], info["beach"], info["beach_mode"]), labels["directions_beach"]),
        (route(airport, info["site"], "transit"), labels["directions_airport"]),
        (route(info["site"], airport, "transit"), labels["directions_return"]),
    ]
    sources = [(info["beach_source"], labels["source_beach"]),
               (info["operator"], labels[info["operator_label"]]),
               (info["airport_info"], labels["source_airport"])]
    if project["country"] == "Portugal":
        airport_labels = {
            "en": ("From Lisbon Airport", "To Lisbon Airport", "Lisbon Airport transport"),
            "sv": ("Från Lissabons flygplats", "Till Lissabons flygplats", "Transport vid Lissabons flygplats"),
            "nl": ("Vanaf luchthaven Lissabon", "Naar luchthaven Lissabon", "Vervoer luchthaven Lissabon"),
            "es": ("Desde el aeropuerto de Lisboa", "Al aeropuerto de Lisboa", "Transporte del aeropuerto de Lisboa"),
            "fr": ("Depuis l’aéroport de Lisbonne", "Vers l’aéroport de Lisbonne", "Transports de l’aéroport de Lisbonne"),
            "pt": ("Do aeroporto de Lisboa", "Para o aeroporto de Lisboa", "Transportes do aeroporto de Lisboa"),
        }[lang]
        routes[-2] = (routes[-2][0],airport_labels[0])
        routes[-1] = (routes[-1][0],airport_labels[1])
        sources[-1] = (sources[-1][0],airport_labels[2])
    anchors = "".join(link(url, name) for url, name in routes)
    references = " · ".join(link(url, name) for url, name in sources)
    body = paragraph(info["text"][lang]) + f'<div class="section-links">{anchors}</div><p class="meta">{labels["source"]} · {references}</p>'
    return section(labels["travel"], body, "travel")


def intro(title, description, eyebrow="", actions=""):
    marker = f'<p class="eyebrow">{escape(eyebrow)}</p>' if eyebrow else ""
    return f'<div class="intro">{marker}<h1>{escape(title)}</h1>{paragraph(description, "lede")}{actions}</div>'


def build_guide(lang):
    content = COPY[lang]
    labels = content["labels"]
    title, subtitle, description = content["guide"]
    nav = link("#compare", subtitle, "button") + " " + link("#enquiry", labels["request"], "secondary-link")
    body = intro(title, description, subtitle, f'<div class="section-links">{nav}</div>')
    comparisons = []
    for slug, area, copy in content["areas"]:
        project = BY_SLUG[slug]
        comparisons.append(f'<article><h3>{escape(area)}</h3>{paragraph(copy)}'
                           f'{link(path_to(project_path(project, lang)), project["name"])}</article>')
    body += section(labels["regions"], '<div class="area-grid">' + "".join(comparisons) + "</div>", "compare")
    body += section(labels["homes"], project_cards([p for p in PROJECTS if p["category"] == "Residential development"], lang))
    body += '<div class="questions">' + "".join(section(heading, paragraph(copy)) for heading, copy in content["questions"]) + '</div>'
    body += section(labels["request"], paragraph(labels["role"]) + enquiry_form(lang), "enquiry")
    body += '<div class="section-links bottom-links">' + link(catalogue_url(lang, anchor="projekt"), labels["browse"]) + link(path_to(CONFIG["investments"][lang]), labels["investment_projects"]) + '</div>'
    page(CONFIG["guides"][lang], lang, f"{title} | {subtitle}", description, body, CONFIG["guides"])


def build_agents(lang):
    content=COPY[lang]; labels=content['labels']; c=WEBSITE_COPY[lang]
    body=intro(c['agentsTitle'],c['agentsIntro'],tr(lang,'For estate agents'),link('#enquiry',c['registerBuyer'],'button'))
    steps='<ol class="steps">'+''.join(f'<li><h3>{escape(h)}</h3>{paragraph(t)}</li>' for h,t in c['agentsSteps'])+'</ol>'
    body+=section(labels['steps'],steps)
    body+=section(labels['compare'],project_cards([BY_SLUG[slug] for slug in AGENT_PROJECTS],lang))
    body+=paragraph(c['availability'],'meta')
    body+=section(c['registerBuyer'],enquiry_form(lang,agent=True),'enquiry')
    page(CONFIG['agents'][lang],lang,c['agentsTitle'],c['agentsIntro'],body,CONFIG['agents'])


def build_developers(lang):
    c=WEBSITE_COPY[lang]
    body=intro(c['developersTitle'],c['developersIntro'],tr(lang,'For developers'),link('#enquiry',c['developersButton'],'button'))
    body+='<div class="area-grid">'+''.join('<article><h2>'+escape(h)+'</h2>'+paragraph(t)+'</article>' for h,t in c['developersPoints'])+'</div>'
    body+=section(c['developersButton'],enquiry_form(lang,developer=True),'enquiry')
    page(CONFIG['developers'][lang],lang,c['developersTitle'],c['developersIntro'],body,CONFIG['developers'])


def build_investments(lang):
    title, heading, description = COPY[lang]["investments"]
    labels = COPY[lang]["labels"]
    body = intro(heading, description)
    body += section(labels["investment_projects"], project_cards([p for p in PROJECTS if p["category"] != "Residential development"], lang))
    body += '<div class="bottom-links">' + link(catalogue_url(lang, anchor="projekt", catalogue="investments"), labels["browse"]) + '</div>'
    page(CONFIG["investments"][lang], lang, title, description, body, CONFIG["investments"])


def unit_cards(project, lang):
    homes = [unit for unit in UNITS if unit["project"] == project["code"]]
    if not homes:
        return ""
    cards = []
    def area(value):
        return str(value).replace(".", "," if lang != "en" else ".") + " m²"
    for unit in homes:
        values = [(tr(lang,"Bedrooms"),str(unit["bedrooms"])),
                  (tr(lang,unit.get("areaLabel","Usable area")),area(unit["usableArea"])),(tr(lang,unit.get("outdoorLabel","Balcony")),area(unit["balconyArea"])),
                  (WEBSITE_COPY[lang]["floor"],tr(lang,unit["level"]))]
        if unit["bathrooms"] is not None:
            values.append((tr(lang,"Bathrooms"),str(unit["bathrooms"])))
        if unit["parking"]:
            values.append((tr(lang,"Parking"),tr(lang,"Included")))
        if unit.get("grossArea"):
            values.append((tr(lang,"Gross construction area"),area(unit["grossArea"])))
        plan_link = link(path_to("project-plans/"+unit["plan"]+".png"),tr(lang,"Floor plan")) if unit.get("plan") else ""
        if unit["storageArea"] is not None:
            values.append((tr(lang,"Storage"),area(unit["storageArea"])))
        note = paragraph(tr(lang,"Ask us for the confirmed terrace and storage specification."),"meta") if unit["terrace"] else ""
        details = ''.join(f'<div><dt>{escape(label)}</dt><dd>{escape(value)}</dd></div>' for label,value in values)
        cards.append(f'<article class="unitCard"><img loading="lazy" src="{path_to("project-images/"+unit["image"]+".webp")}" alt="{escape(tr(lang,"Illustrative project render"))}"><div><h3>{escape(tr(lang,unit["name"]))}</h3><strong>{money(unit["price"],lang)}</strong><dl>{details}</dl>{note}<div class="unitActions">{plan_link}<a class="button" href="{catalogue_url(lang, reserve=unit["id"])}">{escape(tr(lang,"Reserve this home"))}</a><a href="#enquiry" data-unit="{unit["id"]}">{escape(tr(lang,"Ask about this home"))}</a></div></div></article>')
    return section(tr(lang,"Featured homes in this development"),'<div class="unitCards">'+''.join(cards)+'</div>')


def build_project(project, lang):
    text = project_text(project, lang)
    labels = COPY[lang]["labels"]
    residential = project["category"] == "Residential development"
    request = labels["request" if residential else "investment_request"]
    title = text.get("title", f'{project["name"]} | New development in {project["town"]}')
    path = project_path(project, lang)
    actions = link("#enquiry", request, "button")
    body = intro(project["name"], text["description"], project["town"] + " · " + tr(lang,project["region"]), f'<div class="section-links">{actions}</div>')
    body += (f'<img class="project-photo" src="{path_to("project-images/" + project["image"] + ".webp")}" '
             f'alt="{escape(project["name"])}" fetchpriority="high">')
    values = [(labels["type"], COPY[lang]["types"].get(project["type"], project["type"])),
              (labels["layout"], text["bedrooms"]), (labels["area"], text["area"]), (labels["price"], shown_price(project, lang)),
              (labels["tax"], text["tax"]), (labels["completion"], text["completion"]), (labels["status"], labels["status_value"])]
    if not residential:
        values.append((tr(lang,"Ownership"), text["tenure"]))
    images = list(dict.fromkeys([project["image"],*project.get("gallery",[])]))
    if images:
        thumbnails = ''.join(f'<button type="button" data-gallery-index="{i}" aria-label="{escape(tr(lang,"View image"))} {i+1}"><img loading="lazy" src="{path_to("project-images/"+image+".webp")}" alt=""></button>' for i,image in enumerate(images))
        figures = ''.join(f'<figure><img loading="lazy" src="{path_to("project-images/"+image+".webp")}" alt="{escape(project["name"])} · {escape(tr(lang,"Project image"))} {i+1}"><figcaption>{escape(tr(lang,"Project image"))} {i+1} / {len(images)}</figcaption></figure>' for i,image in enumerate(images))
        body += f'<button type="button" class="galleryTrigger" data-gallery-open="project-gallery">{escape(tr(lang,"More project images"))} ({len(images)})</button><dialog id="project-gallery" class="imageGalleryDialog" aria-label="{escape(project["name"])} · {escape(tr(lang,"Project gallery"))}"><div class="imageGalleryHeader"><div><strong>{escape(project["name"])}</strong><span>{len(images)} {escape(tr(lang,"project images"))}</span></div><button type="button" data-gallery-close aria-label="{escape(tr(lang,"Close gallery"))}">×</button></div><div class="imageGalleryScroll" role="region" tabindex="0" aria-label="{escape(tr(lang,"Project gallery"))}"><p class="meta">{escape(tr(lang,"Images from the project material. Layouts and finishes may vary by home."))}</p><div class="galleryThumbnails">{thumbnails}</div>{figures}</div></dialog>'
    body += section(labels["facts"], facts(values))
    body += unit_cards(project,lang)
    source = paragraph(labels["source"] + " · " + text["source"], "meta")
    source += paragraph(labels["reviewed"] + " " + date_label(project["reviewed"], lang), "meta")
    body += section(labels["before"], paragraph(text["note"]) + paragraph(text["payment"]) + paragraph(WEBSITE_COPY[lang]["availability"],"meta") + source)
    if project["plan"]:
        plan = path_to("project-plans/" + project["plan"] + ".png")
        body += section(labels["plan"], f'<a href="{plan}"><img class="floor-plan" loading="lazy" src="{plan}" alt="{escape(labels["plan"] + ": " + project["name"])}"></a>')
    body += travel_section(project, lang)
    enquiry_intro = ""
    if residential:
        share = "mailto:?" + urlencode({"subject": project["name"], "body": BASE + path})
        enquiry_intro = paragraph(labels["role"]) + link(share, labels["share"], "secondary-link")
    body += section(request, enquiry_intro + enquiry_form(lang, project=project), "enquiry")
    alternates = {code: project_path(project, code) for code in LANGUAGES }
    page(path, lang, title, text["description"], body, alternates, project)


def main():
    for lang in LANGUAGES:
        build_guide(lang)
        build_agents(lang)
        build_developers(lang)
        build_investments(lang)
    for project in PROJECTS:
        for lang in LANGUAGES:
            build_project(project, lang)
    sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    sitemap += "".join(f"  <url><loc>{url}</loc></url>\n" for url in URLS) + "</urlset>\n"
    (OUTPUT / "sitemap.xml").write_text(sitemap, encoding="utf-8")
    (OUTPUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {BASE}sitemap.xml\n", encoding="utf-8")
    source = ROOT / "app/enquiry-source.mjs"
    (OUTPUT / source.name).write_text(source.read_text(encoding="utf-8"), encoding="utf-8")


if __name__ == "__main__":
    main()
