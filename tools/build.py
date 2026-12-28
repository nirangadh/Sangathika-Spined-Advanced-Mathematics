#!/usr/bin/env python3
# සංගතික · Sangathika · SAM. © 2026 Niranga Dharmaratna. MIT licence, see LICENSE.
"""Build helper. The site needs no build step to be served; this script keeps the
generated parts in step with tools/leaves.json, and its output is committed.

Writes: the tree illustration, the QR code, the start links, the routes and the leaf cards into index.html; the thirteen leaf
pages; the head region (between <!-- sam:head --> and <!-- /sam:head -->) of every
page; the sunflower mark in the top bar and footer of every page; sitemap.xml;
robots.txt (once); 404.html; assets/mark.svg and assets/icon.svg (from tools/mark.py);
and, when Playwright is installed, the social cards, the touch icon and favicon.ico
(rendered only when their source changes). Run from the repository root: python3 tools/build.py
Build-time tools only (never loaded by a page): segno for the QR code, Playwright
with Chromium for rasterising cards. See NOTICES.md.
"""
import datetime, hashlib, html, json, pathlib, re, subprocess, sys, unicodedata

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import mark
DATA = json.loads((ROOT / "tools" / "leaves.json").read_text(encoding="utf-8"))
SITE = DATA["site"]
ORIGIN = SITE["origin"]
LICENCE_URL = SITE["licence"]
PERSON_ID = ORIGIN + "/about/#author"
WEBSITE_ID = ORIGIN + "/#website"
LEAVES = {l["slug"]: l for l in DATA["leaves"]}
HATCHED = {"hatched", "building", "matured"}  # matured: every lesson and fruit built, and a regression audit passed

HEADER = """<!-- සංගතික · Sangathika · SAM. © 2026 Niranga Dharmaratna.
     Text and illustrations in this file: CC BY-SA 4.0 (see LICENSE-CONTENT).
     JavaScript and CSS in this file: MIT (see LICENSE).
     The name සංගතික, the wordmark and the sunflower mark are reserved (see NOTICES.md). -->"""
SVG_META = "<metadata>සංගතික · Sangathika · SAM. © 2026 Niranga Dharmaratna. CC BY-SA 4.0.</metadata>"
ATTRIBUTION = "සංගතික · Sangathika by Niranga Dharmaratna, CC BY-SA 4.0, https://www.sangathika.com/"

# ----------------------------------------------------------------- helpers

def logo(prefix, seeds):
    """The sunflower mark from the sprite: 21 seeds in the top bar, 13 in the footer, 55 in heroes."""
    return f'<svg class="logo" aria-hidden="true" focusable="false"><use href="{prefix}assets/mark.svg#m{seeds}"></use></svg>'

def stamp_marks(path, text):
    """Put the mark into the top bar and the footer of a hand-written page, once."""
    prefix = "../" * (len(path.relative_to(ROOT).parts) - 1)
    text = re.sub(r'(<a class="mark" href="[^"]*">)(?!<svg)', lambda m: m.group(1) + logo(prefix, 21), text)
    text = re.sub(r'(<footer class="site">\s*)(?!\s|<svg)', lambda m: m.group(1) + logo(prefix, 13), text)
    return text

def esc(s):
    return html.escape(s, quote=True)

def strip_tags(s):
    return re.sub(r"<[^>]+>", "", s)

def lastmod(path):
    try:
        out = subprocess.run(["git", "log", "-1", "--format=%cs", "--", str(path)], cwd=ROOT,
                             capture_output=True, text=True, timeout=20).stdout.strip()
        if out:
            return out
    except Exception:
        pass
    return datetime.date.today().isoformat()

def set_region(text, start, end, content):
    a, b = text.index(start), text.index(end)
    return text[:a + len(start)] + "\n" + content + "\n" + text[b:]

def is_indexed(leaf):
    return leaf["status"] in HATCHED

