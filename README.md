# moja_strona

Statyczna strona osobista Łukasza Śmichurskiego — https://smichurski.pl (GitHub Pages, domena w `CNAME`).

## Struktura
- `index.html` — strona główna (wybór: portfolio / korepetycje)
- `korepetycje.html` — oferta korepetycji, cennik, opinie, kontakt
- `portfolio.html` — portfolio inżynierskie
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
