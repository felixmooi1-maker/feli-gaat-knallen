# Fitness check-off app (PWA)

## Installeren (lokaal)
1) Installeer Node.js (LTS)
2) Open een terminal in deze map

```bash
npm install
npm run dev
```

## PWA testen
- In Chrome op je computer: open de app
- In DevTools > Application > Service Workers zie je de SW
- PWA installeren kan pas goed via **https** (of localhost)

## Live zetten (zodat je hem op je telefoon als PWA installeert)
Je moet de app hosten op een https-url.

Build:
```bash
npm run build
```

De output staat in `dist/`.
Die map kun je uploaden naar een host (bijv. Netlify/Vercel/Cloudflare Pages).


## Nieuw (v2)
- Cartoon-plaatje per oefening (machine/dumbbell)
- Historie: afgeronde trainingen opslaan (Start training + Opslaan)

## Illustraties (vierkant)
Zet je afbeeldingen in:

`public/illustrations/`

Aanbevolen:
- 1024x1024
- WebP (of PNG)
- Zelfde stijl (jouw mannetje)

Bestandsnamen die de app verwacht:
- leg-press.webp
- chest-press.webp
- lat-pulldown.webp
- seated-row.webp
- shoulder-press.webp
- leg-extension.webp
- leg-curl.webp
- calf-raise.webp
- core-cable.webp
- dumbbell.webp

Je kunt ze vervangen zonder code-aanpassing zolang de naam gelijk blijft.

## Illustraties per apparaat (inline)
In v4 staan de illustraties als inline SVG in de app.
- Machines: elk apparaat heeft een eigen tekening
- Dumbbells: per oefening pijlen voor de bewegingsrichting

Je kunt dit later alsnog vervangen door echte plaatjes (PNG/WebP) als je wilt.