def term_slug(term):
    """The glossary anchor of a term: accented letters folded to plain ones first (Bézout to bezout)."""
    plain = "".join(c for c in unicodedata.normalize("NFKD", term) if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", "-", plain.lower()).strip("-")

def fruit_needs(L, f):
    """Every lesson a fruit names: its own leaf's (prerequisites), then other leaves' (cross_prerequisites,
    a map from leaf slug to lesson numbers), as (leaf, lesson) pairs. Stops the build on a lesson that does not exist."""
    out = []
    for slug, nums in [(L["slug"], f.get("prerequisites", []))] + list(f.get("cross_prerequisites", {}).items()):
        by_num = {q["number"]: q for q in LEAVES.get(slug, {}).get("pages", [])}
        for n in nums:
            if n not in by_num:
                sys.exit(f"fruit {f.get('slug', f['title'])} names lesson {n} of {slug}, which does not exist")
            out.append((LEAVES[slug], by_num[n]))
    return out

# ----------------------------------------------------------------- page records

def pages():
    """Every page that carries a generated head: path, URL, title, description, JSON-LD, flags."""
    recs = []
    person = {"@type": "Person", "@id": PERSON_ID, "name": SITE["author"]["name"],
              "url": SITE["author"]["url"], "sameAs": SITE["author"]["same_as"]}
    recs.append({
        "path": ROOT / "index.html", "url": ORIGIN + "/", "og_type": "website", "card": "tree",
        "title": "Sangathika: interactive, visual mathematics, free and open",
        "og_title": "Sangathika: interactive, visual mathematics, free and open",
        "description": "Free, open mathematics lessons for computing students. Drag, predict, then read: one idea per page, built up leaf by leaf.",
        "card_alt": "The Sangathika tree, with thirteen labelled leaves",
        "noindex": False,
        "jsonld": {"@context": "https://schema.org", "@graph": [
            {"@type": "WebSite", "@id": WEBSITE_ID, "name": SITE["name"], "alternateName": SITE["alternate_names"],
             "url": ORIGIN + "/", "inLanguage": SITE["language"], "publisher": {"@id": PERSON_ID},
             "license": LICENCE_URL},
            person]},
    })
    recs.append({
        "path": ROOT / "about" / "index.html", "url": ORIGIN + "/about/", "og_type": "profile", "card": "tree",
        "title": "About Sangathika and its author | Sangathika",
        "og_title": "About Sangathika and its author",
        "description": "Who writes Sangathika, how each lesson page is built, how to reuse it under CC BY-SA 4.0, and how to propose a page.",
        "card_alt": "The Sangathika tree, with thirteen labelled leaves",
        "noindex": False,
        "jsonld": {"@context": "https://schema.org", "@graph": [
            {"@type": "ProfilePage", "url": ORIGIN + "/about/", "name": "About Sangathika and its author",
             "inLanguage": SITE["language"], "isPartOf": {"@id": WEBSITE_ID}, "mainEntity": {"@id": PERSON_ID},
             "license": LICENCE_URL},
            person,
            breadcrumb([("Sangathika", ORIGIN + "/"), ("About", ORIGIN + "/about/")])]},
    })
    for slug in DATA["order"]:
        L = LEAVES[slug]
        url = f"{ORIGIN}/{slug}/"
        target = len(L.get("pages", [])) or L.get("target", 0)
        if is_indexed(L):
            title = f"{L['seo_name']}: {target} interactive lessons | Sangathika"
            desc = f"{strip_tags(L['brief'])} {target} lessons, each one idea: drag, predict, then read why."
            graph = [course(L, url), breadcrumb([("Sangathika", ORIGIN + "/"), (L["seo_name"], url)])]
            if L.get("glossary"):
                graph.append(termset(L, url))
        else:
            title = f"{L['seo_name']} | Sangathika"
            desc = f"{strip_tags(L['brief'])} The lessons for this leaf are being prepared."
            graph = [breadcrumb([("Sangathika", ORIGIN + "/"), (L["seo_name"], url)])]
        recs.append({
            "path": ROOT / slug / "index.html", "url": url, "og_type": "website", "card": slug,
            "title": title, "og_title": title.replace(" | Sangathika", ""), "description": desc,
            "card_alt": f"The {L['seo_name']} leaf of the Sangathika tree",
            "noindex": not is_indexed(L), "leaf": slug,
            "jsonld": {"@context": "https://schema.org", "@graph": graph},
        })
        for p in L.get("pages", []):
            if p.get("status") == "built":
                recs.append(lesson_record(L, p))
        for f in L.get("fruit", []):
            if f.get("status") == "built":
                recs.append(fruit_record(L, f))
    return recs

def lesson_name(p):
    """The H1: the entry's own "name" where the H1 is worded differently, otherwise the house title where it
    already is the standard term, otherwise both joined by a colon. Used for the structured data, the
    breadcrumb and the social card, so that each names the lesson as its H1 does."""
    if p.get("name"):
        return p["name"]
    t, st = p["title"], p["standard_term"]
    if st.lower() in t.lower():
        return t
    if t.lower() in st.lower():
        return st[0].upper() + st[1:]
    return f"{t}: {st}"

def lesson_record(L, p):
    leaf_url = f"{ORIGIN}/{L['slug']}/"
    url = f"{leaf_url}{p['slug']}/"
    path = ROOT / L["slug"] / p["slug"] / "index.html"
    card = f"{L['slug']}-{p['slug']}"
    by_num = {q["number"]: q for q in L.get("pages", [])}
    terms = {t["term"]: t for t in L.get("glossary", [])}
    teaches = [{"@type": "DefinedTerm", "name": t, "url": f"{leaf_url}#term-{term_slug(t)}"} for t in p.get("teaches", [])]
    needs = [{"@type": "DefinedTerm", "name": by_num[n]["standard_term"]} for n in p.get("prerequisites", []) if n in by_num]
    lr = {"@type": "LearningResource", "name": lesson_name(p), "description": p["description"], "url": url,
          "inLanguage": SITE["language"], "learningResourceType": "interactive lesson",
          "educationalLevel": "first-year undergraduate", "teaches": teaches,
          "isPartOf": {"@type": "Course", "name": L["seo_name"], "url": leaf_url}, "position": p["number"],
          "author": {"@id": PERSON_ID}, "license": LICENCE_URL, "isAccessibleForFree": True,
          "datePublished": p["published"], "dateModified": lastmod(path), "image": f"{ORIGIN}/assets/cards/{card}.png"}
    if needs:
        lr["competencyRequired"] = needs
    return {
        "path": path, "url": url, "og_type": "article", "card": card,
        "title": f"{p['seo_title']} | Sangathika", "og_title": p["seo_title"], "description": p["description"],
        "card_alt": f"The opening plate of the {lesson_name(p)} lesson",
        "noindex": False, "lesson": (L["slug"], p["number"]), "entry": p,
        "jsonld": {"@context": "https://schema.org", "@graph": [lr, breadcrumb([("Sangathika", ORIGIN + "/"), (L["seo_name"], leaf_url), (lesson_name(p), url)])]},
    }

def fruit_record(L, f):
    """A built fruit: an application at /<leaf>/applications/<slug>/, with the head of a lesson but no
    position in the leaf, naming every lesson it needs, in its own leaf and in others, in competencyRequired."""
    leaf_url = f"{ORIGIN}/{L['slug']}/"
    url = f"{leaf_url}applications/{f['slug']}/"
    path = ROOT / L["slug"] / "applications" / f["slug"] / "index.html"
    card = f"{L['slug']}-{f['slug']}"
    teaches = [{"@type": "DefinedTerm", "name": t, "url": f"{leaf_url}#term-{term_slug(t)}"} for t in f.get("teaches", [])]
    needs = [{"@type": "DefinedTerm", "name": q["standard_term"]} for _, q in fruit_needs(L, f)]
    lr = {"@type": "LearningResource", "name": lesson_name(f), "description": f["description"], "url": url,
          "inLanguage": SITE["language"], "learningResourceType": "interactive lesson",
          "educationalLevel": "first-year undergraduate", "teaches": teaches,
          "isPartOf": {"@type": "Course", "name": L["seo_name"], "url": leaf_url},
          "author": {"@id": PERSON_ID}, "license": LICENCE_URL, "isAccessibleForFree": True,
          "datePublished": f["published"], "dateModified": lastmod(path), "image": f"{ORIGIN}/assets/cards/{card}.png"}
    if needs:
        lr["competencyRequired"] = needs
    return {
        "path": path, "url": url, "og_type": "article", "card": card,
        "title": f"{f['seo_title']} | Sangathika", "og_title": f["seo_title"], "description": f["description"],
        "card_alt": f"The opening plate of the {lesson_name(f)} fruit",
        "noindex": False, "fruit": (L["slug"], f["slug"]), "entry": f,
        "jsonld": {"@context": "https://schema.org", "@graph": [lr, breadcrumb([("Sangathika", ORIGIN + "/"), (L["seo_name"], leaf_url), (lesson_name(f), url)])]},
    }

def breadcrumb(items):
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(items)]}

