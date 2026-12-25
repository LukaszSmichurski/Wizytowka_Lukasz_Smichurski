# moja_strona

Statyczna strona osobista Łukasza Śmichurskiego — https://smichurski.pl (GitHub Pages, domena w `CNAME`).

## Struktura
- `index.html` — strona główna (wybór: portfolio / korepetycje)
- `korepetycje.html` — oferta korepetycji, cennik, opinie, kontakt
- `portfolio.html` — portfolio inżynierskie
  - `css/portfolio.css` — style tylko tej strony (bez Tailwinda)
  - `js/portfolio/` — interaktywne elementy: `synth.js` (syntezator), `morze.js` (ruchome tło i fala), `wykres.js`, `mowa.js` + `wzorce.js`, `kolory.js`
- `projekty/<nazwa>/` — podstrony projektów (studia przypadku), generowane skryptem `tools/generuj_projekty.py` z szablonu `tools/szablon_projektu.html`
- `videos/` — nagrania działania projektów
- `css/styles.css` — wspólne style (dodatkowo Tailwind z CDN)
- `js/scripts.js` — wspólne skrypty (menu mobilne, animacje kafelków)
- `images/` — zdjęcia w WebP; `og-image.jpg` (1200×630) to podgląd linku w social media
- `robots.txt`, `sitemap.xml`, `site.webmanifest` — SEO i ikony

## Obrazy
Przed dodaniem nowego zdjęcia zmniejsz je i skompresuj, np.:

```sh
cwebp -q 75 -resize 1920 0 zdjecie.jpg -o images/zdjecie.webp   # tło
cwebp -q 80 -resize 1200 0 zdjecie.jpg -o images/projekt.webp   # zdjęcie projektu
```

Po zmianach treści zaktualizuj `<lastmod>` w `sitemap.xml`.

## Podstrony projektów
Treść projektów jest w `tools/generuj_projekty.py` (lista `PROJECTS`). Po zmianie uruchom:

```sh
python3 tools/generuj_projekty.py .
```

Skrypt nadpisuje pliki w `projekty/`, więc zmiany wprowadzaj w skrypcie, nie w wygenerowanym HTML.
