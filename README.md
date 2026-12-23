# BAUART Projekte GmbH – Website

Eleventy-Website nach dem CreAid Website Architecture Standard v1.0. Arbeitsanweisung für Menschen und KI: [AGENTS.md](AGENTS.md).

```bash
npm ci
npm run dev      # Vorschau
npm run check    # Build + alle Prüfungen
```

Die Ausgabe liegt in `dist/` und ist standardmäßig eine nicht indexierbare Vorschau.
`index.html` im Wurzelverzeichnis ist der freigegebene Designentwurf (GitHub Pages) und nicht Teil des Builds.