def course(L, url):
    c = {"@type": "Course", "name": L["seo_name"], "description": strip_tags(L["sentence"]), "url": url,
         "inLanguage": SITE["language"], "educationalLevel": "first-year undergraduate",
         "isAccessibleForFree": True, "license": LICENCE_URL, "author": {"@id": PERSON_ID}}
    built = [f"{url}{p['slug']}/" for p in L.get("pages", []) if p.get("status") == "built"]
    if built:
        c["hasPart"] = [{"@type": "LearningResource", "url": u} for u in built]
    return c

def termset(L, url):
    return {"@type": "DefinedTermSet", "name": f"{L['seo_name']} glossary", "url": url + "#glossary",
            "hasDefinedTerm": [{"@type": "DefinedTerm", "name": t["term"], "description": strip_tags(t["def"]),
                                "url": f"{url}#term-{term_slug(t['term'])}"} for t in L["glossary"]]}

def head_region(rec, prefix):
    """The generated head. prefix is the relative path from the page to the site root."""
    card_url = f"{ORIGIN}/assets/cards/{rec['card']}.png"
    lines = [
        f"<title>{esc(rec['title'])}</title>",
        f'<meta name="description" content="{esc(rec["description"])}">',
    ]
    if rec["noindex"]:
        lines.append('<meta name="robots" content="noindex, follow">')
    lines += [
        f'<link rel="canonical" href="{rec["url"]}">',
        f'<meta property="og:type" content="{rec["og_type"]}">',
        '<meta property="og:site_name" content="Sangathika">',
        '<meta property="og:locale" content="en_GB">',
        f'<meta property="og:title" content="{esc(rec["og_title"])}">',
        f'<meta property="og:description" content="{esc(rec["description"])}">',
        f'<meta property="og:url" content="{rec["url"]}">',
        f'<meta property="og:image" content="{card_url}">',
        '<meta property="og:image:width" content="1200">',
        '<meta property="og:image:height" content="630">',
        f'<meta property="og:image:alt" content="{esc(rec["card_alt"])}">',
        '<meta name="twitter:card" content="summary_large_image">',
        '<script type="application/ld+json">' + json.dumps(rec["jsonld"], ensure_ascii=False, separators=(",", ":")) + "</script>",
    ]
    return "\n".join(lines)

def expected_heads():
    """Used by tools/check.py: path -> generated head text."""
    out = {}
    for rec in pages():
        depth = len(rec["path"].relative_to(ROOT).parts) - 1
        out[rec["path"]] = head_region(rec, "../" * depth)
    return out

def expected_midribs():
    """Used by tools/check.py too: lesson path -> its lesson strip, current page marked."""
    out = {}
    for L in LEAVES.values():
        for p in L.get("pages", []):
            if p.get("status") == "built":
                out[ROOT / L["slug"] / p["slug"] / "index.html"] = midrib(L, prefix="../", current=p["number"])
    return out

# ----------------------------------------------------------------- QR code and tree

def qr_svg():
    import segno
    q = segno.make(ORIGIN + "/", error="m")
    svg = q.svg_inline(scale=1, border=2, dark="#33363d", light="#fff7e9", omitsize=True)
    svg = svg.replace("<svg ", '<svg role="img" aria-labelledby="qr-t" ', 1)
    i = svg.index(">") + 1
    svg = svg[:i] + '<title id="qr-t">QR code for www.sangathika.com</title>' + SVG_META + svg[i:]
    return '<div class="tile">' + svg + "</div>"

def built_count(leaf):
    return sum(1 for p in leaf.get("pages", []) if p.get("status") in ("built", "porting"))

def tree_svg():
    """The tree, with each leaf drawn by what exists: a full leaf once a lesson is built, a bud until then."""
    svg = re.sub(r"^\s*<\?xml[^>]*>\s*", "", (ROOT / "assets" / "tree.svg").read_text(encoding="utf-8"))
    def leaf(m):
        grown = built_count(LEAVES[m.group(2)]) > 0
        cls = "tree-leaf" if grown else "tree-leaf coming"
        art = ('<use href="#blade" class="blade"/><use href="#veins" class="vein"/>' if grown
               else '<use href="#bud" class="blade"/><use href="#budveins" class="vein"/>')
        return f'<a class="{cls}" xlink:href="#leaf-{m.group(2)}" href="#leaf-{m.group(2)}">{m.group(3)}{art}'
    svg, n = re.subn(r'<a class="(tree-leaf[^"]*)" xlink:href="#leaf-([a-z-]+)" href="#leaf-[a-z-]+">(<g transform="[^"]*">)'
                     r'<use href="#(?:blade|bud)" class="blade"/><use href="#(?:veins|budveins)" class="vein"/>', leaf, svg)
    assert n == len(LEAVES), f"tree.svg: {n} leaves found, {len(LEAVES)} expected"
    return svg.rstrip()

