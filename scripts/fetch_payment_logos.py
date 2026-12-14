#!/usr/bin/env python3
"""Tente de télécharger les logos officiels (Wikimedia Commons).
Sinon, des SVG aux couleurs des marques seront utilisés en secours."""
import json, sys, urllib.request, urllib.parse, pathlib

OUT = pathlib.Path('/home/z/my-project/public/images/paiement')
OUT.mkdir(parents=True, exist_ok=True)

QUERIES = {
    'mpesa':  ['M-PESA logo', 'M-Pesa logo.svg'],
    'airtel': ['Airtel logo', 'Airtel Africa logo'],
    'orange': ['Orange Money logo', 'Orange Telecom logo 2023', 'Orange logo'],
    'uba':    ['United Bank for Africa logo', 'UBA logo'],
}

UA = {'User-Agent': 'Mozilla/5.0 (compatible; LuvhesSite/1.0)'}

def api(params):
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.load(r)

def try_download(term, dest):
    try:
        data = api({'action': 'query', 'list': 'search', 'srsearch': term,
                    'srnamespace': '6', 'srlimit': '5', 'format': 'json'})
        hits = data.get('query', {}).get('search', [])
        for h in hits:
            title = h['title']  # File:...
            if not title.lower().endswith(('.svg', '.png', '.jpg', '.jpeg')):
                continue
            # URL directe du fichier
            info = api({'action': 'query', 'titles': title,
                        'prop': 'imageinfo', 'iiprop': 'url', 'format': 'json'})
            pages = info.get('query', {}).get('pages', {})
            for p in pages.values():
                iis = p.get('imageinfo') or []
                if not iis:
                    continue
                u = iis[0].get('url')
                if not u:
                    continue
                try:
                    req = urllib.request.Request(u, headers=UA)
                    with urllib.request.urlopen(req, timeout=25) as r:
                        content = r.read()
                    if len(content) < 2000:  # trop petit = probablement une erreur
                        continue
                    ext = pathlib.Path(u).suffix.lower().split('?')[0]
                    path = dest.with_suffix(ext if ext in ('.svg', '.png', '.jpg') else '.png')
                    path.write_bytes(content)
                    print(f"  ✔ {term} -> {path.name} ({len(content)//1024} Ko) depuis {title}")
                    return True
                except Exception as e:
                    print(f"  · échec téléchargement {u}: {e}")
                    continue
    except Exception as e:
        print(f"  · échec recherche '{term}': {e}")
    return False

ok_all = True
for key, terms in QUERIES.items():
    print(f"→ {key}")
    dest = OUT / f'{key}.png'
    got = any(try_download(t, dest) for t in terms)
    if not got:
        ok_all = False
        print(f"  ✘ aucun logo trouvé pour {key}")
print('RESULT:', 'OK' if ok_all else 'PARTIEL/ECHEC')
