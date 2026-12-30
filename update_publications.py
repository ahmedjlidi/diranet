#!/usr/bin/env python3
"""Refresh the Publications section of site/index.html from OpenAlex.

Run:  python3 update_publications.py
Edit publications-settings.json to add, hide or rename entries.
If a download fails, the page is left as it was.
"""
import html, json, re, sys, urllib.error, urllib.parse, urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
PAGE = HERE / "site" / "index.html"
CFG = json.loads((HERE / "publications-settings.json").read_text(encoding="utf-8"))
START, END = "<!-- publications:start -->", "<!-- publications:end -->"
TYPES = {"article", "conference-paper", "book-chapter", "review"}
PREPRINT_DOIS = ("10.2139/", "10.21203/", "10.20944/", "10.48550/", "10.36227/")


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "publication-list-updater"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def key(title):
    return re.sub(r"[^a-z0-9]", "", re.sub(r"<[^>]+>", "", title).lower())


def initials(name):
    *given, family = name.split()
    return " ".join([g[0] + "." for g in given] + [family])


def fetch_works():
    ids = "|".join(CFG["openalex_authors"].values())
    cursor, works = "*", []
    while cursor:
        q = urllib.parse.urlencode({
            "filter": f"author.id:{ids},from_publication_date:{CFG['from_date']}",
            "per-page": 100, "cursor": cursor})
        page = get("https://api.openalex.org/works?" + q)
        works += page["results"]
        cursor = page["meta"].get("next_cursor") if page["results"] else None
    return works


def issue_date(doi, fallback):
    """Crossref holds the issue date, which can be later than the online date."""
    try:
        m = get("https://api.crossref.org/works/" + urllib.parse.quote(doi))["message"]
        parts = m["issued"]["date-parts"][0]
        return "-".join(f"{p:02d}" for p in parts)
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return fallback
        raise


def entry(w):
    doi = (w.get("doi") or "").removeprefix("https://doi.org/").lower()
    names = [a.get("raw_author_name") or a["author"]["display_name"] for a in w["authorships"]]
    loc = w.get("primary_location") or {}
    src = loc.get("source") or {}
    if (not doi or not w.get("title") or w["type"] not in TYPES
            or doi.startswith(PREPRINT_DOIS) or src.get("type") == "repository"
            or doi in {d.lower() for d in CFG["hide_dois"]}
            or key(CFG["must_include_author"]) not in map(key, names)):
        return None
    date = issue_date(doi, w["publication_date"])
    raw = loc.get("raw_source_name") or src.get("display_name") or ""
    acronym = re.search(r"\(([^()]+)\)\s*$", raw)
    if w["type"] == "conference-paper" and acronym:
        venue = f"{CFG['venue_names'].get(acronym[1], acronym[1])} {date[:4]}"
    else:
        venue = f"{raw}, {date[:4]}" if raw else date[:4]
    authors = ", ".join(map(initials, names))
    vol = (w.get("biblio") or {}).get("volume")
    return {"title": re.sub(r"<[^>]+>", "", html.unescape(w["title"])), "authors": authors,
            "venue": venue, "date": date, "doi": doi, "note": f"Volume {vol}" if vol else ""}


def render(p):
    e = html.escape
    title = e(p["title"])
    if p.get("doi"):
        title = f'<a href="https://doi.org/{e(urllib.parse.quote(p["doi"]))}">{title}</a>'
    line = e(p["authors"]) + (f". {e(p['note'])}" if p.get("note") else "")
    return (f'<article class="pub"><div class="venue">{e(p["venue"])}</div>'
            f"<div><b>{title}</b><span>{line}</span></div></article>")


def main():
    pubs = {}
    for w in fetch_works():
        p = entry(w)
        if p:
            pubs[key(p["title"])] = p
    if not pubs:
        sys.exit("No papers came back, so the page was not changed.")
    for p in CFG["add_until_indexed"]:
        pubs.setdefault(key(p["title"]), p)
    ordered = sorted(pubs.values(), key=lambda p: p["date"][:7], reverse=True)

    page = PAGE.read_text(encoding="utf-8")
    if page.count(START) != 1 or page.count(END) != 1:
        sys.exit("Publication markers not found in index.html, so it was not changed.")
    head, rest = page.split(START)
    tail = rest.split(END)[1]
    new = head + START + "\n" + "\n".join(map(render, ordered)) + "\n" + END + tail
    if new != page:
        PAGE.write_text(new, encoding="utf-8")
    print(f"{len(ordered)} publications, page {'updated' if new != page else 'already up to date'}.")
    for p in ordered:
        print(f"  {p['date'][:7]}  {p['venue']}: {p['title']}" + ("" if p.get("doi") else "  (no link yet)"))


if __name__ == "__main__":
    try:
        main()
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as e:
        sys.exit(f"Download failed, so the page was not changed: {e}")