GROUPS = ["The machine", "Roots", "Discrete trunk", "Chance and data", "Change and accumulation"]

def next_leaf():
    for slug in DATA["order"]:
        if LEAVES[slug]["status"] not in ("building", "matured"):
            return slug
    return None

def leaf_cards():
    """The leaves column of the tree page: one card per leaf, grouped, from tools/leaves.json."""
    nxt, out = next_leaf(), []
    for g in GROUPS:
        cards = []
        for L in DATA["leaves"]:
            if L["group"] != g:
                continue
            built = built_count(L)
            total = len(L.get("pages", [])) or L.get("target", 16)
            status = L["status"] if L["status"] in HATCHED else ("next" if L["slug"] == nxt else "planned")
            chip = f'<span class="chip {status}">{status}</span>' if status in HATCHED else f'<span class="chip">{status}</span>'
            progress = f"{built} of {total} lessons" if built else f"{total} lessons planned"
            icons = "".join(f'<svg><use href="#{CAST_SYM[c]}"/></svg>' for c in L.get("cast", []))
            title = ' title="Uses all four cast objects"' if len(L.get("cast", [])) == 4 else ""
            icons = f'<span class="cast-icons"{title}>{icons}</span>' if icons else ""
            cls = "card" if built else "card coming"
            cards.append(f'  <a class="{cls}" id="leaf-{L["slug"]}" href="{L["slug"]}/">\n'
                         f'    <h3>{esc(L["name"])} {chip}</h3>\n'
                         f'    <p class="brief">{L["brief"]}</p>\n'
                         f'    <p class="meta"><span class="progress">{progress}</span>{icons}</p>\n  </a>')
        out.append(f'<h2>{g}</h2>\n<div class="cards">\n' + "\n".join(cards) + "\n</div>")
    return "\n\n".join(out)

def start_links():
    """Start at the first built lesson of the first leaf; site.js shows Continue when this browser remembers a lesson."""
    for slug in DATA["order"]:
        for p in LEAVES[slug].get("pages", []):
            if p.get("status") == "built":
                return (f'<p class="cta"><a class="go primary" href="{slug}/{p["slug"]}/">Start with lesson {p["number"]}: {esc(p["title"])}</a>'
                        f'<a class="go" data-continue hidden href="{slug}/">Continue: <span data-title></span></a></p>')
    return ""

def route_lessons(r):
    """Every lesson a route walks, as (leaf, lesson) pairs: the lessons it stands on from earlier routes
    ("stands_on"), then its own ("lessons"), each a map from leaf slug to lesson numbers. Stops the build
    on a lesson that does not exist."""
    out = []
    for part in ("stands_on", "lessons"):
        for slug, nums in r.get(part, {}).items():
            by_num = {q["number"]: q for q in LEAVES.get(slug, {}).get("pages", [])}
            for n in nums:
                if n not in by_num:
                    sys.exit(f"route {r['name']} names lesson {n} of {slug}, which does not exist")
                out.append((LEAVES[slug], by_num[n]))
    return out

def route_fruit(r):
    """The fruit a route ends in, or None while no fruit of that slug is built."""
    for f in LEAVES[r["leaf"]].get("fruit", []):
        if f.get("slug") == r["fruit"] and f.get("status") == "built":
            return f
    return None

def routes_list():
    """The tree page's routes, from the top-level "routes" list: a route is shown once its fruit is built."""
    items = []
    for r in DATA.get("routes", []):
        f = route_fruit(r)
        if not f:
            continue
        n = len({(L["slug"], q["number"]) for L, q in route_lessons(r)})
        items.append(f'<li><a href="{r["leaf"]}/applications/{f["slug"]}/">{esc(r["name"])}</a>: {n} lessons to {esc(r["to"])}.</li>')
    if not items:
        return ""
    return ('<div class="routes">\n<p class="small">Or follow a route: the shortest path of lessons to one application.</p>\n'
            '<ul class="small">\n' + "\n".join(items) + "\n</ul>\n</div>")

def inline_tree_and_qr():
    idx = ROOT / "index.html"
    text = idx.read_text(encoding="utf-8")
    text = set_region(text, "<!-- TREE -->", "<!-- /TREE -->", tree_svg())
    text = set_region(text, "<!-- sam:leaves -->", "<!-- /sam:leaves -->", leaf_cards())
    text = set_region(text, "<!-- sam:start -->", "<!-- /sam:start -->", start_links())
    text = set_region(text, "<!-- sam:routes -->", "<!-- /sam:routes -->", routes_list())
    try:
        text = set_region(text, "<!-- QR -->", "<!-- /QR -->", qr_svg())
    except ImportError:
        print("segno not installed: QR code left as it was")
    idx.write_text(text, encoding="utf-8")

# ----------------------------------------------------------------- leaf pages

CAST_SYM = {"triangle": "ic-tri", "towns": "ic-towns", "dial": "ic-dial", "fifteen": "ic-fifteen"}
SYMBOLS = """<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <symbol id="ic-tri" viewBox="0 0 24 24"><path d="M4 20 L4 8 L20 20 Z" fill="var(--crimson-tint)" stroke="var(--ink)" stroke-width="1.5" stroke-linejoin="round"/><path d="M4 16 h3 v4" fill="none" stroke="var(--ink)" stroke-width="1"/></symbol>
  <symbol id="ic-towns" viewBox="0 0 24 24"><path d="M2 20 h20" stroke="var(--ink)" stroke-width="1.5"/><path d="M3 20 v-6 l3-3 3 3 v6 Z" fill="var(--steel-tint)" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/><path d="M15 20 v-6 l3-3 3 3 v6 Z" fill="var(--crimson-tint)" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/><path d="M9 17 h6" stroke="var(--bark)" stroke-width="1.5" stroke-dasharray="2 1.5"/></symbol>
  <symbol id="ic-dial" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.5"/><path d="M12 3.5v2 M20.5 12h-2 M12 20.5v-2 M3.5 12h2" stroke="var(--ink)" stroke-width="1.3"/><path d="M12 12 L17 8" stroke="var(--crimson)" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="12" r="1.3" fill="var(--ink)"/></symbol>
  <symbol id="ic-fifteen" viewBox="0 0 24 24"><g fill="var(--steel)"><circle cx="5" cy="5" r="1.6"/><circle cx="12" cy="5" r="1.6"/><circle cx="19" cy="5" r="1.6"/><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/><circle cx="5" cy="19" r="1.6"/><circle cx="12" cy="19" r="1.6"/><circle cx="19" cy="19" r="1.6"/></g><path d="M2 21 L22 7" stroke="var(--crimson)" stroke-width="1.5" fill="none"/></symbol>
</defs></svg>"""

THEME_JS = """<script>
(function(){var b=document.getElementById('themeBtn'),h=document.documentElement;function cur(){var t=h.getAttribute('data-theme');if(t)return t;return window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}function paint(){var d=cur()==='dark';b.textContent=d?'Light':'Dark';b.setAttribute('aria-pressed',d?'true':'false')}b.addEventListener('click',function(){var n=cur()==='dark'?'light':'dark';h.setAttribute('data-theme',n);try{localStorage.setItem('sam-theme',n)}catch(e){}paint()});paint();})();
</script>"""
THEME_PRE = "<script>try{var t=localStorage.getItem('sam-theme');if(t)document.documentElement.setAttribute('data-theme',t)}catch(e){}</script>"

def leaf_svg(leaf, size=240, title=True):
    spots = [(118, 96), (82, 128), (154, 134), (118, 170)]
    icons = "".join(f'<use href="#{CAST_SYM[c]}" x="{spots[i][0]-11}" y="{spots[i][1]-11}" width="22" height="22"/>'
                    for i, c in enumerate(leaf["cast"][:4]))
    t = (f'<title id="lf-t">The {esc(leaf["seo_name"])} leaf, with the cast objects it uses drawn on its veins</title>'
         if title else "")
    return f"""<svg viewBox="0 0 240 240" role="img" aria-labelledby="lf-t">{t}
{SVG_META}
<path d="M120,226 C40,180 24,100 120,16 C216,100 200,180 120,226 Z" fill="var(--moss-tint)" stroke="var(--ink)" stroke-width="2.4"/>
<path d="M120,226 L120,16" fill="none" stroke="var(--eig)" stroke-width="2"/>
<g fill="none" stroke="var(--eig)" stroke-width="1.2"><path d="M120,60 C100,70 84,84 70,100 M120,60 C140,70 156,84 170,100 M120,96 C98,108 84,124 72,142 M120,96 C142,108 156,124 168,142 M120,134 C104,146 94,158 86,172 M120,134 C136,146 146,158 154,172 M120,170 C110,180 104,190 100,198 M120,170 C130,180 136,190 140,198"/></g>
<path d="M120,226 C118,236 116,240 112,240" fill="none" stroke="var(--bark)" stroke-width="3" stroke-linecap="round"/>
{icons}
</svg>"""

def midrib(leaf, prefix="", current=None):
    items = []
    plist = leaf.get("pages") or [{"number": i, "title": "planned lesson", "status": "planned"}
                                  for i in range(1, leaf.get("target", 16) + 1)]
    for p in plist:
        n = f'{p["number"]:02d}'
        label = esc(f'Lesson {p["number"]}: {p["title"]}')
        cur = ' current' if p["number"] == current else ''
        aria = ' aria-current="page"' if cur else ''
        if p.get("status") == "built":
            items.append(f'<li class="built{cur}"><a href="{prefix}{p["slug"]}/" title="{label}" aria-label="{label}"{aria}>{n}</a></li>')
        elif p.get("status") == "porting":
            items.append(f'<li class="built"><span title="{label}, coming online" aria-label="{label}, coming online">{n}</span></li>')
        else:
            items.append(f'<li><span title="{label}" aria-label="{label}">{n}</span></li>')
    return '<ol class="midrib" aria-label="Lessons in this leaf">' + "".join(items) + "</ol>"

def chips(levels):
    return " ".join(f'<span class="chip {l.lower()}">{l}</span>' for l in levels)

def pages_table(leaf):
    rows = []
    for p in leaf["pages"]:
        title, built = esc(p["title"]), p.get("status") == "built"
        if built:
            name = f'<a href="{p["slug"]}/">{title}</a>'
            demos = "".join(f'<a href="{p["slug"]}/#plate-{p["number"]}-{d["k"]}">{esc(d["name"])}</a>' for d in p.get("demos", []))
        else:
            name = title + (' <span class="chip built">coming online</span>' if p.get("status") == "porting" else ' <span class="chip">coming</span>')
            demos = "".join(f'<span class="coming">{esc(d["name"])}</span>' for d in p.get("demos", []))
        cls = "" if built else ' class="coming"'
        rows.append(f'<tr{cls}><td class="n" data-l="Lesson">{p["number"]:02d}</td><td class="t">{name}</td>'
                    f'<td data-l="Brief">{p["brief"]}</td><td class="demos" data-l="Demos">{demos}</td>'
                    f'<td data-l="Challenges">{chips(p.get("levels", []))}</td><td data-l="Hands forward">{esc(p.get("forward", ""))}</td></tr>')
    return ('<table class="pages"><thead><tr><th>No.</th><th>Lesson</th><th>Brief</th><th>Demos</th>'
            '<th>Challenges</th><th>Hands forward</th></tr></thead><tbody>\n' + "\n".join(rows) + "\n</tbody></table>")

def fruit_table(leaf):
    """The leaf's applications. A built fruit is linked, with a link to each of its demos; the rest are coming."""
    if not leaf.get("fruit"):
        return ""
    def row(b):
        if b.get("status") == "built":
            href = f'applications/{b["slug"]}/'
            demos = "".join(f'<a href="{href}#plate-{d["k"]}">{esc(d["name"])}</a>' for d in b.get("demos", []))
            return (f'<tr><td class="t" data-l="Application"><a href="{href}">{esc(b["title"])}</a></td><td data-l="Brief">{b["brief"]}</td>'
                    f'<td class="demos" data-l="Demos">{demos}</td><td data-l="Needs">{esc(b["needs"])}</td></tr>')
        return (f'<tr class="coming"><td class="t" data-l="Application">{esc(b["title"])} <span class="chip">coming</span></td><td data-l="Brief">{b["brief"]}</td>'
                f'<td class="demos" data-l="Demos"></td><td data-l="Needs">{esc(b["needs"])}</td></tr>')
    rows = "\n".join(row(b) for b in leaf["fruit"])
    return f"""<section id="fruit">
<h2>Fruit: applications that hang from this leaf</h2>
<p>A fruit is an application. Each one hangs from the lessons it needs, and it is built once those lessons exist.</p>
<table class="pages"><thead><tr><th>Application</th><th>Brief</th><th>Demos</th><th>Needs</th></tr></thead><tbody>
{rows}
</tbody></table>
</section>"""

def glossary(leaf):
    """The leaf's words, grouped by the lesson that introduces them, in lesson order, then by fruit (a term with a
    "fruit" field). Each group is headed by a link to its lesson or fruit once that is built."""
    terms = leaf.get("glossary", [])
    if not terms:
        return '<p class="small">Every new word from this leaf appears here, with one sentence and the lesson that introduces it.</p>'
    def kept(t):
        """Anchors a term had before, kept working on the same entry (its "old_anchors" field)."""
        return "".join(f'<span id="term-{a}"></span>' for a in t.get("old_anchors", []))
    def whole(d):
        """A short bracket such as (n + 1) never breaks across two lines."""
        return re.sub(r"\([^()<>]{1,9}\)", lambda m: re.sub(r" ([+−×÷=]) ", "\u00a0\\1\u00a0", m.group()), d)
    def group(label, title, href, words):
        name = f'<a href="{href}">{esc(title)}</a>' if href else esc(title)
        entries = "\n".join(f'<div><dt id="term-{term_slug(t["term"])}">{kept(t)}{esc(t["term"])}</dt><dd>{whole(t["def"])}</dd></div>' for t in words)
        return f'<section class="words">\n<div class="from"><p class="mono">{label}</p><h3>{name}</h3></div>\n<dl>\n{entries}\n</dl>\n</section>'
    groups, placed = [], 0
    for p in leaf.get("pages", []):
        words = [t for t in terms if not t.get("fruit") and t["page"] == p["number"]]
        if words:
            groups.append(group(f'Lesson {p["number"]}', p["title"], f'{p["slug"]}/' if p.get("status") == "built" else "", words))
            placed += len(words)
    for f in leaf.get("fruit", []):
        words = [t for t in terms if t.get("fruit") and t["fruit"] == f.get("slug")]
        if words:
            groups.append(group("Fruit", f["title"], f'applications/{f["slug"]}/' if f.get("status") == "built" else "", words))
            placed += len(words)
    if placed != len(terms):
        raise SystemExit(f"{leaf['slug']}: a glossary term names a lesson or fruit that does not exist")
    return '<div class="glossary">\n' + "\n".join(groups) + "\n</div>"

def use_in_course(leaf):
    if not is_indexed(leaf):
        return ""
    return f"""<section id="use">
<h2>Use this in your course</h2>
<p>Link to any lesson, or to one demo on it: every demo has its own link, shown in the Demos column. You may also copy and adapt these lessons under the CC BY-SA 4.0 licence. Please credit them like this:</p>
<pre><code>{esc(ATTRIBUTION)}</code></pre>
<p class="small">More about reuse on the <a href="../about/#reuse">about page</a>.</p>
</section>"""

def leaf_page(leaf):
    plist = leaf.get("pages", [])
    built = sum(1 for p in plist if p.get("status") in ("built", "porting"))
    total = len(plist) or leaf.get("target", 16)
    prereq = ", ".join(f'<a href="../{s}/">{esc(LEAVES[s]["seo_name"])}</a>' for s in leaf.get("prereq", [])) \
        or "grid coordinates, arithmetic and Pythagoras"
    feeds = ", ".join(f'<a href="../{s}/">{esc(LEAVES[s]["seo_name"])}</a>' for s in leaf.get("feeds", []) if s in LEAVES) or "later leaves"
    cast_names = {"triangle": "the 3-4-5 triangle", "towns": "the two towns", "dial": "the dial", "fifteen": "the fifteen"}
    cast_line = ", ".join(cast_names[c] for c in leaf["cast"]) or "none"
    if plist:
        body = pages_table(leaf)
    else:
        body = ('<div class="callout"><p><b>This leaf is planned.</b> Its lessons are being designed now, and each one appears here when it is built. '
                f'The strip above shows its planned length.</p><p class="small" style="margin:0">{esc(leaf.get("why", ""))}</p></div>')
    teacher = leaf.get("teacher") or "The sequencing for this leaf is published with its first lessons."
    status_chip = leaf["status"] if leaf["status"] in HATCHED else "planned"
    return f"""<!doctype html>
<html lang="en-GB" data-leaf="{leaf["slug"]}">
{HEADER}
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<!-- sam:head -->
<!-- /sam:head -->
<link rel="preload" href="../assets/fonts/opensans/OpenSans[wdth,wght].ttf" as="font" type="font/ttf" crossorigin>
<link rel="preload" href="../assets/fonts/stixtwotext/STIXTwoText[wght].ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="../assets/sam.css">
<link rel="icon" href="../assets/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="../assets/icon-180.png">
{THEME_PRE}
<script src="../assets/site.js" defer></script>
</head>
<body>
{SYMBOLS}
<div class="wrap">
<header class="bar">
  <a class="mark" href="../">{logo("../", 21)}<span class="si" lang="si">සංගතික</span><span class="latin">Sangathika</span></a>
  <nav aria-label="Site"><a href="../#leaves">All leaves</a><a href="#lessons">Lessons</a><a href="#glossary">Glossary</a><a href="../about/">About</a><button class="theme" type="button" id="themeBtn" aria-pressed="false">Dark</button></nav>
</header>

<section class="leaf-head">
  <div>
    <p class="eyebrow"><b>SAM</b> · {esc(leaf["group"])} · leaf</p>
    <h1>{esc(leaf["name"])}</h1>
    <p class="idea">{leaf["sentence"]}</p>
    <p class="prereq">Before this leaf: {prereq}.<br>This leaf feeds: {feeds}.<br>Objects you will meet again: {cast_line}.</p>
    <p class="meta"><span class="chip {status_chip}">{status_chip}</span> <span class="mono small progress">{built} of {total} lessons built</span></p>
  </div>
  <figure>{leaf_svg(leaf)}</figure>
</section>

{midrib(leaf)}
<p class="small strip-key">Green: the lesson is built. A dot: you finished its check, in this browser.</p>

<section id="lessons">
<h2>Lessons, notes and demos</h2>
<p>One row per lesson, in the order the leaf builds up. Each lesson holds its notes, its demos and its challenges on one page. A demo link opens the lesson at that demo.</p>
{body}
</section>

{fruit_table(leaf)}

{use_in_course(leaf)}

<section id="glossary">
<h2>Glossary</h2>
{glossary(leaf)}
</section>

<section id="teacher">
<h2>For the teacher</h2>
<details class="notes"><summary>Sequencing and rationale</summary><p>{teacher}</p></details>
</section>

<footer class="site">
  {logo("../", 13)}<p>© 2026 Niranga Dharmaratna. Text and illustrations CC BY-SA 4.0; code MIT. <span class="si" lang="si">සංගතික</span> and its marks are reserved. <a href="../about/">About Sangathika</a>.</p>
</footer>
</div>
{THEME_JS}
</body>
</html>
"""

# ----------------------------------------------------------------- 404, sitemap, robots, icon

def page_404():
    links = "".join(f'<li><a href="/{s}/">{esc(LEAVES[s]["seo_name"])}</a></li>' for s in DATA["order"])
    return f"""<!doctype html>
<html lang="en-GB">
{HEADER}
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page not found | Sangathika</title>
<link rel="stylesheet" href="/assets/sam.css">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
{THEME_PRE}
</head>
<body>
<div class="wrap">
<header class="bar"><a class="mark" href="/">{logo("/", 21)}<span class="si" lang="si">සංගතික</span><span class="latin">Sangathika</span></a><nav aria-label="Site"><a href="/about/">About</a><button class="theme" type="button" id="themeBtn" aria-pressed="false">Dark</button></nav></header>
<section class="hero">
<p class="eyebrow"><b>SAM</b> · page not found</p>
<h1>This page is not on the tree</h1>
<p class="lede">The address may be mistyped, or the lesson may not be built yet. Start again from <a href="/">the tree</a>, or choose a leaf.</p>
<ul>{links}</ul>
</section>
<footer class="site">{logo("/", 13)}<p>© 2026 Niranga Dharmaratna. Text and illustrations CC BY-SA 4.0; code MIT.</p></footer>
</div>
{THEME_JS}
</body>
</html>
"""

def sitemap(recs):
    urls = []
    for r in recs:
        if r["noindex"]:
            continue
        urls.append(f"<url><loc>{r['url']}</loc><lastmod>{lastmod(r['path'])}</lastmod></url>")
    # built lessons arrive through pages() as lesson records, so they are listed once above
    return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "\n".join(urls) + "\n</urlset>\n"

ROBOTS = f"""User-agent: *
Disallow: /tools/
Disallow: /*.md$

Sitemap: {ORIGIN}/sitemap.xml
"""

ICON = mark.standalone(8)
TOUCH = ('<html><body style="margin:0"><div style="width:180px;height:180px;display:flex;align-items:center;'
         'justify-content:center;background:#fff7e9">' + mark.inline(34).replace("<svg ", '<svg width="146" height="146" ', 1) + "</div></body></html>")
FAVICON = mark.inline(8)

# ----------------------------------------------------------------- social cards (rasterised, cached by source hash)

def card_html(art, heading, sub):
    css = (ROOT / "assets" / "sam.css").resolve().as_uri()
    return f"""<!doctype html><html lang="en-GB" data-theme="light"><head><meta charset="utf-8"><link rel="stylesheet" href="{css}">
<style>html,body{{margin:0;width:1200px;height:630px;overflow:hidden;background:var(--paper)}}
.sc{{box-sizing:border-box;width:1200px;height:630px;padding:56px 64px;display:grid;grid-template-columns:1fr 470px;gap:40px;align-items:center;border-bottom:14px solid var(--crimson)}}
.sc h1{{font-family:var(--f-display);font-size:68px;line-height:1.08;margin:0 0 22px;color:var(--ink)}}
.sc p{{font-family:var(--f-body);font-size:28px;line-height:1.35;color:var(--muted);margin:0;max-width:none}}
.wm{{position:absolute;z-index:2;left:64px;top:36px;font-size:26px;color:var(--crimson);font-weight:600;display:flex;align-items:center;gap:12px}}
.wm svg{{width:52px;height:52px;display:block}}
.wm .latin{{font-family:var(--f-display);color:var(--ink);font-weight:500;margin-left:10px}}
.art svg{{width:100%;height:auto;max-height:520px;display:block}}</style></head>
<body>{SYMBOLS}<div class="wm">{mark.inline(34)}<span class="si" lang="si">සංගතික</span><span class="latin">Sangathika</span></div>
<div class="sc"><div><h1>{esc(heading)}</h1><p>{esc(sub)}</p></div><div class="art">{art}</div></div></body></html>"""

def cards(recs):
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("playwright not installed: social cards and touch icon not rendered")
        return
    outdir = ROOT / "assets" / "cards"
    outdir.mkdir(parents=True, exist_ok=True)
    manifest_p = outdir / "manifest.json"
    manifest = json.loads(manifest_p.read_text()) if manifest_p.exists() else {}
    tree = tree_svg()
    jobs = {"tree": card_html(tree, "Mathematics, one idea at a time", "Free, open, interactive lessons for computing students.")}
    for r in recs:
        if r.get("leaf"):
            L = LEAVES[r["leaf"]]
            jobs[L["slug"]] = card_html(leaf_svg(L), L["seo_name"], strip_tags(L["brief"]))
    jobs["_icon180"] = TOUCH
    jobs["_favicon"] = FAVICON
    lessons = {r["card"]: r for r in recs if r.get("lesson") or r.get("fruit")}
    for name, r in lessons.items():
        jobs[name] = ("LESSON", r["path"].read_text(encoding="utf-8"))
    def digest(v):
        return hashlib.sha256((v if isinstance(v, str) else v[0] + v[1]).encode()).hexdigest()
    todo = {k: v for k, v in jobs.items() if manifest.get(k) != digest(v)
            or not (ROOT / {"_icon180": "assets/icon-180.png", "_favicon": "favicon.ico"}.get(k, f"assets/cards/{k}.png")).exists()}
    if not todo:
        return
    import base64, functools, http.server, threading
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a, **k): pass
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{srv.server_address[1]}/"
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for k, h in todo.items():
            if isinstance(h, tuple):
                r = lessons[k]
                p = r["entry"]
                pg = b.new_page(viewport={"width": 1200, "height": 900}, color_scheme="light", reduced_motion="reduce")
                pg.goto(base + r["path"].relative_to(ROOT).parent.as_posix() + "/"); pg.wait_for_timeout(900)
                shot = pg.locator(p["card"]).screenshot()
                pg.close()
                art = f'<img alt="" src="data:image/png;base64,{base64.b64encode(shot).decode()}" style="width:100%;height:auto;display:block;border-radius:8px">'
                h = card_html(art, lesson_name(p), strip_tags(p["idea"]))
                pg = b.new_page(viewport={"width": 1200, "height": 630})
                tmp = outdir / f".{k}.html"
                tmp.write_text(h, encoding="utf-8")
                pg.goto(tmp.as_uri()); pg.wait_for_timeout(250)
                pg.screenshot(path=str(outdir / f"{k}.png"))
                tmp.unlink()
                pg.close()
                manifest[k] = digest(jobs[k])
                print("rendered", k)
                continue
            if k == "_icon180":
                pg = b.new_page(viewport={"width": 180, "height": 180})
                pg.set_content(h)
                pg.screenshot(path=str(ROOT / "assets" / "icon-180.png"))
            elif k == "_favicon":
                import io
                from PIL import Image
                pg = b.new_page(viewport={"width": 48, "height": 48})
                imgs = []
                for s in (48, 32, 16):
                    pg.set_viewport_size({"width": s, "height": s})
                    pg.set_content(f'<html><body style="margin:0;background:transparent">{h.replace("<svg ", f"<svg width={s} height={s} ", 1)}</body></html>')
                    imgs.append(Image.open(io.BytesIO(pg.screenshot(omit_background=True))).convert("RGBA"))
                imgs[0].save(ROOT / "favicon.ico", sizes=[(48, 48), (32, 32), (16, 16)], append_images=imgs[1:])
            else:
                pg = b.new_page(viewport={"width": 1200, "height": 630})
                tmp = outdir / f".{k}.html"
                tmp.write_text(h, encoding="utf-8")
                pg.goto(tmp.as_uri()); pg.wait_for_timeout(250)
                pg.screenshot(path=str(outdir / f"{k}.png"))
                tmp.unlink()
            pg.close()
            manifest[k] = digest(h)
            print("rendered", k)
        b.close()
    srv.shutdown()
    manifest_p.write_text(json.dumps(manifest, indent=1, sort_keys=True), encoding="utf-8")

# ----------------------------------------------------------------- main

def main():
    for L in LEAVES.values():  # stop on a fruit that names a missing lesson, before any file is written
        for f in L.get("fruit", []):
            fruit_needs(L, f)
    for r in DATA.get("routes", []):  # and on a route that names a missing lesson
        route_lessons(r)
    inline_tree_and_qr()
    for slug in DATA["order"]:
        d = ROOT / slug
        d.mkdir(exist_ok=True)
        (d / "index.html").write_text(leaf_page(LEAVES[slug]), encoding="utf-8")
    recs = pages()
    for path, head in expected_heads().items():
        t = path.read_text(encoding="utf-8")
        path.write_text(set_region(t, "<!-- sam:head -->", "<!-- /sam:head -->", head), encoding="utf-8")
    for path, strip in expected_midribs().items():
        t = path.read_text(encoding="utf-8")
        path.write_text(set_region(t, "<!-- sam:midrib -->", "<!-- /sam:midrib -->", strip), encoding="utf-8")
    (ROOT / "404.html").write_text(page_404(), encoding="utf-8")
    (ROOT / "sitemap.xml").write_text(sitemap(recs), encoding="utf-8")
    if not (ROOT / "robots.txt").exists():
        (ROOT / "robots.txt").write_text(ROBOTS, encoding="utf-8")
    (ROOT / "assets" / "icon.svg").write_text(ICON, encoding="utf-8")
    (ROOT / "assets" / "mark.svg").write_text(mark.sprite(), encoding="utf-8")
    for path in [ROOT / "index.html", ROOT / "about" / "index.html"] + list(expected_midribs()):
        t = path.read_text(encoding="utf-8")
        path.write_text(stamp_marks(path, t), encoding="utf-8")
    cards(recs)
    print("build done:", len(recs), "pages with generated heads")

if __name__ == "__main__":
    main()
